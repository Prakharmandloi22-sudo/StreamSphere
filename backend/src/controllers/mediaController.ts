import { Request, Response, NextFunction } from 'express';
import { mediaService } from '../services/mediaService';
import { sendSuccess } from '../utils/response';
import { z } from 'zod';

export const registerAssetSchema = z.object({
  mediaItemId: z.string().min(1),
  originalFilename: z.string().min(1),
  storagePath: z.string().min(1),
  fileSizeBytes: z.number().positive(),
  mimeType: z.string().min(1),
  idempotencyKey: z.string().optional()
});

export class MediaController {
  async registerAsset(req: Request, res: Response, next: NextFunction) {
    try {
      const idempotencyKey = (req.headers['idempotency-key'] as string) || req.body.idempotencyKey;
      const result = await mediaService.registerAssetAndQueueJobs({
        ...req.body,
        idempotencyKey
      });
      return sendSuccess(res, result, result.isDuplicate ? 200 : 201);
    } catch (err) {
      next(err);
    }
  }

  async getJob(req: Request, res: Response, next: NextFunction) {
    try {
      const job = await mediaService.getJobStatus(req.params.jobId);
      return sendSuccess(res, job);
    } catch (err) {
      next(err);
    }
  }

  async retryJob(req: Request, res: Response, next: NextFunction) {
    try {
      const job = await mediaService.retryJob(req.params.jobId);
      return sendSuccess(res, job);
    } catch (err) {
      next(err);
    }
  }
}

export const mediaController = new MediaController();
