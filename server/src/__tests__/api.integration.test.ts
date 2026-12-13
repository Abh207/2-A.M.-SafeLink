import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { prisma } from '../prisma.js';

const app = createApp();

describe('2 A.M. SafeLink API & Database Integration', () => {
  const testRunKey = `test-${Date.now()}`;
  const createdIncidentRefs: string[] = [];
  const createdUserEmails: string[] = [];

  beforeAll(async () => {
    await prisma.$connect();
  });

  afterAll(async () => {
    if (createdIncidentRefs.length > 0) {
      await prisma.incident.deleteMany({
        where: { publicRef: { in: createdIncidentRefs } },
      });
    }
    if (createdUserEmails.length > 0) {
      await prisma.user.deleteMany({
        where: { email: { in: createdUserEmails } },
      });
    }
    await prisma.$disconnect();
  });

  it('resolves the sample room QR SL-BH6-B-214 without authentication or PII', async () => {
    const res = await request(app).get('/api/qr/SL-BH6-B-214');
    expect(res.status).toBe(200);
    expect(res.body.simulationMode).toBe(true);
    expect(res.body.room.blockCode).toBe('BH-6');
    expect(res.body.room.wing).toBe('B');
    expect(res.body.room.roomNumber).toBe('214');
    expect(res.body.room.routeText).toBe('Gate 2 → Staircase B (East Entrance)');
    expect(res.body.firstAidKit.directions).toContain('Exit Wing B → Turn Left');
    expect(res.body.primaryOfflineContact.phoneNumber).toBeTruthy();
  });

  it('executes full 6-screen SOS lifecycle, prevents duplicate SOS & duplicate receipts', async () => {
    const idempotencyKey = `idem-${testRunKey}`;

    // 1. Submit SOS (Screen 2)
    const sosRes = await request(app).post('/api/incidents').send({
      qrToken: 'SL-BH6-B-214',
      category: 'FEVER_DIZZINESS',
      notifyPeer: true,
      idempotencyKey,
    });
    expect(sosRes.status).toBe(201);
    expect(sosRes.body.duplicatePrevented).toBe(false);
    const publicRef = sosRes.body.incident.publicRef as string;
    createdIncidentRefs.push(publicRef);

    // Check simultaneous dispatch (Night Guard, Hostel Warden, Uni-Health, Peer)
    const units = sosRes.body.incident.dispatchEvents.map((e: { targetUnit: string }) => e.targetUnit);
    expect(units).toEqual(
      expect.arrayContaining(['NIGHT_GUARD', 'HOSTEL_WARDEN', 'UNI_HEALTH', 'PEER_VOLUNTEER'])
    );

    // 2. Duplicate submission with same idempotencyKey must not create a 2nd incident
    const dupRes = await request(app).post('/api/incidents').send({
      qrToken: 'SL-BH6-B-214',
      category: 'FEVER_DIZZINESS',
      notifyPeer: true,
      idempotencyKey,
    });
    expect(dupRes.status).toBe(200);
    expect(dupRes.body.duplicatePrevented).toBe(true);
    expect(dupRes.body.incident.publicRef).toBe(publicRef);

    // 3. Verify location (Screen 3 -> Screen 4)
    const locRes = await request(app).patch(`/api/incidents/${publicRef}/verify-location`);
    expect(locRes.status).toBe(200);
    expect(locRes.body.incident.locationVerified).toBe(true);
    expect(locRes.body.incident.status).toBe('EN_ROUTE');

    // 4. Mark arrived (Screen 5 -> Screen 6)
    const arrRes = await request(app).patch(`/api/incidents/${publicRef}/arrived`);
    expect(arrRes.status).toBe(200);
    expect(arrRes.body.incident.status).toBe('ARRIVED');

    // 5. Handover & single-entry receipt (Screen 6)
    const handRes = await request(app).post(`/api/incidents/${publicRef}/handover`).send({
      supportCheckIn: 'VERY_SUPPORTED',
      incidentNote: 'Automated integration test handover',
    });
    expect(handRes.status).toBe(201);
    expect(handRes.body.incident.status).toBe('CLOSED');
    expect(handRes.body.incident.receiptNumber).toMatch(/^#SL-\d+$/);
    const firstReceipt = handRes.body.incident.receiptNumber;

    // 6. Repeated handover must return existing receipt without creating a duplicate
    const repeatHandRes = await request(app).post(`/api/incidents/${publicRef}/handover`).send({
      supportCheckIn: 'OKAY',
      incidentNote: 'Second attempt',
    });
    expect(repeatHandRes.status).toBe(200);
    expect(repeatHandRes.body.alreadyHandedOver).toBe(true);
    expect(repeatHandRes.body.incident.receiptNumber).toBe(firstReceipt);
  });

  it('registers student (never escalates role), authenticates, and enforces RBAC', async () => {
    const email = `student-${testRunKey}@campus.edu.test`;
    createdUserEmails.push(email);

    const agent = request.agent(app);

    // Register attempting role escalation -> server must force STUDENT
    const regRes = await agent.post('/api/auth/register').send({
      name: 'Test Hosteller',
      email,
      password: 'Password123',
      confirmPassword: 'Password123',
      role: 'ADMIN',
    });
    expect(regRes.status).toBe(201);
    expect(regRes.body.user.role).toBe('STUDENT');

    // Duplicate registration rejected
    const dupReg = await agent.post('/api/auth/register').send({
      name: 'Test Hosteller',
      email,
      password: 'Password123',
      confirmPassword: 'Password123',
    });
    expect(dupReg.status).toBe(409);

    // Student blocked from Responder & Admin endpoints
    const respBlocked = await agent.get('/api/responder/incidents');
    expect(respBlocked.status).toBe(403);

    const adminBlocked = await agent.get('/api/admin/rooms');
    expect(adminBlocked.status).toBe(403);

    // Logout & invalid login check
    await agent.post('/api/auth/logout');
    const badLogin = await agent.post('/api/auth/login').send({
      email,
      password: 'WrongPassword1',
    });
    expect(badLogin.status).toBe(401);

    // Seeded Responder login succeeds & reaches responder queue
    const responderAgent = request.agent(app);
    const guardLogin = await responderAgent.post('/api/auth/login').send({
      email: 'guard.rakesh@campus.edu.test',
      password: process.env.SEED_RESPONDER_PASSWORD || 'ChangeMeGuard!2026',
    });
    expect(guardLogin.status).toBe(200);
    expect(guardLogin.body.user.role).toBe('RESPONDER');

    const queueRes = await responderAgent.get('/api/responder/incidents');
    expect(queueRes.status).toBe(200);
    expect(Array.isArray(queueRes.body.incidents)).toBe(true);

    // Responder blocked from Admin routes
    const guardAdminRes = await responderAgent.get('/api/admin/users');
    expect(guardAdminRes.status).toBe(403);
  });
});
