import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, HeartPulse, PackageCheck, ShieldCheck, Siren } from 'lucide-react';
import { SafeLinkSubpageShell } from '../../components/SafeLinkSubpageShell';
import { useSafeLink } from '../../context/SafeLinkContext';

type SymptomTab = 'fever' | 'cuts' | 'panic' | 'asthma';

const SYMPTOM_GUIDES: Record<
  SymptomTab,
  {
    label: string;
    steps: Array<{ title: string; detail: string }>;
    doText: string;
    dontText: string;
  }
> = {
  fever: {
    label: 'Fever / Dizziness',
    steps: [
      { title: 'Sit or Lie Down Immediately', detail: 'Prevent fainting falls by resting flat or propped up.' },
      { title: 'Hydrate with ORS', detail: 'Mix 1 ORS packet from the Floor 2 kit in clean water and take slow sips.' },
      { title: 'Check Temperature', detail: 'Use the contactless IR thermometer and share reading with Uni-Health.' },
    ],
    doText: 'Loosen tight clothing and keep room door unlatched for responders.',
    dontText: 'Do not force liquids if drowsy or actively vomiting.',
  },
  cuts: {
    label: 'Cuts / Pain',
    steps: [
      { title: 'Immobilize & Rest', detail: 'Keep injured joint or limb still; avoid walking on a suspected sprain.' },
      { title: 'Clean & Gentle Pressure', detail: 'Use sterile gauze and antiseptic wipes from the floor kit for minor cuts.' },
      { title: 'Apply Cold Pack', detail: 'Wrap instant cold pack in cloth for 10–15 minutes on minor swelling.' },
    ],
    doText: 'Add a fresh sterile pad over soaked gauze rather than pulling it off.',
    dontText: 'Never apply ice directly to bare skin or move a suspected neck/back injury.',
  },
  panic: {
    label: 'Panic / Breathing',
    steps: [
      { title: '4-Second Inhale / 6-Second Exhale', detail: 'Sit against a steady wall or bed and pace slow breaths.' },
      { title: 'Ground 3 Senses', detail: 'Name 3 visible objects in the room and sip cool water.' },
      { title: 'Bring Roommate / Peer', detail: 'Use SafeLink Peer Alert so you are not waiting alone.' },
    ],
    doText: 'Remember SafeLink is No-Questioning First — no disciplinary questioning.',
    dontText: 'Do not lock yourself in a bathroom or leave the hostel alone at 2 A.M.',
  },
  asthma: {
    label: 'Asthma / Allergy',
    steps: [
      { title: 'Sit Upright', detail: 'Sit leaning slightly forward to keep airways open.' },
      { title: 'Use Prescribed Rescue Inhaler', detail: 'Take your own prescribed inhaler if available nearby.' },
      { title: 'Escalate Immediately if Severe', detail: 'Trigger Medical SOS or Direct Call if speech is broken.' },
    ],
    doText: 'Keep air moving and alert your roommate to unlock the room latch.',
    dontText: 'Do not lie flat on your back during shortness of breath.',
  },
};

