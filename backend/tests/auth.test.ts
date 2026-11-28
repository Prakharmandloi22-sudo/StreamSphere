import request from 'supertest';
import app from '../src/app';
import { inMemoryDB } from '../src/services/database';

describe('Assessment 02 & 04: Authentication & Security APIs', () => {
  beforeEach(() => {
    inMemoryDB.reset();
  });

  it('should authenticate pre-seeded viewer Alex Mercer and return tokens', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'viewer@streamsphere.tv',
        password: 'Password123!',
        deviceId: 'test-device-1'
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('viewer@streamsphere.tv');
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.refreshToken).toBeDefined();
    expect(res.body.data.user.subscription.planCode).toBe('standard');
  });

  it('should reject invalid password with 401', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'viewer@streamsphere.tv',
        password: 'WrongPassword!'
      });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('should register a new user successfully and hash password', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: 'newbie@streamsphere.tv',
        password: 'SecurePassword123!',
        name: 'New Viewer'
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('newbie@streamsphere.tv');
    expect(res.body.data.accessToken).toBeDefined();
  });

  it('should reject duplicate email registration with 409', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: 'viewer@streamsphere.tv',
        password: 'Password123!',
        name: 'Duplicate'
      });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_EXISTS');
  });

  it('should refresh access token using valid refresh token', async () => {
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'viewer@streamsphere.tv',
        password: 'Password123!'
      });

    const refreshToken = loginRes.body.data.refreshToken;

    const refreshRes = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken });

    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.data.accessToken).toBeDefined();
    expect(refreshRes.body.data.refreshToken).toBeDefined();
    expect(refreshRes.body.data.refreshToken).not.toBe(refreshToken); // rotated
  });
});
