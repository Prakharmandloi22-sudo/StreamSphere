import { Request, Response, NextFunction } from 'express';
import { verifyJwtToken } from '../utils/crypto';
import { sendError, AppError } from '../utils/response';
import { AuthenticatedUser, Role, UserStatus } from '../types';
import { db } from '../services/database';

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      sendError(res, 'Authorization token required', 401, 'UNAUTHORIZED');
      return;
    }

    const token = authHeader.substring(7);
    let decoded: any;
    try {
      decoded = verifyJwtToken(token);
    } catch (err: any) {
      if (err.name === 'TokenExpiredError') {
        sendError(res, 'Access token expired', 401, 'TOKEN_EXPIRED');
        return;
      }
      sendError(res, 'Invalid authorization token', 401, 'INVALID_TOKEN');
      return;
    }

    if (!decoded || !decoded.userId) {
      sendError(res, 'Invalid token payload', 401, 'INVALID_TOKEN');
      return;
    }

    // Check user in database/repository
    const user = await db.users.findById(decoded.userId);
    if (!user) {
      sendError(res, 'User not found or deleted', 401, 'USER_NOT_FOUND');
      return;
    }

    if (user.status === UserStatus.SUSPENDED) {
      sendError(res, 'User account is suspended', 403, 'ACCOUNT_SUSPENDED');
      return;
    }

    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      status: user.status,
      deviceId: req.headers['x-device-id'] as string || 'default-browser'
    };

    next();
  } catch (error: any) {
    sendError(res, error.message || 'Authentication failed', 401, 'AUTH_ERROR');
  }
}

export async function optionalAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }

  try {
    const token = authHeader.substring(7);
    const decoded: any = verifyJwtToken(token);
    if (decoded && decoded.userId) {
      const user = await db.users.findById(decoded.userId);
      if (user && user.status === UserStatus.ACTIVE) {
        req.user = {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          status: user.status,
          deviceId: req.headers['x-device-id'] as string || 'default-browser'
        };
      }
    }
  } catch (err) {
    // Ignore invalid/expired token in optionalAuth
  }
  next();
}
