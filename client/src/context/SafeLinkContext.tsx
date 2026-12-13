import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useAuth } from './AuthContext';
import type { SupportCheckIn } from '../types';

export type ProblemTypeId =
  | 'HIGH_FEVER_DIZZINESS'
  | 'SEVERE_PAIN_INJURY'
  | 'SAFETY_SECURITY_THREAT'
  | 'ACUTE_DISTRESS_PANIC'
  | 'MIDNIGHT_MEDICINE_FIRST_AID'
  | 'LATE_NIGHT_STRANDED_LOCKED_OUT'
  | 'BREATHING_ASTHMA_ALLERGY'
  | 'FOOD_POISONING_VOMITING'
  | 'ELECTRICAL_WATER_FIRE_HAZARD'
  | 'MENTAL_HEALTH_TALK'
  | 'CUSTOM_PROBLEM';

export interface ProblemFirstAidGuide {
  steps: Array<{ title: string; detail: string }>;
  dos: string[];
  donts: string[];
}

export interface ProblemDefinition {
  id: ProblemTypeId;
  title: string;
  description: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  firstAid: ProblemFirstAidGuide;
}

export const PROBLEM_CATALOG: ProblemDefinition[] = [
  {
    id: 'HIGH_FEVER_DIZZINESS',
    title: 'High Fever / Dizziness',
    description: 'Sudden fever, fainting, vomiting, or weakness',
    severity: 'HIGH',
    firstAid: {
      steps: [
        { title: 'Sit or Lie Down Safely', detail: 'Rest flat or propped up immediately to prevent fainting or head injury.' },
        { title: 'Sip Water or ORS Slowly', detail: 'Take small sips of clean water or ORS hydration solution if fully awake.' },
        { title: 'Check & Cool Down Gently', detail: 'Use a cool damp cloth on the forehead and check temperature with a thermometer.' },
      ],
      dos: ['Loosen tight clothing and keep fresh air flowing.', 'Unlatch the room door if safe so responders can enter.'],
      donts: ['Do not force fluids if drowsy or actively vomiting.', 'Do not lock yourself inside the washroom.'],
    },
  },
  {
    id: 'SEVERE_PAIN_INJURY',
    title: 'Severe Pain / Injury',
    description: 'Fall, cut, sprain, chest/stomach pain',
    severity: 'CRITICAL',
    firstAid: {
      steps: [
        { title: 'Stay Still & Support the Area', detail: 'Avoid moving an injured limb, neck, or back while waiting.' },
        { title: 'Apply Gentle Clean Pressure', detail: 'For external bleeding, press clean sterile gauze steadily onto the wound.' },
        { title: 'Cool Swelling with Cloth-Wrapped Ice', detail: 'Apply a wrapped cold pack for 10–15 minutes on sprains or bumps.' },
      ],
      dos: ['Add a fresh gauze pad on top if blood soaks through.', 'Request immediate help if there is chest pain or heavy bleeding.'],
      donts: ['Never apply ice directly to bare skin.', 'Do not try to walk on a suspected fracture or severe sprain.'],
    },
  },
  {
    id: 'SAFETY_SECURITY_THREAT',
    title: 'Safety / Security Threat',
    description: 'Harassment, suspicious activity, feeling unsafe',
    severity: 'CRITICAL',
    firstAid: {
      steps: [
        { title: 'Move to a Lockable Lit Room', detail: 'Step into your hostel room or nearest occupied security post and lock the door.' },
        { title: 'Keep Phone Quiet & Ready', detail: 'Silence media audio and keep your phone within reach for Night Guard confirmation.' },
        { title: 'Wait for Verified Arrival', detail: 'Confirm the guard or warden identity at the door before unlatching.' },
      ],
      dos: ['Call 7906706679 immediately if someone is forcing entry.', 'Stay with your roommate or trusted floor peer if possible.'],
      donts: ['Do not step into dark corridors alone to confront anyone.', 'Do not hesitate to report under No-Questioning First.'],
    },
  },
  {
    id: 'ACUTE_DISTRESS_PANIC',
    title: 'Acute Distress / Panic',
    description: 'Severe anxiety, panic attack, emotional distress',
    severity: 'MEDIUM',
    firstAid: {
      steps: [
        { title: 'Pace Your Breathing (4-2-6)', detail: 'Inhale slowly through your nose for 4 seconds, pause 2 seconds, exhale for 6 seconds.' },
        { title: 'Ground with 3 Steady Senses', detail: 'Sit with your back supported and focus on 3 calm objects around you.' },
        { title: 'Sip Cool Water & Stay Connected', detail: 'Keep a trusted roommate or helpline voice on the line while settling.' },
      ],
      dos: ['Remember SafeLink operates without disciplinary questioning.', 'Tap Get Help if panic continues or feels overwhelming.'],
      donts: ['Do not isolate yourself on a terrace or dark pathway.', 'Do not hold your breath or hyperventilate rapidly.'],
    },
  },
  {
    id: 'MIDNIGHT_MEDICINE_FIRST_AID',
    title: 'Midnight Medicine / First-Aid Needed',
    description: 'Pharmacy closed, need ORS/basic relief',
    severity: 'MEDIUM',
    firstAid: {
      steps: [
        { title: 'Locate Your Floor First-Aid Box', detail: 'Check the corridor first-aid kit beside your wing staircase for ORS, bandages, and thermometer.' },
        { title: 'Check Seal & Expiry Before Use', detail: 'Ensure sachets and sterile packs are sealed and intact.' },
        { title: 'Monitor Symptoms for 15 Minutes', detail: 'Note temperature or symptom changes so responders have clear context.' },
      ],
      dos: ['Drink ORS slowly for dehydration or mild fatigue.', 'Use Get Help if pain or fever worsens.'],
      donts: ['Do not take someone else’s prescription medicine.', 'Do not use unsealed or expired supplies.'],
    },
  },
  {
    id: 'LATE_NIGHT_STRANDED_LOCKED_OUT',
    title: 'Late-Night Stranded / Locked Out',
    description: 'Stuck on dark campus road or locked out of hostel',
    severity: 'HIGH',
    firstAid: {
      steps: [
        { title: 'Move to a Well-Lit Landmark', detail: 'Stand near a lit hostel reception desk, 24/7 canteen, or main guard post.' },
        { title: 'Share Exact Landmark or Gate', detail: 'Note the nearest block number, gate number, or street pole marker.' },
        { title: 'Keep Phone Battery Conserved', detail: 'Lower screen brightness and keep call/SMS access ready.' },
      ],
      dos: ['Walk with peers if moving toward a lit guard booth.', 'Use Get Help or call 7906706679 for night-guard escort.'],
      donts: ['Do not take unlit shortcut paths or climb hostel gates.', 'Do not wait alone in unlit shadow zones.'],
    },
  },
  {
    id: 'BREATHING_ASTHMA_ALLERGY',
    title: 'Breathing / Asthma / Allergy Attack',
    description: 'Shortness of breath, wheezing, allergic reaction',
    severity: 'CRITICAL',
    firstAid: {
      steps: [
        { title: 'Sit Upright Immediately', detail: 'Sit straight or lean slightly forward—do not lie flat on your back.' },
        { title: 'Use Prescribed Inhaler / Allergy Aid', detail: 'If you have your own prescribed rescue inhaler or antihistamine, use it as directed.' },
        { title: 'Loosen Collar & Request Urgent Help', detail: 'Loosen tight clothing around neck/chest and tap Get Help right away.' },
      ],
      dos: ['Ask your roommate to unlatch the door for responders.', 'Call 7906706679 immediately if speaking full sentences is hard.'],
      donts: ['Do not lie down flat or ignore swelling of lips/tongue.', 'Do not wait to see if severe wheezing fades on its own.'],
    },
  },
  {
    id: 'FOOD_POISONING_VOMITING',
    title: 'Food Poisoning / Severe Vomiting',
    description: 'Stomach cramps, dehydration, nausea',
    severity: 'HIGH',
    firstAid: {
      steps: [
        { title: 'Rest Stomach for 15 Minutes After Vomiting', detail: 'Wait briefly after an episode before taking tiny sips of water or ORS.' },
        { title: 'Rehydrate with Small ORS Sips', detail: 'Take one teaspoon/small sip every few minutes rather than gulping.' },
        { title: 'Rest on Your Side', detail: 'Lie on your side with knees slightly bent to ease abdominal cramps safely.' },
      ],
      dos: ['Keep a clean bottle of water and bucket nearby.', 'Request medical help if vomiting persists or dizziness starts.'],
      donts: ['Do not eat heavy, spicy, or dairy foods.', 'Do not gulp large amounts of water at once.'],
    },
  },
  {
    id: 'ELECTRICAL_WATER_FIRE_HAZARD',
    title: 'Hostel Electrical / Water / Fire Hazard',
    description: 'Short circuit, smoke, urgent room hazard',
    severity: 'CRITICAL',
    firstAid: {
      steps: [
        { title: 'Evacuate the Room Immediately', detail: 'Leave the room and close (do not lock) the door behind you if smoke is present.' },
        { title: 'Alert Neighboring Rooms & Use Stairs', detail: 'Knock on nearby doors on your way to the nearest staircase.' },
        { title: 'Stay at Safe Assembly Zone', detail: 'Wait outside the block away from electrical panels until guard/maintenance arrives.' },
      ],
      dos: ['Stay low below smoke if visibility drops.', 'Report immediately via Get Help or call 7906706679.'],
      donts: ['Never pour water on an electrical spark or short circuit.', 'Never use elevators during smoke or power faults.'],
    },
  },
  {
    id: 'MENTAL_HEALTH_TALK',
    title: 'Mental Health / Need Someone to Talk',
    description: 'Overwhelmed, lonely, urgent emotional support',
    severity: 'MEDIUM',
    firstAid: {
      steps: [
        { title: 'Change Your Immediate Setting', detail: 'Sit near light, drink cool water, and take 5 slow breaths.' },
        { title: 'Reach a Trusted Voice', detail: 'Message your roommate/peer or call the 24/7 support helpline.' },
        { title: 'Request Confidential Check-In', detail: 'Tap Get Help for a calm, non-judgemental welfare check-in.' },
      ],
      dos: ['Speak openly—you are not alone at 2 A.M.', 'Call 7906706679 anytime if you feel unable to stay safe.'],
      donts: ['Do not stay isolated with overwhelming thoughts.', 'Do not worry about late-night scolding.'],
    },
  },
];

