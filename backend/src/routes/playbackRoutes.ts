import { Router } from 'express';
import { playbackController, authorizePlaybackSchema, heartbeatSchema } from '../controllers/playbackController';
import { requireAuth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';

const router = Router();

// Playback authorization (checks entitlement, device concurrency, produces signed short-lived token)
router.post('/authorize', requireAuth, validateBody(authorizePlaybackSchema), playbackController.authorize);

// Heartbeat progress synchronization & mid-stream entitlement check
router.post('/heartbeat', requireAuth, validateBody(heartbeatSchema), playbackController.heartbeat);

// Session termination
router.post('/terminate', requireAuth, playbackController.terminate);

export default router;
