import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import rateLimit from 'express-rate-limit';
import {
  DispatchTargetUnit,
  EmergencyCategory,
  EmergencySeverity,
  IncidentStatus,
  SupportCheckIn,
} from '@prisma/client';
import { prisma } from '../prisma.js';
import { config } from '../config.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();

const sosLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: config.nodeEnv === 'test' ? 500 : 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Rate limit reached for emergency submissions. Use Direct Call if urgent.' },
});

const createIncidentSchema = z.object({
  qrToken: z.string().trim().min(2).max(100),
  category: z.nativeEnum(EmergencyCategory),
  notifyPeer: z.boolean().optional().default(false),
  idempotencyKey: z.string().trim().min(8).max(120),
});

const handoverSchema = z.object({
  supportCheckIn: z.nativeEnum(SupportCheckIn),
  incidentNote: z.string().trim().max(500).optional().default(''),
});

function severityForCategory(category: EmergencyCategory): EmergencySeverity {
  switch (category) {
    case EmergencyCategory.SECURITY_THREAT:
    case EmergencyCategory.PAIN_INJURY:
      return EmergencySeverity.CRITICAL;
    case EmergencyCategory.FEVER_DIZZINESS:
      return EmergencySeverity.HIGH;
    case EmergencyCategory.ACUTE_DISTRESS:
    default:
      return EmergencySeverity.MEDIUM;
  }
}

async function formatIncidentResponse(incidentId: string) {
  const incident = await prisma.incident.findUnique({
    where: { id: incidentId },
    include: {
      room: {
        select: {
          id: true,
          blockCode: true,
          blockName: true,
          wing: true,
          floor: true,
          roomNumber: true,
          nightGate: true,
          staircase: true,
          entranceSide: true,
          routeText: true,
          qrToken: true,
        },
      },
      dispatchEvents: {
        orderBy: { createdAt: 'asc' },
      },
      statusHistory: {
        orderBy: { createdAt: 'asc' },
        select: {
          id: true,
          fromStatus: true,
          toStatus: true,
          actorRole: true,
          note: true,
          createdAt: true,
        },
      },
    },
  });

  if (!incident) return null;

  const [kit, steps, responderContact, offlineContact] = await Promise.all([
    prisma.firstAidKit.findFirst({
      where: {
        blockCode: incident.room.blockCode,
        floor: incident.room.floor,
        wing: incident.room.wing,
      },
    }),
    prisma.firstAidStep.findMany({
      where: { category: incident.category },
      orderBy: { stepNumber: 'asc' },
    }),
    prisma.emergencyContact.findFirst({
      where: { role: 'NIGHT_GUARD' },
      orderBy: { updatedAt: 'desc' },
    }),
    prisma.emergencyContact.findFirst({
      where: { isPrimaryOffline: true },
      orderBy: { updatedAt: 'desc' },
    }),
  ]);

  return {
    incident: {
      id: incident.id,
      publicRef: incident.publicRef,
      receiptNumber: incident.receiptNumber,
      category: incident.category,
      severity: incident.severity,
      status: incident.status,
      isSimulation: incident.isSimulation,
      notifyPeer: incident.notifyPeer,
      locationVerified: incident.locationVerified,
      locationVerifiedAt: incident.locationVerifiedAt,
      assignedResponderName: incident.assignedResponderName,
      assignedResponderRole: incident.assignedResponderRole,
      etaSecondsInitial: incident.etaSecondsInitial,
      etaTargetAt: incident.etaTargetAt,
      supportCheckIn: incident.supportCheckIn,
      incidentNote: incident.incidentNote,
      arrivedAt: incident.arrivedAt,
      handedOverAt: incident.handedOverAt,
      closedAt: incident.closedAt,
      createdAt: incident.createdAt,
      room: incident.room,
      dispatchEvents: incident.dispatchEvents,
      statusHistory: incident.statusHistory,
    },
    firstAidKit: kit
      ? {
          ...kit,
          items: JSON.parse(kit.itemsJson) as Array<{ name: string; qty: string; status: string }>,
        }
      : null,
    firstAidSteps: steps,
    responderContact,
    primaryOfflineContact: offlineContact,
  };
}

