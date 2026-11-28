import { Request, Response, NextFunction } from 'express';
import { catalogService } from '../services/catalogService';
import { sendSuccess } from '../utils/response';
import { z } from 'zod';
import { ContentType, ContentTier, ContentStatus } from '../types';

export const createMediaSchema = z.object({
  title: z.string().min(2),
  description: z.string().min(10),
  type: z.nativeEnum(ContentType).optional(),
  contentTier: z.nativeEnum(ContentTier).optional(),
  releaseYear: z.number().int().min(1888),
  durationSeconds: z.number().int().nonnegative().optional(),
  ageRating: z.string().optional(),
  genres: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
  status: z.nativeEnum(ContentStatus).optional()
});

export class CatalogController {
  async getCatalog(req: Request, res: Response, next: NextFunction) {
    try {
      const { type, tier, genre, search, status, page, limit } = req.query as any;
      const result = await catalogService.getCatalog({
        type: type as ContentType,
        tier: tier as ContentTier,
        genre,
        search,
        status: status as ContentStatus,
        page: page ? parseInt(page, 10) : 1,
        limit: limit ? parseInt(limit, 10) : 20
      });
      return sendSuccess(res, result.items, 200, result.pagination);
    } catch (err) {
      next(err);
    }
  }

  async getFeatured(req: Request, res: Response, next: NextFunction) {
    try {
      const featured = await catalogService.getFeatured();
      return sendSuccess(res, featured);
    } catch (err) {
      next(err);
    }
  }

  async getByIdOrSlug(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await catalogService.getBySlugOrId(req.params.idOrSlug);
      return sendSuccess(res, item);
    } catch (err) {
      next(err);
    }
  }

  async createMediaItem(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await catalogService.createMediaItem({
        ...req.body,
        createdById: req.user?.id
      });
      return sendSuccess(res, item, 201);
    } catch (err) {
      next(err);
    }
  }

  async updateMediaItem(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await catalogService.updateMediaItem(req.params.id, req.body);
      return sendSuccess(res, item);
    } catch (err) {
      next(err);
    }
  }

  async deleteMediaItem(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await catalogService.deleteMediaItem(req.params.id);
      return sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }
}

export const catalogController = new CatalogController();
