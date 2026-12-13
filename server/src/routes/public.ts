import { Router } from 'express';
import { EmergencyCategory } from '@prisma/client';
import { prisma } from '../prisma.js';
import { config } from '../config.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: '2am-safelink-api',
    simulationMode: config.simulationMode,
    timestamp: new Date().toISOString(),
  });
});

// Zero-friction public QR resolution — never returns student PII
router.get('/qr/:token', async (req, res, next) => {
  try {
    const token = req.params.token.trim();
    const room = await prisma.hostelRoom.findUnique({
      where: { qrToken: token },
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
        qrVersion: true,
        isActive: true,
      },
    });

    if (!room || !room.isActive) {
      return res.status(404).json({
        error: 'This Room QR code is not recognized or is currently inactive. Use the offline Direct Call fallback below.',
      });
    }

    const [kit, primaryContact, allContacts] = await Promise.all([
      prisma.firstAidKit.findFirst({
        where: { blockCode: room.blockCode, floor: room.floor, wing: room.wing },
      }),
      prisma.emergencyContact.findFirst({
        where: { isPrimaryOffline: true },
        orderBy: { updatedAt: 'desc' },
      }),
      prisma.emergencyContact.findMany({
        orderBy: [{ isPrimaryOffline: 'desc' }, { role: 'asc' }],
      }),
    ]);

    return res.json({
      simulationMode: config.simulationMode,
      room,
      firstAidKit: kit
        ? {
            ...kit,
            items: JSON.parse(kit.itemsJson) as Array<{ name: string; qty: string; status: string }>,
          }
        : null,
      primaryOfflineContact: primaryContact,
      contacts: allContacts,
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/rooms', async (_req, res, next) => {
  try {
    const rooms = await prisma.hostelRoom.findMany({
      where: { isActive: true },
      orderBy: [{ blockCode: 'asc' }, { floor: 'asc' }, { roomNumber: 'asc' }],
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
        qrVersion: true,
      },
    });
    return res.json({ rooms, simulationMode: config.simulationMode });
  } catch (err) {
    return next(err);
  }
});

router.get('/contacts/public', async (_req, res, next) => {
  try {
    const contacts = await prisma.emergencyContact.findMany({
      orderBy: [{ isPrimaryOffline: 'desc' }, { name: 'asc' }],
    });
    return res.json({ contacts, simulationMode: config.simulationMode });
  } catch (err) {
    return next(err);
  }
});

router.get('/first-aid/:category', async (req, res, next) => {
  try {
    const rawCat = req.params.category.toUpperCase();
    if (!Object.values(EmergencyCategory).includes(rawCat as EmergencyCategory)) {
      return res.status(400).json({ error: 'Invalid emergency category' });
    }
    const steps = await prisma.firstAidStep.findMany({
      where: { category: rawCat as EmergencyCategory },
      orderBy: { stepNumber: 'asc' },
    });
    return res.json({ steps });
  } catch (err) {
    return next(err);
  }
});

export default router;
