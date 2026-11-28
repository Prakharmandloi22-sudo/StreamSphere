import { db } from './database';
import { generateSignedPlaybackToken, verifySignedPlaybackToken } from '../utils/crypto';
import { AppError } from '../utils/response';
import { ContentTier, SessionStatus, SubscriptionStatus } from '../types';

export interface AuthorizePlaybackResult {
  sessionId: string;
  playbackToken: string;
  expiresAt: Date;
  streamUrl: string;
  maxResolution: string;
  availableQualities: string[];
  resumePositionSeconds: number;
}

export class PlaybackEngine {
  /**
   * Resolves whether a user's subscription tier satisfies the content requirement
   */
  public verifyContentTierEntitlement(contentTier: ContentTier, userSub: any): boolean {
    if (contentTier === ContentTier.FREE) {
      return true;
    }

    if (!userSub || userSub.status !== SubscriptionStatus.ACTIVE) {
      return false;
    }

    const now = new Date();
    if (userSub.currentPeriodEnd < now) {
      return false;
    }

    const planCode = userSub.plan.code.toLowerCase();
    if (contentTier === ContentTier.BASIC) {
      return ['basic', 'standard', 'premium'].includes(planCode);
    }
    if (contentTier === ContentTier.STANDARD) {
      return ['standard', 'premium'].includes(planCode);
    }
    if (contentTier === ContentTier.PREMIUM) {
      return planCode === 'premium';
    }

    return false;
  }

