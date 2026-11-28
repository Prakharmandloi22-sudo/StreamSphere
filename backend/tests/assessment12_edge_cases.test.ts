import request from 'supertest';
import app from '../src/app';
import { inMemoryDB } from '../src/services/database';
import { generateSignedPlaybackToken, verifySignedPlaybackToken } from '../src/utils/crypto';

describe('Assessment 12: Mandatory Streaming Edge Cases & Failure Paths', () => {
  let viewerToken: string;
  let expiredToken: string;
  let adminToken: string;

  beforeEach(async () => {
    inMemoryDB.reset();

    const viewerLogin = await request(app).post('/api/v1/auth/login').send({ email: 'viewer@streamsphere.tv', password: 'Password123!' });
    viewerToken = viewerLogin.body.data.accessToken;

    const expiredLogin = await request(app).post('/api/v1/auth/login').send({ email: 'expired@streamsphere.tv', password: 'Password123!' });
    expiredToken = expiredLogin.body.data.accessToken;

    const adminLogin = await request(app).post('/api/v1/auth/login').send({ email: 'admin@streamsphere.tv', password: 'Password123!' });
    adminToken = adminLogin.body.data.accessToken;
  });

  // Edge Case 1: Expired Subscription
  it('Edge Case 1 [Expired Subscription]: Rejects authorization and returns clear recovery guidance', async () => {
    const res = await request(app)
      .post('/api/v1/playback/authorize')
      .set('Authorization', `Bearer ${expiredToken}`)
      .send({ mediaItemId: 'med-interstellar-odyssey' });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('SUBSCRIPTION_EXPIRED');
    expect(res.body.error.message).toContain('Please renew your subscription');
  });

  // Edge Case 2: Token Replay / Expired Playback Token
  it('Edge Case 2 [Token Replay & Expiry]: Rejects replaying expired or expired TTL token', async () => {
    // Generate an already expired token (TTL -10 seconds)
    const { token: expiredPlaybackToken } = generateSignedPlaybackToken({
      userId: 'usr-viewer-01',
      mediaItemId: 'med-interstellar-odyssey',
      deviceId: 'device-test',
      sessionId: 'ses_expired_replay',
      maxResolution: '1080p',
      ttlSeconds: -10
    });

    const res = await request(app)
      .get(`/cdn/stream/med-interstellar-odyssey/master.m3u8?token=${encodeURIComponent(expiredPlaybackToken)}`);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('TOKEN_EXPIRED');
  });

  // Edge Case 3: Concurrent Devices Limit Exceeded
  it('Edge Case 3 [Concurrent Screen Boundaries]: Enforces plan concurrency and rejects excessive streams', async () => {
    // Stream 1
    const s1 = await request(app)
      .post('/api/v1/playback/authorize')
      .set('Authorization', `Bearer ${viewerToken}`)
      .send({ mediaItemId: 'med-interstellar-odyssey', deviceId: 'device-screen-A' });
    expect(s1.status).toBe(200);

    // Stream 2
    const s2 = await request(app)
      .post('/api/v1/playback/authorize')
      .set('Authorization', `Bearer ${viewerToken}`)
      .send({ mediaItemId: 'med-interstellar-odyssey', deviceId: 'device-screen-B' });
    expect(s2.status).toBe(200);

    // Stream 3 (Standard plan permits 2 concurrent screens)
    const s3 = await request(app)
      .post('/api/v1/playback/authorize')
      .set('Authorization', `Bearer ${viewerToken}`)
      .send({ mediaItemId: 'med-interstellar-odyssey', deviceId: 'device-screen-C' });

    expect(s3.status).toBe(429);
    expect(s3.body.error.code).toBe('CONCURRENT_LIMIT_EXCEEDED');
  });

  // Edge Case 4: Duplicate Processing Job Idempotency
  it('Edge Case 4 [Duplicate Job Idempotency]: Re-queuing identical idempotency key returns existing job without duplicate work', async () => {
    const idempotencyKey = 'idem_key_unique_upload_999';

    // First asset registration
    const res1 = await request(app)
      .post('/api/v1/media/assets')
      .set('Authorization', `Bearer ${adminToken}`)
      .set('idempotency-key', idempotencyKey)
      .send({
        mediaItemId: 'med-interstellar-odyssey',
        originalFilename: 'master_tape.mov',
        storagePath: '/raw/master_tape.mov',
        fileSizeBytes: 12000000000,
        mimeType: 'video/quicktime'
      });
    expect(res1.status).toBe(201);
    expect(res1.body.data.isDuplicate).toBe(false);

    // Duplicate call with same idempotency key
    const res2 = await request(app)
      .post('/api/v1/media/assets')
      .set('Authorization', `Bearer ${adminToken}`)
      .set('idempotency-key', idempotencyKey)
      .send({
        mediaItemId: 'med-interstellar-odyssey',
        originalFilename: 'master_tape.mov',
        storagePath: '/raw/master_tape.mov',
        fileSizeBytes: 12000000000,
        mimeType: 'video/quicktime'
      });

    expect(res2.status).toBe(200);
    expect(res2.body.data.isDuplicate).toBe(true);
    expect(res2.body.data.job.id).toBe(res1.body.data.job.id);
  });

  // Edge Case 5: Progress Sync Accuracy
  it('Edge Case 5 [Progress Sync Accuracy]: Accurately updates resume position and auto-marks completion when > 90%', async () => {
    // 50% progress
    const res1 = await request(app)
      .post('/api/v1/progress/record')
      .set('Authorization', `Bearer ${viewerToken}`)
      .send({
        mediaItemId: 'med-interstellar-odyssey',
        positionSeconds: 3710,
        durationSeconds: 7420
      });
    expect(res1.status).toBe(200);
    expect(res1.body.data.completionPercentage).toBe(50);
    expect(res1.body.data.completed).toBe(false);

    // 95% progress -> should auto complete
    const res2 = await request(app)
      .post('/api/v1/progress/record')
      .set('Authorization', `Bearer ${viewerToken}`)
      .send({
        mediaItemId: 'med-interstellar-odyssey',
        positionSeconds: 7100,
        durationSeconds: 7420
      });
    expect(res2.status).toBe(200);
    expect(res2.body.data.completed).toBe(true);
  });

  // Edge Case 6: Content Permission Boundaries
  it('Edge Case 6 [Role Boundaries]: Strictly prevents unauthorized role modifications', async () => {
    // Viewer trying to access admin stats
    const resViewer = await request(app)
      .get('/api/v1/admin/stats')
      .set('Authorization', `Bearer ${viewerToken}`);
    expect(resViewer.status).toBe(403);

    // Admin accessing admin stats
    const resAdmin = await request(app)
      .get('/api/v1/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(resAdmin.status).toBe(200);
  });
});
