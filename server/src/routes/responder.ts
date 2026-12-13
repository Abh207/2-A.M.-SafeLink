import { Router } from 'express';
import { z } from 'zod';
import { IncidentStatus, UserRole } from '@prisma/client';
import { prisma } from '../prisma.js';
import {
  AuthenticatedRequest,
  recordAuditLog,
  requireAuth,
  requireRole,
  verifyCsrf,
} from '../middleware/auth.js';

const router = Router();

router.use(requireAuth, requireRole(UserRole.RESPONDER, UserRole.ADMIN));

const transitionSchema = z.object({
  status: z.nativeEnum(IncidentStatus),
  note: z.string().trim().max(300).optional(),
  assignToSelf: z.boolean().optional().default(true),
});

router.get('/incidents', async (req, res, next) => {
  try {
    const statusFilter = typeof req.query.status === 'string' ? req.query.status : undefined;
    const categoryFilter = typeof req.query.category === 'string' ? req.query.category : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';

    const where: Record<string, unknown> = {};
    if (statusFilter && statusFilter !== 'ALL') {
      where.status = statusFilter;
    }
    if (categoryFilter && categoryFilter !== 'ALL') {
      where.category = categoryFilter;
    }
    if (q) {
      where.OR = [
        { publicRef: { contains: q } },
        { receiptNumber: { contains: q } },
        { room: { roomNumber: { contains: q } } },
        { room: { blockCode: { contains: q } } },
      ];
    }

    const incidents = await prisma.incident.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        room: true,
        dispatchEvents: true,
        statusHistory: { orderBy: { createdAt: 'desc' }, take: 5 },
      },
    });

    return res.json({ incidents });
  } catch (err) {
    return next(err);
  }
});

router.patch('/incidents/:id/transition', verifyCsrf, async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = transitionSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid transition' });
    }

    const existing = await prisma.incident.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    const { status, note, assignToSelf } = parsed.data;
    const now = new Date();

    const updated = await prisma.$transaction(async (tx) => {
      const data: Record<string, unknown> = { status };
      if (assignToSelf) {
        data.assignedResponderId = req.user!.id;
        data.assignedResponderName = req.user!.name;
        data.assignedResponderRole = req.user!.responderTitle || 'Authorized Campus Responder';
      }
      if (status === IncidentStatus.ARRIVED && !existing.arrivedAt) {
        data.arrivedAt = now;
      }
      if (status === IncidentStatus.HANDED_OVER && !existing.handedOverAt) {
        data.handedOverAt = now;
      }
      if (status === IncidentStatus.CLOSED) {
        data.closedAt = now;
        if (!existing.receiptNumber) {
          const receipts = await tx.incident.findMany({
            where: { receiptNumber: { not: null } },
            select: { receiptNumber: true },
          });
          let maxNum = 203;
          for (const r of receipts) {
            const m = r.receiptNumber?.match(/^#SL-(\d+)$/);
            if (m && Number(m[1]) > maxNum) maxNum = Number(m[1]);
          }
          data.receiptNumber = `#SL-${maxNum + 1}`;
        }
      }

      const inc = await tx.incident.update({
        where: { id: existing.id },
        data,
        include: { room: true, dispatchEvents: true },
      });

      await tx.incidentStatusEvent.create({
        data: {
          incidentId: existing.id,
          fromStatus: existing.status,
          toStatus: status,
          actorUserId: req.user!.id,
          actorRole: req.user!.role,
          note: note || `Responder updated status to ${status}`,
        },
      });

      return inc;
    });

    await recordAuditLog({
      actorUserId: req.user!.id,
      actorEmail: req.user!.email,
      action: 'RESPONDER_INCIDENT_TRANSITION',
      targetType: 'Incident',
      targetId: existing.id,
      details: { fromStatus: existing.status, toStatus: status, publicRef: existing.publicRef },
      ipAddress: req.ip,
    });

    return res.json({ incident: updated });
  } catch (err) {
    return next(err);
  }
});

router.get('/kits', async (_req, res, next) => {
  try {
    const kits = await prisma.firstAidKit.findMany({
      orderBy: [{ blockCode: 'asc' }, { floor: 'asc' }],
    });
    return res.json({
      kits: kits.map((k) => ({ ...k, items: JSON.parse(k.itemsJson) })),
    });
  } catch (err) {
    return next(err);
  }
});

router.patch('/kits/:id/verify', verifyCsrf, async (req: AuthenticatedRequest, res, next) => {
  try {
    const sealStatus = req.body?.sealStatus === 'NEEDS_RESTOCK' ? 'NEEDS_RESTOCK' : 'SEAL_VERIFIED';
    const updated = await prisma.firstAidKit.update({
      where: { id: req.params.id },
      data: {
        sealStatus,
        lastVerifiedAt: new Date(),
        verifiedBy: req.user!.name,
      },
    });
    await recordAuditLog({
      actorUserId: req.user!.id,
      actorEmail: req.user!.email,
      action: 'KIT_SEAL_VERIFIED',
      targetType: 'FirstAidKit',
      targetId: updated.id,
      details: { sealStatus, blockCode: updated.blockCode, floor: updated.floor },
      ipAddress: req.ip,
    });
    return res.json({ kit: { ...updated, items: JSON.parse(updated.itemsJson) } });
  } catch (err) {
    return next(err);
  }
});

export default router;
