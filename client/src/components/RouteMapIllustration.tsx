import { MapPin, Navigation, ShieldCheck } from 'lucide-react';
import type { HostelRoom } from '../types';

interface RouteMapIllustrationProps {
  room: HostelRoom;
  showResponderMoving?: boolean;
}

export function RouteMapIllustration({
  room,
  showResponderMoving = false,
}: RouteMapIllustrationProps) {
  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-night-700 bg-night-900 p-4"
      role="region"
      aria-label={`Simulated campus route map from ${room.nightGate} via ${room.staircase} (${room.entranceSide}) to ${room.blockCode} Wing ${room.wing} Room ${room.roomNumber}`}
    >
      <div className="mb-2 flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <Navigation className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          Simulated Campus Route Map
        </span>
        <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
          {room.nightGate} UNLOCKED 24/7
        </span>
      </div>

      <svg
        viewBox="0 0 360 175"
        className="h-44 w-full rounded-xl bg-night-950/90"
        aria-hidden="true"
      >
        {/* Subtle campus grid */}
        <defs>
          <pattern id="campusGrid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#162238" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="360" height="175" fill="url(#campusGrid)" />

        {/* Main Campus Road */}
        <rect x="14" y="16" width="332" height="24" rx="6" fill="#10192B" stroke="#22324F" />
        <text x="26" y="32" fill="#94A3B8" fontSize="10" fontWeight="600">
          MAIN CAMPUS ROAD
        </text>

        {/* Hostel Block footprint */}
        <rect
          x="196"
          y="74"
          width="142"
          height="84"
          rx="10"
          fill="#10192B"
          stroke="#22324F"
          strokeWidth="1.5"
        />
        <text x="210" y="95" fill="#CBD5E1" fontSize="10" fontWeight="700">
          {room.blockCode} • WING {room.wing}
        </text>
        <text x="210" y="110" fill="#94A3B8" fontSize="9">
          {room.staircase} ({room.entranceSide})
        </text>

        {/* Gate 2 badge */}
        <rect
          x="22"
          y="54"
          width="136"
          height="28"
          rx="7"
          fill="#064E3B"
          stroke="#10B981"
          strokeWidth="1.2"
        />
        <text x="32" y="72" fill="#34D399" fontSize="9.5" fontWeight="700">
          {room.nightGate.toUpperCase()} (OPEN 24/7)
        </text>

        {/* Route Path: Gate -> Staircase -> Room */}
        <path
          d="M 88 82 L 88 128 L 210 128 L 268 128"
          fill="none"
          stroke="#10B981"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray="6 4"
        />

        {/* Responder dot (simulated) */}
        {showResponderMoving ? (
          <g>
            <circle cx="152" cy="128" r="9" fill="#FBBF24" fillOpacity="0.25" />
            <circle cx="152" cy="128" r="5" fill="#FBBF24" />
            <text x="122" y="148" fill="#FBBF24" fontSize="8.5" fontWeight="700">
              Responder (Simulated)
            </text>
          </g>
        ) : (
          <circle cx="88" cy="82" r="4.5" fill="#34D399" />
        )}

        {/* Room target pin */}
        <circle cx="280" cy="128" r="14" fill="#EF4444" fillOpacity="0.25" />
        <circle cx="280" cy="128" r="7" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2" />
        <text x="240" y="150" fill="#F8FAFC" fontSize="9" fontWeight="700">
          Room {room.roomNumber}
        </text>
      </svg>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-400">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          {room.routeText}
        </span>
        <span className="inline-flex items-center gap-1 text-slate-400">
          <MapPin className="h-3.5 w-3.5 text-coral-500" aria-hidden="true" />
          Floor {room.floor} • Wing {room.wing}
        </span>
      </div>
    </div>
  );
}
