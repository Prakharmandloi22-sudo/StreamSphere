import { db } from './database';
import { AppError } from '../utils/response';

export class PlaylistService {
  async getUserPlaylists(userId: string) {
    const playlists = await db.playlists.listByUser(userId);
    return Promise.all(playlists.map(pl => db.playlists.findById(pl.id)));
  }

  async getPlaylistById(id: string, userId?: string) {
    const pl = await db.playlists.findById(id);
    if (!pl) {
      throw new AppError('Playlist not found', 404, 'PLAYLIST_NOT_FOUND');
    }
    if (!pl.isPublic && pl.userId !== userId) {
      throw new AppError('Access to private playlist denied', 403, 'FORBIDDEN');
    }
    return pl;
  }

  async createPlaylist(userId: string, data: { title: string; description?: string; isPublic?: boolean }) {
    return db.playlists.create({
      userId,
      title: data.title,
      description: data.description,
      isPublic: data.isPublic || false
    });
  }

  async addItem(playlistId: string, mediaItemId: string, userId: string) {
    const pl = await db.playlists.findById(playlistId);
    if (!pl) {
      throw new AppError('Playlist not found', 404, 'PLAYLIST_NOT_FOUND');
    }
    if (pl.userId !== userId) {
      throw new AppError('Unauthorized to modify this playlist', 403, 'FORBIDDEN');
    }
    return db.playlists.addItem(playlistId, mediaItemId);
  }

  async removeItem(playlistId: string, mediaItemId: string, userId: string) {
    const pl = await db.playlists.findById(playlistId);
    if (!pl) {
      throw new AppError('Playlist not found', 404, 'PLAYLIST_NOT_FOUND');
    }
    if (pl.userId !== userId) {
      throw new AppError('Unauthorized to modify this playlist', 403, 'FORBIDDEN');
    }
    return db.playlists.removeItem(playlistId, mediaItemId);
  }

  async deletePlaylist(playlistId: string, userId: string) {
    const pl = await db.playlists.findById(playlistId);
    if (!pl) {
      throw new AppError('Playlist not found', 404, 'PLAYLIST_NOT_FOUND');
    }
    if (pl.userId !== userId) {
      throw new AppError('Unauthorized to delete this playlist', 403, 'FORBIDDEN');
    }
    return db.playlists.delete(playlistId);
  }
}

export const playlistService = new PlaylistService();
