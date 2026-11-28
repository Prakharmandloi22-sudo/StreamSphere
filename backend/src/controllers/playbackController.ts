import { Request, Response, NextFunction } from 'express';
import { playbackEngine } from '../services/playbackEngine';
import { sendSuccess } from '../utils/response';
import { z } from 'zod';

export const authorizePlaybackSchema = z.object({
  mediaItemId: z.string().min(1),
  deviceId: z.string().optional(),
  deviceName: z.string().optional()
});

export const heartbeatSchema = z.object({
  sessionToken: z.string().min(1),
  positionSeconds: z.number().nonnegative(),
  durationSeconds: z.number().nonnegative().optional()
});

export class PlaybackController {
  async authorize(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const deviceId = req.headers['x-device-id'] as string || req.body.deviceId || 'browser-client';
      const ipAddress = req.ip || (req.headers['x-forwarded-for'] as string);

      const result = await playbackEngine.authorizePlayback({
        userId,
        mediaItemId: req.body.mediaItemId,
        deviceId,
        deviceName: req.body.deviceName || 'Web Browser',
        ipAddress,
        userAgent: req.headers['user-agent']
      });

      return sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  async heartbeat(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const result = await playbackEngine.processHeartbeat({
        sessionToken: req.body.sessionToken,
        positionSeconds: req.body.positionSeconds,
        durationSeconds: req.body.durationSeconds || 0,
        userId
      });

      if (!result.canContinue) {
        return res.status(403).json({
          success: false,
          error: {
            code: 'PLAYBACK_TERMINATED',
            message: result.message || 'Playback has been revoked or expired'
          },
          data: result
        });
      }

      return sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }

  async terminate(req: Request, res: Response, next: NextFunction) {
    try {
      const { sessionToken } = req.body;
      if (!sessionToken) {
        return sendSuccess(res, { terminated: false });
      }
      const terminated = await playbackEngine.terminateSession(sessionToken);
      return sendSuccess(res, { terminated });
    } catch (err) {
      next(err);
    }
  }
}

export const playbackController = new PlaybackController();
