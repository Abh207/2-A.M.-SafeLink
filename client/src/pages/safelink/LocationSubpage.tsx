import { useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Navigation } from 'lucide-react';
import {
  LpuSafeLinkMap,
  type CampusRouteLocationPayload,
} from '../../components/LpuSafeLinkMap';
import { SafeLinkSubpageShell } from '../../components/SafeLinkSubpageShell';
import { PRESET_ROOMS, useSafeLink } from '../../context/SafeLinkContext';
import { resolveBlockIdFromHint } from '../../data/lpuCampusMapData';

export function LocationSubpage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    room,
    routeString,
    roomSummaryLabel,
    safeLinkUser,
    settings,
    selectPresetRoom,
    updateRoom,
    setFoundLocation,
    setSelectedMapLocation,
    showToast,
  } = useSafeLink();
  const dark = settings.lowGlareDark;

  const fromEmergency = searchParams.get('from') === 'emergency';

  const myHostelBlockId = useMemo(
    () => resolveBlockIdFromHint(room.blockCode || room.blockName),
    [room.blockCode, room.blockName]
  );

  const handleUseLocationForHelp = (payload: CampusRouteLocationPayload) => {
    const matchingPreset = PRESET_ROOMS.find(
      (p) =>
        payload.fromTitle.toUpperCase().includes(p.blockCode.toUpperCase()) ||
        payload.fromTitle.toLowerCase().includes(p.blockName.toLowerCase())
    );
    if (matchingPreset) {
      selectPresetRoom(matchingPreset);
    } else {
      updateRoom({
        blockCode: payload.fromId.startsWith('gate') ? payload.nearestGate : `BLK-${payload.fromId}`,
        blockName: payload.fromTitle,
        nightGate: payload.nearestGate,
      });
    }
    setFoundLocation(payload.fullText);
    setSelectedMapLocation(payload.fullText);
    showToast(`Location saved: ${payload.fromTitle}`);
    navigate('/safelink/emergency/select-problem');
  };

  const handleCopyLocation = async (payload: CampusRouteLocationPayload) => {
    const text = `${payload.fullText} | Route to ${payload.toTitle}: ${payload.distanceText} (~${payload.walkMins} min walk)`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // clipboard fallback
    }
    showToast('Copied exact LPU location & route.');
  };

  return (
    <SafeLinkSubpageShell
      title={fromEmergency ? 'Campus Map' : 'Location Guide'}
      subtitle="From → To LPU Campus Path & Directions"
      backTo={fromEmergency ? '/safelink/emergency/select-problem' : '/safelink'}
      backLabel="Back"
    >
      <div className="space-y-3.5">
        {/* Compact Active Hostel Strip */}
        <div
          className={`rounded-2xl border p-3.5 space-y-2 ${
            dark
              ? 'border-[#2C3238] bg-[#1B1F23] text-white'
              : 'border-[#E2E8E5] bg-white text-[#111315] shadow-[0_2px_10px_rgba(17,19,21,0.04)]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-[10px] font-bold uppercase tracking-wider ${
                dark ? 'text-[#4ADE80]' : 'text-[#15803D]'
              }`}
            >
              {safeLinkUser ? `${safeLinkUser.name}'s Active Location` : 'Active Hostel Location'}
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                dark
                  ? 'border-[#4ADE80]/40 bg-[#16A34A]/15 text-[#4ADE80]'
                  : 'border-[#BBF7D0] bg-[#DCFCE7] text-[#111315]'
              }`}
            >
              {room.blockCode} • Rm {room.roomNumber}
            </span>
          </div>
          <div className="text-xs font-bold flex items-center gap-1.5">
            <Navigation
              className={`h-4 w-4 shrink-0 ${dark ? 'text-[#4ADE80]' : 'text-[#16A34A]'}`}
              aria-hidden="true"
            />
            <span>{roomSummaryLabel}</span>
          </div>
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
              dark
                ? 'border-[#4ADE80]/40 bg-[#16A34A]/15 text-[#4ADE80]'
                : 'border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D]'
            }`}
          >
            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
            {routeString}
          </span>
        </div>

        {/* Dedicated Simplified From -> To LPU Campus Map & Directions */}
        <LpuSafeLinkMap
          dark={dark}
          myHostelBlockId={myHostelBlockId}
          initialToId="8"
          onUseLocationForHelp={handleUseLocationForHelp}
          onCopyLocation={handleCopyLocation}
        />
      </div>
    </SafeLinkSubpageShell>
  );
}
