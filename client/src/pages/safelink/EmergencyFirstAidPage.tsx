import { Link, useSearchParams } from 'react-router-dom';
import { AlertTriangle, ArrowRight, CheckCircle2, Siren } from 'lucide-react';
import { SafeLinkSubpageShell } from '../../components/SafeLinkSubpageShell';
import {
  getProblemMeta,
  useSafeLink,
  type ProblemTypeId,
} from '../../context/SafeLinkContext';

export function EmergencyFirstAidPage() {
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

  return (
    <SafeLinkSubpageShell
      title="First-Aid Guidance"
      subtitle={problem.title}
      backTo={`/safelink/emergency/choose-action?${query.toString()}`}
      backLabel="Back"
      hideSosButton
    >
      <div className="space-y-4 text-xs">
        <div
          className={`rounded-2xl border p-4 ${
            dark
              ? 'border-[#2C3238] bg-[#1B1F23]'
              : 'border-[#E2E8E5] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)]'
          }`}
        >
          <div
            className={`text-[10px] font-bold uppercase tracking-wider ${
              dark ? 'text-[#4ADE80]' : 'text-[#15803D]'
            }`}
          >
            Immediate Care Steps
          </div>
          <h2 className="mt-0.5 text-base font-extrabold">{problem.title}</h2>

          <div className="mt-3 space-y-2.5">
            {problem.firstAid.steps.map((st, idx) => (
              <div
                key={st.title}
                className={`flex items-start gap-2.5 rounded-xl border p-3 ${
                  dark ? 'border-[#2C3238] bg-[#14171A]' : 'border-[#E2E8E5] bg-[#F2F4F3]'
                }`}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#111315] text-[10px] font-bold text-[#4ADE80]">
                  0{idx + 1}
                </span>
                <div>
                  <div className="font-bold text-[13px]">{st.title}</div>
                  <p className={`mt-0.5 leading-relaxed ${dark ? 'text-slate-300' : 'text-[#525860]'}`}>
                    {st.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Do's and Don'ts */}
        <div className="space-y-2.5">
          <div
            className={`rounded-2xl border p-3.5 ${
              dark
                ? 'border-[#4ADE80]/40 bg-[#1B1F23] text-white'
                : 'border-[#BBF7D0] bg-[#DCFCE7] text-[#111315]'
            }`}
          >
            <div className="flex items-center gap-1.5 font-bold text-sm">
              <CheckCircle2
                className={`h-4 w-4 ${dark ? 'text-[#4ADE80]' : 'text-[#16A34A]'}`}
                aria-hidden="true"
              />
              Do&apos;s
            </div>
            <ul className="mt-1.5 list-disc pl-4 space-y-1">
              {problem.firstAid.dos.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>

          <div
            className={`rounded-2xl border p-3.5 ${
              dark
                ? 'border-[#2C3238] bg-[#1B1F23] text-slate-200'
                : 'border-[#E2E8E5] bg-white text-[#111315]'
            }`}
          >
            <div className="flex items-center gap-1.5 font-bold text-sm">
              <AlertTriangle className="h-4 w-4 text-[#DC2626]" aria-hidden="true" />
              Don&apos;ts
            </div>
            <ul className="mt-1.5 list-disc pl-4 space-y-1">
              {problem.firstAid.donts.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>
        </div>

        <p className={`text-[11px] ${dark ? 'text-slate-400' : 'text-[#525860]'}`}>
          First-aid guidance supports immediate comfort and does not replace professional medical care.
        </p>

        {/* Still Need Help? Go to Get Help -> */}
        <Link
          to={`/safelink/emergency/details?${query.toString()}`}
          data-testid="still-need-help-btn"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-4 py-3.5 text-sm font-extrabold text-white shadow-sm hover:bg-[#B91C1C] transition"
        >
          <Siren className="h-4 w-4" aria-hidden="true" />
          Still Need Help? Go to Get Help
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </SafeLinkSubpageShell>
  );
}
