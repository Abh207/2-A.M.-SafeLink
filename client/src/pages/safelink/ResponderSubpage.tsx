import { Link } from 'react-router-dom';
import { CheckSquare, MapPin, Phone, ShieldCheck, User, Users } from 'lucide-react';
import { SafeLinkSubpageShell } from '../../components/SafeLinkSubpageShell';
import { useSafeLink, type LocalIncidentStatus } from '../../context/SafeLinkContext';

function badgeStyle(status: LocalIncidentStatus) {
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

export function ResponderSubpage() {
  const {
    incidents,
    checklist,
    settings,
    room,
    kit,
    updateIncidentStatus,
    updateChecklist,
  } = useSafeLink();
  const dark = settings.lowGlareDark;

  return (
    <SafeLinkSubpageShell
      title="Responder Desk"
      subtitle="Night Guard, Caretaker & Warden dispatch queue"
    >
      <div className="space-y-4">
        <div
          className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border p-3 text-xs ${
            dark
              ? 'border-[#4ADE80]/40 bg-[#1B1F23] text-[#4ADE80]'
              : 'border-[#BBF7D0] bg-[#DCFCE7] text-[#111315]'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <ShieldCheck className={`h-4 w-4 shrink-0 ${dark ? 'text-[#4ADE80]' : 'text-[#16A34A]'}`} />
            Synced live with student submissions &amp; My Incidents
          </span>
          <Link to="/portal/responder" className="font-bold underline">
            Staff Login Queue →
          </Link>
        </div>

        {/* Incoming Emergency Requests */}
        <section className="space-y-3">
          <h2 className="text-sm font-bold">Incoming &amp; Recent Requests ({incidents.length})</h2>
          {incidents.map((inc) => (
            <div
              key={inc.id}
              data-testid={`responder-card-${inc.receiptNumber}`}
              className={`rounded-2xl border p-3.5 space-y-2.5 text-xs ${
                dark
                  ? 'border-[#2C3238] bg-[#1B1F23]'
                  : 'border-[#E2E8E5] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-extrabold">{inc.receiptNumber}</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${badgeStyle(
                    inc.status
                  )}`}
                >
                  {inc.status.replace('_', ' ')}
                </span>
              </div>

              <div className="text-sm font-bold">{inc.problemTitle}</div>

              <div className="space-y-1">
                <div className="flex items-center gap-1.5 font-semibold">
                  <User className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                  <span>
                    {inc.studentName} • {inc.campusArea}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                  <a href={`tel:${inc.studentPhone.replace(/[^+\d]/g, '')}`} className="underline font-mono">
                    {inc.studentPhone}
                  </a>
                </div>
                <div
                  className={`flex items-start gap-1.5 font-semibold ${
                    dark ? 'text-[#4ADE80]' : 'text-[#15803D]'
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  <span>{inc.exactLocation}</span>
                </div>
                {inc.additionalNotes && (
                  <div
                    className={`rounded-xl border p-2 text-[11px] ${
                      dark ? 'border-[#2C3238] bg-[#14171A]' : 'border-[#E2E8E5] bg-[#F2F4F3]'
                    }`}
                  >
                    <strong>Notes:</strong> {inc.additionalNotes}
                  </div>
                )}
                <div
                  className={`flex items-center gap-1.5 text-[11px] ${
                    dark ? 'text-slate-400' : 'text-[#525860]'
                  }`}
                >
                  <Users className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    Peer Volunteer: {inc.notifyPeer ? inc.roommateName || 'Notified' : 'Off'}
                  </span>
                </div>
              </div>

              {/* Working Status Buttons */}
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => updateIncidentStatus(inc.id, 'ACKNOWLEDGED')}
                  className={`rounded-xl border px-2 py-2 text-[11px] font-bold ${
                    dark
                      ? 'border-[#2C3238] bg-[#14171A] text-white'
                      : 'border-[#E2E8E5] bg-[#F2F4F3] text-[#111315]'
                  }`}
                >
                  Acknowledge
                </button>
                <button
                  type="button"
                  onClick={() => updateIncidentStatus(inc.id, 'EN_ROUTE')}
                  className="rounded-xl bg-[#111315] px-2 py-2 text-[11px] font-bold text-white hover:bg-black"
                >
                  Mark En Route
                </button>
                <button
                  type="button"
                  onClick={() => updateIncidentStatus(inc.id, 'RESOLVED')}
                  className="rounded-xl bg-[#16A34A] px-2 py-2 text-[11px] font-bold text-white hover:bg-[#15803D]"
                >
                  Mark Resolved
                </button>
              </div>
            </div>
          ))}
        </section>

        {/* 3-Minute Night-Shift Handover Checklist */}
        <section
          className={`rounded-2xl border p-4 space-y-2.5 ${
            dark
              ? 'border-[#2C3238] bg-[#1B1F23]'
              : 'border-[#E2E8E5] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)]'
          }`}
        >
          <h2 className="text-sm font-bold flex items-center gap-2">
            <CheckSquare className={`h-4 w-4 ${dark ? 'text-[#4ADE80]' : 'text-[#16A34A]'}`} />
            3-Minute Night-Shift Handover Checklist
          </h2>
          <div className="space-y-2 text-xs">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={checklist.gateChecked}
                onChange={(e) => updateChecklist({ gateChecked: e.target.checked })}
                className="h-4 w-4 accent-[#16A34A]"
              />
              <span>
                <strong>Active Gate:</strong> {room.nightGate} unlocked &amp; staffed
              </span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={checklist.ambulanceStandbyChecked}
                onChange={(e) =>
                  updateChecklist({ ambulanceStandbyChecked: e.target.checked })
                }
                className="h-4 w-4 accent-[#16A34A]"
              />
              <span>
                <strong>Ambulance Standby:</strong> Uni-Health shed vehicle ready
              </span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={checklist.floorKitSealChecked}
                onChange={(e) => updateChecklist({ floorKitSealChecked: e.target.checked })}
                className="h-4 w-4 accent-[#16A34A]"
              />
              <span>
                <strong>Floor Kit Seal:</strong> {kit.locationLabel} ({kit.lastVerifiedLabel})
              </span>
            </label>
          </div>
        </section>
      </div>
    </SafeLinkSubpageShell>
  );
}