export function getProblemMeta(id: ProblemTypeId, customTitle?: string): ProblemDefinition {
  if (id === 'CUSTOM_PROBLEM') {
    return {
      id: 'CUSTOM_PROBLEM',
      title: customTitle?.trim() || 'Custom 2 A.M. Problem',
      description: 'User-described late-night urgent issue',
      severity: 'HIGH',
      firstAid: {
        steps: [
          { title: 'Pause & Ensure Immediate Safety', detail: 'Move to a well-lit, safe spot and keep your phone within reach.' },
          { title: 'Note Key Symptoms or Hazards', detail: 'Keep a brief note of what started and your exact block/room/landmark.' },
          { title: 'Request Campus Assistance If Needed', detail: 'Use Get Help below so Night Guard, Warden, and Uni-Health are notified together.' },
        ],
        dos: ['Stay where responders can find you easily.', 'Call 7906706679 directly if Wi-Fi drops.'],
        donts: ['Do not wander through unlit pathways alone.', 'Do not hesitate to escalate early.'],
      },
    };
  }
  return PROBLEM_CATALOG.find((p) => p.id === id) || PROBLEM_CATALOG[0];
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

function hashPasswordDigest(raw: string, email: string): string {
  // Deterministic non-plaintext digest for local account matching (never stores plaintext password)
  const input = `sl2am::${email.toLowerCase().trim()}::${raw}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 0x01000193);
    h2 = Math.imul(h2 ^ (ch + i), 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16)}-${(h2 >>> 0).toString(16)}`;
}

export const CAMPUS_AREAS = [
  'Boys Hostel',
  'Girls Hostel',
  'Academic Block / Lab',
  '24/7 Canteen / Plaza',
  'Main Road',
] as const;

export interface SafeLinkRoomConfig {
  blockCode: string;
  blockName: string;
  wing: string;
  floor: number;
  roomNumber: string;
  nightGate: string;
  staircase: string;
  entranceSide: string;
}

export interface SafeLinkProfileConfig {
  studentName: string;
  email: string;
  phone: string;
  campusArea: string;
  roommateName: string;
  roommateRoom: string;
  roommatePhone: string;
  medicalNotes: string;
}

export interface SafeLinkAuthUser {
  name: string;
  email: string;
  phone: string;
}

interface StoredAccountRecord {
  email: string;
  passwordDigest: string;
  profile: SafeLinkProfileConfig;
  room: SafeLinkRoomConfig;
}

export type LocalIncidentStatus =
  | 'SUBMITTED'
  | 'ACKNOWLEDGED'
  | 'EN_ROUTE'
  | 'RESOLVED';

export interface SafeLinkTimelineEntry {
  label: string;
  detail: string;
  timestamp: string;
}

export interface SafeLinkLocalIncident {
  id: string;
  receiptNumber: string;
  problemId: ProblemTypeId;
  problemTitle: string;
  status: LocalIncidentStatus;
  studentName: string;
  studentPhone: string;
  campusArea: string;
  exactLocation: string;
  additionalNotes: string;
  notifyPeer: boolean;
  roommateName?: string;
  respondersNotified: string[];
  assignedResponder: string;
  supportCheckIn: SupportCheckIn | null;
  createdAt: string;
  etaTargetAt: string;
  timeline: SafeLinkTimelineEntry[];
}

export interface SafeLinkKitItem {
  id: string;
  name: string;
  qty: string;
  status: 'In Stock' | 'Low Stock';
}

export interface SafeLinkKitState {
  locationLabel: string;
  directions: string;
  sealStatus: 'SEAL_VERIFIED' | 'LOW_STOCK_REPORTED';
  lastVerifiedLabel: string;
  verifiedBy: string;
  items: SafeLinkKitItem[];
}

export interface SafeLinkAnnouncement {
  id: string;
  title: string;
  category: 'Night Gates' | 'Medical & Pharmacy' | 'Floor Kits' | 'Safety Drills';
  body: string;
  timestamp: string;
  read: boolean;
}

export interface SafeLinkSettingsState {
  lowGlareDark: boolean;
  simulationBannerEnabled: boolean;
}

export interface NightShiftChecklistState {
  gateChecked: boolean;
  ambulanceStandbyChecked: boolean;
  floorKitSealChecked: boolean;
}

export const PRESET_ROOMS: SafeLinkRoomConfig[] = [
  {
    blockCode: 'BH-6',
    blockName: 'Boys Hostel 6',
    wing: 'B',
    floor: 2,
    roomNumber: '214',
    nightGate: 'Gate 2',
    staircase: 'Staircase B',
    entranceSide: 'East Entrance',
  },
  {
    blockCode: 'BH-4',
    blockName: 'Boys Hostel 4',
    wing: 'A',
    floor: 3,
    roomNumber: '308',
    nightGate: 'Gate 2',
    staircase: 'Staircase A',
    entranceSide: 'West Entrance',
  },
  {
    blockCode: 'GH-2',
    blockName: 'Girls Hostel 2',
    wing: 'C',
    floor: 1,
    roomNumber: '105',
    nightGate: 'Gate 1',
    staircase: 'Staircase C',
    entranceSide: 'North Entrance',
  },
];

const DEFAULT_ROOM: SafeLinkRoomConfig = PRESET_ROOMS[0];

const DEFAULT_PROFILE: SafeLinkProfileConfig = {
  studentName: 'Hosteller H1',
  email: 'student.h1@campus.edu.test',
  phone: '+91-98765-00214',
  campusArea: 'Boys Hostel',
  roommateName: 'Aarav Sharma (Roommate)',
  roommateRoom: 'BH-6 • Wing B • Rm 214',
  roommatePhone: '+91-0000-000-214',
  medicalNotes: 'No known allergies (Device-local only)',
};

const DEFAULT_INCIDENTS: SafeLinkLocalIncident[] = [
  {
    id: 'seed-sl-204',
    receiptNumber: '#SL-204',
    problemId: 'HIGH_FEVER_DIZZINESS',
    problemTitle: 'High Fever / Dizziness',
    status: 'RESOLVED',
    studentName: 'Hosteller H1',
    studentPhone: '+91-98765-00214',
    campusArea: 'Boys Hostel',
    exactLocation: 'Boys Hostel 6 (BH-6) • Wing B • Floor 2 • Room 214 • Gate 2 → Staircase B (East Entrance)',
    additionalNotes: 'ORS hydration provided from Floor 2 corridor box; baseline prototype receipt.',
    notifyPeer: true,
    roommateName: 'Aarav Sharma (Roommate)',
    respondersNotified: ['Night Guard', 'Hostel Warden', 'Uni-Health Centre'],
    assignedResponder: 'Rakesh Kumar (Night Guard) & Floor Caretaker',
    supportCheckIn: 'VERY_SUPPORTED',
    createdAt: new Date(Date.now() - 25 * 60_000).toISOString(),
    etaTargetAt: new Date(Date.now() - 5 * 60_000).toISOString(),
    timeline: [
      { label: 'Submitted', detail: 'Emergency request locked BH-6 Wing B Rm 214', timestamp: '25m ago' },
      { label: 'En Route', detail: 'Night Guard + Warden + Uni-Health notified', timestamp: '18m ago' },
      { label: 'Resolved', detail: 'Single-entry receipt #SL-204 saved once', timestamp: '5m ago' },
    ],
  },
];

const DEFAULT_KIT: SafeLinkKitState = {
  locationLabel: 'Floor 2 Corridor (Next to Staircase B)',
  directions: 'Floor 2 Corridor: Exit Wing B → Turn Left (10 m beside Staircase B)',
  sealStatus: 'SEAL_VERIFIED',
  lastVerifiedLabel: 'Today 8:00 PM',
  verifiedBy: 'Floor Caretaker',
  items: [
    { id: 'ors', name: 'ORS Hydration Packets', qty: '10 sachets', status: 'In Stock' },
    { id: 'therm', name: 'Contactless IR Thermometer', qty: '1 unit (battery OK)', status: 'In Stock' },
    { id: 'antiseptic', name: 'Antiseptic Wipes & Bandages', qty: '1 sealed pack', status: 'In Stock' },
    { id: 'ice', name: 'Instant Cold / Ice Pack', qty: '2 packs', status: 'In Stock' },
  ],
};

const DEFAULT_ANNOUNCEMENTS: SafeLinkAnnouncement[] = [
  {
    id: 'ann-1',
    title: 'Night Gate 2 Open 24/7 for BH-6 & BH-4 Emergency Access',
    category: 'Night Gates',
    body: 'Night Guard checkpoint at Gate 2 remains unlocked continuously between 11:00 PM and 6:00 AM. Use Staircase B (East Entrance) for Wing B rooms.',
    timestamp: 'Updated Today • 9:00 PM',
    read: false,
  },
  {
    id: 'ann-2',
    title: 'Campus Pharmacy Closing Hours & Midnight Floor Kits',
    category: 'Medical & Pharmacy',
    body: 'The main campus pharmacy counter closes overnight. For late-night hydration (ORS), temperature checks, or minor dressing while waiting for Uni-Health, use your Floor 2 corridor kit.',
    timestamp: 'Updated Today • 8:15 PM',
    read: false,
  },
  {
    id: 'ann-3',
    title: 'Floor 2 Corridor First-Aid Box Seal Verified',
    category: 'Floor Kits',
    body: 'Tamper-evident seal and thermometer batteries verified by Floor Caretaker next to Staircase B (10 m left of Wing B exit).',
    timestamp: 'Today • 8:00 PM',
    read: true,
  },
  {
    id: 'ann-4',
    title: '2 A.M. SafeLink Simulation Mode Active',
    category: 'Safety Drills',
    body: 'Prototype testing is active in simulation mode only. No live campus emergency line is contacted during walkthroughs.',
    timestamp: 'This Week',
    read: true,
  },
];

const DEFAULT_SETTINGS: SafeLinkSettingsState = {
  lowGlareDark: false,
  simulationBannerEnabled: true,
};

const DEFAULT_CHECKLIST: NightShiftChecklistState = {
  gateChecked: true,
  ambulanceStandbyChecked: true,
  floorKitSealChecked: true,
};

const STORAGE_KEY = 'safelink_unified_state_v3';
const ACCOUNTS_KEY = 'safelink_accounts_v1';

function loadAccounts(): StoredAccountRecord[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

function saveAccounts(accounts: StoredAccountRecord[]) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore
  }
}

