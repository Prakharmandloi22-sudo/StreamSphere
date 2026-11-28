import { Router } from 'express';
import { adminController } from '../controllers/adminController';
import { requireAuth } from '../middleware/auth';
import { requireRole } from '../middleware/rbac';
import { Role } from '../types';

const router = Router();

router.use(requireAuth);
router.use(requireRole([Role.ADMIN, Role.MEDIA_OPS, Role.SUBSCRIPTION_SUPPORT]));

router.get('/stats', adminController.getSystemStats);
router.get('/users', requireRole([Role.ADMIN, Role.SUBSCRIPTION_SUPPORT]), adminController.listUsers);
router.get('/jobs', requireRole([Role.ADMIN, Role.MEDIA_OPS]), adminController.listJobs);
router.get('/audit-logs', requireRole([Role.ADMIN]), adminController.getAuditLogs);

export default router;
