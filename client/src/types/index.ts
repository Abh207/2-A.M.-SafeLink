export type UserRole = 'STUDENT' | 'RESPONDER' | 'ADMIN';

export type EmergencyCategory =
  | 'FEVER_DIZZINESS'
  | 'PAIN_INJURY'
  | 'SECURITY_THREAT'
  | 'ACUTE_DISTRESS';

export type IncidentStatus =
  | 'CREATED'
  | 'SUBMITTED'
  | 'ACKNOWLEDGED'
  | 'RESPONDER_ASSIGNED'
  | 'EN_ROUTE'
  | 'ARRIVED'
  | 'HANDED_OVER'
  | 'CLOSED';

export type SupportCheckIn = 'VERY_SUPPORTED' | 'OKAY' | 'NEEDS_FOLLOW_UP';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  responderTitle: string | null;
  hostelBlock: string | null;
  roomPreference: string | null;
}

export interface HostelRoom {
  id: string;
  blockCode: string;
  blockName: string;
  wing: string;
  floor: number;
  roomNumber: string;
  nightGate: string;
  staircase: string;
  entranceSide: string;
  routeText: string;
  qrToken: string;
  qrVersion: number;
  isActive?: boolean;
}

export interface EmergencyContact {
  id: string;
  name: string;
  role: string;
  phoneNumber: string;
  hostelBlock: string | null;
  activeHours: string;
  isPrimaryOffline: boolean;
  isVerified: boolean;
  isSimulationOnly: boolean;
}

export interface FirstAidKitItem {
  name: string;
  qty: string;
  status: string;
}

export interface FirstAidKit {
  id: string;
  blockCode: string;
  floor: number;
  wing: string;
  locationLabel: string;
  directions: string;
  sealStatus: string;
  lastVerifiedAt: string;
  verifiedBy: string;
  items: FirstAidKitItem[];
}

export interface FirstAidStep {
  id: string;
  category: EmergencyCategory;
  stepNumber: number;
  title: string;
  description: string;
  safetyNote: string | null;
}

export interface DispatchEvent {
  id: string;
  targetUnit: 'NIGHT_GUARD' | 'HOSTEL_WARDEN' | 'UNI_HEALTH' | 'PEER_VOLUNTEER';
  status: string;
  message: string;
  isSimulation: boolean;
  createdAt: string;
}

export interface IncidentStatusEvent {
  id: string;
  fromStatus: IncidentStatus | null;
  toStatus: IncidentStatus;
  actorRole: string | null;
  note: string | null;
  createdAt: string;
}

export interface Incident {
  id: string;
  publicRef: string;
  receiptNumber: string | null;
  category: EmergencyCategory;
  severity: 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: IncidentStatus;
  isSimulation: boolean;
  notifyPeer: boolean;
  locationVerified: boolean;
  locationVerifiedAt: string | null;
  assignedResponderName: string;
  assignedResponderRole: string;
  etaSecondsInitial: number;
  etaTargetAt: string;
  supportCheckIn: SupportCheckIn | null;
  incidentNote: string | null;
  arrivedAt: string | null;
  handedOverAt: string | null;
  closedAt: string | null;
  createdAt: string;
  room: HostelRoom;
  dispatchEvents: DispatchEvent[];
  statusHistory: IncidentStatusEvent[];
}

export interface IncidentEnvelope {
  incident: Incident;
  firstAidKit: FirstAidKit | null;
  firstAidSteps: FirstAidStep[];
  responderContact: EmergencyContact | null;
  primaryOfflineContact: EmergencyContact | null;
  duplicatePrevented?: boolean;
  alreadyHandedOver?: boolean;
}

export const CATEGORY_META: Record<
  EmergencyCategory,
  {
    num: string;
    label: string;
    shortLabel: string;
    subtitle: string;
    tone: 'medical' | 'security' | 'distress';
  }
> = {
  FEVER_DIZZINESS: {
    num: '01',
    label: 'High Fever / Dizziness',
    shortLabel: 'Fever / Dizziness',
    subtitle: 'Sudden fever, fainting feel, dehydration, or chills',
    tone: 'medical',
  },
  PAIN_INJURY: {
    num: '02',
    label: 'Severe Pain / Injury',
    shortLabel: 'Pain / Injury',
    subtitle: 'Acute chest/body pain, fall, cut, sprain, or bleeding',
    tone: 'medical',
  },
  SECURITY_THREAT: {
    num: '03',
    label: 'Safety / Security Threat',
    shortLabel: 'Security Threat',
    subtitle: 'Intruder, locked corridor, harassment, or physical danger',
    tone: 'security',
  },
  ACUTE_DISTRESS: {
    num: '04',
    label: 'Acute Distress / Other Help',
    shortLabel: 'Acute Distress / Other',
    subtitle: 'Panic, severe anxiety, or urgent late-night welfare help',
    tone: 'distress',
  },
};
