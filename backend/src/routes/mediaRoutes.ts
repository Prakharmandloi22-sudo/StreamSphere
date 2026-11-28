import { Router } from 'express';
import { mediaController, registerAssetSchema } from '../controllers/mediaController';
import { requireAuth } from '../middleware/auth';
import { requireRole } from '../middleware/rbac';
import { validateBody } from '../middleware/validate';
import { Role } from '../types';

const router = Router();

router.post(
  '/assets',
  requireAuth,
  requireRole([Role.ADMIN, Role.CONTENT_EDITOR, Role.MEDIA_OPS]),
  validateBody(registerAssetSchema),
  mediaController.registerAsset
);

router.get(
  '/jobs/:jobId',
  requireAuth,
  requireRole([Role.ADMIN, Role.CONTENT_EDITOR, Role.MEDIA_OPS]),
  mediaController.getJob
);

router.post(
  '/jobs/:jobId/retry',
  requireAuth,
  requireRole([Role.ADMIN, Role.MEDIA_OPS]),
  mediaController.retryJob
);

export default router;
