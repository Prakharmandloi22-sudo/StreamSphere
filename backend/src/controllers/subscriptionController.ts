import { Request, Response, NextFunction } from 'express';
import { subscriptionService } from '../services/subscriptionService';
import { sendSuccess } from '../utils/response';
import { z } from 'zod';

export const upgradePlanSchema = z.object({
  planCode: z.string().min(1)
});

export class SubscriptionController {
  async getPlans(req: Request, res: Response, next: NextFunction) {
    try {
      const plans = await subscriptionService.getPlans();
      return sendSuccess(res, plans);
    } catch (err) {
      next(err);
    }
  }

  async getMySubscription(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await subscriptionService.getUserSubscription(req.user!.id);
      return sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  async upgradePlan(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await subscriptionService.upgradeOrChangePlan(req.user!.id, req.body.planCode);
      return sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  async cancelSubscription(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await subscriptionService.cancelSubscription(req.user!.id);
      return sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  async webhook(req: Request, res: Response, next: NextFunction) {
    try {
      const signature = req.headers['stripe-signature'] as string;
      const result = await subscriptionService.handleWebhook(req.body, signature);
      return sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }
}

export const subscriptionController = new SubscriptionController();
