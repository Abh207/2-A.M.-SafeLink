import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import type { UserRole } from '@prisma/client';
import { prisma } from '../prisma.js';
import { config } from '../config.js';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  responderTitle: string | null;
  hostelBlock: string | null;
  roomPreference: string | null;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
  csrfToken?: string;
  sessionId?: string;
}

export function hashSessionToken(token: string): string {
  return crypto.createHmac('sha256', config.sessionSecret).update(token).digest('hex');
}

export function generateOpaqueToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('hex');
}

export async function attachSession(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  try {
    const rawToken = req.cookies?.[config.cookieName];
    if (!rawToken || typeof rawToken !== 'string') {
      return next();
    }
    const tokenHash = hashSessionToken(rawToken);
    const session = await prisma.session.findUnique({
      where: { tokenHash },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            responderTitle: true,
            hostelBlock: true,
            roomPreference: true,
          },
        },
      },
    });

    if (!session || session.expiresAt.getTime() < Date.now()) {
      if (session) {
        await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
      }
      return next();
    }

    req.user = session.user;
    req.csrfToken = session.csrfToken;
    req.sessionId = session.id;
    return next();
  } catch (err) {
    return next(err);
  }
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  return next();
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'Access denied. Your account does not have permission for this action.',
      });
    }
    return next();
  };
}

export function verifyCsrf(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user || !req.csrfToken) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  const headerToken = req.headers['x-csrf-token'];
  if (!headerToken || typeof headerToken !== 'string' || headerToken !== req.csrfToken) {
    return res.status(403).json({ error: 'Invalid or missing CSRF token.' });
  }
  return next();
}

export async function recordAuditLog(params: {
  actorUserId?: string | null;
  actorEmail?: string | null;
  action: string;
  targetType: string;
  targetId?: string | null;
  details?: Record<string, unknown>;
  ipAddress?: string | null;
}) {
  await prisma.auditLog.create({
    data: {
      actorUserId: params.actorUserId ?? null,
      actorEmail: params.actorEmail ?? null,
      action: params.action,
      targetType: params.targetType,
      targetId: params.targetId ?? null,
      detailsJson: params.details ? JSON.stringify(params.details) : null,
      ipAddress: params.ipAddress ?? null,
    },
  });
}
