import { Request, Response, NextFunction } from 'express';
import { db } from '../services/database';
import { sendSuccess } from '../utils/response';

export class AdminController {
  async getSystemStats(req: Request, res: Response, next: NextFunction) {
    try {
      const users = await db.users.listAll();
      const catalog = await db.media.list({ limit: 1000 });
      const activeSessions = inMemoryDB.playbackSessions.filter(s => s.status === 'ACTIVE');
      const jobs = await db.jobs.list();
      const auditLogs = await db.audit.list(20);

      const stats = {
        totalUsers: users.length,
        totalMediaItems: catalog.total,
        activeStreams: activeSessions.length,
        queuedJobs: jobs.filter(j => j.status === 'QUEUED' || j.status === 'PROCESSING').length,
        recentAuditLogs: auditLogs
      };

      return sendSuccess(res, stats);
    } catch (err) {
      next(err);
    }
  }

  async listUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const users = await db.users.listAll();
      const sanitized = users.map(u => ({
        id: u.id,
        email: u.email,
        name: u.name,
        role: u.role,
        status: u.status,
        createdAt: u.createdAt
      }));
      return sendSuccess(res, sanitized);
    } catch (err) {
      next(err);
    }
  }

  async listJobs(req: Request, res: Response, next: NextFunction) {
    try {
      const jobs = await db.jobs.list();
      return sendSuccess(res, jobs);
    } catch (err) {
      next(err);
    }
  }

  async getAuditLogs(req: Request, res: Response, next: NextFunction) {
    try {
      const logs = await db.audit.list(100);
      return sendSuccess(res, logs);
    } catch (err) {
      next(err);
    }
  }
}

import { inMemoryDB } from '../services/database';
export const adminController = new AdminController();
