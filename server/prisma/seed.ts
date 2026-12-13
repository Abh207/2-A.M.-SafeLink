import 'dotenv/config';
import { PrismaClient, EmergencyCategory, UserRole, IncidentStatus, EmergencySeverity, DispatchTargetUnit, SupportCheckIn } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ChangeMeAdmin!2026';
  const responderPassword = process.env.SEED_RESPONDER_PASSWORD || 'ChangeMeGuard!2026';
  const studentPassword = process.env.SEED_STUDENT_PASSWORD || 'ChangeMeStudent!2026';

  const [adminHash, responderHash, studentHash] = await Promise.all([
    bcrypt.hash(adminPassword, 12),
    bcrypt.hash(responderPassword, 12),
    bcrypt.hash(studentPassword, 12),
  ]);

  // Development-only seeded accounts (for prototype demonstration & testing)
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin.safelink@campus.edu.test' },
    update: {},
    create: {
      name: 'Campus Safety Admin (Demo)',
      email: 'admin.safelink@campus.edu.test',
      passwordHash: adminHash,
      role: UserRole.ADMIN,
      responderTitle: 'SafeLink System Administrator',
    },
  });

  const guardUser = await prisma.user.upsert({
    where: { email: 'guard.rakesh@campus.edu.test' },
    update: {},
    create: {
      name: 'Rakesh Kumar (Night Guard)',
      email: 'guard.rakesh@campus.edu.test',
      passwordHash: responderHash,
      role: UserRole.RESPONDER,
      responderTitle: 'Night Guard • Gate 2',
      hostelBlock: 'BH-6',
      phone: '+91-0000-000-201',
    },
  });

  await prisma.user.upsert({
    where: { email: 'warden.bh6@campus.edu.test' },
    update: {},
    create: {
      name: 'Hostel Caretaker (Demo)',
      email: 'warden.bh6@campus.edu.test',
      passwordHash: responderHash,
      role: UserRole.RESPONDER,
      responderTitle: 'Assistant Warden • BH-6',
      hostelBlock: 'BH-6',
      phone: '+91-0000-000-202',
    },
  });

  const studentUser = await prisma.user.upsert({
    where: { email: 'student.h1@campus.edu.test' },
    update: {},
    create: {
      name: 'Hosteller H1 (Demo)',
      email: 'student.h1@campus.edu.test',
      passwordHash: studentHash,
      role: UserRole.STUDENT,
      hostelBlock: 'BH-6',
      roomPreference: 'SL-BH6-B-214',
    },
  });

  // Hostel rooms & QR tokens (BH-6, Wing B, Room 214 is the primary PDF sample)
  const primaryRoom = await prisma.hostelRoom.upsert({
    where: { qrToken: 'SL-BH6-B-214' },
    update: {
      blockCode: 'BH-6',
      blockName: 'Boys Hostel 6',
      wing: 'B',
      floor: 2,
      roomNumber: '214',
      nightGate: 'Gate 2',
      staircase: 'Staircase B',
      entranceSide: 'East Entrance',
      routeText: 'Gate 2 → Staircase B (East Entrance)',
      isActive: true,
    },
    create: {
      blockCode: 'BH-6',
      blockName: 'Boys Hostel 6',
      wing: 'B',
      floor: 2,
      roomNumber: '214',
      nightGate: 'Gate 2',
      staircase: 'Staircase B',
      entranceSide: 'East Entrance',
      routeText: 'Gate 2 → Staircase B (East Entrance)',
      qrToken: 'SL-BH6-B-214',
      qrVersion: 2,
      isActive: true,
    },
  });

  await prisma.hostelRoom.upsert({
    where: { qrToken: 'SL-BH6-A-308' },
    update: {},
    create: {
      blockCode: 'BH-6',
      blockName: 'Boys Hostel 6',
      wing: 'A',
      floor: 3,
      roomNumber: '308',
      nightGate: 'Gate 2',
      staircase: 'Staircase A',
      entranceSide: 'West Entrance',
      routeText: 'Gate 2 → Staircase A (West Entrance)',
      qrToken: 'SL-BH6-A-308',
      qrVersion: 2,
      isActive: true,
    },
  });

  await prisma.hostelRoom.upsert({
    where: { qrToken: 'SL-GH2-C-105' },
    update: {},
    create: {
      blockCode: 'GH-2',
      blockName: 'Girls Hostel 2',
      wing: 'C',
      floor: 1,
      roomNumber: '105',
      nightGate: 'Gate 1',
      staircase: 'Staircase C',
      entranceSide: 'North Entrance',
      routeText: 'Gate 1 → Staircase C (North Entrance)',
      qrToken: 'SL-GH2-C-105',
      qrVersion: 2,
      isActive: true,
    },
  });

  // Emergency Contacts (Test/Simulation placeholders — not real LPU numbers)
  const existingContacts = await prisma.emergencyContact.count();
  if (existingContacts === 0) {
    await prisma.emergencyContact.createMany({
      data: [
        {
          name: '24/7 Campus Control Room (Simulation Line)',
          role: 'CONTROL_ROOM',
          phoneNumber: '+91-0000-000-200',
          activeHours: '24/7',
          isPrimaryOffline: true,
          isVerified: false,
          isSimulationOnly: true,
        },
        {
          name: 'Rakesh Kumar — Night Guard (Simulation)',
          role: 'NIGHT_GUARD',
          phoneNumber: '+91-0000-000-201',
          hostelBlock: 'BH-6',
          activeHours: '10:00 PM – 6:00 AM',
          isPrimaryOffline: false,
          isVerified: false,
          isSimulationOnly: true,
        },
        {
          name: 'BH-6 Hostel Warden Desk (Simulation)',
          role: 'WARDEN',
          phoneNumber: '+91-0000-000-202',
          hostelBlock: 'BH-6',
          activeHours: '24/7 On-Call',
          isPrimaryOffline: false,
          isVerified: false,
          isSimulationOnly: true,
        },
        {
          name: 'Uni-Health Centre Duty Desk (Simulation)',
          role: 'UNI_HEALTH',
          phoneNumber: '+91-0000-000-203',
          activeHours: '24/7 Standby Ambulance',
          isPrimaryOffline: false,
          isVerified: false,
          isSimulationOnly: true,
        },
      ],
    });
  }

  // First-Aid Kits (Floor-level supplies from report)
  await prisma.firstAidKit.upsert({
    where: { blockCode_floor_wing: { blockCode: 'BH-6', floor: 2, wing: 'B' } },
    update: {
      locationLabel: 'Floor 2 Corridor (Next to Staircase B)',
      directions: 'Exit Wing B → Turn Left (10 m beside Staircase B)',
    },
    create: {
      blockCode: 'BH-6',
      floor: 2,
      wing: 'B',
      locationLabel: 'Floor 2 Corridor (Next to Staircase B)',
      directions: 'Exit Wing B → Turn Left (10 m beside Staircase B)',
      itemsJson: JSON.stringify([
        { name: 'ORS Hydration Sachets', qty: '10 packets', status: 'Available' },
        { name: 'Contactless IR Thermometer', qty: '1 unit (battery checked)', status: 'Available' },
        { name: 'Sterile Gauze & Antiseptic Wipes', qty: '1 sealed pack', status: 'Available' },
        { name: 'Instant Cold Pack & Elastic Bandage', qty: '2 units', status: 'Available' },
      ]),
      sealStatus: 'SEAL_VERIFIED',
      lastVerifiedAt: new Date(new Date().setHours(20, 0, 0, 0)),
      verifiedBy: 'Floor Caretaker',
    },
  });

  await prisma.firstAidKit.upsert({
    where: { blockCode_floor_wing: { blockCode: 'BH-6', floor: 3, wing: 'A' } },
    update: {},
    create: {
      blockCode: 'BH-6',
      floor: 3,
      wing: 'A',
      locationLabel: 'Floor 3 Corridor (Next to Staircase A)',
      directions: 'Exit Wing A → Turn Right (8 m beside Staircase A)',
      itemsJson: JSON.stringify([
        { name: 'ORS Hydration Sachets', qty: '8 packets', status: 'Available' },
        { name: 'Contactless IR Thermometer', qty: '1 unit', status: 'Available' },
        { name: 'Sterile Gauze & Antiseptic Wipes', qty: '1 sealed pack', status: 'Available' },
      ]),
      sealStatus: 'SEAL_VERIFIED',
      lastVerifiedAt: new Date(new Date().setHours(20, 0, 0, 0)),
      verifiedBy: 'Floor Caretaker',
    },
  });

  await prisma.firstAidKit.upsert({
    where: { blockCode_floor_wing: { blockCode: 'GH-2', floor: 1, wing: 'C' } },
    update: {},
    create: {
      blockCode: 'GH-2',
      floor: 1,
      wing: 'C',
      locationLabel: 'Floor 1 Corridor (Next to Staircase C)',
      directions: 'Exit Wing C → Turn Left (12 m beside Staircase C)',
      itemsJson: JSON.stringify([
        { name: 'ORS Hydration Sachets', qty: '10 packets', status: 'Available' },
        { name: 'Contactless IR Thermometer', qty: '1 unit', status: 'Available' },
        { name: 'Basic First-Aid Dressing Pack', qty: '1 sealed pack', status: 'Available' },
      ]),
      sealStatus: 'SEAL_VERIFIED',
      lastVerifiedAt: new Date(new Date().setHours(20, 0, 0, 0)),
      verifiedBy: 'Floor Caretaker',
    },
  });

  // Medically conservative First-Aid Steps for all 4 categories
  const steps: Array<{
    category: EmergencyCategory;
    stepNumber: number;
    title: string;
    description: string;
    safetyNote: string;
  }> = [
    // FEVER_DIZZINESS
    {
      category: EmergencyCategory.FEVER_DIZZINESS,
      stepNumber: 1,
      title: 'Hydrate Safely (ORS)',
      description: 'Sit or lie down comfortably. If fully awake and not vomiting, take small sips of clean water or ORS from the Floor 2 kit.',
      safetyNote: 'Do not force fluids if the person is drowsy, confused, or unable to swallow.',
    },
    {
      category: EmergencyCategory.FEVER_DIZZINESS,
      stepNumber: 2,
      title: 'Check Temperature',
      description: 'Use the contactless thermometer in the Floor 2 corridor box (Exit Wing B → Turn Left, 10 m) and note the reading for your responder.',
      safetyNote: 'Do not take unprescribed medication if you have known allergies; wait for Uni-Health evaluation.',
    },
    {
      category: EmergencyCategory.FEVER_DIZZINESS,
      stepNumber: 3,
      title: 'Keep Door Accessible',
      description: 'If safe, unlatch your hostel room door, switch on the corridor light, and keep your phone within arm’s reach.',
      safetyNote: 'If dizziness worsens or breathing becomes difficult, use Direct Call for immediate medical escalation.',
    },
    {
      category: EmergencyCategory.FEVER_DIZZINESS,
      stepNumber: 4,
      title: 'Rest & Monitor Breathing',
      description: 'Loosen tight clothing and rest on your side if feeling faint while the responder approaches Staircase B.',
      safetyNote: 'Guidance supports comfort while waiting and does not replace professional medical care.',
    },
    // PAIN_INJURY
    {
      category: EmergencyCategory.PAIN_INJURY,
      stepNumber: 1,
      title: 'Stay Still & Assess',
      description: 'Avoid moving an injured limb, back, or neck. Sit or lie in a stable position until the responder arrives.',
      safetyNote: 'If there is severe chest pain, heavy bleeding, or loss of consciousness, call authorized emergency services immediately.',
    },
    {
      category: EmergencyCategory.PAIN_INJURY,
      stepNumber: 2,
      title: 'Apply Clean Pressure if Bleeding',
      description: 'Retrieve sterile gauze from the Floor 2 kit (Exit Wing B → Turn Left, 10 m) and apply gentle, steady pressure on minor external wounds.',
      safetyNote: 'Do not remove soaked gauze; add a clean layer on top and wait for medical staff.',
    },
    {
      category: EmergencyCategory.PAIN_INJURY,
      stepNumber: 3,
      title: 'Cool Minor Sprains / Burns',
      description: 'Use an instant cold pack wrapped in cloth for minor swelling, or cool clean running water for minor surface burns.',
      safetyNote: 'Never apply ice directly to skin or ointments to deep wounds.',
    },
    {
      category: EmergencyCategory.PAIN_INJURY,
      stepNumber: 4,
      title: 'Unlock Room Latch for Entry',
      description: 'If safe to do so—or ask your alerted roommate/peer—unlock the room door so responders can enter without delay.',
      safetyNote: 'Keep the phone line open for your assigned responder.',
    },
    // SECURITY_THREAT
    {
      category: EmergencyCategory.SECURITY_THREAT,
      stepNumber: 1,
      title: 'Secure Yourself First',
      description: 'Move into a lockable room or well-lit occupied space. Lock the door from inside if there is an active threat in the corridor.',
      safetyNote: 'Do NOT leave your room for the corridor kit if the threat is outside your door.',
    },
    {
      category: EmergencyCategory.SECURITY_THREAT,
      stepNumber: 2,
      title: 'Stay Quiet & Keep Phone Ready',
      description: 'Lower screen brightness and mute media volume. Keep your phone ready to confirm with the arriving Night Guard.',
      safetyNote: 'Your exact block, wing, and Staircase B entry are already shared.',
    },
    {
      category: EmergencyCategory.SECURITY_THREAT,
      stepNumber: 3,
      title: 'Verify Responder at Door',
      description: 'Wait for the assigned Night Guard / Warden to announce themselves or call your phone before opening a locked door.',
      safetyNote: 'If immediate physical danger escalates, tap Direct Call to reach Campus Control by voice.',
    },
    {
      category: EmergencyCategory.SECURITY_THREAT,
      stepNumber: 4,
      title: 'No-Questioning First Support',
      description: 'SafeLink uses a non-punitive first-response policy: security will prioritize your immediate safety first without disciplinary questioning.',
      safetyNote: 'Guidance supports immediate safety and does not replace law-enforcement or emergency dispatch.',
    },
    // ACUTE_DISTRESS
    {
      category: EmergencyCategory.ACUTE_DISTRESS,
      stepNumber: 1,
      title: 'Slow Your Breathing',
      description: 'Sit comfortably against a wall or bed. Inhale slowly for 4 seconds, hold gently, and exhale for 6 seconds while help is en route.',
      safetyNote: 'You do not have to explain everything right now—help is already notified.',
    },
    {
      category: EmergencyCategory.ACUTE_DISTRESS,
      stepNumber: 2,
      title: 'Ground Yourself in the Room',
      description: 'Notice 3 steady objects around you and sip cool water if available. Keep a roommate or trusted peer nearby if you toggled peer alert.',
      safetyNote: 'SafeLink operates on a non-punitive “No-Questioning First” assurance.',
    },
    {
      category: EmergencyCategory.ACUTE_DISTRESS,
      stepNumber: 3,
      title: 'Keep Door Accessible When Ready',
      description: 'When you feel steady, ensure your door is unlocked so the caretaker or responder can check in gently.',
      safetyNote: 'If distress involves physical symptoms or self-harm risk, call Campus Control or an authorized emergency line immediately.',
    },
    {
      category: EmergencyCategory.ACUTE_DISTRESS,
      stepNumber: 4,
      title: 'Single-Entry Support Check-In',
      description: 'When the responder arrives, your receipt #SL logs the support visit once so you never have to repeat your story.',
      safetyNote: 'Guidance supports immediate calm while waiting and does not replace professional care.',
    },
  ];

  for (const step of steps) {
    await prisma.firstAidStep.upsert({
      where: { category_stepNumber: { category: step.category, stepNumber: step.stepNumber } },
      update: {
        title: step.title,
        description: step.description,
        safetyNote: step.safetyNote,
      },
      create: step,
    });
  }

  // Seed one prior closed simulated incident (#SL-203) so the next generated receipt is #SL-204!
  await prisma.incident.upsert({
    where: { publicRef: 'INC-2026-0203' },
    update: {},
    create: {
      publicRef: 'INC-2026-0203',
      receiptNumber: '#SL-203',
      idempotencyKey: 'seed-demo-incident-203',
      roomId: primaryRoom.id,
      studentUserId: studentUser.id,
      category: EmergencyCategory.FEVER_DIZZINESS,
      severity: EmergencySeverity.HIGH,
      status: IncidentStatus.CLOSED,
      isSimulation: true,
      notifyPeer: true,
      locationVerified: true,
      locationVerifiedAt: new Date(Date.now() - 86400_000),
      assignedResponderId: guardUser.id,
      assignedResponderName: 'Rakesh Kumar (Night Guard) & Floor Caretaker',
      assignedResponderRole: 'Night Guard • Gate 2 (Simulated)',
      etaSecondsInitial: 225,
      etaTargetAt: new Date(Date.now() - 86400_000 + 225_000),
      supportCheckIn: SupportCheckIn.VERY_SUPPORTED,
      incidentNote: 'Baseline simulation record from usability walkthrough.',
      arrivedAt: new Date(Date.now() - 86400_000 + 210_000),
      handedOverAt: new Date(Date.now() - 86400_000 + 230_000),
      closedAt: new Date(Date.now() - 86400_000 + 235_000),
      dispatchEvents: {
        create: [
          {
            targetUnit: DispatchTargetUnit.NIGHT_GUARD,
            status: 'ARRIVED',
            message: 'Simulated Night Guard dispatched via Gate 2 → Staircase B (East Entrance)',
            isSimulation: true,
          },
          {
            targetUnit: DispatchTargetUnit.HOSTEL_WARDEN,
            status: 'ACKNOWLEDGED',
            message: 'Simulated Hostel Warden notified',
            isSimulation: true,
          },
          {
            targetUnit: DispatchTargetUnit.UNI_HEALTH,
            status: 'ACKNOWLEDGED',
            message: 'Simulated Uni-Health Centre notified',
            isSimulation: true,
          },
          {
            targetUnit: DispatchTargetUnit.PEER_VOLUNTEER,
            status: 'SIMULATED_SENT',
            message: 'Simulated Roommate / Floor Peer Volunteer notified',
            isSimulation: true,
          },
        ],
      },
      statusHistory: {
        create: [
          { fromStatus: null, toStatus: IncidentStatus.SUBMITTED, actorRole: 'SYSTEM', note: 'Seeded simulated SOS' },
          { fromStatus: IncidentStatus.SUBMITTED, toStatus: IncidentStatus.CLOSED, actorUserId: adminUser.id, actorRole: 'ADMIN', note: 'Closed in simulation' },
        ],
      },
    },
  });

  console.log('Seeded 2 A.M. SafeLink database successfully.');
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
