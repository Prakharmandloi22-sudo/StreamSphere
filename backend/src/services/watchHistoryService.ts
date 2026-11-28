import { db } from './database';

export class WatchHistoryService {
  async getContinueWatching(userId: string, limit = 10) {
    return db.progress.listContinueWatching(userId, limit);
  }

  async getMediaProgress(userId: string, mediaItemId: string) {
    return db.progress.getByUserAndMedia(userId, mediaItemId);
  }

  async saveProgress(userId: string, data: {
    mediaItemId: string;
    positionSeconds: number;
    durationSeconds: number;
  }) {
    return db.progress.record({
      userId,
      mediaItemId: data.mediaItemId,
      positionSeconds: data.positionSeconds,
      durationSeconds: data.durationSeconds
    });
  }
}

export const watchHistoryService = new WatchHistoryService();
