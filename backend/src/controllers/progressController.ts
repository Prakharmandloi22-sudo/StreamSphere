import { Request, Response, NextFunction } from 'express';
import { watchHistoryService } from '../services/watchHistoryService';
import { sendSuccess } from '../utils/response';
import { z } from 'zod';

export const recordProgressSchema = z.object({
  mediaItemId: z.string().min(1),
  positionSeconds: z.number().nonnegative(),
  durationSeconds: z.number().nonnegative()
});

export class ProgressController {
  async getContinueWatching(req: Request, res: Response, next: NextFunction) {
    try {
      const list = await watchHistoryService.getContinueWatching(req.user!.id);
      return sendSuccess(res, list);
    } catch (err) {
      next(err);
    }
  }

  async recordProgress(req: Request, res: Response, next: NextFunction) {
    try {
      const progress = await watchHistoryService.saveProgress(req.user!.id, req.body);
      return sendSuccess(res, progress);
    } catch (err) {
      next(err);
    }
  }
}

export const progressController = new ProgressController();
