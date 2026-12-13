import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { UserRole } from '@prisma/client';
import rateLimit from 'express-rate-limit';
import { prisma } from '../prisma.js';
import { config } from '../config.js';
import {
  AuthenticatedRequest,
  generateOpaqueToken,
  hashSessionToken,
  recordAuditLog,
  requireAuth,
  verifyCsrf,
} from '../middleware/auth.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: config.nodeEnv === 'test' ? 500 : 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please wait a few minutes and try again.' },
});

const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
    email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128)
      .regex(/[A-Za-z]/, 'Password must include a letter')
      .regex(/[0-9]/, 'Password must include a number'),
    confirmPassword: z.string(),
    hostelBlock: z.string().trim().max(30).optional(),
    roomPreference: z.string().trim().max(60).optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  hostelBlock: z.string().trim().max(30).nullable().optional(),
  roomPreference: z.string().trim().max(60).nullable().optional(),
});

async function createSessionForUser(userId: string, req: AuthenticatedRequest) {
  const rawToken = generateOpaqueToken(32);
  const csrfToken = generateOpaqueToken(24);
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + config.sessionTtlHours * 60 * 60 * 1000);

  await prisma.session.create({
    data: {
      tokenHash,
      csrfToken,
      userId,
      expiresAt,
      ipAddress: req.ip ?? null,
      userAgent: req.get('user-agent')?.slice(0, 200) ?? null,
    },
  });

  return { rawToken, csrfToken, expiresAt };
}

function setSessionCookie(res: import('express').Response, rawToken: string, expiresAt: Date) {
  res.cookie(config.cookieName, rawToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.nodeEnv === 'production',
    expires: expiresAt,
    path: '/',
  });
}

router.post('/register', authLimiter, async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid registration input',
        issues: parsed.error.issues,
      });
    }

    const { name, email, password, hostelBlock, roomPreference } = parsed.data;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({
        error: 'An account with this email already exists. Please sign in instead.',
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    // Self-registration ALWAYS assigns STUDENT role; responders/admins cannot self-escalate.
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: UserRole.STUDENT,
        hostelBlock: hostelBlock || 'BH-6',
        roomPreference: roomPreference || 'SL-BH6-B-214',
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        responderTitle: true,
        hostelBlock: true,
        roomPreference: true,
      },
    });

    const { rawToken, csrfToken, expiresAt } = await createSessionForUser(user.id, req);
    setSessionCookie(res, rawToken, expiresAt);

    await recordAuditLog({
      actorUserId: user.id,
      actorEmail: user.email,
      action: 'USER_REGISTERED',
      targetType: 'User',
      targetId: user.id,
      details: { role: user.role },
      ipAddress: req.ip,
    });

    return res.status(201).json({ user, csrfToken });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', authLimiter, async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid credentials payload',
      });
    }

    const { email, password } = parsed.data;
    const userRecord = await prisma.user.findUnique({ where: { email } });

    if (!userRecord) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, userRecord.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const { rawToken, csrfToken, expiresAt } = await createSessionForUser(userRecord.id, req);
    setSessionCookie(res, rawToken, expiresAt);

    const user = {
      id: userRecord.id,
      name: userRecord.name,
      email: userRecord.email,
      role: userRecord.role,
      responderTitle: userRecord.responderTitle,
      hostelBlock: userRecord.hostelBlock,
      roomPreference: userRecord.roomPreference,
    };

    if (user.role !== UserRole.STUDENT) {
      await recordAuditLog({
        actorUserId: user.id,
        actorEmail: user.email,
        action: 'PRIVILEGED_LOGIN',
        targetType: 'User',
        targetId: user.id,
        details: { role: user.role },
        ipAddress: req.ip,
      });
    }

    return res.json({ user, csrfToken });
  } catch (err) {
    return next(err);
  }
});

router.post('/logout', async (req: AuthenticatedRequest, res, next) => {
  try {
    if (req.sessionId) {
      await prisma.session.delete({ where: { id: req.sessionId } }).catch(() => {});
    }
    res.clearCookie(config.cookieName, { path: '/' });
    return res.json({ message: 'Signed out cleanly.' });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', (req: AuthenticatedRequest, res) => {
  if (!req.user) {
    return res.json({ user: null, csrfToken: null, simulationMode: config.simulationMode });
  }
  return res.json({
    user: req.user,
    csrfToken: req.csrfToken,
    simulationMode: config.simulationMode,
  });
});

router.patch('/profile', requireAuth, verifyCsrf, async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = profileSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile update' });
    }
    const updated = await prisma.user.update({
      where: { id: req.user!.id },
      data: {
        name: parsed.data.name,
        hostelBlock: parsed.data.hostelBlock ?? null,
        roomPreference: parsed.data.roomPreference ?? null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        responderTitle: true,
        hostelBlock: true,
        roomPreference: true,
      },
    });
    return res.json({ user: updated });
  } catch (err) {
    return next(err);
  }
});

router.get('/my-incidents', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const incidents = await prisma.incident.findMany({
      where: { studentUserId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      include: {
        room: {
          select: {
            blockCode: true,
            blockName: true,
            wing: true,
            floor: true,
            roomNumber: true,
            routeText: true,
            qrToken: true,
          },
        },
        dispatchEvents: true,
      },
    });
    return res.json({ incidents });
  } catch (err) {
    return next(err);
  }
});

export default router;
