import { Router } from 'express';
import { playlistController, createPlaylistSchema, playlistItemSchema } from '../controllers/playlistController';
import { requireAuth, optionalAuth } from '../middleware/auth';
import { validateBody } from '../middleware/validate';

const router = Router();

router.get('/', requireAuth, playlistController.getMyPlaylists);
router.post('/', requireAuth, validateBody(createPlaylistSchema), playlistController.create);
router.get('/:id', optionalAuth, playlistController.getById);
router.post('/:id/items', requireAuth, validateBody(playlistItemSchema), playlistController.addItem);
router.delete('/:id/items/:mediaItemId', requireAuth, playlistController.removeItem);
router.delete('/:id', requireAuth, playlistController.delete);

export default router;
