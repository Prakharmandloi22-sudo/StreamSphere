import { Router } from 'express';
import { progressController, recordProgressSchema } from '../controllers/progressController';
import { requireAuth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';

const router = Router();

router.get('/continue-watching', requireAuth, progressController.getContinueWatching);
router.post('/record', requireAuth, validateBody(recordProgressSchema), progressController.recordProgress);

export default router;