// Create 1-Tap SOS Incident (no login required)
router.post('/', sosLimiter, async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = createIncidentSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid SOS submission payload',
      });
    }

    const { qrToken, category, notifyPeer, idempotencyKey } = parsed.data;

    // Duplicate prevention: return existing incident if idempotencyKey already processed
    const existing = await prisma.incident.findUnique({ where: { idempotencyKey } });
    if (existing) {
      const payload = await formatIncidentResponse(existing.id);
      return res.status(200).json({ ...payload, duplicatePrevented: true });
    }

    const room = await prisma.hostelRoom.findUnique({ where: { qrToken } });
    if (!room || !room.isActive) {
      return res.status(404).json({ error: 'Room QR token not found or inactive.' });
    }

    const etaSecondsInitial = 225; // 03:45 from report prototype
    const etaTargetAt = new Date(Date.now() + etaSecondsInitial * 1000);
    const publicRef = `INC-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const created = await prisma.$transaction(async (tx) => {
      const dispatchCreates: Array<{
        targetUnit: DispatchTargetUnit;
        status: string;
        message: string;
        isSimulation: boolean;
      }> = [
        {
          targetUnit: DispatchTargetUnit.NIGHT_GUARD,
          status: 'SIMULATED_SENT',
          message: `${config.simulationMode ? '[SIMULATED] ' : ''}Night Guard notified with route ${room.routeText}`,
          isSimulation: config.simulationMode,
        },
        {
          targetUnit: DispatchTargetUnit.HOSTEL_WARDEN,
          status: 'SIMULATED_SENT',
          message: `${config.simulationMode ? '[SIMULATED] ' : ''}Hostel Warden alerted for ${room.blockCode} Wing ${room.wing} Room ${room.roomNumber}`,
          isSimulation: config.simulationMode,
        },
        {
          targetUnit: DispatchTargetUnit.UNI_HEALTH,
          status: 'SIMULATED_SENT',
          message: `${config.simulationMode ? '[SIMULATED] ' : ''}Uni-Health Centre standby alert logged`,
          isSimulation: config.simulationMode,
        },
      ];

      if (notifyPeer) {
        dispatchCreates.push({
          targetUnit: DispatchTargetUnit.PEER_VOLUNTEER,
          status: 'SIMULATED_SENT',
          message: `${config.simulationMode ? '[SIMULATED] ' : ''}Roommate / Floor Peer Volunteer notified`,
          isSimulation: config.simulationMode,
        });
      }

      const inc = await tx.incident.create({
        data: {
          publicRef,
          idempotencyKey,
          roomId: room.id,
          studentUserId: req.user?.id ?? null,
          category,
          severity: severityForCategory(category),
          status: IncidentStatus.SUBMITTED,
          isSimulation: config.simulationMode,
          notifyPeer,
          etaSecondsInitial,
          etaTargetAt,
          dispatchEvents: {
            create: dispatchCreates,
          },
          statusHistory: {
            create: [
              {
                fromStatus: null,
                toStatus: IncidentStatus.CREATED,
                actorUserId: req.user?.id ?? null,
                actorRole: req.user?.role ?? 'ANONYMOUS_QR',
                note: 'Room QR triage initiated',
              },
              {
                fromStatus: IncidentStatus.CREATED,
                toStatus: IncidentStatus.SUBMITTED,
                actorUserId: req.user?.id ?? null,
                actorRole: req.user?.role ?? 'ANONYMOUS_QR',
                note: config.simulationMode
                  ? '1-Tap SOS submitted in Simulation Mode (no live dispatch)'
                  : '1-Tap SOS submitted',
              },
            ],
          },
        },
      });

      return inc;
    });

    const payload = await formatIncidentResponse(created.id);
    return res.status(201).json({ ...payload, duplicatePrevented: false });
  } catch (err: unknown) {
    // Handle race condition on unique idempotencyKey gracefully
    if (
      typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      (err as { code?: string }).code === 'P2002'
    ) {
      const existing = await prisma.incident.findUnique({
        where: { idempotencyKey: String(req.body?.idempotencyKey || '') },
      });
      if (existing) {
        const payload = await formatIncidentResponse(existing.id);
        return res.status(200).json({ ...payload, duplicatePrevented: true });
      }
    }
    return next(err);
  }
});

router.get('/:publicRef', async (req, res, next) => {
  try {
    const inc = await prisma.incident.findUnique({
      where: { publicRef: req.params.publicRef },
      select: { id: true },
    });
    if (!inc) {
      return res.status(404).json({ error: 'Incident reference not found.' });
    }
    const payload = await formatIncidentResponse(inc.id);
    return res.json(payload);
  } catch (err) {
    return next(err);
  }
});

// Screen 3 → Screen 4: Confirm location & route, lock simulated dispatch
router.patch('/:publicRef/verify-location', async (req: AuthenticatedRequest, res, next) => {
  try {
    const inc = await prisma.incident.findUnique({
      where: { publicRef: req.params.publicRef },
    });
    if (!inc) {
      return res.status(404).json({ error: 'Incident not found.' });
    }

    if (!inc.locationVerified) {
      await prisma.$transaction(async (tx) => {
        const nextStatus =
          inc.status === IncidentStatus.SUBMITTED ? IncidentStatus.EN_ROUTE : inc.status;

        await tx.incident.update({
          where: { id: inc.id },
          data: {
            locationVerified: true,
            locationVerifiedAt: new Date(),
            status: nextStatus,
          },
        });

        await tx.dispatchEvent.updateMany({
          where: { incidentId: inc.id, targetUnit: DispatchTargetUnit.NIGHT_GUARD },
          data: { status: 'EN_ROUTE' },
        });

        if (nextStatus !== inc.status) {
          await tx.incidentStatusEvent.create({
            data: {
              incidentId: inc.id,
              fromStatus: inc.status,
              toStatus: nextStatus,
              actorUserId: req.user?.id ?? null,
              actorRole: req.user?.role ?? 'STUDENT_QR',
              note: 'Location & night-gate route verified; simulated responder en route (ETA 03:45)',
            },
          });
        }
      });
    }

    const payload = await formatIncidentResponse(inc.id);
    return res.json(payload);
  } catch (err) {
    return next(err);
  }
});

// Screen 5 → Screen 6: Mark responder arrived
router.patch('/:publicRef/arrived', async (req: AuthenticatedRequest, res, next) => {
  try {
    const inc = await prisma.incident.findUnique({
      where: { publicRef: req.params.publicRef },
    });
    if (!inc) {
      return res.status(404).json({ error: 'Incident not found.' });
    }

    if (
      inc.status !== IncidentStatus.ARRIVED &&
      inc.status !== IncidentStatus.HANDED_OVER &&
      inc.status !== IncidentStatus.CLOSED
    ) {
      await prisma.$transaction(async (tx) => {
        await tx.incident.update({
          where: { id: inc.id },
          data: {
            status: IncidentStatus.ARRIVED,
            arrivedAt: new Date(),
          },
        });

        await tx.dispatchEvent.updateMany({
          where: { incidentId: inc.id, targetUnit: DispatchTargetUnit.NIGHT_GUARD },
          data: { status: 'ARRIVED' },
        });

        await tx.incidentStatusEvent.create({
          data: {
            incidentId: inc.id,
            fromStatus: inc.status,
            toStatus: IncidentStatus.ARRIVED,
            actorUserId: req.user?.id ?? null,
            actorRole: req.user?.role ?? 'STUDENT_QR',
            note: 'Responder arrived at hostel room door',
          },
        });
      });
    }

    const payload = await formatIncidentResponse(inc.id);
    return res.json(payload);
  } catch (err) {
    return next(err);
  }
});

// Screen 6: Single-entry handover & receipt generation (idempotent — prevents duplicate receipts!)
router.post('/:publicRef/handover', async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = handoverSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid handover submission',
      });
    }

    const inc = await prisma.incident.findUnique({
      where: { publicRef: req.params.publicRef },
    });
    if (!inc) {
      return res.status(404).json({ error: 'Incident not found.' });
    }

    if (inc.receiptNumber && inc.status === IncidentStatus.CLOSED) {
      const payload = await formatIncidentResponse(inc.id);
      return res.status(200).json({ ...payload, alreadyHandedOver: true });
    }

    await prisma.$transaction(async (tx) => {
      const fresh = await tx.incident.findUnique({ where: { id: inc.id } });
      if (!fresh || fresh.receiptNumber) return;

      // Generate deterministic sequential #SL-XXX receipt starting at #SL-204 after #SL-203 seed
      const existingReceipts = await tx.incident.findMany({
        where: { receiptNumber: { not: null } },
        select: { receiptNumber: true },
      });
      let maxNum = 203;
      for (const row of existingReceipts) {
        const match = row.receiptNumber?.match(/^#SL-(\d+)$/);
        if (match) {
          const val = Number(match[1]);
          if (val > maxNum) maxNum = val;
        }
      }
      const receiptNumber = `#SL-${maxNum + 1}`;
      const now = new Date();

      await tx.incident.update({
        where: { id: inc.id },
        data: {
          receiptNumber,
          supportCheckIn: parsed.data.supportCheckIn,
          incidentNote: parsed.data.incidentNote || null,
          arrivedAt: fresh.arrivedAt ?? now,
          handedOverAt: now,
          closedAt: now,
          status: IncidentStatus.CLOSED,
        },
      });

      await tx.incidentStatusEvent.createMany({
        data: [
          {
            incidentId: inc.id,
            fromStatus: fresh.status,
            toStatus: IncidentStatus.HANDED_OVER,
            actorUserId: req.user?.id ?? null,
            actorRole: req.user?.role ?? 'STUDENT_QR',
            note: `Single-entry handover confirmed (${receiptNumber})`,
          },
          {
            incidentId: inc.id,
            fromStatus: IncidentStatus.HANDED_OVER,
            toStatus: IncidentStatus.CLOSED,
            actorUserId: req.user?.id ?? null,
            actorRole: req.user?.role ?? 'SYSTEM',
            note: fresh.isSimulation
              ? 'Incident closed in Simulation Mode'
              : 'Incident closed',
          },
        ],
      });
    });

    const payload = await formatIncidentResponse(inc.id);
    return res.status(201).json({ ...payload, alreadyHandedOver: false });
  } catch (err) {
    return next(err);
  }
});

export default router;
