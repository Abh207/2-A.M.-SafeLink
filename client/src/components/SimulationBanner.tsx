import { AlertTriangle, Wifi, WifiOff } from 'lucide-react';

interface SimulationBannerProps {
  isOnline: boolean;
  simulationMode?: boolean;
  compact?: boolean;
}

export function SimulationBanner({
  isOnline,
  simulationMode = true,
  compact = false,
}: SimulationBannerProps) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
        !isOnline
          ? 'border-amber-500/60 bg-amber-950/60 text-amber-200'
          : 'border-amber-400/30 bg-night-850/90 text-amber-200'
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-2 font-semibold">
        <AlertTriangle className="h-4 w-4 shrink-0 text-amberwarm-400" aria-hidden="true" />
        <span>
          {simulationMode
            ? 'Simulation only — no live alert or real emergency dispatch'
            : 'Operational Mode'}
          {!compact && simulationMode && ' (Prototype P22)'}
        </span>
      </div>

      <div className="flex items-center gap-1.5 font-medium">
        {isOnline ? (
          <>
            <Wifi className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            <span className="text-emerald-300">Connected</span>
          </>
        ) : (
          <>
            <WifiOff className="h-3.5 w-3.5 text-amberwarm-400" aria-hidden="true" />
            <span className="text-amberwarm-400 font-semibold">
              Offline — Use Direct Call Fallback
            </span>
          </>
        )}
      </div>
    </div>
  );
}
