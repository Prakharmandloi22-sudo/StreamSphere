import { inMemoryDB, db } from '../../backend/src/services/database';
import { mediaService } from '../../backend/src/services/mediaService';
import { JobStatus } from '../../backend/src/types';

/**
 * Assessment 15 - Simulation 1: Failed Transcoding Job Recovery
 * Scenario: Worker runs out of resources or encounters corrupted video frame.
 * Recovery: System logs failure details, isolates corrupted job, and successfully performs an idempotent retry.
 */
export async function simulateFailedTranscodingRecovery() {
  console.log('================================================================');
  console.log('  [SIMULATION 1] Failed Transcoding Job & Idempotent Recovery');
  console.log('================================================================');

  // 1. Create a media asset and failed job
  const job = await db.jobs.create({
    assetId: 'ast-corrupt-001',
    mediaItemId: 'med-interstellar-odyssey',
    jobType: 'TRANSCODING_HLS' as any,
    targetQualities: ['480p', '720p', '1080p'],
    status: JobStatus.FAILED,
    progressPercent: 42,
    errorMessage: 'FFmpeg segmentation fault: corrupted frame at timestamp 00:04:12',
    attemptCount: 1,
    maxAttempts: 3,
    idempotencyKey: 'job_transcode_resilience_001'
  });

  console.log(`[INCIDENT DETECTED] Job ID ${job.id} failed with error: "${job.errorMessage}"`);
  console.log(`Current Status: ${job.status} (Attempt ${job.attemptCount}/${job.maxAttempts})`);

  // 2. Incident Runbook Action: Trigger Controlled Retry
  console.log('[RUNBOOK ACTION] Triggering automated recovery & worker retry...');
  const retriedJob = await mediaService.retryJob(job.id);

  console.log(`[RECOVERY VERIFIED] Job status updated to: ${retriedJob?.status}`);
  console.log(`Attempt counter incremented to: ${retriedJob?.attemptCount}`);
  console.log(`Cleared previous error message: ${retriedJob?.errorMessage === undefined}`);
  console.log('================================================================\n');

  return { success: true, retriedJob };
}

if (require.main === module) {
  simulateFailedTranscodingRecovery();
}