interface StoredState {
  room: SafeLinkRoomConfig;
  profile: SafeLinkProfileConfig;
  safeLinkUser: SafeLinkAuthUser | null;
  incidents: SafeLinkLocalIncident[];
  kit: SafeLinkKitState;
  announcements: SafeLinkAnnouncement[];
  settings: SafeLinkSettingsState;
  checklist: NightShiftChecklistState;
  selectedProblemId: ProblemTypeId | null;
  customProblemText: string;
  foundLocation: string;
  selectedMapLocation: string;
}

function loadStoredState(): StoredState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredState>;
      return {
        room: { ...DEFAULT_ROOM, ...(parsed.room || {}) },
        profile: { ...DEFAULT_PROFILE, ...(parsed.profile || {}) },
        safeLinkUser: parsed.safeLinkUser || null,
        incidents: Array.isArray(parsed.incidents) ? parsed.incidents : DEFAULT_INCIDENTS,
        kit: { ...DEFAULT_KIT, ...(parsed.kit || {}) },
        announcements:
          Array.isArray(parsed.announcements) && parsed.announcements.length > 0
            ? parsed.announcements
            : DEFAULT_ANNOUNCEMENTS,
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
        checklist: { ...DEFAULT_CHECKLIST, ...(parsed.checklist || {}) },
        selectedProblemId: parsed.selectedProblemId || null,
        customProblemText: parsed.customProblemText || '',
        foundLocation: parsed.foundLocation || '',
        selectedMapLocation: parsed.selectedMapLocation || '',
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    room: DEFAULT_ROOM,
    profile: DEFAULT_PROFILE,
    safeLinkUser: null,
    incidents: DEFAULT_INCIDENTS,
    kit: DEFAULT_KIT,
    announcements: DEFAULT_ANNOUNCEMENTS,
    settings: DEFAULT_SETTINGS,
    checklist: DEFAULT_CHECKLIST,
    selectedProblemId: null,
    customProblemText: '',
    foundLocation: '',
    selectedMapLocation: '',
  };
}

