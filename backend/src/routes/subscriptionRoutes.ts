import { Router } from 'express';
import { subscriptionController, upgradePlanSchema } from '../controllers/subscriptionController';
import { requireAuth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';

const router = Router();

router.get('/plans', subscriptionController.getPlans);
router.get('/my-subscription', requireAuth, subscriptionController.getMySubscription);
router.post('/upgrade', requireAuth, validateBody(upgradePlanSchema), subscriptionController.upgradePlan);
router.post('/cancel', requireAuth, subscriptionController.cancelSubscription);
router.post('/webhook', subscriptionController.webhook);

export default router;
