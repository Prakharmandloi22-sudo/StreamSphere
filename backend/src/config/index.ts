import dotenv from 'dotenv';
dotenv.config();

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),
  databaseUrl: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/streamsphere?schema=public',
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  jwt: {
    secret: process.env.JWT_SECRET || 'streamsphere-super-secure-jwt-secret-key-32chars-min!',
    accessExpiry: process.env.JWT_ACCESS_EXPIRY || '15m',
    refreshExpiry: process.env.JWT_REFRESH_EXPIRY || '7d'
  },
  playback: {
    signingKey: process.env.PLAYBACK_SIGNING_KEY || 'streamsphere-playback-hmac-sha256-secret-key!',
    tokenTtlSeconds: parseInt(process.env.PLAYBACK_TOKEN_TTL_SECONDS || '300', 10), // 5 minutes
    heartbeatIntervalSeconds: 30,
    sessionInactivityTimeoutSeconds: 90
  },
  storage: {
    driver: process.env.STORAGE_DRIVER || 'local',
    localRoot: process.env.STORAGE_LOCAL_ROOT || './uploads',
    publicUrl: process.env.STORAGE_PUBLIC_URL || 'http://localhost:5000/media',
    cdnBaseUrl: process.env.CDN_BASE_URL || 'http://localhost:5000/cdn'
  },
  mediaServiceUrl: process.env.MEDIA_SERVICE_URL || 'http://localhost:8000',
  stripe: {
    sandboxSecret: process.env.STRIPE_SANDBOX_SECRET || 'whsec_streamsphere_sandbox_webhook_secret_key',
    mockEnabled: process.env.MOCK_PAYMENT_ENABLED !== 'false'
  },
  cors: {
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : ['http://localhost:3000', 'http://127.0.0.1:3000']
  }
};