interface RegisterAccountInput {
  name: string;
  email: string;
  phone: string;
  password: string;
  campusArea: string;
  blockCode: string;
  blockName: string;
  wing: string;
  floor: number;
  roomNumber: string;
  nightGate: string;
  staircase: string;
  entranceSide: string;
  roommateName: string;
  roommatePhone: string;
}

interface CreateEmergencyInput {
  problemId: ProblemTypeId;
  customProblemTitle?: string;
  studentName: string;
  studentPhone: string;
  campusArea: string;
  exactLocation: string;
  additionalNotes: string;
  notifyPeer: boolean;
}

interface SafeLinkContextValue {
  room: SafeLinkRoomConfig;
  routeString: string;
  roomSummaryLabel: string;
  fullLocationLine: string;
  profile: SafeLinkProfileConfig;
  safeLinkUser: SafeLinkAuthUser | null;
  incidents: SafeLinkLocalIncident[];
  kit: SafeLinkKitState;
  announcements: SafeLinkAnnouncement[];
  settings: SafeLinkSettingsState;
  checklist: NightShiftChecklistState;
  selectedProblemId: ProblemTypeId | null;
  customProblemText: string;
  foundLocation: string;
  selectedMapLocation: string;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  setSelectedProblem: (id: ProblemTypeId | null, customText?: string) => void;
  setFoundLocation: (loc: string) => void;
  setSelectedMapLocation: (loc: string) => void;
  registerSafeLinkAccount: (input: RegisterAccountInput) => { ok: true } | { ok: false; error: string };
  authenticateSafeLinkAccount: (
    email: string,
    password: string
  ) => { ok: true } | { ok: false; error: string };
  signOutSafeLinkUser: () => void;
  updateRoom: (next: Partial<SafeLinkRoomConfig>) => void;
  selectPresetRoom: (preset: SafeLinkRoomConfig) => void;
  updateProfile: (next: Partial<SafeLinkProfileConfig>) => void;
  submitEmergencyIncident: (input: CreateEmergencyInput) => SafeLinkLocalIncident;
  removeIncident: (id: string) => void;
  updateIncidentStatus: (id: string, status: LocalIncidentStatus) => void;
  updateIncidentCheckIn: (id: string, checkIn: SupportCheckIn) => void;
  verifyKitSeal: (actor?: string) => void;
  reportKitLowStock: (itemId?: string) => void;
  toggleAnnouncementRead: (id: string) => void;
  updateSettings: (next: Partial<SafeLinkSettingsState>) => void;
  toggleLowGlareDark: () => void;
  updateChecklist: (next: Partial<NightShiftChecklistState>) => void;
  resetDemoData: () => void;
}

