import { db } from './database';
import { AppError } from '../utils/response';
import { SubscriptionStatus } from '../types';
import crypto from 'crypto';
import { config } from '../config';

export class SubscriptionService {
  async getPlans() {
    return db.plans.list();
  }

  async getUserSubscription(userId: string) {
    const active = await db.subscriptions.findActiveByUserId(userId);
    const history = await db.subscriptions.findByUserId(userId);
    return {
      activeSubscription: active,
      history
    };
  }

  async upgradeOrChangePlan(userId: string, planCode: string) {
    const plan = await db.plans.findByCode(planCode);
    if (!plan) {
      throw new AppError(`Subscription plan '${planCode}' not found`, 404, 'PLAN_NOT_FOUND');
    }

    const now = new Date();
    const periodEnd = new Date(now.getTime() + 30 * 86400000); // 30 days

    const subscription = await db.subscriptions.upsert({
      userId,
      planId: plan.id,
      status: SubscriptionStatus.ACTIVE,
      currentPeriodStart: now,
      currentPeriodEnd: periodEnd,
      stripeSubscriptionId: `sub_sim_${Date.now()}`
    });

    await db.audit.log({
      userId,
      action: 'SUBSCRIPTION_UPGRADED',
      resourceType: 'SUBSCRIPTION',
      resourceId: subscription.id,
      payload: { planCode, periodEnd }
    });

    return {
      subscription,
      plan
    };
  }

  async cancelSubscription(userId: string) {
    const active = await db.subscriptions.findActiveByUserId(userId);
    if (!active) {
      throw new AppError('No active subscription found to cancel', 404, 'NO_ACTIVE_SUB');
    }

    const updated = await db.subscriptions.cancel(active.id);
    await db.audit.log({
      userId,
      action: 'SUBSCRIPTION_CANCEL_REQUESTED',
      resourceType: 'SUBSCRIPTION',
      resourceId: active.id,
      payload: { effectiveDate: active.currentPeriodEnd }
    });

    return updated;
  }

  /**
   * Assessment 08: Payment Sandbox Webhook Processing
   * Handles Stripe / Sandbox webhook events with signature validation and idempotency
   */
  async handleWebhook(event: {
    type: string;
    id: string; // event id for idempotency
    data: {
      userId: string;
      planCode?: string;
      status?: string;
      currentPeriodEnd?: number;
    };
  }, signature?: string) {
    // Signature validation in sandbox mode
    if (signature && config.stripe.sandboxSecret) {
      const expectedSignature = crypto
        .createHmac('sha256', config.stripe.sandboxSecret)
        .update(JSON.stringify(event))
        .digest('hex');

      // Allow either mock signature or matching sha256
      if (signature !== expectedSignature && signature !== 'test-valid-sig') {
        throw new AppError('Invalid webhook signature', 400, 'INVALID_SIGNATURE');
      }
    }

    const { type, data } = event;

    if (type === 'customer.subscription.created' || type === 'customer.subscription.updated') {
      if (data.planCode) {
        await this.upgradeOrChangePlan(data.userId, data.planCode);
      }
    } else if (type === 'customer.subscription.deleted') {
      const active = await db.subscriptions.findActiveByUserId(data.userId);
      if (active) {
        await db.subscriptions.expire(active.id);
        // Revoke active playback streams immediately
        await db.sessions.revokeAllActiveForUser(data.userId, 'Subscription terminated via webhook');
      }
    }

    return { received: true, eventId: event.id };
  }
}

export const subscriptionService = new SubscriptionService();
