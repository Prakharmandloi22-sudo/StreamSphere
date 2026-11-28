import crypto from 'crypto';
import { config } from '../../config';

export class CDNSigner {
  /**
   * Assessment 08: CDN Signed URL Generation
   * Generates time-limited, signed URLs for video assets
   */
  signUrl(assetPath: string, ttlSeconds = 300, ipAddress?: string): string {
    const expires = Math.floor(Date.now() / 1000) + ttlSeconds;
    const cleanPath = assetPath.startsWith('/') ? assetPath : `/${assetPath}`;
    
    // Policy statement
    const policyString = ipAddress
      ? `${cleanPath}:${expires}:${ipAddress}`
      : `${cleanPath}:${expires}`;

    const signature = crypto
      .createHmac('sha256', config.playback.signingKey)
      .update(policyString)
      .digest('hex');

    const separator = cleanPath.includes('?') ? '&' : '?';
    return `${config.storage.cdnBaseUrl}${cleanPath}${separator}Expires=${expires}&Signature=${signature}`;
  }

  verifySignature(urlOrQuery: { path: string; expires: number; signature: string; ipAddress?: string }): boolean {
    if (Date.now() / 1000 > urlOrQuery.expires) {
      return false; // Expired
    }

    const cleanPath = urlOrQuery.path.startsWith('/') ? urlOrQuery.path : `/${urlOrQuery.path}`;
    const policyString = urlOrQuery.ipAddress
      ? `${cleanPath}:${urlOrQuery.expires}:${urlOrQuery.ipAddress}`
      : `${cleanPath}:${urlOrQuery.expires}`;

    const expectedSignature = crypto
      .createHmac('sha256', config.playback.signingKey)
      .update(policyString)
      .digest('hex');

    return crypto.timingSafeEqual(Buffer.from(urlOrQuery.signature), Buffer.from(expectedSignature));
  }
}

export const cdnSigner = new CDNSigner();
