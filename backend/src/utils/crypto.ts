import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { config } from '../config';

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateAccessToken(payload: Record<string, any>): string {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.accessExpiry as any
  });
}

export function generateRefreshToken(): string {
  return crypto.randomBytes(40).toString('hex');
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function verifyJwtToken<T = any>(token: string): T {
  return jwt.verify(token, config.jwt.secret) as T;
}

/**
 * Creates a cryptographically signed playback token (HMAC-SHA256)
 * Contains: userId, mediaItemId, deviceId, maxResolution, expiresAt, and signature.
 */
export function generateSignedPlaybackToken(params: {
  userId: string;
  mediaItemId: string;
  deviceId: string;
  sessionId: string;
  maxResolution: string;
  ttlSeconds?: number;
}): { token: string; expiresAt: Date } {
  const ttl = params.ttlSeconds || config.playback.tokenTtlSeconds;
  const expiresAt = new Date(Date.now() + ttl * 1000);
  const payloadData = `${params.sessionId}:${params.userId}:${params.mediaItemId}:${params.deviceId}:${params.maxResolution}:${expiresAt.getTime()}`;
  
  const hmac = crypto.createHmac('sha256', config.playback.signingKey);
  hmac.update(payloadData);
  const signature = hmac.digest('base64url');
  
  // Format: base64(payloadData).signature
  const encodedPayload = Buffer.from(payloadData).toString('base64url');
  const token = `${encodedPayload}.${signature}`;

  return { token, expiresAt };
}

/**
 * Verifies signed playback token and checks expiration and integrity
 */
export function verifySignedPlaybackToken(token: string): {
  valid: boolean;
  expired: boolean;
  reason?: string;
  payload?: {
    sessionId: string;
    userId: string;
    mediaItemId: string;
    deviceId: string;
    maxResolution: string;
    expiresAt: number;
  };
} {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) {
      return { valid: false, expired: false, reason: 'Malformed token structure' };
    }
    const [encodedPayload, signature] = parts;
    const payloadData = Buffer.from(encodedPayload, 'base64url').toString('utf-8');

    const hmac = crypto.createHmac('sha256', config.playback.signingKey);
    hmac.update(payloadData);
    const expectedSignature = hmac.digest('base64url');

    if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
      return { valid: false, expired: false, reason: 'Invalid cryptographic signature' };
    }

    const [sessionId, userId, mediaItemId, deviceId, maxResolution, expiresAtStr] = payloadData.split(':');
    const expiresAt = parseInt(expiresAtStr, 10);

    if (Date.now() > expiresAt) {
      return {
        valid: false,
        expired: true,
        reason: 'Playback token has expired',
        payload: { sessionId, userId, mediaItemId, deviceId, maxResolution, expiresAt }
      };
    }

    return {
      valid: true,
      expired: false,
      payload: { sessionId, userId, mediaItemId, deviceId, maxResolution, expiresAt }
    };
  } catch (err: any) {
    return { valid: false, expired: false, reason: `Verification error: ${err.message}` };
  }
}
