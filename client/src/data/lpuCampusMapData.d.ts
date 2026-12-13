export type BuildingCategory =
  | 'medical'
  | 'boys_hostel'
  | 'girls_hostel'
  | 'night_hub'
  | 'academic';

export interface LpuBuilding {
  id: number;
  nm: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rn: string;
  category: BuildingCategory;
  shortTag: string | null;
}

export interface LpuNightGate {
  id: string;
  nodeKey: string;
  shortLabel: string;
  fullName: string;
  badge: string;
  x: number;
  y: number;
}

export interface CampusPlaceOption {
  id: string;
  label: string;
  shortLabel: string;
  searchText: string;
  isGate: boolean;
}

export interface RouteMeasurement {
  keys: string[];
  pts: Array<[number, number]>;
  meters: number;
  walkMins: number;
  responderMins: number;
  hospitalMins: number;
}

export declare const MAP_WIDTH: number;
export declare const MAP_HEIGHT: number;
export declare const S1: number;
export declare const S2: number;
export declare const ROAD_NODES: Record<string, [number, number]>;
export declare const ROAD_EDGES: Array<[string, string]>;
export declare const RAW_BUILDINGS: Array<[number, string, number, number]>;
export declare const MEDICAL_IDS: number[];
export declare const BOYS_HOSTEL_IDS: number[];
export declare const GIRLS_HOSTEL_IDS: number[];
export declare const LATE_NIGHT_HUB_IDS: number[];
export declare const OPEN_NIGHT_GATES: LpuNightGate[];
export declare const QUICK_PICK_DESTINATIONS: Array<{ id: string; label: string }>;
export declare const ALL_CAMPUS_PLACES: CampusPlaceOption[];
export declare const SAFELINK_TAGS: Record<number, string>;
export declare const BUILDINGS: Record<string, LpuBuilding>;

export declare function toGraphKey(placeId: string | number): string;
export declare function getPoint(k: string): [number, number];
export declare function route(a: string, b: string): { keys: string[]; px: number };
export declare function measureRoute(fromIdOrKey: string, toIdOrKey: string): RouteMeasurement;
export declare function formatDistance(m: number): string;
export declare function formatBuildingTitle(id: string | number): string;
export declare function formatShortPlaceName(id: string | number): string;
export declare function getPlaceCoords(id: string | number): [number, number];
export declare function buildStepByStepDirections(
  fromId: string | number,
  toId: string | number,
  keys: string[]
): string[];
export declare function getNearestOpenGate(placeId: string | number): {
  gate: LpuNightGate;
  measure: RouteMeasurement;
};
export declare function resolveBlockIdFromHint(hint?: string | null): string;
