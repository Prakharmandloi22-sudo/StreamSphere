import { db, DBUser } from './database';
import { hashPassword, comparePassword, generateAccessToken, generateRefreshToken, hashToken } from '../utils/crypto';
import { AppError } from '../utils/response';
import { Role, UserStatus, UserDTO } from '../types';

export class AuthService {
  async register(params: {
    email: string;
    password: string;
    name: string;
    role?: Role;
  }): Promise<{ user: UserDTO; accessToken: string; refreshToken: string }> {
    const existing = await db.users.findByEmail(params.email);
    if (existing) {
      throw new AppError('Email is already registered', 409, 'EMAIL_EXISTS');
    }

    const passwordHash = await hashPassword(params.password);
    const user = await db.users.create({
      email: params.email,
      passwordHash,
      name: params.name,
      role: params.role || Role.VIEWER,
      status: UserStatus.ACTIVE
    });

    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role
    });

    const rawRefreshToken = generateRefreshToken();
    const tokenHash = hashToken(rawRefreshToken);
    await db.refreshTokens.create({
      userId: user.id,
      tokenHash,
      expiresAt: new Date(Date.now() + 7 * 86400000)
    });

    return {
      user: this.toDTO(user),
      accessToken,
      refreshToken: rawRefreshToken
    };
  }

  async login(params: {
    email: string;
    password: string;
    deviceId?: string;
  }): Promise<{ user: UserDTO; accessToken: string; refreshToken: string }> {
    const user = await db.users.findByEmail(params.email);
    if (!user) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    if (user.status === UserStatus.SUSPENDED) {
      throw new AppError('User account is suspended', 403, 'ACCOUNT_SUSPENDED');
    }

    const isValid = await comparePassword(params.password, user.passwordHash);
    if (!isValid) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role
    });

    const rawRefreshToken = generateRefreshToken();
    const tokenHash = hashToken(rawRefreshToken);
    await db.refreshTokens.create({
      userId: user.id,
      tokenHash,
      deviceInfo: params.deviceId,
      expiresAt: new Date(Date.now() + 7 * 86400000)
    });

    // Fetch active subscription for user DTO
    const activeSub = await db.subscriptions.findActiveByUserId(user.id);
    const userDto = this.toDTO(user, activeSub);

    return {
      user: userDto,
      accessToken,
      refreshToken: rawRefreshToken
    };
  }

  async refresh(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    const tokenHash = hashToken(refreshToken);
    const stored = await db.refreshTokens.findByHash(tokenHash);

    if (!stored || stored.expiresAt < new Date()) {
      throw new AppError('Invalid or expired refresh token', 401, 'INVALID_REFRESH_TOKEN');
    }

    const user = await db.users.findById(stored.userId);
    if (!user || user.status === UserStatus.SUSPENDED) {
      throw new AppError('User not found or suspended', 401, 'USER_INACTIVE');
    }

    // Rotate refresh token
    await db.refreshTokens.revoke(tokenHash);
    const newRawRefreshToken = generateRefreshToken();
    const newTokenHash = hashToken(newRawRefreshToken);

    await db.refreshTokens.create({
      userId: user.id,
      tokenHash: newTokenHash,
      expiresAt: new Date(Date.now() + 7 * 86400000)
    });

    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role
    });

    return {
      accessToken,
      refreshToken: newRawRefreshToken
    };
  }

  async logout(refreshToken?: string, userId?: string): Promise<void> {
    if (refreshToken) {
      const tokenHash = hashToken(refreshToken);
      await db.refreshTokens.revoke(tokenHash);
    }
  }

  toDTO(user: DBUser, sub?: any): UserDTO {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      status: user.status,
      createdAt: user.createdAt,
      subscription: sub ? {
        planCode: sub.plan.code,
        planName: sub.plan.name,
        status: sub.status,
        maxResolution: sub.plan.maxResolution,
        maxConcurrentStreams: sub.plan.maxConcurrentStreams,
        currentPeriodEnd: sub.currentPeriodEnd
      } : null
    };
  }
}

export const authService = new AuthService();
