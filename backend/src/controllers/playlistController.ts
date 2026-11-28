import { Request, Response, NextFunction } from 'express';
import { playlistService } from '../services/playlistService';
import { sendSuccess } from '../utils/response';
import { z } from 'zod';

export const createPlaylistSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  isPublic: z.boolean().optional()
});

export const playlistItemSchema = z.object({
  mediaItemId: z.string().min(1)
});

export class PlaylistController {
  async getMyPlaylists(req: Request, res: Response, next: NextFunction) {
    try {
      const playlists = await playlistService.getUserPlaylists(req.user!.id);
      return sendSuccess(res, playlists);
    } catch (err) {
      next(err);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const playlist = await playlistService.getPlaylistById(req.params.id, req.user?.id);
      return sendSuccess(res, playlist);
    } catch (err) {
      next(err);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const pl = await playlistService.createPlaylist(req.user!.id, req.body);
      return sendSuccess(res, pl, 201);
    } catch (err) {
      next(err);
    }
  }

  async addItem(req: Request, res: Response, next: NextFunction) {
    try {
      const item = await playlistService.addItem(req.params.id, req.body.mediaItemId, req.user!.id);
      return sendSuccess(res, item, 201);
    } catch (err) {
      next(err);
    }
  }

  async removeItem(req: Request, res: Response, next: NextFunction) {
    try {
      await playlistService.removeItem(req.params.id, req.params.mediaItemId, req.user!.id);
      return sendSuccess(res, { removed: true });
    } catch (err) {
      next(err);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await playlistService.deletePlaylist(req.params.id, req.user!.id);
      return sendSuccess(res, { deleted: true });
    } catch (err) {
      next(err);
    }
  }
}

export const playlistController = new PlaylistController();
