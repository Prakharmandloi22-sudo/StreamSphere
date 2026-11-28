export type Role = 'VIEWER' | 'CONTENT_EDITOR' | 'MEDIA_OPS' | 'SUBSCRIPTION_SUPPORT' | 'ADMIN';
export type ContentTier = 'FREE' | 'BASIC' | 'STANDARD' | 'PREMIUM';
export type ContentType = 'MOVIE' | 'SERIES' | 'EPISODE';
export type SubscriptionStatus = 'ACTIVE' | 'PAST_DUE' | 'CANCELED' | 'EXPIRED';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  status: string;
  subscription?: {
    planCode: string;
    planName: string;
    status: SubscriptionStatus;
    maxResolution: string;
    maxConcurrentStreams: number;
    currentPeriodEnd: string;
  } | null;
}

export interface MediaItem {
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
  posterUrl?: string | null;
  backdropUrl?: string | null;
  availableQualities?: string[];
  renditions?: any[];
  thumbnails?: any[];
  episodes?: MediaItem[];
}

export interface ViewingProgress {
  id: string;
  mediaItemId: string;
  lastPositionSeconds: number;
  durationSeconds: number;
  completionPercentage: number;
  completed: boolean;
  media?: MediaItem | null;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  code: string;
  maxResolution: string;
  maxConcurrentStreams: number;
  priceMonthlyCents: number;
  currency: string;
  features: string[];
}

export interface Playlist {
  id: string;
  title: string;
  description?: string;
  isPublic: boolean;
  items: Array<{
    id: string;
    position: number;
    media: MediaItem;
  }>;
}

export interface PlaybackAuthResponse {
  sessionId: string;
  playbackToken: string;
  expiresAt: string;
  streamUrl: string;
  maxResolution: string;
  availableQualities: string[];
  resumePositionSeconds: number;
}