  /**
   * Assessment 04, 07 & Capstone:
   * Authorizes a playback session, enforcing:
   * 1. Active subscription entitlement
   * 2. Concurrent stream limit per plan tier
   * 3. Signed, short-lived playback URL/token
   * 4. Device registration
   */
  async authorizePlayback(params: {
    userId: string;
    mediaItemId: string;
    deviceId: string;
    deviceName?: string;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<AuthorizePlaybackResult> {
    const { userId, mediaItemId, deviceId, ipAddress } = params;

    // 1. Fetch Media Item
    const media = await db.media.findById(mediaItemId);
    if (!media) {
      throw new AppError('Media item not found', 404, 'MEDIA_NOT_FOUND');
    }

    // 2. Check Subscription & Entitlements
    const activeSub = await db.subscriptions.findActiveByUserId(userId);
    const userSubs = await db.subscriptions.findByUserId(userId);
    const latestSub = userSubs.length > 0 ? userSubs[0] : null;

    const isEntitled = this.verifyContentTierEntitlement(media.contentTier, activeSub);

    if (!isEntitled) {
      if (latestSub && (latestSub.status === SubscriptionStatus.EXPIRED || (latestSub.currentPeriodEnd && latestSub.currentPeriodEnd < new Date()))) {
        throw new AppError(
          'Your subscription has expired. Please renew your subscription to access this content.',
          403,
          'SUBSCRIPTION_EXPIRED',
          { expiryDate: latestSub.currentPeriodEnd }
        );
      }

      if (!activeSub) {
        throw new AppError(
          `Content requires a paid subscription. Content Tier: ${media.contentTier}`,
          403,
          'SUBSCRIPTION_REQUIRED',
          { contentTier: media.contentTier }
        );
      }
      throw new AppError(
        `Your plan '${activeSub.plan.name}' is not entitled to stream ${media.contentTier} tier content. Upgrade to continue.`,
        403,
        'UPGRADE_REQUIRED',
        { requiredTier: media.contentTier, currentPlan: activeSub.plan.code }
      );
    }

    // 3. Register / touch device
    const device = await db.devices.registerOrTouch({
      userId,
      deviceId,
      deviceName: params.deviceName || 'Web Browser',
      ipAddress,
      userAgent: params.userAgent
    });

    // 4. Check Concurrent Streams Limit
    const maxAllowedStreams = activeSub ? activeSub.plan.maxConcurrentStreams : 1;
    const activeSessions = await db.sessions.getActiveSessionsForUser(userId);

    // Filter out existing session on the exact same device (resume or restart allowed)
    const otherActiveSessions = activeSessions.filter(s => s.deviceId !== device.id);

    if (otherActiveSessions.length >= maxAllowedStreams) {
      throw new AppError(
        `Concurrent stream limit exceeded. Your plan allows ${maxAllowedStreams} concurrent stream(s). Please stop watching on another device.`,
        429,
        'CONCURRENT_LIMIT_EXCEEDED',
        { maxAllowedStreams, activeCount: otherActiveSessions.length }
      );
    }

    // 5. Determine maximum resolution allowed
    const maxResolution = activeSub ? activeSub.plan.maxResolution : '480p';

    // 6. Generate signed playback token with short TTL (5 minutes)
    const sessionId = `ses_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    const { token: signedToken, expiresAt } = generateSignedPlaybackToken({
      userId,
      mediaItemId,
      deviceId: device.id,
      sessionId,
      maxResolution,
      ttlSeconds: 300
    });

    // 7. Store session in database
    await db.sessions.create({
      sessionToken: signedToken,
      userId,
      mediaItemId,
      deviceId: device.id,
      maxResolutionAllowed: maxResolution,
      ipAddress,
      status: SessionStatus.ACTIVE,
      currentPositionSeconds: 0,
      expiresAt
    });

    // 8. Fetch last saved viewing progress (for seamless resume)
    const progress = await db.progress.getByUserAndMedia(userId, mediaItemId);
    const resumePositionSeconds = progress ? progress.lastPositionSeconds : 0;

    // 9. Build stream URL with signed token
    const streamUrl = `/cdn/stream/${media.id}/master.m3u8?token=${encodeURIComponent(signedToken)}`;
    const availableQualities = media.renditions.map(r => r.quality);

    // Audit log
    await db.audit.log({
      userId,
      action: 'PLAYBACK_AUTHORIZED',
      resourceType: 'MEDIA_ITEM',
      resourceId: media.id,
      payload: { sessionId, deviceId, maxResolution, streamTier: media.contentTier },
      ipAddress
    });

    return {
      sessionId,
      playbackToken: signedToken,
      expiresAt,
      streamUrl,
      maxResolution,
      availableQualities,
      resumePositionSeconds
    };
  }

  /**
   * Heartbeat progress synchronization and dynamic entitlement verification.
   * Assessment 07 & Domain-Specific Capstone Challenge:
   * If user's subscription expires or gets cancelled mid-stream,
   * heartbeat immediately detects this, REVOKES the session, and aborts playback!
   */
  async processHeartbeat(params: {
    sessionToken: string;
    positionSeconds: number;
    durationSeconds: number;
    userId: string;
  }): Promise<{ status: SessionStatus; canContinue: boolean; message?: string }> {
    const { sessionToken, positionSeconds, durationSeconds, userId } = params;

    // 1. Verify cryptographic token integrity and expiry
    const verification = verifySignedPlaybackToken(sessionToken);
    if (!verification.valid) {
      return {
        status: SessionStatus.EXPIRED,
        canContinue: false,
        message: verification.reason || 'Playback token verification failed'
      };
    }

    // 2. Fetch session from store
    const session = await db.sessions.findByToken(sessionToken);
    if (!session) {
      return {
        status: SessionStatus.REVOKED,
        canContinue: false,
        message: 'Playback session no longer exists'
      };
    }

    if (session.status !== SessionStatus.ACTIVE) {
      return {
        status: session.status,
        canContinue: false,
        message: `Playback terminated: ${session.revocationReason || session.status}`
      };
    }

    // 3. CAPSTONE CHECK: Dynamic Server-Side Subscription Check
    const media = await db.media.findById(session.mediaItemId);
    if (media && media.contentTier !== ContentTier.FREE) {
      const activeSub = await db.subscriptions.findActiveByUserId(userId);
      const isStillEntitled = this.verifyContentTierEntitlement(media.contentTier, activeSub);

      if (!isStillEntitled) {
        // Instant server-side revocation on subscription expiry mid-playback
        await db.sessions.revoke(session.id, 'Subscription expired or invalidated mid-playback');
        return {
          status: SessionStatus.REVOKED,
          canContinue: false,
          message: 'Your subscription is no longer active. Playback has been stopped.'
        };
      }
    }

    // 4. Update session heartbeat & extend TTL
    await db.sessions.updateHeartbeat(session.id, positionSeconds, 300);

    // 5. Synchronize viewing progress in database
    await db.progress.record({
      userId,
      mediaItemId: session.mediaItemId,
      positionSeconds,
      durationSeconds: durationSeconds || (media ? media.durationSeconds : 0)
    });

    return {
      status: SessionStatus.ACTIVE,
      canContinue: true
    };
  }

  /**
   * Terminate active playback session explicitly (e.g. user leaves video player)
   */
  async terminateSession(sessionToken: string): Promise<boolean> {
    const session = await db.sessions.findByToken(sessionToken);
    if (!session) return false;
    await db.sessions.revoke(session.id, 'User terminated playback');
    return true;
  }
}

export const playbackEngine = new PlaybackEngine();
