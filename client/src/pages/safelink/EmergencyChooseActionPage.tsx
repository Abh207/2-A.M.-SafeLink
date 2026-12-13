import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, HeartPulse, Siren } from 'lucide-react';
import { SafeLinkSubpageShell } from '../../components/SafeLinkSubpageShell';
import {
  getProblemMeta,
  useSafeLink,
  type ProblemTypeId,
} from '../../context/SafeLinkContext';

export function EmergencyChooseActionPage() {
  const [searchParams] = useSearchParams();
  const { selectedProblemId, customProblemText, settings } = useSafeLink();
  const dark = settings.lowGlareDark;

  const qProblem = searchParams.get('problem') as ProblemTypeId | null;
  const qCustom = searchParams.get('custom') || customProblemText;
  const effectiveId: ProblemTypeId = qProblem || selectedProblemId || 'HIGH_FEVER_DIZZINESS';
  const problem = getProblemMeta(effectiveId, qCustom);

  const query = new URLSearchParams({ problem: effectiveId });
  if (effectiveId === 'CUSTOM_PROBLEM' && qCustom) {
    query.set('custom', qCustom);
  }
  const qs = query.toString();

  return (
    <SafeLinkSubpageShell
      title="Choose Action"
      subtitle="Immediate care or campus responder dispatch"
      backTo="/safelink/emergency/select-problem"
      backLabel="Back"
      hideSosButton
    >
      <div className="space-y-4">
        {/* Selected Problem Banner */}
        <div
          className={`flex items-center justify-between gap-2 rounded-2xl border p-3.5 ${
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
            <div className="text-sm font-bold">{problem.title}</div>
          </div>
          <Link
            to="/safelink/emergency/select-problem"
            className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-bold ${
              dark
                ? 'border-[#2C3238] bg-[#14171A] text-white'
                : 'border-[#E2E8E5] bg-[#F2F4F3] text-[#111315]'
            }`}
          >
            Change
          </Link>
        </div>

        <p className={`text-xs ${dark ? 'text-slate-300' : 'text-[#525860]'}`}>
          How would you like to proceed right now?
        </p>

        {/* Option 1: First Aid */}
        <Link
          to={`/safelink/emergency/first-aid?${qs}`}
          data-testid="choice-first-aid"
          className={`group flex flex-col justify-between rounded-2xl border p-5 transition hover:-translate-y-0.5 ${
            dark
              ? 'border-[#4ADE80]/40 bg-[#1B1F23] hover:border-[#4ADE80]'
              : 'border-[#BBF7D0] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)] hover:border-[#16A34A]'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                dark ? 'bg-[#16A34A]/20 text-[#4ADE80]' : 'bg-[#DCFCE7] text-[#16A34A]'
              }`}
            >
              <HeartPulse className="h-6 w-6" aria-hidden="true" />
            </div>
            <ArrowRight className="h-5 w-5 opacity-50 group-hover:translate-x-0.5 group-hover:opacity-100" />
          </div>
          <div className="mt-3">
            <h2 className="text-lg font-extrabold">First Aid</h2>
            <p className={`mt-1 text-xs leading-relaxed ${dark ? 'text-slate-300' : 'text-[#525860]'}`}>
              View immediate step-by-step care instructions, Do&apos;s and Don&apos;ts tailored to <strong>{problem.title}</strong>.
            </p>
          </div>
        </Link>

        {/* Option 2: Get Help */}
        <Link
          to={`/safelink/emergency/details?${qs}`}
          data-testid="choice-get-help"
          className={`group flex flex-col justify-between rounded-2xl border p-5 transition hover:-translate-y-0.5 ${
            dark
              ? 'border-[#2C3238] bg-[#1B1F23] hover:border-[#DC2626]'
              : 'border-[#E2E8E5] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)] hover:border-[#DC2626]'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DC2626] text-white">
              <Siren className="h-6 w-6" aria-hidden="true" />
            </div>
            <ArrowRight className="h-5 w-5 opacity-50 group-hover:translate-x-0.5 group-hover:opacity-100" />
          </div>
          <div className="mt-3">
            <h2 className="text-lg font-extrabold text-[#DC2626]">Get Help</h2>
            <p className={`mt-1 text-xs leading-relaxed ${dark ? 'text-slate-300' : 'text-[#525860]'}`}>
              Fill out your details and submit an urgent campus request to Night Guard, Warden &amp; Uni-Health (20-min tracker).
            </p>
          </div>
        </Link>
      </div>
    </SafeLinkSubpageShell>
  );
}
