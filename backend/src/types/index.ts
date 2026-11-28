export enum Role {
  VIEWER = 'VIEWER',
  CONTENT_EDITOR = 'CONTENT_EDITOR',
  MEDIA_OPS = 'MEDIA_OPS',
  SUBSCRIPTION_SUPPORT = 'SUBSCRIPTION_SUPPORT',
  ADMIN = 'ADMIN'
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED'
}

export enum ContentTier {
  FREE = 'FREE',
  BASIC = 'BASIC',
  STANDARD = 'STANDARD',
  PREMIUM = 'PREMIUM'
}

export enum ContentType {
  MOVIE = 'MOVIE',
  SERIES = 'SERIES',
  EPISODE = 'EPISODE'
}

export enum ContentStatus {
  DRAFT = 'DRAFT',
  PROCESSING = 'PROCESSING',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED'
}

export enum AssetStatus {
  UPLOADED = 'UPLOADED',
  PROCESSING = 'PROCESSING',
  READY = 'READY',
  FAILED = 'FAILED'
}

export enum JobType {
  METADATA_EXTRACTION = 'METADATA_EXTRACTION',
  THUMBNAIL_GENERATION = 'THUMBNAIL_GENERATION',
  TRANSCODING_HLS = 'TRANSCODING_HLS'
}

export enum JobStatus {
  QUEUED = 'QUEUED',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  RETRIED = 'RETRIED'
}

export enum SubscriptionStatus {
  ACTIVE = 'ACTIVE',
  PAST_DUE = 'PAST_DUE',
  CANCELED = 'CANCELED',
  EXPIRED = 'EXPIRED'
}

export enum SessionStatus {
  ACTIVE = 'ACTIVE',
  EXPIRED = 'EXPIRED',
  REVOKED = 'REVOKED',
  TERMINATED = 'TERMINATED'
}

export enum DeviceType {
  BROWSER = 'BROWSER',
  MOBILE = 'MOBILE',
  TV = 'TV',
  DESKTOP = 'DESKTOP'
}

export interface UserDTO {
  id: string;
  email: string;
  name: string;
  role: Role;
  status: UserStatus;
  createdAt: Date | string;
  subscription?: {
    planCode: string;
    planName: string;
    status: SubscriptionStatus;
    maxResolution: string;
    maxConcurrentStreams: number;
    currentPeriodEnd: Date | string;
  } | null;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  status: UserStatus;
  deviceId?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
    requestId?: string;
    timestamp?: string;
    [key: string]: any;
  };
}
