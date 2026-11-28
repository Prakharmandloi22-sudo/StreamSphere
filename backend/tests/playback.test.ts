import request from 'supertest';
import app from '../src/app';
import { inMemoryDB } from '../src/services/database';
import { verifySignedPlaybackToken } from '../src/utils/crypto';

describe('Assessment 04, 07 & Capstone: Playback Engine, Entitlements & Security', () => {
  let activeViewerToken: string;
  let expiredViewerToken: string;
  const interstellarId = 'med-interstellar-odyssey'; // Standard Tier
  const neonPulseId = 'med-neon-pulse'; // Premium Tier
  const freeOceanId = 'med-free-nature-wonders'; // Free Tier

  beforeEach(async () => {
    inMemoryDB.reset();

    const activeLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'viewer@streamsphere.tv', password: 'Password123!' });
    activeViewerToken = activeLogin.body.data.accessToken;

    const expiredLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'expired@streamsphere.tv', password: 'Password123!' });
    expiredViewerToken = expiredLogin.body.data.accessToken;
  });

  it('should allow active subscriber to authorize playback and receive cryptographically signed token', async () => {
    const res = await request(app)
      .post('/api/v1/playback/authorize')
      .set('Authorization', `Bearer ${activeViewerToken}`)
      .send({
        mediaItemId: interstellarId,
        deviceId: 'device-macbook-livingroom'
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.playbackToken).toBeDefined();
    expect(res.body.data.streamUrl).toContain('/cdn/stream/');
    expect(res.body.data.maxResolution).toBe('1080p');

    // Verify cryptographic integrity
    const tokenVerification = verifySignedPlaybackToken(res.body.data.playbackToken);
    expect(tokenVerification.valid).toBe(true);
    expect(tokenVerification.payload?.mediaItemId).toBe(interstellarId);
  });

  it('CAPSTONE CHECK: should reject expired subscriber from accessing standard content with 403', async () => {
    const res = await request(app)
      .post('/api/v1/playback/authorize')
      .set('Authorization', `Bearer ${expiredViewerToken}`)
      .send({
        mediaItemId: interstellarId,
        deviceId: 'device-tablet'
      });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('SUBSCRIPTION_EXPIRED');
  });

  it('should reject when plan tier is lower than content tier (Standard plan accessing Premium content)', async () => {
    const res = await request(app)
      .post('/api/v1/playback/authorize')
      .set('Authorization', `Bearer ${activeViewerToken}`)
      .send({
        mediaItemId: neonPulseId, // Requires Premium tier
        deviceId: 'device-tablet'
      });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('UPGRADE_REQUIRED');
  });

  it('should allow expired subscriber or non-subscriber to stream FREE tier content', async () => {
    const res = await request(app)
      .post('/api/v1/playback/authorize')
      .set('Authorization', `Bearer ${expiredViewerToken}`)
      .send({
        mediaItemId: freeOceanId,
        deviceId: 'device-phone'
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('should enforce concurrent stream limits (Standard plan allows max 2 concurrent screens)', async () => {
    // Screen 1: OK
    const session1 = await request(app)
      .post('/api/v1/playback/authorize')
      .set('Authorization', `Bearer ${activeViewerToken}`)
      .send({ mediaItemId: interstellarId, deviceId: 'screen-living-room' });
    expect(session1.status).toBe(200);

    // Screen 2: OK
    const session2 = await request(app)
      .post('/api/v1/playback/authorize')
      .set('Authorization', `Bearer ${activeViewerToken}`)
      .send({ mediaItemId: interstellarId, deviceId: 'screen-bedroom' });
    expect(session2.status).toBe(200);

    // Screen 3: Must be rejected with 429 CONCURRENT_LIMIT_EXCEEDED
    const session3 = await request(app)
      .post('/api/v1/playback/authorize')
      .set('Authorization', `Bearer ${activeViewerToken}`)
      .send({ mediaItemId: interstellarId, deviceId: 'screen-tablet-guest' });

    expect(session3.status).toBe(429);
    expect(session3.body.error.code).toBe('CONCURRENT_LIMIT_EXCEEDED');
  });

  it('CAPSTONE CHECK: should immediately revoke mid-playback session via heartbeat if subscription is cancelled/expired', async () => {
    // 1. Authorize session when subscription is active
    const authRes = await request(app)
      .post('/api/v1/playback/authorize')
      .set('Authorization', `Bearer ${activeViewerToken}`)
      .send({ mediaItemId: interstellarId, deviceId: 'screen-laptop' });
    const token = authRes.body.data.playbackToken;

    // 2. Initial heartbeat: passes
    const hb1 = await request(app)
      .post('/api/v1/playback/heartbeat')
      .set('Authorization', `Bearer ${activeViewerToken}`)
      .send({
        sessionToken: token,
        positionSeconds: 120,
        durationSeconds: 7420
      });
    expect(hb1.status).toBe(200);
    expect(hb1.body.data.canContinue).toBe(true);

    // 3. Simulate mid-stream subscription cancellation / expiration
    const userSub = inMemoryDB.subscriptions.find(s => s.userId === 'usr-viewer-01');
    if (userSub) {
      userSub.status = inMemoryDB.subscriptions.length ? 'EXPIRED' as any : 'EXPIRED' as any;
      userSub.currentPeriodEnd = new Date(Date.now() - 1000);
    }

    // 4. Next heartbeat: Server-side check discovers subscription is no longer active!
    const hb2 = await request(app)
      .post('/api/v1/playback/heartbeat')
      .set('Authorization', `Bearer ${activeViewerToken}`)
      .send({
        sessionToken: token,
        positionSeconds: 150,
        durationSeconds: 7420
      });

    expect(hb2.status).toBe(403);
    expect(hb2.body.error.code).toBe('PLAYBACK_TERMINATED');
    expect(hb2.body.data.canContinue).toBe(false);
  });

  it('should reject tampered or expired tokens at CDN stream endpoint', async () => {
    // No token
    const resNoToken = await request(app).get('/cdn/stream/med-interstellar-odyssey/master.m3u8');
    expect(resNoToken.status).toBe(403);

    // Tampered token
    const resTampered = await request(app).get('/cdn/stream/med-interstellar-odyssey/master.m3u8?token=tampered.signature');
    expect(resTampered.status).toBe(403);
  });
});
