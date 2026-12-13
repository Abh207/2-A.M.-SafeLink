import type React from 'react';

export interface CampusRouteLocationPayload {
  fromId: string;
  toId: string;
  fromTitle: string;
  toTitle: string;
  nearestGate: string;
  distanceText: string;
  walkMins: number;
  responderMins: number;
  fullText: string;
}

export interface LpuSafeLinkMapProps {
  dark?: boolean;
  myHostelBlockId?: string | number;
  initialToId?: string | number;
  onUseLocationForHelp?: (payload: CampusRouteLocationPayload) => void;
  onCopyLocation?: (payload: CampusRouteLocationPayload) => void;
}

export declare const LpuSafeLinkMap: React.FC<LpuSafeLinkMapProps>;