export function FirstAidSubpage() {
  const { kit, room, settings, verifyKitSeal, reportKitLowStock } = useSafeLink();
  const dark = settings.lowGlareDark;

  const [tab, setTab] = useState<SymptomTab>('fever');
  const activeGuide = SYMPTOM_GUIDES[tab];

  return (
    <SafeLinkSubpageShell
      title="First-Aid Guide"
      subtitle="Floor stabilization steps & sealed kit audit"
    >
      <div className="space-y-4">
        {/* Top Location Highlight Card */}
        <div
          className={`rounded-2xl border p-4 ${
            dark
              ? 'border-[#4ADE80]/40 bg-[#1B1F23] text-white'
              : 'border-[#BBF7D0] bg-[#DCFCE7] text-[#111315]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`text-[10px] font-bold uppercase tracking-wider ${
                dark ? 'text-[#4ADE80]' : 'text-[#15803D]'
              }`}
            >
              Nearest Kit Location
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#16A34A] px-2.5 py-0.5 text-[10px] font-bold text-white">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              {kit.sealStatus === 'SEAL_VERIFIED'
                ? `Seal Verified: ${kit.lastVerifiedLabel}`
                : 'Low Stock Reported'}
            </span>
          </div>
          <div className="mt-1.5 text-sm font-extrabold">{kit.directions}</div>
          <div className={`mt-1 text-[11px] ${dark ? 'text-slate-300' : 'text-[#15803D]'}`}>
            Last verified by {kit.verifiedBy} • {room.blockCode} Floor {room.floor}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => verifyKitSeal('Floor Caretaker Seal Check')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#111315] px-3 py-2 text-xs font-bold text-white hover:bg-black"
            >
              <PackageCheck className="h-3.5 w-3.5 text-[#4ADE80]" />
              Verify Kit Seal Now
            </button>
            <button
              type="button"
              onClick={() => reportKitLowStock()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8E5] bg-white px-3 py-2 text-xs font-bold text-[#111315] hover:bg-[#F2F4F3]"
            >
              <AlertTriangle className="h-3.5 w-3.5 text-[#DC2626]" />
              Report Low Stock
            </button>
          </div>
        </div>

        {/* Live Kit Inventory */}
        <section
          className={`rounded-2xl border p-4 ${
            dark
              ? 'border-[#2C3238] bg-[#1B1F23]'
              : 'border-[#E2E8E5] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)]'
          }`}
        >
          <h2 className="text-sm font-bold mb-2.5">Midnight Essentials Inventory</h2>
          <div className="space-y-2">
            {kit.items.map((item) => (
              <div
                key={item.id}
                className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs ${
                  dark ? 'border-[#2C3238] bg-[#14171A]' : 'border-[#E2E8E5] bg-[#F2F4F3]'
                }`}
              >
                <div>
                  <div className="font-bold">{item.name}</div>
                  <div className={`text-[11px] ${dark ? 'text-slate-400' : 'text-[#525860]'}`}>
                    {item.qty}
                  </div>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    item.status === 'In Stock'
                      ? 'bg-[#DCFCE7] text-[#15803D]'
                      : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive Symptom Stabilization Tabs */}
        <section
          className={`rounded-2xl border p-4 space-y-3 ${
            dark
              ? 'border-[#2C3238] bg-[#1B1F23]'
              : 'border-[#E2E8E5] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold flex items-center gap-1.5">
              <HeartPulse className={`h-4 w-4 ${dark ? 'text-[#4ADE80]' : 'text-[#16A34A]'}`} />
              Symptom Guide
            </h2>
            <Link
              to="/safelink/emergency/details?problem=HIGH_FEVER_DIZZINESS"
              className="inline-flex items-center gap-1 rounded-xl bg-[#DC2626] px-3 py-1.5 text-[11px] font-bold text-white"
            >
              <Siren className="h-3.5 w-3.5" />
              Trigger Medical SOS
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {(Object.keys(SYMPTOM_GUIDES) as SymptomTab[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`rounded-xl px-2.5 py-2 text-[11px] font-bold transition ${
                  tab === key
                    ? 'bg-[#111315] text-white'
                    : dark
                      ? 'border border-[#2C3238] bg-[#14171A] text-slate-300'
                      : 'border border-[#E2E8E5] bg-[#F2F4F3] text-[#111315]'
                }`}
              >
                {SYMPTOM_GUIDES[key].label}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            {activeGuide.steps.map((st, idx) => (
              <div
                key={st.title}
                className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
                  dark ? 'border-[#2C3238] bg-[#14171A]' : 'border-[#E2E8E5] bg-[#F2F4F3]'
                }`}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#111315] text-[10px] font-bold text-[#4ADE80]">
                  0{idx + 1}
                </span>
                <div>
                  <div className="font-bold">{st.title}</div>
                  <p className={`mt-0.5 text-[11px] ${dark ? 'text-slate-300' : 'text-[#525860]'}`}>
                    {st.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-xs">
            <div className="rounded-xl border border-[#BBF7D0] bg-[#DCFCE7] p-3 text-[#111315]">
              <div className="flex items-center gap-1 font-bold">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" />
                Do
              </div>
              <p className="mt-1">{activeGuide.doText}</p>
            </div>
            <div
              className={`rounded-xl border p-3 ${
                dark
                  ? 'border-[#2C3238] bg-[#14171A] text-slate-200'
                  : 'border-[#E2E8E5] bg-[#F2F4F3] text-[#111315]'
              }`}
            >
              <div className="flex items-center gap-1 font-bold">
                <AlertTriangle className="h-3.5 w-3.5 text-[#DC2626]" />
                Don&apos;t
              </div>
              <p className="mt-1">{activeGuide.dontText}</p>
            </div>
          </div>

          <p className={`text-[10.5px] ${dark ? 'text-slate-400' : 'text-[#525860]'}`}>
            First-aid guidance supports comfort while waiting and does not replace professional medical care.
          </p>
        </section>
      </div>
    </SafeLinkSubpageShell>
  );
}
