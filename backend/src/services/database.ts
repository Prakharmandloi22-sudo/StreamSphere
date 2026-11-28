import { v4 as uuidv4 } from 'uuid';
import {
  Role,
  UserStatus,
  ContentTier,
  ContentType,
  ContentStatus,
  AssetStatus,
  JobType,
  JobStatus,
  SubscriptionStatus,
  SessionStatus,
  DeviceType
} from '../types';
import bcrypt from 'bcryptjs';

// In-Memory store interfaces for reliable local execution and tests
export interface DBUser {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  role: Role;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface DBRefreshToken {
  id: string;
  userId: string;
  tokenHash: string;
  deviceInfo?: string;
  expiresAt: Date;
  revokedAt?: Date;
  createdAt: Date;
}

export interface DBSubscriptionPlan {
  id: string;
  name: string;
  code: string;
  maxResolution: string;
  maxConcurrentStreams: number;
  priceMonthlyCents: number;
  currency: string;
  features: string[];
  isActive: boolean;
  createdAt: Date;
}

export interface DBSubscription {
  id: string;
  userId: string;
  planId: string;
  status: SubscriptionStatus;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  stripeSubscriptionId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface DBMediaItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  type: ContentType;
  contentTier: ContentTier;
  releaseYear: number;
  durationSeconds: number;
  ageRating: string;
  genres: string[];
  tags: string[];
  status: ContentStatus;
  seriesId?: string;
  seasonNumber?: number;
  episodeNumber?: number;
  createdById?: string;
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface DBMediaAsset {
  id: string;
  mediaItemId: string;
  storagePath: string;
  originalFilename: string;
  fileSizeBytes: number;
  mimeType: string;
  checksumSha256?: string;
  durationSeconds?: number;
  width?: number;
  height?: number;
  codecVideo?: string;
  codecAudio?: string;
  bitrateKbps?: number;
  fps?: number;
  status: AssetStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface DBMediaRendition {
  id: string;
  mediaItemId: string;
  assetId: string;
  quality: string;
  resolution: string;
  bitrateKbps: number;
  videoCodec: string;
  audioCodec: string;
  storagePath: string;
  fileSizeBytes?: number;
  segmentDurationSeconds: number;
  status: AssetStatus;
  createdAt: Date;
}

export interface DBThumbnail {
  id: string;
  mediaItemId: string;
  timestampSeconds: number;
  width: number;
  height: number;
  imageUrl: string;
  isPoster: boolean;
  isBackdrop: boolean;
  createdAt: Date;
}

export interface DBProcessingJob {
  id: string;
  assetId: string;
  mediaItemId: string;
  jobType: JobType;
  targetQualities: string[];
  status: JobStatus;
  progressPercent: number;
  errorMessage?: string;
  attemptCount: number;
  maxAttempts: number;
  idempotencyKey?: string;
  startedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface DBDevice {
  id: string;
  userId: string;
  deviceId: string;
  deviceName: string;
  deviceType: DeviceType;
  ipAddress?: string;
  userAgent?: string;
  lastActiveAt: Date;
  createdAt: Date;
}

export interface DBPlaybackSession {
  id: string;
  sessionToken: string;
  userId: string;
  mediaItemId: string;
  deviceId: string;
  maxResolutionAllowed: string;
  ipAddress?: string;
  status: SessionStatus;
  currentPositionSeconds: number;
  startedAt: Date;
  expiresAt: Date;
  lastHeartbeatAt: Date;
  revocationReason?: string;
}

export interface DBViewingProgress {
  id: string;
  userId: string;
  mediaItemId: string;
  lastPositionSeconds: number;
  durationSeconds: number;
  completionPercentage: number;
  completed: boolean;
  watchedAt: Date;
  updatedAt: Date;
}

export interface DBPlaylist {
  id: string;
  userId: string;
  title: string;
  description?: string;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface DBPlaylistItem {
  id: string;
  playlistId: string;
  mediaItemId: string;
  position: number;
  addedAt: Date;
}

export interface DBAuditLog {
  id: string;
  userId?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  payload: Record<string, any>;
  ipAddress?: string;
  createdAt: Date;
}

class InMemoryDatabase {
  users: DBUser[] = [];
  refreshTokens: DBRefreshToken[] = [];
  subscriptionPlans: DBSubscriptionPlan[] = [];
  subscriptions: DBSubscription[] = [];
  mediaItems: DBMediaItem[] = [];
  mediaAssets: DBMediaAsset[] = [];
  mediaRenditions: DBMediaRendition[] = [];
  thumbnails: DBThumbnail[] = [];
  processingJobs: DBProcessingJob[] = [];
  devices: DBDevice[] = [];
  playbackSessions: DBPlaybackSession[] = [];
  viewingProgress: DBViewingProgress[] = [];
  playlists: DBPlaylist[] = [];
  playlistItems: DBPlaylistItem[] = [];
  auditLogs: DBAuditLog[] = [];

  constructor() {
    this.seedDefaultData();
  }

  public reset() {
    this.users = [];
    this.refreshTokens = [];
    this.subscriptionPlans = [];
    this.subscriptions = [];
    this.mediaItems = [];
    this.mediaAssets = [];
    this.mediaRenditions = [];
    this.thumbnails = [];
    this.processingJobs = [];
    this.devices = [];
    this.playbackSessions = [];
    this.viewingProgress = [];
    this.playlists = [];
    this.playlistItems = [];
    this.auditLogs = [];
    this.seedDefaultData();
  }

  public seedDefaultData() {
    const passwordHash = bcrypt.hashSync('Password123!', 8);
    const now = new Date();

    // 1. Seed Subscription Plans
    const basicPlan: DBSubscriptionPlan = {
      id: 'plan-basic-sd',
      name: 'StreamSphere Basic',
      code: 'basic',
      maxResolution: '480p',
      maxConcurrentStreams: 1,
      priceMonthlyCents: 599,
      currency: 'USD',
      features: ['SD Quality (480p)', '1 Concurrent Screen', 'Ad-supported Catalog'],
      isActive: true,
      createdAt: now
    };

    const standardPlan: DBSubscriptionPlan = {
      id: 'plan-standard-hd',
      name: 'StreamSphere Standard',
      code: 'standard',
      maxResolution: '1080p',
      maxConcurrentStreams: 2,
      priceMonthlyCents: 1199,
      currency: 'USD',
      features: ['Full HD Quality (1080p)', '2 Concurrent Screens', 'All Standard Catalog'],
      isActive: true,
      createdAt: now
    };

    const premiumPlan: DBSubscriptionPlan = {
      id: 'plan-premium-4k',
      name: 'StreamSphere Premium 4K',
      code: 'premium',
      maxResolution: '4k',
      maxConcurrentStreams: 4,
      priceMonthlyCents: 1999,
      currency: 'USD',
      features: ['Ultra HD / 4K + HDR', '4 Concurrent Screens', 'Exclusive Originals & Early Access'],
      isActive: true,
      createdAt: now
    };

    this.subscriptionPlans = [basicPlan, standardPlan, premiumPlan];

    // 2. Seed Users across all 5 mandatory roles
    const adminUser: DBUser = {
      id: 'usr-admin-01',
      email: 'admin@streamsphere.tv',
      passwordHash,
      name: 'System Administrator',
      role: Role.ADMIN,
      status: UserStatus.ACTIVE,
      createdAt: now,
      updatedAt: now
    };

    const editorUser: DBUser = {
      id: 'usr-editor-01',
      email: 'editor@streamsphere.tv',
      passwordHash,
      name: 'Elena Rostova (Content Editor)',
      role: Role.CONTENT_EDITOR,
      status: UserStatus.ACTIVE,
      createdAt: now,
      updatedAt: now
    };

    const mediaOpsUser: DBUser = {
      id: 'usr-mediaops-01',
      email: 'mediaops@streamsphere.tv',
      passwordHash,
      name: 'Marcus Vance (Media Ops Engineer)',
      role: Role.MEDIA_OPS,
      status: UserStatus.ACTIVE,
      createdAt: now,
      updatedAt: now
    };

    const supportUser: DBUser = {
      id: 'usr-support-01',
      email: 'support@streamsphere.tv',
      passwordHash,
      name: 'Sarah Chen (Subscription Support)',
      role: Role.SUBSCRIPTION_SUPPORT,
      status: UserStatus.ACTIVE,
      createdAt: now,
      updatedAt: now
    };

    const viewerUser: DBUser = {
      id: 'usr-viewer-01',
      email: 'viewer@streamsphere.tv',
      passwordHash,
      name: 'Alex Mercer (Active Subscriber)',
      role: Role.VIEWER,
      status: UserStatus.ACTIVE,
      createdAt: now,
      updatedAt: now
    };

    const expiredViewerUser: DBUser = {
      id: 'usr-viewer-expired',
      email: 'expired@streamsphere.tv',
      passwordHash,
      name: 'Jordan Finch (Expired Subscriber)',
      role: Role.VIEWER,
      status: UserStatus.ACTIVE,
      createdAt: now,
      updatedAt: now
    };

    this.users = [adminUser, editorUser, mediaOpsUser, supportUser, viewerUser, expiredViewerUser];

    // 3. Seed Subscriptions
    // Active Standard subscription for viewerUser
    const activeSub: DBSubscription = {
      id: 'sub-active-standard',
      userId: viewerUser.id,
      planId: standardPlan.id,
      status: SubscriptionStatus.ACTIVE,
      currentPeriodStart: new Date(Date.now() - 10 * 86400000),
      currentPeriodEnd: new Date(Date.now() + 20 * 86400000), // expires in 20 days
      cancelAtPeriodEnd: false,
      stripeSubscriptionId: 'sub_mock_active_123',
      createdAt: now,
      updatedAt: now
    };

    // Expired subscription for expiredViewerUser
    const expiredSub: DBSubscription = {
      id: 'sub-expired-user',
      userId: expiredViewerUser.id,
      planId: standardPlan.id,
      status: SubscriptionStatus.EXPIRED,
      currentPeriodStart: new Date(Date.now() - 40 * 86400000),
      currentPeriodEnd: new Date(Date.now() - 10 * 86400000), // expired 10 days ago
      cancelAtPeriodEnd: true,
      stripeSubscriptionId: 'sub_mock_expired_456',
      createdAt: now,
      updatedAt: now
    };

    this.subscriptions = [activeSub, expiredSub];

    // 4. Seed Media Catalog
    const movie1: DBMediaItem = {
      id: 'med-interstellar-odyssey',
      title: 'Interstellar Odyssey',
      slug: 'interstellar-odyssey',
      description: 'A deep-space voyage to the outer rim of the galaxy tests human endurance and temporal physics.',
      type: ContentType.MOVIE,
      contentTier: ContentTier.STANDARD,
      releaseYear: 2024,
      durationSeconds: 7420, // 2h 3m 40s
      ageRating: 'PG-13',
      genres: ['Sci-Fi', 'Adventure', 'Drama'],
      tags: ['Space', 'Black Hole', 'Cinematic', 'Blockbuster'],
      status: ContentStatus.PUBLISHED,
      createdById: editorUser.id,
      publishedAt: now,
      createdAt: now,
      updatedAt: now
    };

    const movie2: DBMediaItem = {
      id: 'med-neon-pulse',
      title: 'Neon Pulse: Neo-Tokyo 2099',
      slug: 'neon-pulse-neo-tokyo',
      description: 'A cyberpunk crime syndicate thriller featuring synthetically enhanced vigilantes.',
      type: ContentType.MOVIE,
      contentTier: ContentTier.PREMIUM,
      releaseYear: 2025,
      durationSeconds: 6180,
      ageRating: 'R',
      genres: ['Action', 'Cyberpunk', 'Thriller'],
      tags: ['Cyberpunk', 'Futuristic', 'High Octane'],
      status: ContentStatus.PUBLISHED,
      createdById: editorUser.id,
      publishedAt: now,
      createdAt: now,
      updatedAt: now
    };

    const movie3: DBMediaItem = {
      id: 'med-free-nature-wonders',
      title: 'Planet Frontiers: Ocean Depths',
      slug: 'planet-frontiers-ocean-depths',
      description: 'Spectacular wildlife photography showcasing the darkest depths of the Mariana Trench.',
      type: ContentType.MOVIE,
      contentTier: ContentTier.FREE,
      releaseYear: 2023,
      durationSeconds: 3200,
      ageRating: 'G',
      genres: ['Documentary', 'Nature'],
      tags: ['Wildlife', 'Underwater', 'Educational'],
      status: ContentStatus.PUBLISHED,
      createdById: editorUser.id,
      publishedAt: now,
      createdAt: now,
      updatedAt: now
    };

    const series1: DBMediaItem = {
      id: 'med-series-quantum-heist',
      title: 'Quantum Heist',
      slug: 'quantum-heist',
      description: 'A rogue team of engineers build an experimental chronal device to reverse an international corporate heist.',
      type: ContentType.SERIES,
      contentTier: ContentTier.STANDARD,
      releaseYear: 2024,
      durationSeconds: 0,
      ageRating: 'TV-MA',
      genres: ['Mystery', 'Sci-Fi', 'Crime'],
      tags: ['Time Travel', 'Heist', 'Teamwork'],
      status: ContentStatus.PUBLISHED,
      createdById: editorUser.id,
      publishedAt: now,
      createdAt: now,
      updatedAt: now
    };

    const episode1: DBMediaItem = {
      id: 'med-ep-quantum-1',
      title: 'Quantum Heist: S01E01 - The Chrono Anomaly',
      slug: 'quantum-heist-s01e01',
      description: 'Dr. Katherine Wells discovers an unexpected temporal ripple during a particle collider test.',
      type: ContentType.EPISODE,
      contentTier: ContentTier.STANDARD,
      releaseYear: 2024,
      durationSeconds: 3120,
      ageRating: 'TV-MA',
      genres: ['Mystery', 'Sci-Fi'],
      tags: ['Pilot', 'Episode 1'],
      status: ContentStatus.PUBLISHED,
      seriesId: series1.id,
      seasonNumber: 1,
      episodeNumber: 1,
      createdById: editorUser.id,
      publishedAt: now,
      createdAt: now,
      updatedAt: now
    };

    this.mediaItems = [movie1, movie2, movie3, series1, episode1];

    // 5. Seed Media Assets & Renditions
    const asset1: DBMediaAsset = {
      id: 'ast-interstellar-raw',
      mediaItemId: movie1.id,
      storagePath: '/storage/raw/interstellar-master.mp4',
      originalFilename: 'interstellar_master_4k_prores.mov',
      fileSizeBytes: 24500000000,
      mimeType: 'video/mp4',
      checksumSha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      durationSeconds: 7420,
      width: 3840,
      height: 2160,
      codecVideo: 'h264',
      codecAudio: 'aac',
      bitrateKbps: 25000,
      fps: 24.0,
      status: AssetStatus.READY,
      createdAt: now,
      updatedAt: now
    };

    this.mediaAssets = [asset1];

    // Renditions: 480p, 720p, 1080p, 4k
    const renditions: DBMediaRendition[] = [
      {
        id: 'rnd-odyssey-480p',
        mediaItemId: movie1.id,
        assetId: asset1.id,
        quality: '480p',
        resolution: '854x480',
        bitrateKbps: 1200,
        videoCodec: 'h264',
        audioCodec: 'aac',
        storagePath: 'https://cdn.streamsphere.tv/media/interstellar/480p/manifest.m3u8',
        fileSizeBytes: 1100000000,
        segmentDurationSeconds: 6,
        status: AssetStatus.READY,
        createdAt: now
      },
      {
        id: 'rnd-odyssey-720p',
        mediaItemId: movie1.id,
        assetId: asset1.id,
        quality: '720p',
        resolution: '1280x720',
        bitrateKbps: 2800,
        videoCodec: 'h264',
        audioCodec: 'aac',
        storagePath: 'https://cdn.streamsphere.tv/media/interstellar/720p/manifest.m3u8',
        fileSizeBytes: 2600000000,
        segmentDurationSeconds: 6,
        status: AssetStatus.READY,
        createdAt: now
      },
      {
        id: 'rnd-odyssey-1080p',
        mediaItemId: movie1.id,
        assetId: asset1.id,
        quality: '1080p',
        resolution: '1920x1080',
        bitrateKbps: 5200,
        videoCodec: 'h264',
        audioCodec: 'aac',
        storagePath: 'https://cdn.streamsphere.tv/media/interstellar/1080p/manifest.m3u8',
        fileSizeBytes: 4800000000,
        segmentDurationSeconds: 6,
        status: AssetStatus.READY,
        createdAt: now
      },
      {
        id: 'rnd-odyssey-4k',
        mediaItemId: movie1.id,
        assetId: asset1.id,
        quality: '4k',
        resolution: '3840x2160',
        bitrateKbps: 16000,
        videoCodec: 'hevc',
        audioCodec: 'aac',
        storagePath: 'https://cdn.streamsphere.tv/media/interstellar/4k/manifest.m3u8',
        fileSizeBytes: 14800000000,
        segmentDurationSeconds: 6,
        status: AssetStatus.READY,
        createdAt: now
      }
    ];

    this.mediaRenditions = renditions;

    // 6. Thumbnails
    const thumbs: DBThumbnail[] = [
      {
        id: 'thm-odyssey-poster',
        mediaItemId: movie1.id,
        timestampSeconds: 0,
        width: 600,
        height: 900,
        imageUrl: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=800&q=80',
        isPoster: true,
        isBackdrop: false,
        createdAt: now
      },
      {
        id: 'thm-odyssey-backdrop',
        mediaItemId: movie1.id,
        timestampSeconds: 120,
        width: 1920,
        height: 1080,
        imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1920&q=80',
        isPoster: false,
        isBackdrop: true,
        createdAt: now
      },
      {
        id: 'thm-neon-poster',
        mediaItemId: movie2.id,
        timestampSeconds: 0,
        width: 600,
        height: 900,
        imageUrl: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=800&q=80',
        isPoster: true,
        isBackdrop: false,
        createdAt: now
      },
      {
        id: 'thm-ocean-poster',
        mediaItemId: movie3.id,
        timestampSeconds: 0,
        width: 600,
        height: 900,
        imageUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=80',
        isPoster: true,
        isBackdrop: false,
        createdAt: now
      },
      {
        id: 'thm-quantum-poster',
        mediaItemId: series1.id,
        timestampSeconds: 0,
        width: 600,
        height: 900,
        imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80',
        isPoster: true,
        isBackdrop: false,
        createdAt: now
      }
    ];

    this.thumbnails = thumbs;

    // 7. Seed Viewing Progress (Alex watched 45 minutes of Interstellar)
    this.viewingProgress = [
      {
        id: 'vp-viewer-odyssey',
        userId: viewerUser.id,
        mediaItemId: movie1.id,
        lastPositionSeconds: 2714,
        durationSeconds: 7420,
        completionPercentage: 36.5,
        completed: false,
        watchedAt: now,
        updatedAt: now
      }
    ];

    // 8. Seed Playlist
    const userPlaylist: DBPlaylist = {
      id: 'pl-alex-favorites',
      userId: viewerUser.id,
      title: 'Alex Weekend Binge',
      description: 'Curated sci-fi and action favorites',
      isPublic: true,
      createdAt: now,
      updatedAt: now
    };
    this.playlists = [userPlaylist];

    this.playlistItems = [
      {
        id: 'pli-1',
        playlistId: userPlaylist.id,
        mediaItemId: movie1.id,
        position: 0,
        addedAt: now
      },
      {
        id: 'pli-2',
        playlistId: userPlaylist.id,
        mediaItemId: movie2.id,
        position: 1,
        addedAt: now
      }
    ];
  }
}

export const inMemoryDB = new InMemoryDatabase();

// Clean unified database access layer conforming to Prisma schema models
export const db = {
  users: {
    async findById(id: string): Promise<DBUser | null> {
      return inMemoryDB.users.find(u => u.id === id) || null;
    },
    async findByEmail(email: string): Promise<DBUser | null> {
      return inMemoryDB.users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
    },
    async create(data: Omit<DBUser, 'id' | 'createdAt' | 'updatedAt'>): Promise<DBUser> {
      const now = new Date();
      const user: DBUser = {
        id: uuidv4(),
        ...data,
        createdAt: now,
        updatedAt: now
      };
      inMemoryDB.users.push(user);
      return user;
    },
    async update(id: string, data: Partial<DBUser>): Promise<DBUser | null> {
      const index = inMemoryDB.users.findIndex(u => u.id === id);
      if (index === -1) return null;
      inMemoryDB.users[index] = {
        ...inMemoryDB.users[index],
        ...data,
        updatedAt: new Date()
      };
      return inMemoryDB.users[index];
    },
    async listAll(): Promise<DBUser[]> {
      return inMemoryDB.users;
    }
  },

  refreshTokens: {
    async create(data: Omit<DBRefreshToken, 'id' | 'createdAt'>): Promise<DBRefreshToken> {
      const token: DBRefreshToken = {
        id: uuidv4(),
        ...data,
        createdAt: new Date()
      };
      inMemoryDB.refreshTokens.push(token);
      return token;
    },
    async findByHash(tokenHash: string): Promise<DBRefreshToken | null> {
      return inMemoryDB.refreshTokens.find(t => t.tokenHash === tokenHash && !t.revokedAt) || null;
    },
    async revoke(tokenHash: string): Promise<void> {
      const token = inMemoryDB.refreshTokens.find(t => t.tokenHash === tokenHash);
      if (token) {
        token.revokedAt = new Date();
      }
    },
    async revokeAllForUser(userId: string): Promise<void> {
      inMemoryDB.refreshTokens
        .filter(t => t.userId === userId)
        .forEach(t => { t.revokedAt = new Date(); });
    }
  },

  plans: {
    async list(): Promise<DBSubscriptionPlan[]> {
      return inMemoryDB.subscriptionPlans.filter(p => p.isActive);
    },
    async findById(id: string): Promise<DBSubscriptionPlan | null> {
      return inMemoryDB.subscriptionPlans.find(p => p.id === id) || null;
    },
    async findByCode(code: string): Promise<DBSubscriptionPlan | null> {
      return inMemoryDB.subscriptionPlans.find(p => p.code.toLowerCase() === code.toLowerCase()) || null;
    }
  },

  subscriptions: {
    async findActiveByUserId(userId: string): Promise<(DBSubscription & { plan: DBSubscriptionPlan }) | null> {
      const now = new Date();
      const sub = inMemoryDB.subscriptions.find(
        s => s.userId === userId && s.status === SubscriptionStatus.ACTIVE && s.currentPeriodEnd > now
      );
      if (!sub) return null;
      const plan = inMemoryDB.subscriptionPlans.find(p => p.id === sub.planId);
      if (!plan) return null;
      return { ...sub, plan };
    },
    async findByUserId(userId: string): Promise<(DBSubscription & { plan?: DBSubscriptionPlan })[]> {
      return inMemoryDB.subscriptions
        .filter(s => s.userId === userId)
        .map(s => ({
          ...s,
          plan: inMemoryDB.subscriptionPlans.find(p => p.id === s.planId)
        }));
    },
    async upsert(data: {
      userId: string;
      planId: string;
      status: SubscriptionStatus;
      currentPeriodStart: Date;
      currentPeriodEnd: Date;
      stripeSubscriptionId?: string;
    }): Promise<DBSubscription> {
      const existing = inMemoryDB.subscriptions.find(s => s.userId === data.userId);
      const now = new Date();
      if (existing) {
        Object.assign(existing, {
          planId: data.planId,
          status: data.status,
          currentPeriodStart: data.currentPeriodStart,
          currentPeriodEnd: data.currentPeriodEnd,
          stripeSubscriptionId: data.stripeSubscriptionId || existing.stripeSubscriptionId,
          updatedAt: now
        });
        return existing;
      }
      const newSub: DBSubscription = {
        id: uuidv4(),
        userId: data.userId,
        planId: data.planId,
        status: data.status,
        currentPeriodStart: data.currentPeriodStart,
        currentPeriodEnd: data.currentPeriodEnd,
        cancelAtPeriodEnd: false,
        stripeSubscriptionId: data.stripeSubscriptionId,
        createdAt: now,
        updatedAt: now
      };
      inMemoryDB.subscriptions.push(newSub);
      return newSub;
    },
    async cancel(id: string): Promise<DBSubscription | null> {
      const sub = inMemoryDB.subscriptions.find(s => s.id === id);
      if (!sub) return null;
      sub.cancelAtPeriodEnd = true;
      sub.updatedAt = new Date();
      return sub;
    },
    async expire(id: string): Promise<DBSubscription | null> {
      const sub = inMemoryDB.subscriptions.find(s => s.id === id);
      if (!sub) return null;
      sub.status = SubscriptionStatus.EXPIRED;
      sub.updatedAt = new Date();
      return sub;
    }
  },

  media: {
    async findById(id: string): Promise<(DBMediaItem & {
      renditions: DBMediaRendition[];
      thumbnails: DBThumbnail[];
      assets: DBMediaAsset[];
      episodes?: DBMediaItem[];
    }) | null> {
      const item = inMemoryDB.mediaItems.find(m => m.id === id);
      if (!item) return null;
      const renditions = inMemoryDB.mediaRenditions.filter(r => r.mediaItemId === id);
      const thumbnails = inMemoryDB.thumbnails.filter(t => t.mediaItemId === id);
      const assets = inMemoryDB.mediaAssets.filter(a => a.mediaItemId === id);
      const episodes = item.type === ContentType.SERIES ? inMemoryDB.mediaItems.filter(e => e.seriesId === id) : [];
      return { ...item, renditions, thumbnails, assets, episodes };
    },
    async findBySlug(slug: string): Promise<DBMediaItem | null> {
      return inMemoryDB.mediaItems.find(m => m.slug === slug) || null;
    },
    async list(filters: {
      type?: ContentType;
      tier?: ContentTier;
      genre?: string;
      search?: string;
      status?: ContentStatus;
      limit?: number;
      offset?: number;
    } = {}): Promise<{ items: any[]; total: number }> {
      let filtered = inMemoryDB.mediaItems.filter(m => {
        if (filters.status && m.status !== filters.status) return false;
        if (!filters.status && m.status !== ContentStatus.PUBLISHED) return false;
        if (filters.type && m.type !== filters.type) return false;
        if (filters.tier && m.contentTier !== filters.tier) return false;
        if (filters.genre && !m.genres.some(g => g.toLowerCase() === filters.genre?.toLowerCase())) return false;
        if (filters.search) {
          const q = filters.search.toLowerCase();
          const matchTitle = m.title.toLowerCase().includes(q);
          const matchDesc = m.description.toLowerCase().includes(q);
          const matchTags = m.tags.some(t => t.toLowerCase().includes(q));
          if (!matchTitle && !matchDesc && !matchTags) return false;
        }
        return true;
      });

      const total = filtered.length;
      const offset = filters.offset || 0;
      const limit = filters.limit || 20;
      const sliced = filtered.slice(offset, offset + limit);

      const itemsWithThumbnails = sliced.map(item => {
        const poster = inMemoryDB.thumbnails.find(t => t.mediaItemId === item.id && t.isPoster);
        const backdrop = inMemoryDB.thumbnails.find(t => t.mediaItemId === item.id && t.isBackdrop);
        const renditions = inMemoryDB.mediaRenditions.filter(r => r.mediaItemId === item.id);
        return {
          ...item,
          posterUrl: poster ? poster.imageUrl : null,
          backdropUrl: backdrop ? backdrop.imageUrl : null,
          availableQualities: renditions.map(r => r.quality)
        };
      });

      return { items: itemsWithThumbnails, total };
    },
    async create(data: Omit<DBMediaItem, 'id' | 'createdAt' | 'updatedAt'>): Promise<DBMediaItem> {
      const now = new Date();
      const item: DBMediaItem = {
        id: uuidv4(),
        ...data,
        createdAt: now,
        updatedAt: now
      };
      inMemoryDB.mediaItems.push(item);
      return item;
    },
    async update(id: string, data: Partial<DBMediaItem>): Promise<DBMediaItem | null> {
      const index = inMemoryDB.mediaItems.findIndex(m => m.id === id);
      if (index === -1) return null;
      inMemoryDB.mediaItems[index] = {
        ...inMemoryDB.mediaItems[index],
        ...data,
        updatedAt: new Date()
      };
      return inMemoryDB.mediaItems[index];
    },
    async delete(id: string): Promise<boolean> {
      const before = inMemoryDB.mediaItems.length;
      inMemoryDB.mediaItems = inMemoryDB.mediaItems.filter(m => m.id !== id);
      inMemoryDB.mediaRenditions = inMemoryDB.mediaRenditions.filter(r => r.mediaItemId !== id);
      inMemoryDB.thumbnails = inMemoryDB.thumbnails.filter(t => t.mediaItemId !== id);
      inMemoryDB.mediaAssets = inMemoryDB.mediaAssets.filter(a => a.mediaItemId !== id);
      return inMemoryDB.mediaItems.length < before;
    }
  },

  assets: {
    async create(data: Omit<DBMediaAsset, 'id' | 'createdAt' | 'updatedAt'>): Promise<DBMediaAsset> {
      const now = new Date();
      const asset: DBMediaAsset = {
        id: uuidv4(),
        ...data,
        createdAt: now,
        updatedAt: now
      };
      inMemoryDB.mediaAssets.push(asset);
      return asset;
    },
    async findById(id: string): Promise<DBMediaAsset | null> {
      return inMemoryDB.mediaAssets.find(a => a.id === id) || null;
    },
    async updateStatus(id: string, status: AssetStatus, metadata?: Partial<DBMediaAsset>): Promise<DBMediaAsset | null> {
      const asset = inMemoryDB.mediaAssets.find(a => a.id === id);
      if (!asset) return null;
      asset.status = status;
      if (metadata) {
        Object.assign(asset, metadata);
      }
      asset.updatedAt = new Date();
      return asset;
    }
  },

  renditions: {
    async create(data: Omit<DBMediaRendition, 'id' | 'createdAt'>): Promise<DBMediaRendition> {
      const rendition: DBMediaRendition = {
        id: uuidv4(),
        ...data,
        createdAt: new Date()
      };
      inMemoryDB.mediaRenditions.push(rendition);
      return rendition;
    },
    async findByMediaAndQuality(mediaItemId: string, quality: string): Promise<DBMediaRendition | null> {
      return inMemoryDB.mediaRenditions.find(r => r.mediaItemId === mediaItemId && r.quality === quality) || null;
    },
    async listByMediaItem(mediaItemId: string): Promise<DBMediaRendition[]> {
      return inMemoryDB.mediaRenditions.filter(r => r.mediaItemId === mediaItemId);
    }
  },

  thumbnails: {
    async create(data: Omit<DBThumbnail, 'id' | 'createdAt'>): Promise<DBThumbnail> {
      const thumb: DBThumbnail = {
        id: uuidv4(),
        ...data,
        createdAt: new Date()
      };
      inMemoryDB.thumbnails.push(thumb);
      return thumb;
    },
    async listByMediaItem(mediaItemId: string): Promise<DBThumbnail[]> {
      return inMemoryDB.thumbnails.filter(t => t.mediaItemId === mediaItemId);
    }
  },

  jobs: {
    async create(data: Omit<DBProcessingJob, 'id' | 'createdAt' | 'updatedAt'>): Promise<DBProcessingJob> {
      const now = new Date();
      const job: DBProcessingJob = {
        id: uuidv4(),
        ...data,
        createdAt: now,
        updatedAt: now
      };
      inMemoryDB.processingJobs.push(job);
      return job;
    },
    async findById(id: string): Promise<DBProcessingJob | null> {
      return inMemoryDB.processingJobs.find(j => j.id === id) || null;
    },
    async findByIdempotencyKey(key: string): Promise<DBProcessingJob | null> {
      return inMemoryDB.processingJobs.find(j => j.idempotencyKey === key) || null;
    },
    async update(id: string, data: Partial<DBProcessingJob>): Promise<DBProcessingJob | null> {
      const job = inMemoryDB.processingJobs.find(j => j.id === id);
      if (!job) return null;
      Object.assign(job, data, { updatedAt: new Date() });
      return job;
    },
    async list(status?: JobStatus): Promise<DBProcessingJob[]> {
      return status ? inMemoryDB.processingJobs.filter(j => j.status === status) : inMemoryDB.processingJobs;
    }
  },

  devices: {
    async registerOrTouch(data: {
      userId: string;
      deviceId: string;
      deviceName: string;
      deviceType?: DeviceType;
      ipAddress?: string;
      userAgent?: string;
    }): Promise<DBDevice> {
      const existing = inMemoryDB.devices.find(d => d.userId === data.userId && d.deviceId === data.deviceId);
      const now = new Date();
      if (existing) {
        existing.lastActiveAt = now;
        existing.ipAddress = data.ipAddress || existing.ipAddress;
        existing.userAgent = data.userAgent || existing.userAgent;
        return existing;
      }
      const device: DBDevice = {
        id: uuidv4(),
        userId: data.userId,
        deviceId: data.deviceId,
        deviceName: data.deviceName,
        deviceType: data.deviceType || DeviceType.BROWSER,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
        lastActiveAt: now,
        createdAt: now
      };
      inMemoryDB.devices.push(device);
      return device;
    },
    async listByUser(userId: string): Promise<DBDevice[]> {
      return inMemoryDB.devices.filter(d => d.userId === userId);
    }
  },

  sessions: {
    async create(data: Omit<DBPlaybackSession, 'id' | 'startedAt' | 'lastHeartbeatAt'>): Promise<DBPlaybackSession> {
      const now = new Date();
      const session: DBPlaybackSession = {
        id: uuidv4(),
        ...data,
        startedAt: now,
        lastHeartbeatAt: now
      };
      inMemoryDB.playbackSessions.push(session);
      return session;
    },
    async findByToken(token: string): Promise<DBPlaybackSession | null> {
      return inMemoryDB.playbackSessions.find(s => s.sessionToken === token) || null;
    },
    async findById(id: string): Promise<DBPlaybackSession | null> {
      return inMemoryDB.playbackSessions.find(s => s.id === id) || null;
    },
    async getActiveSessionsForUser(userId: string): Promise<DBPlaybackSession[]> {
      const now = new Date();
      return inMemoryDB.playbackSessions.filter(
        s => s.userId === userId && s.status === SessionStatus.ACTIVE && s.expiresAt > now
      );
    },
    async updateHeartbeat(sessionId: string, positionSeconds: number, extendTtlSeconds = 300): Promise<DBPlaybackSession | null> {
      const session = inMemoryDB.playbackSessions.find(s => s.id === sessionId);
      if (!session) return null;
      const now = new Date();
      session.lastHeartbeatAt = now;
      session.currentPositionSeconds = positionSeconds;
      session.expiresAt = new Date(now.getTime() + extendTtlSeconds * 1000);
      return session;
    },
    async revoke(sessionId: string, reason: string): Promise<DBPlaybackSession | null> {
      const session = inMemoryDB.playbackSessions.find(s => s.id === sessionId);
      if (!session) return null;
      session.status = SessionStatus.REVOKED;
      session.revocationReason = reason;
      return session;
    },
    async revokeAllActiveForUser(userId: string, reason: string): Promise<void> {
      inMemoryDB.playbackSessions
        .filter(s => s.userId === userId && s.status === SessionStatus.ACTIVE)
        .forEach(s => {
          s.status = SessionStatus.REVOKED;
          s.revocationReason = reason;
        });
    }
  },

  progress: {
    async record(data: {
      userId: string;
      mediaItemId: string;
      positionSeconds: number;
      durationSeconds: number;
    }): Promise<DBViewingProgress> {
      const existing = inMemoryDB.viewingProgress.find(
        p => p.userId === data.userId && p.mediaItemId === data.mediaItemId
      );
      const completionPercentage = data.durationSeconds > 0
        ? Math.min(100, Math.round((data.positionSeconds / data.durationSeconds) * 10000) / 100)
        : 0;
      const completed = completionPercentage >= 90;
      const now = new Date();

      if (existing) {
        existing.lastPositionSeconds = data.positionSeconds;
        existing.durationSeconds = data.durationSeconds;
        existing.completionPercentage = completionPercentage;
        existing.completed = completed;
        existing.watchedAt = now;
        existing.updatedAt = now;
        return existing;
      }

      const progress: DBViewingProgress = {
        id: uuidv4(),
        userId: data.userId,
        mediaItemId: data.mediaItemId,
        lastPositionSeconds: data.positionSeconds,
        durationSeconds: data.durationSeconds,
        completionPercentage,
        completed,
        watchedAt: now,
        updatedAt: now
      };
      inMemoryDB.viewingProgress.push(progress);
      return progress;
    },
    async getByUserAndMedia(userId: string, mediaItemId: string): Promise<DBViewingProgress | null> {
      return inMemoryDB.viewingProgress.find(p => p.userId === userId && p.mediaItemId === mediaItemId) || null;
    },
    async listContinueWatching(userId: string, limit = 10): Promise<any[]> {
      const userProgress = inMemoryDB.viewingProgress
        .filter(p => p.userId === userId && !p.completed && p.lastPositionSeconds > 10)
        .sort((a, b) => b.watchedAt.getTime() - a.watchedAt.getTime())
        .slice(0, limit);

      return userProgress.map(p => {
        const media = inMemoryDB.mediaItems.find(m => m.id === p.mediaItemId);
        const poster = inMemoryDB.thumbnails.find(t => t.mediaItemId === p.mediaItemId && t.isPoster);
        const backdrop = inMemoryDB.thumbnails.find(t => t.mediaItemId === p.mediaItemId && t.isBackdrop);
        return {
          ...p,
          media: media ? {
            id: media.id,
            title: media.title,
            slug: media.slug,
            type: media.type,
            contentTier: media.contentTier,
            posterUrl: poster ? poster.imageUrl : null,
            backdropUrl: backdrop ? backdrop.imageUrl : null
          } : null
        };
      });
    }
  },

  playlists: {
    async findById(id: string): Promise<(DBPlaylist & { items: any[] }) | null> {
      const pl = inMemoryDB.playlists.find(p => p.id === id);
      if (!pl) return null;
      const items = inMemoryDB.playlistItems
        .filter(i => i.playlistId === id)
        .sort((a, b) => a.position - b.position)
        .map(i => {
          const media = inMemoryDB.mediaItems.find(m => m.id === i.mediaItemId);
          const poster = inMemoryDB.thumbnails.find(t => t.mediaItemId === i.mediaItemId && t.isPoster);
          return {
            ...i,
            media: media ? {
              id: media.id,
              title: media.title,
              slug: media.slug,
              durationSeconds: media.durationSeconds,
              posterUrl: poster ? poster.imageUrl : null
            } : null
          };
        });
      return { ...pl, items };
    },
    async listByUser(userId: string): Promise<DBPlaylist[]> {
      return inMemoryDB.playlists.filter(p => p.userId === userId);
    },
    async create(data: Omit<DBPlaylist, 'id' | 'createdAt' | 'updatedAt'>): Promise<DBPlaylist> {
      const now = new Date();
      const pl: DBPlaylist = {
        id: uuidv4(),
        ...data,
        createdAt: now,
        updatedAt: now
      };
      inMemoryDB.playlists.push(pl);
      return pl;
    },
    async addItem(playlistId: string, mediaItemId: string): Promise<DBPlaylistItem> {
      const existing = inMemoryDB.playlistItems.find(i => i.playlistId === playlistId && i.mediaItemId === mediaItemId);
      if (existing) return existing;
      const currentItems = inMemoryDB.playlistItems.filter(i => i.playlistId === playlistId);
      const position = currentItems.length;
      const item: DBPlaylistItem = {
        id: uuidv4(),
        playlistId,
        mediaItemId,
        position,
        addedAt: new Date()
      };
      inMemoryDB.playlistItems.push(item);
      return item;
    },
    async removeItem(playlistId: string, mediaItemId: string): Promise<boolean> {
      const before = inMemoryDB.playlistItems.length;
      inMemoryDB.playlistItems = inMemoryDB.playlistItems.filter(
        i => !(i.playlistId === playlistId && i.mediaItemId === mediaItemId)
      );
      // Re-index remaining positions
      inMemoryDB.playlistItems
        .filter(i => i.playlistId === playlistId)
        .sort((a, b) => a.position - b.position)
        .forEach((item, idx) => { item.position = idx; });
      return inMemoryDB.playlistItems.length < before;
    },
    async delete(id: string): Promise<boolean> {
      const before = inMemoryDB.playlists.length;
      inMemoryDB.playlists = inMemoryDB.playlists.filter(p => p.id !== id);
      inMemoryDB.playlistItems = inMemoryDB.playlistItems.filter(i => i.playlistId !== id);
      return inMemoryDB.playlists.length < before;
    }
  },

  audit: {
    async log(data: Omit<DBAuditLog, 'id' | 'createdAt'>): Promise<DBAuditLog> {
      const logEntry: DBAuditLog = {
        id: uuidv4(),
        ...data,
        createdAt: new Date()
      };
      inMemoryDB.auditLogs.push(logEntry);
      return logEntry;
    },
    async list(limit = 50): Promise<DBAuditLog[]> {
      return inMemoryDB.auditLogs.slice(-limit).reverse();
    }
  }
};
