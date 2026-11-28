import crypto from 'crypto';
import { config } from '../../config';

export class PaymentSandbox {
  /**
   * Generates a signed mock Stripe webhook payload for testing and CI
   */
  generateWebhookEvent(type: string, userId: string, planCode?: string): {
    payload: any;
    signature: string;
  } {
    const payload = {
      id: `evt_mock_${crypto.randomBytes(12).toString('hex')}`,
      type,
      created: Math.floor(Date.now() / 1000),
      data: {
        userId,
        planCode,
        status: 'active'
      }
    };

    const signature = crypto
      .createHmac('sha256', config.stripe.sandboxSecret)
      .update(JSON.stringify(payload))
      .digest('hex');

    return { payload, signature };
  }
}

export const paymentSandbox = new PaymentSandbox();
