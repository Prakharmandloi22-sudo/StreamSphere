import { db } from './database';
import { AppError } from '../utils/response';
import { ContentType, ContentTier, ContentStatus } from '../types';

export class CatalogService {
  async getCatalog(query: {
    type?: ContentType;
    tier?: ContentTier;
    genre?: string;
    search?: string;
    status?: ContentStatus;
    page?: number;
    limit?: number;
  }) {
    const page = Math.max(1, query.page || 1);
    const limit = Math.max(1, Math.min(100, query.limit || 20));
    const offset = (page - 1) * limit;

    const { items, total } = await db.media.list({
      type: query.type,
      tier: query.tier,
      genre: query.genre,
      search: query.search,
      status: query.status,
      limit,
      offset
    });

    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  async getFeatured() {
    const movies = await db.media.list({ type: ContentType.MOVIE, limit: 5 });
    const series = await db.media.list({ type: ContentType.SERIES, limit: 5 });
    const free = await db.media.list({ tier: ContentTier.FREE, limit: 5 });

    return {
      trending: movies.items,
      featuredSeries: series.items,
      freeToWatch: free.items
    };
  }

  async getBySlugOrId(idOrSlug: string) {
    let item = await db.media.findById(idOrSlug);
    if (!item) {
      const bySlug = await db.media.findBySlug(idOrSlug);
      if (bySlug) {
        item = await db.media.findById(bySlug.id);
      }
    }
    if (!item) {
      throw new AppError('Media content not found', 404, 'CONTENT_NOT_FOUND');
    }
    return item;
  }

  async createMediaItem(data: {
    title: string;
    description: string;
    type?: ContentType;
    contentTier?: ContentTier;
    releaseYear: number;
    durationSeconds?: number;
    ageRating?: string;
    genres?: string[];
    tags?: string[];
    createdById?: string;
    status?: ContentStatus;
  }) {
    const slug = data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const existing = await db.media.findBySlug(slug);
    const finalSlug = existing ? `${slug}-${Date.now().toString(36)}` : slug;

    return db.media.create({
      title: data.title,
      slug: finalSlug,
      description: data.description,
      type: data.type || ContentType.MOVIE,
      contentTier: data.contentTier || ContentTier.BASIC,
      releaseYear: data.releaseYear,
      durationSeconds: data.durationSeconds || 0,
      ageRating: data.ageRating || 'PG-13',
      genres: data.genres || [],
      tags: data.tags || [],
      status: data.status || ContentStatus.DRAFT,
      createdById: data.createdById
    });
  }

  async updateMediaItem(id: string, data: any) {
    const updated = await db.media.update(id, data);
    if (!updated) {
      throw new AppError('Media item not found', 404, 'NOT_FOUND');
    }
    return updated;
  }

  async deleteMediaItem(id: string) {
    const success = await db.media.delete(id);
    if (!success) {
      throw new AppError('Media item not found', 404, 'NOT_FOUND');
    }
    return { id, deleted: true };
  }
}

export const catalogService = new CatalogService();
