import { Router } from 'express';
import { catalogController, createMediaSchema } from '../controllers/catalogController';
import { requireAuth, optionalAuth } from '../middleware/auth';
import { requireRole } from '../middleware/rbac';
import { validateBody } from '../middleware/validate';
import { Role } from '../types';

const router = Router();

router.get('/', optionalAuth, catalogController.getCatalog);
router.get('/featured', catalogController.getFeatured);
router.get('/:idOrSlug', optionalAuth, catalogController.getByIdOrSlug);

// Content Editor & Admin Operations
router.post(
  '/',
  requireAuth,
  requireRole([Role.ADMIN, Role.CONTENT_EDITOR]),
  validateBody(createMediaSchema),
  catalogController.createMediaItem
);

router.put(
  '/:id',
  requireAuth,
  requireRole([Role.ADMIN, Role.CONTENT_EDITOR]),
  catalogController.updateMediaItem
);

router.delete(
  '/:id',
  requireAuth,
  requireRole([Role.ADMIN, Role.CONTENT_EDITOR]),
  catalogController.deleteMediaItem
);

export default router;