const SafeLinkContext = createContext<SafeLinkContextValue | null>(null);

export function SafeLinkProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [state, setState] = useState<StoredState>(loadStoredState);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setState((prev) => ({
      ...prev,
      safeLinkUser: prev.safeLinkUser || {
        name: user.name,
        email: user.email,
        phone: prev.profile.phone,
      },
      profile: {
        ...prev.profile,
        studentName: user.name || prev.profile.studentName,
        email: user.email || prev.profile.email,
      },
      room: user.hostelBlock ? { ...prev.room, blockCode: user.hostelBlock } : prev.room,
    }));
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((cur) => (cur === msg ? null : cur));
    }, 3200);
  }, []);

  const setSelectedProblem = (id: ProblemTypeId | null, customText = '') => {
    setState((prev) => ({
      ...prev,
      selectedProblemId: id,
      customProblemText: customText,
    }));
  };

  const setFoundLocation = (loc: string) => {
    setState((prev) => ({ ...prev, foundLocation: loc }));
  };

  const setSelectedMapLocation = (loc: string) => {
    setState((prev) => ({ ...prev, selectedMapLocation: loc }));
  };

  const registerSafeLinkAccount = (
    input: RegisterAccountInput
  ): { ok: true } | { ok: false; error: string } => {
    const email = input.email.trim().toLowerCase();
    const accounts = loadAccounts();
    if (accounts.some((a) => a.email === email)) {
      return {
        ok: false,
        error: 'An account with this email already exists. Switch to Sign In.',
      };
    }

    const nextProfile: SafeLinkProfileConfig = {
      studentName: input.name.trim(),
      email,
      phone: input.phone.trim(),
      campusArea: input.campusArea || 'Boys Hostel',
      roommateName: input.roommateName.trim(),
      roommateRoom: input.roomNumber.trim()
        ? `${input.blockCode.trim() || 'BH-6'} • Wing ${input.wing.trim() || 'B'} • Rm ${input.roomNumber.trim()}`
        : '',
      roommatePhone: input.roommatePhone.trim(),
      medicalNotes: 'No known allergies (Device-local only)',
    };

    const nextRoom: SafeLinkRoomConfig = {
      blockCode: input.blockCode.trim() || 'BH-6',
      blockName: input.blockName.trim() || input.blockCode.trim() || 'Boys Hostel 6',
      wing: input.wing.trim() || 'B',
      floor: Number(input.floor) || 1,
      roomNumber: input.roomNumber.trim() || '101',
      nightGate: input.nightGate.trim() || 'Gate 2',
      staircase: input.staircase.trim() || 'Staircase B',
      entranceSide: input.entranceSide.trim() || 'East Entrance',
    };

    const record: StoredAccountRecord = {
      email,
      passwordDigest: hashPasswordDigest(input.password, email),
      profile: nextProfile,
      room: nextRoom,
    };

    saveAccounts([...accounts, record]);

    setState((prev) => ({
      ...prev,
      safeLinkUser: {
        name: nextProfile.studentName,
        email: nextProfile.email,
        phone: nextProfile.phone,
      },
      profile: nextProfile,
      room: nextRoom,
    }));

    showToast(`Welcome, ${nextProfile.studentName}! Your details are synced.`);
    return { ok: true };
  };

  const authenticateSafeLinkAccount = (
    emailRaw: string,
    password: string
  ): { ok: true } | { ok: false; error: string } => {
    const email = emailRaw.trim().toLowerCase();
    const accounts = loadAccounts();
    const found = accounts.find((a) => a.email === email);
    if (!found) {
      return {
        ok: false,
        error: 'No saved account matches that email. Please Sign Up first.',
      };
    }

    const digest = hashPasswordDigest(password, email);
    if (found.passwordDigest !== digest) {
      return { ok: false, error: 'Incorrect email or password.' };
    }

    setState((prev) => ({
      ...prev,
      safeLinkUser: {
        name: found.profile.studentName,
        email: found.profile.email,
        phone: found.profile.phone,
      },
      profile: found.profile,
      room: found.room,
    }));

    showToast(`Welcome, ${found.profile.studentName}! Your details are synced.`);
    return { ok: true };
  };

  const signOutSafeLinkUser = () => {
    setState((prev) => ({ ...prev, safeLinkUser: null }));
    showToast('Signed out from SafeLink.');
  };

  const syncAccountIfSignedIn = (
    nextProfile: SafeLinkProfileConfig,
    nextRoom: SafeLinkRoomConfig,
    signedInEmail?: string
  ) => {
    if (!signedInEmail) return;
    const accounts = loadAccounts();
    const updated = accounts.map((acc) =>
      acc.email === signedInEmail.toLowerCase()
        ? { ...acc, profile: nextProfile, room: nextRoom }
        : acc
    );
    saveAccounts(updated);
  };

  const updateRoom = (next: Partial<SafeLinkRoomConfig>) => {
    setState((prev) => {
      const nextRoom = { ...prev.room, ...next };
      syncAccountIfSignedIn(prev.profile, nextRoom, prev.safeLinkUser?.email);
      return { ...prev, room: nextRoom };
    });
  };

  const selectPresetRoom = (preset: SafeLinkRoomConfig) => {
    setState((prev) => {
      syncAccountIfSignedIn(prev.profile, preset, prev.safeLinkUser?.email);
      return { ...prev, room: preset };
    });
    showToast(`Location set to ${preset.blockCode} • Rm ${preset.roomNumber}`);
  };

  const updateProfile = (next: Partial<SafeLinkProfileConfig>) => {
    setState((prev) => {
      const nextProfile = { ...prev.profile, ...next };
      const nextUser = prev.safeLinkUser
        ? {
            name: nextProfile.studentName,
            email: nextProfile.email,
            phone: nextProfile.phone,
          }
        : null;
      syncAccountIfSignedIn(nextProfile, prev.room, prev.safeLinkUser?.email);
      return { ...prev, profile: nextProfile, safeLinkUser: nextUser };
    });
  };

  const submitEmergencyIncident = (input: CreateEmergencyInput): SafeLinkLocalIncident => {
    let maxNum = 204;
    for (const inc of state.incidents) {
      const m = inc.receiptNumber.match(/^#SL-(\d+)$/);
      if (m && Number(m[1]) > maxNum) maxNum = Number(m[1]);
    }
    const receiptNumber = `#SL-${maxNum + 1}`;
    const prob = getProblemMeta(input.problemId, input.customProblemTitle);
    const now = new Date();
    const nowTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const created: SafeLinkLocalIncident = {
      id: `inc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      receiptNumber,
      problemId: input.problemId,
      problemTitle: prob.title,
      status: 'SUBMITTED',
      studentName: input.studentName.trim(),
      studentPhone: input.studentPhone.trim(),
      campusArea: input.campusArea,
      exactLocation: input.exactLocation.trim(),
      additionalNotes: input.additionalNotes.trim(),
      notifyPeer: input.notifyPeer,
      roommateName: input.notifyPeer ? state.profile.roommateName : undefined,
      respondersNotified: ['Night Guard', 'Hostel Warden', 'Uni-Health Centre'],
      assignedResponder: 'Rakesh Kumar (Night Guard) & Floor Caretaker',
      supportCheckIn: null,
      createdAt: now.toISOString(),
      etaTargetAt: new Date(now.getTime() + 20 * 60_000).toISOString(),
      timeline: [
        {
          label: 'Request Received by Control Room',
          detail: `${prob.title} reported at ${input.campusArea}`,
          timestamp: nowTime,
        },
      ],
    };

    setState((prev) => ({
      ...prev,
      incidents: [created, ...prev.incidents],
    }));

    showToast(`Emergency request ${receiptNumber} submitted (20 min ETA).`);
    return created;
  };

  const removeIncident = (id: string) => {
    setState((prev) => ({
      ...prev,
      incidents: prev.incidents.filter((inc) => inc.id !== id && inc.receiptNumber !== id),
    }));
    showToast('Incident removed from My Incidents.');
  };

  const updateIncidentStatus = (id: string, status: LocalIncidentStatus) => {
    setState((prev) => ({
      ...prev,
      incidents: prev.incidents.map((inc) => {
        if (inc.id !== id && inc.receiptNumber !== id) return inc;
        const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const label =
          status === 'ACKNOWLEDGED'
            ? 'Verified by Night Admin'
            : status === 'EN_ROUTE'
              ? 'Responder Dispatched'
              : status === 'RESOLVED'
                ? 'Responder Arrived & Resolved'
                : status;
        return {
          ...inc,
          status,
          timeline: [
            ...inc.timeline,
            { label, detail: `Updated in Responder Desk`, timestamp: nowStr },
          ],
        };
      }),
    }));
    showToast(`Incident status updated to ${status.replace('_', ' ')}.`);
  };

  const updateIncidentCheckIn = (id: string, checkIn: SupportCheckIn) => {
    setState((prev) => ({
      ...prev,
      incidents: prev.incidents.map((inc) =>
        inc.id === id || inc.receiptNumber === id ? { ...inc, supportCheckIn: checkIn } : inc
      ),
    }));
    showToast('Post-incident check-in saved.');
  };

  const verifyKitSeal = (actor = 'Floor Caretaker / Admin Audit') => {
    const now = new Date();
    const label = `Today ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    setState((prev) => ({
      ...prev,
      kit: {
        ...prev.kit,
        sealStatus: 'SEAL_VERIFIED',
        lastVerifiedLabel: label,
        verifiedBy: actor,
        items: prev.kit.items.map((it) => ({ ...it, status: 'In Stock' })),
      },
    }));
    showToast(`Floor kit seal verified (${label}).`);
  };

  const reportKitLowStock = (itemId?: string) => {
    setState((prev) => ({
      ...prev,
      kit: {
        ...prev.kit,
        sealStatus: 'LOW_STOCK_REPORTED',
        items: prev.kit.items.map((it) =>
          !itemId || it.id === itemId ? { ...it, status: 'Low Stock' } : it
        ),
      },
    }));
    showToast('Low stock logged for caretaker restock.');
  };

  const toggleAnnouncementRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      announcements: prev.announcements.map((a) =>
        a.id === id ? { ...a, read: !a.read } : a
      ),
    }));
  };

  const updateSettings = (next: Partial<SafeLinkSettingsState>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...next } }));
  };

  const toggleLowGlareDark = () => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, lowGlareDark: !prev.settings.lowGlareDark },
    }));
  };

  const updateChecklist = (next: Partial<NightShiftChecklistState>) => {
    setState((prev) => ({ ...prev, checklist: { ...prev.checklist, ...next } }));
  };

  const resetDemoData = () => {
    const fresh: StoredState = {
      room: DEFAULT_ROOM,
      profile: DEFAULT_PROFILE,
      safeLinkUser: null,
      incidents: DEFAULT_INCIDENTS,
      kit: DEFAULT_KIT,
      announcements: DEFAULT_ANNOUNCEMENTS,
      settings: DEFAULT_SETTINGS,
      checklist: DEFAULT_CHECKLIST,
      selectedProblemId: null,
      customProblemText: '',
      foundLocation: '',
      selectedMapLocation: '',
    };
    setState(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    showToast('Demo data reset to defaults.');
  };

  const routeString = `${state.room.nightGate} → ${state.room.staircase} (${state.room.entranceSide})`;
  const roomSummaryLabel = `${state.room.blockName} (${state.room.blockCode}) • Wing ${state.room.wing} • Floor ${state.room.floor} • Room ${state.room.roomNumber}`;
  const fullLocationLine = `${roomSummaryLabel} • ${routeString}`;

  return (
    <SafeLinkContext.Provider
      value={{
        room: state.room,
        routeString,
        roomSummaryLabel,
        fullLocationLine,
        profile: state.profile,
        safeLinkUser: state.safeLinkUser,
        incidents: state.incidents,
        kit: state.kit,
        announcements: state.announcements,
        settings: state.settings,
        checklist: state.checklist,
        selectedProblemId: state.selectedProblemId,
        customProblemText: state.customProblemText,
        foundLocation: state.foundLocation,
        selectedMapLocation: state.selectedMapLocation,
        toastMessage,
        showToast,
        setSelectedProblem,
        setFoundLocation,
        setSelectedMapLocation,
        registerSafeLinkAccount,
        authenticateSafeLinkAccount,
        signOutSafeLinkUser,
        updateRoom,
        selectPresetRoom,
        updateProfile,
        submitEmergencyIncident,
        removeIncident,
        updateIncidentStatus,
        updateIncidentCheckIn,
        verifyKitSeal,
        reportKitLowStock,
        toggleAnnouncementRead,
        updateSettings,
        toggleLowGlareDark,
        updateChecklist,
        resetDemoData,
      }}
    >
      {children}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-[#4ADE80]/40 bg-[#111315] px-4 py-2.5 text-xs font-semibold text-white shadow-lg max-w-[390px] text-center"
        >
          {toastMessage}
        </div>
      )}
    </SafeLinkContext.Provider>
  );
}

export function useSafeLink() {
  const ctx = useContext(SafeLinkContext);
  if (!ctx) throw new Error('useSafeLink must be used inside SafeLinkProvider');
  return ctx;
}
