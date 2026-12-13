import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Flame,
  HeartHandshake,
  HeartPulse,
  KeyRound,
  LocateFixed,
  Map,
  MapPin,
  MessageCircleHeart,
  PackagePlus,
  PenLine,
  ShieldAlert,
  Thermometer,
  Wind,
} from 'lucide-react';
import { SafeLinkSubpageShell } from '../../components/SafeLinkSubpageShell';
import {
  PROBLEM_CATALOG,
  useSafeLink,
  type ProblemTypeId,
} from '../../context/SafeLinkContext';
import {
  formatBuildingTitle,
  resolveBlockIdFromHint,
} from '../../data/lpuCampusMapData';

export function EmergencySelectProblemPage() {
  const navigate = useNavigate();
  const {
    room,
    settings,
    foundLocation,
    setFoundLocation,
    setSelectedMapLocation,
    setSelectedProblem,
  } = useSafeLink();
  const dark = settings.lowGlareDark;

  const [detectingLoc, setDetectingLoc] = useState(false);
  const [locFallbackNote, setLocFallbackNote] = useState<string | null>(null);
  const [customText, setCustomText] = useState('');
  const [customError, setCustomError] = useState<string | null>(null);

  const displayedLocation =
    foundLocation || `${room.blockName} (${room.blockCode}) • ${room.nightGate}`;

  const iconForProblem = (id: ProblemTypeId) => {
    const green = dark ? 'text-[#4ADE80]' : 'text-[#16A34A]';
    const ink = dark ? 'text-white' : 'text-[#111315]';
    switch (id) {
      case 'HIGH_FEVER_DIZZINESS':
        return <Thermometer className="h-5 w-5 text-[#DC2626]" aria-hidden="true" />;
      case 'SEVERE_PAIN_INJURY':
        return <HeartPulse className="h-5 w-5 text-[#DC2626]" aria-hidden="true" />;
      case 'SAFETY_SECURITY_THREAT':
        return <ShieldAlert className={`h-5 w-5 ${ink}`} aria-hidden="true" />;
      case 'ACUTE_DISTRESS_PANIC':
        return <HeartHandshake className={`h-5 w-5 ${green}`} aria-hidden="true" />;
      case 'MIDNIGHT_MEDICINE_FIRST_AID':
        return <PackagePlus className={`h-5 w-5 ${green}`} aria-hidden="true" />;
      case 'LATE_NIGHT_STRANDED_LOCKED_OUT':
        return <KeyRound className={`h-5 w-5 ${ink}`} aria-hidden="true" />;
      case 'BREATHING_ASTHMA_ALLERGY':
        return <Wind className="h-5 w-5 text-[#DC2626]" aria-hidden="true" />;
      case 'FOOD_POISONING_VOMITING':
        return <AlertCircle className={`h-5 w-5 ${ink}`} aria-hidden="true" />;
      case 'ELECTRICAL_WATER_FIRE_HAZARD':
        return <Flame className="h-5 w-5 text-[#DC2626]" aria-hidden="true" />;
      case 'MENTAL_HEALTH_TALK':
        return <MessageCircleHeart className={`h-5 w-5 ${green}`} aria-hidden="true" />;
      default:
        return <PenLine className={`h-5 w-5 ${ink}`} aria-hidden="true" />;
    }
  };

  const applyFallbackProfileLocation = (reason: string) => {
    const profileBlockId = resolveBlockIdFromHint(room.blockCode || room.blockName);
    const profileTitle = formatBuildingTitle(profileBlockId);
    const locText = `${profileTitle} (${room.blockCode} • Wing ${room.wing} • Rm ${room.roomNumber} • ${room.nightGate})`;
    setFoundLocation(locText);
    setSelectedMapLocation(locText);
    setLocFallbackNote(reason);
  };

  const handleDetectLocation = () => {
    setLocFallbackNote(null);
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      applyFallbackProfileLocation('Browser GPS unavailable — using your saved campus location.');
      return;
    }
    setDetectingLoc(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = `${room.blockName} (${room.blockCode}) • ${room.nightGate} • GPS (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`;
        setFoundLocation(coords);
        setSelectedMapLocation(coords);
        setDetectingLoc(false);
      },
      () => {
        applyFallbackProfileLocation('GPS permission unavailable — using your saved campus location.');
        setDetectingLoc(false);
      },
      { timeout: 5000 }
    );
  };

  const handleSelectProblem = (id: ProblemTypeId, custom = '') => {
    setSelectedProblem(id, custom);
    const params = new URLSearchParams({ problem: id });
    if (custom) params.set('custom', custom);
    navigate(`/safelink/emergency/choose-action?${params.toString()}`);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customText.trim()) {
      setCustomError('Please write a short description of your 2 A.M. problem.');
      return;
    }
    setCustomError(null);
    handleSelectProblem('CUSTOM_PROBLEM', customText.trim());
  };

  const cardSurface = dark
    ? 'border-[#2C3238] bg-[#1B1F23] text-white'
    : 'border-[#E2E8E5] bg-white text-[#111315] shadow-[0_2px_10px_rgba(17,19,21,0.04)]';

  return (
    <SafeLinkSubpageShell
      title="Step 1 of 2"
      subtitle="What is your 2 A.M. emergency?"
      backTo="/safelink"
      backLabel="Back"
      hideSosButton
    >
      <div className="space-y-3.5">
        {/* Clean, Compact Your Location Card (Map moved to /safelink/map) */}
        <section
          aria-label="Your Location"
          className={`rounded-2xl border p-3.5 space-y-2.5 text-xs ${cardSurface}`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="font-bold text-sm flex items-center gap-1.5">
              <MapPin
                className={`h-4 w-4 ${dark ? 'text-[#4ADE80]' : 'text-[#16A34A]'}`}
                aria-hidden="true"
              />
              Your Location
            </div>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                dark
                  ? 'bg-[#16A34A]/15 text-[#4ADE80]'
                  : 'bg-[#DCFCE7] text-[#15803D]'
              }`}
            >
              Synced
            </span>
          </div>

          <div
            data-testid="found-location-banner"
            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold ${
              dark
                ? 'border-[#4ADE80]/40 bg-[#16A34A]/15 text-white'
                : 'border-[#BBF7D0] bg-[#DCFCE7] text-[#111315]'
            }`}
          >
            <MapPin
              className={`h-3.5 w-3.5 shrink-0 ${dark ? 'text-[#4ADE80]' : 'text-[#16A34A]'}`}
              aria-hidden="true"
            />
            <span className="truncate">{displayedLocation}</span>
          </div>

          {locFallbackNote && (
            <p className={`text-[11px] font-medium ${dark ? 'text-[#4ADE80]' : 'text-[#525860]'}`}>
              {locFallbackNote}
            </p>
          )}

          <div className="flex items-center gap-2">
            <Link
              to="/safelink/map?from=emergency"
              data-testid="open-campus-map-btn"
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#111315] px-3 py-2.5 text-[11px] font-bold text-white hover:bg-black transition"
            >
              <Map className="h-3.5 w-3.5 text-[#4ADE80] shrink-0" aria-hidden="true" />
              <span>Open Campus Map &amp; Find Path</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={handleDetectLocation}
              disabled={detectingLoc}
              data-testid="detect-location-btn"
              className={`inline-flex shrink-0 items-center justify-center gap-1 rounded-xl border px-2.5 py-2.5 text-[11px] font-bold transition disabled:opacity-60 ${
                dark
                  ? 'border-[#2C3238] bg-[#14171A] text-white hover:border-slate-500'
                  : 'border-[#E2E8E5] bg-white text-[#111315] hover:bg-[#F2F4F3]'
              }`}
            >
              <LocateFixed
                className={`h-3.5 w-3.5 ${dark ? 'text-[#4ADE80]' : 'text-[#16A34A]'}`}
                aria-hidden="true"
              />
              {detectingLoc ? 'Detecting…' : 'Detect Location'}
            </button>
          </div>
        </section>

        <div className="px-0.5">
          <h2 className="text-sm font-bold">Select Your 2 A.M. Problem</h2>
          <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-[#525860]'}`}>
            Tap any problem below to choose First Aid guidance or Get Help.
          </p>
        </div>

        {/* 10 University Late-Night Problem Cards */}
        <div className="space-y-2.5">
          {PROBLEM_CATALOG.map((problem) => (
            <button
              key={problem.id}
              type="button"
              onClick={() => handleSelectProblem(problem.id)}
              data-testid={`problem-card-${problem.id}`}
              className={`group flex w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition active:scale-[0.99] ${
                dark
                  ? 'border-[#2C3238] bg-[#1B1F23] hover:border-[#4ADE80]'
                  : 'border-[#E2E8E5] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)] hover:border-[#16A34A]'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                    dark
                      ? 'border-[#2C3238] bg-[#14171A]'
                      : 'border-[#E2E8E5] bg-[#F2F4F3]'
                  }`}
                >
                  {iconForProblem(problem.id)}
                </div>
                <div>
                  <div className="text-[13px] font-bold leading-snug">{problem.title}</div>
                  <p
                    className={`mt-0.5 text-[11px] leading-snug ${
                      dark ? 'text-slate-400' : 'text-[#525860]'
                    }`}
                  >
                    {problem.description}
                  </p>
                </div>
              </div>
              <ArrowRight
                className="h-4 w-4 shrink-0 opacity-40 transition group-hover:translate-x-0.5 group-hover:opacity-100"
                aria-hidden="true"
              />
            </button>
          ))}
        </div>

        {/* Custom Problem Card ("Other / Write Your Own Problem") */}
        <form
          onSubmit={handleCustomSubmit}
          className={`rounded-2xl border p-4 space-y-2.5 text-xs ${cardSurface}`}
        >
          <div className="flex items-center gap-2 font-bold text-sm">
            <PenLine
              className={`h-4 w-4 ${dark ? 'text-[#4ADE80]' : 'text-[#16A34A]'}`}
              aria-hidden="true"
            />
            Other / Write Your Own Problem
          </div>
          <input
            type="text"
            aria-label="Write your own 2 A.M. problem"
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            placeholder="Describe your 2 A.M. problem..."
            className={`w-full rounded-xl border px-3 py-2.5 text-xs ${
              dark
                ? 'border-[#2C3238] bg-[#14171A] text-white placeholder:text-slate-500'
                : 'border-[#E2E8E5] bg-[#F2F4F3] text-[#111315] placeholder:text-[#525860]'
            }`}
          />
          {customError && (
            <p role="alert" className="text-[11px] font-semibold text-[#DC2626]">
              {customError}
            </p>
          )}
          <button
            type="submit"
            data-testid="custom-problem-continue"
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#111315] py-2.5 text-xs font-bold text-white hover:bg-black"
          >
            Continue
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </form>
      </div>
    </SafeLinkSubpageShell>
  );
}
