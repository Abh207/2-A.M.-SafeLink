import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { UserRole } from '@prisma/client';
import { prisma } from '../prisma.js';
import {
  AuthenticatedRequest,
  recordAuditLog,
  requireAuth,
  requireRole,
  verifyCsrf,
} from '../middleware/auth.js';

const router = Router();

router.use(requireAuth, requireRole(UserRole.ADMIN));

const roomSchema = z.object({
  blockCode: z.string().trim().min(2).max(20),
  blockName: z.string().trim().min(2).max(60),
  wing: z.string().trim().min(1).max(20),
  floor: z.coerce.number().int().min(0).max(30),
  roomNumber: z.string().trim().min(1).max(20),
  nightGate: z.string().trim().min(2).max(40),
  staircase: z.string().trim().min(2).max(40),
  entranceSide: z.string().trim().min(2).max(40),
});

const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  role: z.string().trim().min(2).max(40),
  phoneNumber: z.string().trim().min(5).max(30),
  hostelBlock: z.string().trim().max(30).nullable().optional(),
  activeHours: z.string().trim().min(2).max(40).default('24/7'),
  isPrimaryOffline: z.boolean().default(false),
  isVerified: z.boolean().default(false),
  isSimulationOnly: z.boolean().default(true),
});

const roleUpdateSchema = z.object({
  role: z.nativeEnum(UserRole),
  responderTitle: z.string().trim().max(80).nullable().optional(),
  hostelBlock: z.string().trim().max(30).nullable().optional(),
});

// Rooms & QR Management
router.get('/rooms', async (_req, res, next) => {
  try {
    const rooms = await prisma.hostelRoom.findMany({
      orderBy: [{ blockCode: 'asc' }, { floor: 'asc' }, { roomNumber: 'asc' }],
    });
    return res.json({ rooms });
  } catch (err) {
    return next(err);
  }
});

router.post('/rooms', verifyCsrf, async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = roomSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid room input' });
    }
    const d = parsed.data;
    const qrToken = `SL-${d.blockCode.replace(/[^A-Za-z0-9]/g, '')}-${d.wing.toUpperCase()}-${d.roomNumber}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const routeText = `${d.nightGate} → ${d.staircase} (${d.entranceSide})`;

    const room = await prisma.hostelRoom.create({
      data: {
        ...d,
        routeText,
        qrToken,
        qrVersion: 1,
        isActive: true,
      },
    });

    await recordAuditLog({
      actorUserId: req.user!.id,
      actorEmail: req.user!.email,
      action: 'ADMIN_CREATE_ROOM',
      targetType: 'HostelRoom',
      targetId: room.id,
      details: { qrToken, routeText },
      ipAddress: req.ip,
    });

    return res.status(201).json({ room });
  } catch (err) {
    return next(err);
  }
});

router.post('/rooms/:id/regenerate-qr', verifyCsrf, async (req: AuthenticatedRequest, res, next) => {
  try {
    const existing = await prisma.hostelRoom.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ error: 'Room not found' });

    const newQrToken = `SL-${existing.blockCode.replace(/[^A-Za-z0-9]/g, '')}-${existing.wing}-${existing.roomNumber}-V${existing.qrVersion + 1}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const updated = await prisma.hostelRoom.update({
      where: { id: existing.id },
      data: {
        qrToken: newQrToken,
        qrVersion: existing.qrVersion + 1,
      },
    });

    await recordAuditLog({
      actorUserId: req.user!.id,
      actorEmail: req.user!.email,
      action: 'ADMIN_REGENERATE_QR',
      targetType: 'HostelRoom',
      targetId: updated.id,
      details: { oldToken: existing.qrToken, newToken: newQrToken, qrVersion: updated.qrVersion },
      ipAddress: req.ip,
    });

    return res.json({ room: updated });
  } catch (err) {
    return next(err);
  }
});

router.delete('/rooms/:id', verifyCsrf, async (req: AuthenticatedRequest, res, next) => {
  try {
    const existing = await prisma.hostelRoom.findUnique({
      where: { id: req.params.id },
      include: { _count: { select: { incidents: true } } },
    });
    if (!existing) return res.status(404).json({ error: 'Room not found' });

    if (existing._count.incidents > 0) {
      const deactivated = await prisma.hostelRoom.update({
        where: { id: existing.id },
        data: { isActive: false },
      });
      await recordAuditLog({
        actorUserId: req.user!.id,
        actorEmail: req.user!.email,
        action: 'ADMIN_DEACTIVATE_ROOM',
        targetType: 'HostelRoom',
        targetId: existing.id,
        ipAddress: req.ip,
      });
      return res.json({ room: deactivated, archived: true });
    }

    await prisma.hostelRoom.delete({ where: { id: existing.id } });
    await recordAuditLog({
      actorUserId: req.user!.id,
      actorEmail: req.user!.email,
      action: 'ADMIN_DELETE_ROOM',
      targetType: 'HostelRoom',
      targetId: existing.id,
      ipAddress: req.ip,
    });
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

// Emergency Contacts Configuration
router.get('/contacts', async (_req, res, next) => {
  try {
    const contacts = await prisma.emergencyContact.findMany({
      orderBy: [{ isPrimaryOffline: 'desc' }, { name: 'asc' }],
    });
    return res.json({ contacts });
  } catch (err) {
    return next(err);
  }
});

router.post('/contacts', verifyCsrf, async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid contact input' });
    }
    const contact = await prisma.$transaction(async (tx) => {
      if (parsed.data.isPrimaryOffline) {
        await tx.emergencyContact.updateMany({ data: { isPrimaryOffline: false } });
      }
      return tx.emergencyContact.create({ data: parsed.data });
    });

    await recordAuditLog({
      actorUserId: req.user!.id,
      actorEmail: req.user!.email,
      action: 'ADMIN_CREATE_CONTACT',
      targetType: 'EmergencyContact',
      targetId: contact.id,
      details: { role: contact.role, isVerified: contact.isVerified },
      ipAddress: req.ip,
    });

    return res.status(201).json({ contact });
  } catch (err) {
    return next(err);
  }
});

