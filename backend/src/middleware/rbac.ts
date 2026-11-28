import { Request, Response, NextFunction } from 'express';
import { Role } from '../types';
import { sendError } from '../utils/response';

/**
 * Enforces Role-Based Access Control (RBAC).
 * Supports single role or multiple authorized roles.
 */
export function requireRole(allowedRoles: Role | Role[]) {
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
      return;
    }

    // ADMIN has full access to all roles
    if (req.user.role === Role.ADMIN) {
      return next();
    }

    if (!roles.includes(req.user.role)) {
      sendError(
        res,
        `Forbidden: Role '${req.user.role}' is not authorized to access this resource`,
        403,
        'FORBIDDEN',
        { requiredRoles: roles, currentRole: req.user.role }
      );
      return;
    }

    next();
  };
}
