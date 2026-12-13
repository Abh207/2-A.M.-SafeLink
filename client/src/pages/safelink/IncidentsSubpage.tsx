import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  Siren,
  Trash2,
  X,
} from 'lucide-react';
import { SafeLinkSubpageShell } from '../../components/SafeLinkSubpageShell';
import {
  useSafeLink,
  type LocalIncidentStatus,
  type SafeLinkLocalIncident,
} from '../../context/SafeLinkContext';
import type { SupportCheckIn } from '../../types';

const ADMIN_PROGRESS_MILESTONES: Array<{ min: number; label: string }> = [
  { min: 0, label: 'Request Received by Control Room' },
  { min: 1, label: 'Verified by Night Admin' },
  { min: 2, label: 'Night Guard & Caretaker Assigned' },
  { min: 4, label: 'Responder Dispatched' },
  { min: 7, label: 'Entering Hostel Gate' },
  { min: 11, label: 'Moving Toward Your Wing' },
  { min: 15, label: 'Approaching Your Floor' },
  { min: 18, label: 'Almost at Your Door' },
  { min: 20, label: 'Responder Arrived' },
];

function formatTimer(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function statusBadgeStyle(status: LocalIncidentStatus) {
  switch (status) {
    case 'RESOLVED':
      return 'bg-emerald-100 text-emerald-800';
    case 'EN_ROUTE':
      return 'bg-blue-100 text-blue-800';
    case 'ACKNOWLEDGED':
      return 'bg-amber-100 text-amber-900';
    case 'SUBMITTED':
    default:
      return 'bg-red-100 text-[#E53935]';
  }
}

function effectiveMinuteForIncident(inc: SafeLinkLocalIncident, nowMs: number): number {
  const elapsedMin = Math.max(0, Math.floor((nowMs - new Date(inc.createdAt).getTime()) / 60_000));
  if (inc.status === 'RESOLVED') return 20;
  if (inc.status === 'EN_ROUTE') return Math.max(elapsedMin, 4);
  if (inc.status === 'ACKNOWLEDGED') return Math.max(elapsedMin, 1);
  return elapsedMin;
}

function displayStatusForIncident(inc: SafeLinkLocalIncident, nowMs: number): LocalIncidentStatus {
  if (inc.status === 'RESOLVED') return 'RESOLVED';
  const min = effectiveMinuteForIncident(inc, nowMs);
  if (min >= 20) return 'RESOLVED';
  if (min >= 4 || inc.status === 'EN_ROUTE') return 'EN_ROUTE';
  if (min >= 1 || inc.status === 'ACKNOWLEDGED') return 'ACKNOWLEDGED';
  return 'SUBMITTED';
}

export function IncidentsSubpage() {
  const { incidents, settings, removeIncident, updateIncidentCheckIn } = useSafeLink();
  const dark = settings.lowGlareDark;

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [progressIncidentId, setProgressIncidentId] = useState<string | null>(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);

  // Live 1-second tick so countdown and minute-by-minute admin milestones update automatically
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const activeIncident =
    incidents.find((i) => i.id === progressIncidentId) || null;

  return (
    <SafeLinkSubpageShell
      title="My Incidents"
      subtitle="20-min live arrival tracker & receipts"
    >
      <div className="space-y-3.5">
        <div
          className={`flex items-start gap-2 rounded-2xl border px-3.5 py-2.5 text-xs ${
            dark
              ? 'border-[#4ADE80]/40 bg-[#1B1F23] text-[#4ADE80]'
              : 'border-[#BBF7D0] bg-[#DCFCE7] text-[#111315]'
          }`}
        >
          <ShieldCheck
            className={`h-4 w-4 shrink-0 mt-0.5 ${dark ? 'text-[#4ADE80]' : 'text-[#16A34A]'}`}
            aria-hidden="true"
          />
          <span>
            <strong>20-Minute Arrival Window:</strong> Tap <strong>Check Progress</strong> on any request to watch minute-by-minute updates from the campus control room.
          </span>
        </div>

        {incidents.length === 0 ? (
          <div
            className={`rounded-2xl border border-dashed p-6 text-center space-y-3 ${
              dark ? 'border-[#2C3238] bg-[#1B1F23]' : 'border-[#E2E8E5] bg-white'
            }`}
          >
            <ClipboardList className="mx-auto h-8 w-8 text-slate-400" />
            <p className="text-sm font-bold">No incidents recorded</p>
            <Link
              to="/safelink/emergency/select-problem"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#DC2626] px-4 py-2 text-xs font-bold text-white"
            >
              <Siren className="h-3.5 w-3.5" />
              Report 2 A.M. Problem
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {incidents.map((inc) => {
              const liveStatus = displayStatusForIncident(inc, nowMs);
              const isConfirming = confirmRemoveId === inc.id;

              return (
                <div
                  key={inc.id}
                  data-testid={`incident-card-${inc.receiptNumber}`}
                  className={`rounded-2xl border p-4 space-y-2.5 text-xs ${
                    dark
                      ? 'border-[#2C3238] bg-[#1B1F23]'
                      : 'border-[#E2E8E5] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-extrabold">{inc.receiptNumber}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${statusBadgeStyle(
                        liveStatus
                      )}`}
                    >
                      {liveStatus.replace('_', ' ')}
                    </span>
                  </div>

                  <div>
                    <div className="text-sm font-bold leading-snug">{inc.problemTitle}</div>
                    <div className={`mt-0.5 font-medium ${dark ? 'text-slate-300' : 'text-[#525860]'}`}>
                      {inc.studentName} • {inc.campusArea}
                    </div>
                    <div
                      className={`mt-1 flex items-start gap-1 text-[11px] font-semibold ${
                        dark ? 'text-[#4ADE80]' : 'text-[#15803D]'
                      }`}
                    >
                      <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{inc.exactLocation}</span>
                    </div>
                    <div className={`mt-1 text-[10.5px] ${dark ? 'text-slate-400' : 'text-[#525860]'}`}>
                      Submitted: {new Date(inc.createdAt).toLocaleString()}
                    </div>
                  </div>

                  {/* Action Buttons: Check Progress + Remove */}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setProgressIncidentId(inc.id)}
                      data-testid={`check-progress-${inc.receiptNumber}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#111315] px-3 py-2 text-xs font-bold text-white hover:bg-black transition"
                    >
                      <Clock className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
                      Check Progress
                    </button>

                    {!isConfirming ? (
                      <button
                        type="button"
                        onClick={() => setConfirmRemoveId(inc.id)}
                        data-testid={`remove-incident-${inc.receiptNumber}`}
                        className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                          dark
                            ? 'border-red-500/40 bg-[#14171A] text-red-300 hover:bg-red-950/50'
                            : 'border-red-200 bg-white text-[#DC2626] hover:bg-red-50'
                        }`}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Remove
                      </button>
                    ) : (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            removeIncident(inc.id);
                            setConfirmRemoveId(null);
                            if (progressIncidentId === inc.id) setProgressIncidentId(null);
                          }}
                          data-testid={`confirm-remove-${inc.receiptNumber}`}
                          className="rounded-xl bg-[#DC2626] px-2.5 py-2 text-[11px] font-bold text-white"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveId(null)}
                          className="rounded-xl border border-[#E2E8E5] bg-white px-2.5 py-2 text-[11px] font-semibold text-[#111315]"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Live Minute-by-Minute Progress Tracker Modal */}
      {activeIncident && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label="Live Incident Progress"
        >
          <div
            className={`max-h-[90vh] w-full max-w-[400px] overflow-y-auto rounded-2xl border p-4 shadow-2xl space-y-3.5 text-xs ${
              dark
                ? 'border-[#2C3238] bg-[#1B1F23] text-white'
                : 'border-[#E2E8E5] bg-white text-[#111315]'
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-200/20 pb-2.5">
              <div>
                <div
                  className={`font-mono text-xs font-extrabold ${
                    dark ? 'text-[#4ADE80]' : 'text-[#15803D]'
                  }`}
                >
                  {activeIncident.receiptNumber}
                </div>
                <h3 className="text-sm font-bold">{activeIncident.problemTitle}</h3>
              </div>
              <button
                type="button"
                onClick={() => setProgressIncidentId(null)}
                aria-label="Close progress tracker"
                className="rounded-lg p-1 text-slate-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 20-Minute Countdown Timer */}
            {(() => {
              const targetMs = new Date(activeIncident.etaTargetAt).getTime();
              const remainingSecs =
                activeIncident.status === 'RESOLVED'
                  ? 0
                  : Math.max(0, Math.round((targetMs - nowMs) / 1000));
              const currentMin = effectiveMinuteForIncident(activeIncident, nowMs);

              return (
                <>
                  <div
                    className={`rounded-2xl border p-3.5 text-center ${
                      dark
                        ? 'border-[#4ADE80]/30 bg-[#14171A]'
                        : 'border-[#BBF7D0] bg-[#DCFCE7]'
                    }`}
                  >
                    <div
                      className={`text-[10px] font-bold uppercase tracking-wider ${
                        dark ? 'text-[#4ADE80]' : 'text-[#15803D]'
                      }`}
                    >
                      {remainingSecs === 0 ? 'Arrival Window Complete' : 'Help Arrival Countdown (20 Min)'}
                    </div>
                    <div
                      data-testid="progress-20min-timer"
                      className="mt-1 font-mono text-3xl font-extrabold"
                    >
                      {formatTimer(remainingSecs)}
                    </div>
                    <div className={`mt-1 text-[11px] ${dark ? 'text-slate-400' : 'text-[#525860]'}`}>
                      Elapsed: {currentMin} of 20 mins • Auto-updates every minute
                    </div>
                  </div>

                  {/* Student & Location Details */}
                  <div className="space-y-1">
                    <div>
                      <strong>Student:</strong> {activeIncident.studentName}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      <span>{activeIncident.studentPhone}</span>
                    </div>
                    <div
                      className={`flex items-start gap-1.5 font-semibold ${
                        dark ? 'text-[#4ADE80]' : 'text-[#15803D]'
                      }`}
                    >
                      <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      <span>{activeIncident.exactLocation}</span>
                    </div>
                    {activeIncident.additionalNotes && (
                      <div>
                        <strong>Notes:</strong> {activeIncident.additionalNotes}
                      </div>
                    )}
                  </div>

                  {/* Minute-by-Minute Admin/Responder Progress Timeline */}
                  <div className="space-y-2 pt-1">
                    <div className="font-bold">Live Admin &amp; Responder Timeline:</div>
                    <div className="space-y-2">
                      {ADMIN_PROGRESS_MILESTONES.map((step) => {
                        const reached = currentMin >= step.min;
                        const isNext = !reached && currentMin < step.min;
                        return (
                          <div
                            key={step.min}
                            className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 ${
                              reached
                                ? dark
                                  ? 'border-[#4ADE80]/40 bg-[#16A34A]/15 text-[#4ADE80]'
                                  : 'border-[#BBF7D0] bg-[#DCFCE7] text-[#111315]'
                                : dark
                                  ? 'border-[#2C3238] bg-[#14171A] text-slate-500'
                                  : 'border-[#E2E8E5] bg-[#F2F4F3] text-[#525860]'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <CheckCircle2
                                className={`h-3.5 w-3.5 shrink-0 ${
                                  reached
                                    ? dark
                                      ? 'text-[#4ADE80]'
                                      : 'text-[#16A34A]'
                                    : 'opacity-30'
                                }`}
                              />
                              <span className={reached ? 'font-bold' : 'font-medium'}>
                                {step.label}
                              </span>
                            </div>
                            <span className="font-mono text-[10px] shrink-0">
                              {isNext ? `Min ${step.min}` : `Min ${step.min} ✓`}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              );
            })()}

            {/* Post-Incident Check-In */}
            <div className="pt-2 border-t border-slate-200/30">
              <div className="font-bold mb-2">How supported did you feel?</div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'VERY_SUPPORTED', label: 'Very Supported' },
                    { id: 'OKAY', label: 'Okay' },
                    { id: 'NEEDS_FOLLOW_UP', label: 'Needs Follow-up' },
                  ] as Array<{ id: SupportCheckIn; label: string }>
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateIncidentCheckIn(activeIncident.id, opt.id)}
                    className={`rounded-xl border px-2 py-2 text-[10.5px] font-bold transition ${
                      activeIncident.supportCheckIn === opt.id
                        ? 'border-[#16A34A] bg-[#DCFCE7] text-[#111315]'
                        : dark
                          ? 'border-[#2C3238] bg-[#14171A] text-slate-300'
                          : 'border-[#E2E8E5] bg-[#F2F4F3] text-[#111315]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </SafeLinkSubpageShell>
  );
}