router.patch('/contacts/:id', verifyCsrf, async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = contactSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid contact update' });
    }

    const contact = await prisma.$transaction(async (tx) => {
      if (parsed.data.isPrimaryOffline) {
        await tx.emergencyContact.updateMany({ data: { isPrimaryOffline: false } });
      }
      return tx.emergencyContact.update({
        where: { id: req.params.id },
        data: parsed.data,
      });
    });

    await recordAuditLog({
      actorUserId: req.user!.id,
      actorEmail: req.user!.email,
      action: 'ADMIN_UPDATE_CONTACT',
      targetType: 'EmergencyContact',
      targetId: contact.id,
      ipAddress: req.ip,
    });

    return res.json({ contact });
  } catch (err) {
    return next(err);
  }
});

router.delete('/contacts/:id', verifyCsrf, async (req: AuthenticatedRequest, res, next) => {
  try {
    await prisma.emergencyContact.delete({ where: { id: req.params.id } });
    await recordAuditLog({
      actorUserId: req.user!.id,
      actorEmail: req.user!.email,
      action: 'ADMIN_DELETE_CONTACT',
      targetType: 'EmergencyContact',
      targetId: req.params.id,
      ipAddress: req.ip,
    });
    return res.json({ deleted: true });
  } catch (err) {
    return next(err);
  }
});

// User & Role Management
router.get('/users', async (_req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        responderTitle: true,
        hostelBlock: true,
        roomPreference: true,
        createdAt: true,
      },
    });
    return res.json({ users });
  } catch (err) {
    return next(err);
  }
});

router.patch('/users/:id/role', verifyCsrf, async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = roleUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid role payload' });
    }
    if (req.params.id === req.user!.id && parsed.data.role !== UserRole.ADMIN) {
      return res.status(400).json({ error: 'Cannot demote your own active admin session.' });
    }

    const updated = await prisma.user.update({
      where: { id: req.params.id },
      data: {
        role: parsed.data.role,
        responderTitle: parsed.data.responderTitle ?? null,
        hostelBlock: parsed.data.hostelBlock ?? null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        responderTitle: true,
        hostelBlock: true,
      },
    });

    await recordAuditLog({
      actorUserId: req.user!.id,
      actorEmail: req.user!.email,
      action: 'ADMIN_UPDATE_USER_ROLE',
      targetType: 'User',
      targetId: updated.id,
      details: { role: updated.role },
      ipAddress: req.ip,
    });

    return res.json({ user: updated });
  } catch (err) {
    return next(err);
  }
});

// First-Aid Steps & Audit Logs
router.get('/steps', async (_req, res, next) => {
  try {
    const steps = await prisma.firstAidStep.findMany({
      orderBy: [{ category: 'asc' }, { stepNumber: 'asc' }],
    });
    return res.json({ steps });
  } catch (err) {
    return next(err);
  }
});

router.patch('/steps/:id', verifyCsrf, async (req: AuthenticatedRequest, res, next) => {
  try {
    const stepSchema = z.object({
      title: z.string().trim().min(2).max(80),
      description: z.string().trim().min(5).max(400),
      safetyNote: z.string().trim().max(300).nullable().optional(),
    });
    const parsed = stepSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid step update' });
    }
    const updated = await prisma.firstAidStep.update({
      where: { id: req.params.id },
      data: parsed.data,
    });
    await recordAuditLog({
      actorUserId: req.user!.id,
      actorEmail: req.user!.email,
      action: 'ADMIN_UPDATE_FIRST_AID_STEP',
      targetType: 'FirstAidStep',
      targetId: updated.id,
      ipAddress: req.ip,
    });
    return res.json({ step: updated });
  } catch (err) {
    return next(err);
  }
});

router.get('/audit-logs', async (_req, res, next) => {
  try {
    const logs = await prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return res.json({ logs });
  } catch (err) {
    return next(err);
  }
});

export default router;
