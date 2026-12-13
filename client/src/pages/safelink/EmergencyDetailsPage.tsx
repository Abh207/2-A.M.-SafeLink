import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  MapPin,
  PhoneCall,
  Siren,
  Users,
} from 'lucide-react';
import { SafeLinkSubpageShell } from '../../components/SafeLinkSubpageShell';
import {
  CAMPUS_AREAS,
  getProblemMeta,
  useSafeLink,
  type ProblemTypeId,
  type SafeLinkLocalIncident,
} from '../../context/SafeLinkContext';

function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function EmergencyDetailsPage() {
  const [searchParams] = useSearchParams();
  const {
    profile,
    safeLinkUser,
    fullLocationLine,
    selectedProblemId,
    customProblemText,
    selectedMapLocation,
    settings,
    submitEmergencyIncident,
  } = useSafeLink();

  const dark = settings.lowGlareDark;

  const queryProblem = searchParams.get('problem') as ProblemTypeId | null;
  const queryCustom = searchParams.get('custom') || customProblemText;
  const effectiveProblemId: ProblemTypeId =
    queryProblem || selectedProblemId || 'HIGH_FEVER_DIZZINESS';

  const problemObj = getProblemMeta(effectiveProblemId, queryCustom);

  const hasRoommate = Boolean(profile.roommateName?.trim() || profile.roommatePhone?.trim());

  // Automatically sync when signed in; keep completely blank for guests
  const [studentName, setStudentName] = useState(() =>
    safeLinkUser ? profile.studentName || safeLinkUser.name || '' : ''
  );
  const [studentPhone, setStudentPhone] = useState(() =>
    safeLinkUser ? profile.phone || safeLinkUser.phone || '' : ''
  );
  const [campusArea, setCampusArea] = useState(() =>
    safeLinkUser ? profile.campusArea || CAMPUS_AREAS[0] : ''
  );
  const [exactLocation, setExactLocation] = useState(() =>
    safeLinkUser ? fullLocationLine : ''
  );
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [notifyPeer, setNotifyPeer] = useState(() => (safeLinkUser ? hasRoommate : false));
  const [formError, setFormError] = useState<string | null>(null);

  const lastSyncedEmailRef = useRef<string | null>(safeLinkUser?.email || null);

  useEffect(() => {
    const currentEmail = safeLinkUser?.email || null;
    if (currentEmail && currentEmail !== lastSyncedEmailRef.current) {
      lastSyncedEmailRef.current = currentEmail;
      setStudentName(profile.studentName || safeLinkUser?.name || '');
      setStudentPhone(profile.phone || safeLinkUser?.phone || '');
      setCampusArea(profile.campusArea || CAMPUS_AREAS[0]);
      setExactLocation(fullLocationLine);
      setNotifyPeer(Boolean(profile.roommateName?.trim() || profile.roommatePhone?.trim()));
    } else if (!currentEmail && lastSyncedEmailRef.current) {
      lastSyncedEmailRef.current = null;
      setStudentName('');
      setStudentPhone('');
      setCampusArea('');
      setExactLocation('');
      setNotifyPeer(false);
    }
  }, [safeLinkUser, profile, fullLocationLine]);

  const handleResetToProfile = () => {
    setStudentName(profile.studentName || safeLinkUser?.name || '');
    setStudentPhone(profile.phone || safeLinkUser?.phone || '');
    setCampusArea(profile.campusArea || CAMPUS_AREAS[0]);
    setExactLocation(fullLocationLine);
    setNotifyPeer(Boolean(profile.roommateName?.trim() || profile.roommatePhone?.trim()));
  };

  const handleClearForm = () => {
    setStudentName('');
    setStudentPhone('');
    setCampusArea('');
    setExactLocation('');
    setAdditionalNotes('');
    setNotifyPeer(false);
  };

  const [submittedIncident, setSubmittedIncident] =
    useState<SafeLinkLocalIncident | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(20 * 60);

  useEffect(() => {
    if (!submittedIncident?.etaTargetAt) return;
    const tick = () => {
      const target = new Date(submittedIncident.etaTargetAt).getTime();
      setRemainingSeconds(Math.max(0, Math.round((target - Date.now()) / 1000)));
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [submittedIncident?.etaTargetAt]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!studentName.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!studentPhone.trim()) {
      setFormError('Please enter your mobile number.');
      return;
    }
    if (!campusArea) {
      setFormError('Please select your campus area.');
      return;
    }
    if (!exactLocation.trim()) {
      setFormError('Please enter your hostel block, wing, floor, room & nearest gate.');
      return;
    }

    const created = submitEmergencyIncident({
      problemId: problemObj.id,
      customProblemTitle: queryCustom,
      studentName,
      studentPhone,
      campusArea,
      exactLocation,
      additionalNotes,
      notifyPeer,
    });
    setSubmittedIncident(created);
  };

  const inputCls = `mt-1 w-full rounded-xl border px-3 py-2.5 text-xs ${
    dark
      ? 'border-[#2C3238] bg-[#14171A] text-white placeholder:text-slate-500'
      : 'border-[#E2E8E5] bg-[#F2F4F3] text-[#111315] placeholder:text-[#525860]'
  }`;

  return (
    <SafeLinkSubpageShell
      title={submittedIncident ? 'Request Submitted' : 'Get Help'}
      subtitle={submittedIncident ? '20-minute arrival tracker active' : 'Enter your details'}
      backTo={`/safelink/emergency/choose-action?problem=${encodeURIComponent(effectiveProblemId)}`}
      backLabel="Back"
      hideSosButton
    >
      {!submittedIncident ? (
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs" noValidate>
          <div
            className={`flex items-center justify-between gap-2 rounded-2xl border p-3 ${
              dark
                ? 'border-[#2C3238] bg-[#1B1F23] text-white'
                : 'border-[#E2E8E5] bg-white text-[#111315] shadow-[0_2px_10px_rgba(17,19,21,0.04)]'
            }`}
          >
            <div>
              <div
                className={`text-[10px] font-bold uppercase tracking-wider ${
                  dark ? 'text-[#4ADE80]' : 'text-[#15803D]'
                }`}
              >
                Selected 2 A.M. Problem
              </div>
              <div className="text-sm font-bold">{problemObj.title}</div>
            </div>
            <Link
              to="/safelink/emergency/select-problem"
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold ${
                dark
                  ? 'border-[#2C3238] bg-[#14171A] text-white'
                  : 'border-[#E2E8E5] bg-[#F2F4F3] text-[#111315]'
              }`}
            >
              Change
            </Link>
          </div>

          {safeLinkUser && (
            <div
              className={`flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 ${
                dark
                  ? 'border-[#4ADE80]/40 bg-[#1B1F23] text-[#4ADE80]'
                  : 'border-[#BBF7D0] bg-[#DCFCE7] text-[#111315]'
              }`}
            >
              <span className="truncate">
                Signed in as <strong>{safeLinkUser.name}</strong>
              </span>
              <div className="flex shrink-0 items-center gap-2.5 text-[11px] font-bold">
                <button
                  type="button"
                  data-testid="reset-profile-details-btn"
                  onClick={handleResetToProfile}
                  className={`underline ${dark ? 'text-[#4ADE80]' : 'text-[#15803D]'}`}
                >
                  Reset to Profile
                </button>
                <button
                  type="button"
                  data-testid="clear-details-btn"
                  onClick={handleClearForm}
                  className={`underline ${dark ? 'text-slate-300' : 'text-[#525860]'}`}
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          {selectedMapLocation && (
            <div
              className={`flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 ${
                dark
                  ? 'border-[#2C3238] bg-[#1B1F23] text-slate-200'
                  : 'border-[#E2E8E5] bg-white text-[#111315]'
              }`}
            >
              <span className="truncate">
                Map Pin: <strong>{selectedMapLocation}</strong>
              </span>
              <button
                type="button"
                data-testid="use-map-location-btn"
                onClick={() => {
                  const upper = selectedMapLocation.toUpperCase();
                  if (upper.includes('GIRLS') || upper.includes('GH-')) {
                    setCampusArea('Girls Hostel');
                  } else if (upper.includes('CANTEEN') || upper.includes('CAFÉ') || upper.includes('CAFE')) {
                    setCampusArea('24/7 Canteen / Plaza');
                  } else if (upper.includes('BLOCK 28') || upper.includes('ACADEMIC') || upper.includes('ENGINEERING')) {
                    setCampusArea('Academic Block / Lab');
                  } else {
                    setCampusArea('Boys Hostel');
                  }
                  setExactLocation(selectedMapLocation);
                }}
                className="shrink-0 rounded-xl bg-[#111315] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-black"
              >
                Use Selected Map Location
              </button>
            </div>
          )}

          <div
            className={`rounded-2xl border p-4 space-y-3 ${
              dark
                ? 'border-[#2C3238] bg-[#1B1F23]'
                : 'border-[#E2E8E5] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)]'
            }`}
          >
            <div>
              <label htmlFor="em-name" className="block font-bold">
                Student Name
              </label>
              <input
                id="em-name"
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Enter your full name"
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="em-phone" className="block font-bold">
                Phone / Contact Number
              </label>
              <input
                id="em-phone"
                required
                value={studentPhone}
                onChange={(e) => setStudentPhone(e.target.value)}
                placeholder="Enter your mobile number"
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="em-area" className="block font-bold">
                Campus Area
              </label>
              <select
                id="em-area"
                required
                value={campusArea}
                onChange={(e) => setCampusArea(e.target.value)}
                className={inputCls}
              >
                <option value="">Select campus area</option>
                {CAMPUS_AREAS.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="em-location" className="block font-bold">
                Exact Location Details
              </label>
              <textarea
                id="em-location"
                rows={2}
                required
                value={exactLocation}
                onChange={(e) => setExactLocation(e.target.value)}
                placeholder="Enter hostel block, wing, floor, room & nearest gate"
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="em-notes" className="block font-bold">
                Additional Details (Optional)
              </label>
              <textarea
                id="em-notes"
                rows={2}
                value={additionalNotes}
                onChange={(e) => setAdditionalNotes(e.target.value)}
                placeholder="Any extra symptoms or landmark notes..."
                className={inputCls}
              />
            </div>

            <label
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 ${
                dark ? 'border-[#2C3238] bg-[#14171A]' : 'border-[#E2E8E5] bg-[#F2F4F3]'
              }`}
            >
              <div className="flex items-center gap-2">
                <Users
                  className={`h-4 w-4 shrink-0 ${dark ? 'text-[#4ADE80]' : 'text-[#16A34A]'}`}
                  aria-hidden="true"
                />
                <div>
                  <div className="font-bold">Also notify Roommate / Floor Peer Volunteer</div>
                  <div className={dark ? 'text-slate-400' : 'text-[#525860]'}>
                    {profile.roommateName
                      ? `${profile.roommateName}${profile.roommatePhone ? ` (${profile.roommatePhone})` : ''}`
                      : profile.roommatePhone || 'Optional peer alert'}
                  </div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={notifyPeer}
                onChange={(e) => setNotifyPeer(e.target.checked)}
                className="h-4 w-4 accent-[#16A34A]"
              />
            </label>
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-red-300 bg-red-50 p-3 text-xs font-semibold text-red-900"
            >
              {formError}
            </div>
          )}

          <button
            type="submit"
            data-testid="submit-emergency-btn"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-4 py-3.5 text-sm font-extrabold text-white shadow-sm hover:bg-[#B91C1C] transition"
          >
            <Siren className="h-4 w-4" aria-hidden="true" />
            Submit Emergency Request
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      ) : (
        <div className="space-y-4 text-xs">
          <div
            className={`rounded-2xl border p-5 text-center space-y-2 ${
              dark
                ? 'border-[#4ADE80]/40 bg-[#1B1F23]'
                : 'border-[#BBF7D0] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)]'
            }`}
          >
            <div
              className={`mx-auto inline-flex items-center justify-center rounded-2xl border p-1.5 ${
                dark ? 'border-[#2C3238] bg-[#14171A]' : 'border-[#E2E8E5] bg-white'
              }`}
            >
              <img
                src={`${import.meta.env.BASE_URL}safelink-logo.png`}
                alt="2 A.M. SafeLink Logo"
                data-testid="receipt-brand-logo"
                className="h-12 w-12 object-contain"
              />
            </div>
            <h2 className="text-lg font-extrabold">Request Submitted</h2>
            <div
              data-testid="submitted-incident-id"
              className="inline-block rounded-lg bg-[#111315] px-3 py-1 font-mono text-sm font-bold text-[#4ADE80]"
            >
              {submittedIncident.receiptNumber}
            </div>
            <p className={dark ? 'text-slate-300' : 'text-[#525860]'}>
              Logged for <strong>{submittedIncident.problemTitle}</strong> and added to{' '}
              <strong>My Incidents</strong> &amp; <strong>Responder Desk</strong>.
            </p>

            {/* 20-Minute Arrival Countdown */}
            <div
              className={`mt-3 rounded-xl border p-3 ${
                dark ? 'border-[#2C3238] bg-[#14171A]' : 'border-[#E2E8E5] bg-[#F2F4F3]'
              }`}
            >
              <div
                className={`flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-wider ${
                  dark ? 'text-[#4ADE80]' : 'text-[#15803D]'
                }`}
              >
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                Estimated Help Arrival (20-Min Window)
              </div>
              <div className="mt-1 font-mono text-3xl font-extrabold" data-testid="submitted-eta">
                {formatCountdown(remainingSeconds)}
              </div>
            </div>
          </div>

          <div
            className={`rounded-2xl border p-4 space-y-2 ${
              dark
                ? 'border-[#2C3238] bg-[#1B1F23]'
                : 'border-[#E2E8E5] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)]'
            }`}
          >
            <div className="font-bold">Submitted Details</div>
            <div>
              <strong>Student:</strong> {submittedIncident.studentName} ({submittedIncident.studentPhone})
            </div>
            <div>
              <strong>Area:</strong> {submittedIncident.campusArea}
            </div>
            <div
              className={`flex items-start gap-1.5 font-semibold ${
                dark ? 'text-[#4ADE80]' : 'text-[#15803D]'
              }`}
            >
              <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              <span>{submittedIncident.exactLocation}</span>
            </div>
            {submittedIncident.additionalNotes && (
              <div>
                <strong>Notes:</strong> {submittedIncident.additionalNotes}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Link
              to="/safelink/incidents"
              data-testid="view-in-incidents-btn"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#111315] px-4 py-3 text-xs font-bold text-white hover:bg-black"
            >
              View in My Incidents
              <ArrowRight className="h-4 w-4 text-[#4ADE80]" />
            </Link>
            <a
              href="tel:7906706679"
              className={`flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold ${
                dark ? 'border-[#2C3238] bg-[#1B1F23] text-white' : 'border-[#E2E8E5] bg-white text-[#111315]'
              }`}
            >
              <PhoneCall className="h-3.5 w-3.5 text-[#16A34A]" />
              Call 24/7 Helpline — 7906706679
            </a>
          </div>
        </div>
      )}
    </SafeLinkSubpageShell>
  );
}
