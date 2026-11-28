import { Router } from 'express';
import authRoutes from './authRoutes';
import catalogRoutes from './catalogRoutes';
import playbackRoutes from './playbackRoutes';
import subscriptionRoutes from './subscriptionRoutes';
import playlistRoutes from './playlistRoutes';
import mediaRoutes from './mediaRoutes';
import progressRoutes from './progressRoutes';
import adminRoutes from './adminRoutes';

const apiRouter = Router();

apiRouter.use('/auth', authRoutes);
apiRouter.use('/catalog', catalogRoutes);
apiRouter.use('/playback', playbackRoutes);
apiRouter.use('/subscriptions', subscriptionRoutes);
apiRouter.use('/playlists', playlistRoutes);
apiRouter.use('/media', mediaRoutes);
apiRouter.use('/progress', progressRoutes);
apiRouter.use('/admin', adminRoutes);

export default apiRouter;
