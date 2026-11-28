import { playbackEngine } from '../../backend/src/services/playbackEngine';
import { inMemoryDB } from '../../backend/src/services/database';
import { SubscriptionStatus } from '../../backend/src/types';

/**
 * Assessment 15 - Simulation 3 & Capstone Challenge:
 * Instant Mid-Stream Revocation on Subscription Expiry
 */
export async function simulateEntitlementMismatch() {
  console.log('================================================================');
  console.log('  [SIMULATION 3 & CAPSTONE] Mid-Stream Entitlement Cutoff');
  console.log('================================================================');

  inMemoryDB.reset();

  // 1. Start playback under active subscription
  const auth = await playbackEngine.authorizePlayback({
    userId: 'usr-viewer-01',
    mediaItemId: 'med-interstellar-odyssey',
    deviceId: 'device-test-screen'
  });
  console.log(`[INITIAL STATE] Active subscriber authorized with token.`);

  // 2. Valid heartbeat passes
  const hb1 = await playbackEngine.processHeartbeat({
    sessionToken: auth.playbackToken,
    positionSeconds: 15,
    durationSeconds: 7420,
    userId: 'usr-viewer-01'
  });
  console.log(`[HEARTBEAT 1] Stream healthy: canContinue = ${hb1.canContinue}`);

  // 3. Mid-stream subscription expires or is terminated via billing webhook
  console.log('[INCIDENT] Subscription expired / terminated mid-stream in database!');
  const sub = inMemoryDB.subscriptions.find(s => s.userId === 'usr-viewer-01');
  if (sub) {
    sub.status = SubscriptionStatus.EXPIRED;
    sub.currentPeriodEnd = new Date(Date.now() - 60000); // 1 minute ago
  }

  // 4. Next heartbeat checks server-side entitlement
  console.log('[RUNBOOK ACTION] Next client heartbeat received by server...');
  const hb2 = await playbackEngine.processHeartbeat({
    sessionToken: auth.playbackToken,
    positionSeconds: 30,
    durationSeconds: 7420,
    userId: 'usr-viewer-01'
  });

  console.log(`[REVOCATION VERIFIED] canContinue: ${hb2.canContinue}`);
  console.log(`Status: ${hb2.status}`);
  console.log(`Message: "${hb2.message}"`);
  console.log('================================================================\n');

  return { success: !hb2.canContinue };
}

if (require.main === module) {
  simulateEntitlementMismatch();
}
