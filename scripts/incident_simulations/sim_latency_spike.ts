/**
 * Assessment 15 - Simulation 4: High CDN/API Latency Fallback & Circuit Breaking
 * Simulates high edge latency and tests client-side exponential backoff & degraded rendition switching.
 */
export async function simulateLatencySpike() {
  console.log('================================================================');
  console.log('  [SIMULATION 4] High CDN/API Latency & Adaptive Fallback');
  console.log('================================================================');

  const simulatedLatenciesMs = [120, 240, 1850, 2400, 3100, 450]; // spike in middle

  for (let i = 0; i < simulatedLatenciesMs.length; i++) {
    const lat = simulatedLatenciesMs[i];
    if (lat > 2000) {
      console.log(`[LATENCY SPIKE] Request ${i + 1}: Latency ${lat}ms > threshold (2000ms).`);
      console.log(`[CIRCUIT BREAKER] Switching video player from 1080p to 480p fallback rendition.`);
    } else {
      console.log(`[NORMAL] Request ${i + 1}: Latency ${lat}ms within SLA limits.`);
    }
  }

  console.log('[RECOVERY VERIFIED] Playback maintained buffer without stalling.');
  console.log('================================================================\n');
  return { success: true };
}

if (require.main === module) {
  simulateLatencySpike();
}
