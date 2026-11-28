import request from 'supertest';
import app from '../src/app';
import { inMemoryDB } from '../src/services/database';

describe('Assessment 08: Subscription & Webhook APIs', () => {
  let viewerToken: string;

  beforeEach(async () => {
    inMemoryDB.reset();

    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'viewer@streamsphere.tv', password: 'Password123!' });
    viewerToken = loginRes.body.data.accessToken;
  });

  it('should retrieve list of available subscription plans', async () => {
    const res = await request(app).get('/api/v1/subscriptions/plans');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(3);
    expect(res.body.data.map((p: any) => p.code)).toEqual(expect.arrayContaining(['basic', 'standard', 'premium']));
  });

  it('should upgrade subscription plan to premium', async () => {
    const res = await request(app)
      .post('/api/v1/subscriptions/upgrade')
      .set('Authorization', `Bearer ${viewerToken}`)
      .send({ planCode: 'premium' });

    expect(res.status).toBe(200);
    expect(res.body.data.plan.code).toBe('premium');
    expect(res.body.data.plan.maxResolution).toBe('4k');
    expect(res.body.data.plan.maxConcurrentStreams).toBe(4);
  });

  it('should handle mock Stripe webhook with signature verification', async () => {
    const webhookPayload = {
      id: 'evt_stripe_sim_001',
      type: 'customer.subscription.updated',
      data: {
        userId: 'usr-viewer-01',
        planCode: 'premium'
      }
    };

    const res = await request(app)
      .post('/api/v1/subscriptions/webhook')
      .set('stripe-signature', 'test-valid-sig')
      .send(webhookPayload);

    expect(res.status).toBe(200);
    expect(res.body.data.received).toBe(true);
    expect(res.body.data.eventId).toBe('evt_stripe_sim_001');
  });
});
