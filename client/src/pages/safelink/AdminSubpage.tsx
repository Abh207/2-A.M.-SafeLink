import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PackageCheck, RotateCcw, Save, ShieldCheck, Sliders } from 'lucide-react';
import { SafeLinkSubpageShell } from '../../components/SafeLinkSubpageShell';
import { useSafeLink } from '../../context/SafeLinkContext';

export function AdminSubpage() {
  const {
    room,
    kit,
    settings,
    updateRoom,
    verifyKitSeal,
    updateSettings,
    resetDemoData,
    showToast,
  } = useSafeLink();
  const dark = settings.lowGlareDark;

  const [blockCode, setBlockCode] = useState(room.blockCode);
  const [nightGate, setNightGate] = useState(room.nightGate);
  const [staircase, setStaircase] = useState(room.staircase);
  const [entranceSide, setEntranceSide] = useState(room.entranceSide);

  const handleSavePilot = (e: React.FormEvent) => {
    e.preventDefault();
    updateRoom({ blockCode, nightGate, staircase, entranceSide });
    showToast('Campus pilot defaults updated.');
  };

  return (
    <SafeLinkSubpageShell
      title="Admin Setup"
      subtitle="Campus pilot defaults & kit seal audit"
    >
      <div className="space-y-4 text-xs">
        <div
          className={`flex items-center justify-between gap-2 rounded-2xl border p-3 ${
            dark
              ? 'border-[#2C3238] bg-[#1B1F23]'
              : 'border-[#E2E8E5] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)]'
          }`}
        >
          <span>Pilot Configuration</span>
          <Link to="/portal/admin" className="font-bold underline">
            Staff Admin DB →
          </Link>
        </div>

        <form
          onSubmit={handleSavePilot}
          className={`rounded-2xl border p-4 space-y-3 ${
            dark
              ? 'border-[#2C3238] bg-[#1B1F23]'
              : 'border-[#E2E8E5] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)]'
          }`}
        >
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Sliders className={`h-4 w-4 ${dark ? 'text-[#4ADE80]' : 'text-[#16A34A]'}`} />
            Default Hostel Block, Open Gate &amp; Staircase
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="ad-block" className="block font-semibold">
                Hostel Block
              </label>
              <input
                id="ad-block"
                value={blockCode}
                onChange={(e) => setBlockCode(e.target.value)}
                className={`mt-1 w-full rounded-xl border px-3 py-2 ${
                  dark ? 'border-[#2C3238] bg-[#14171A] text-white' : 'border-[#E2E8E5] bg-[#F2F4F3] text-[#111315]'
                }`}
              />
            </div>
            <div>
              <label htmlFor="ad-gate" className="block font-semibold">
                Open Night Gate
              </label>
              <input
                id="ad-gate"
                value={nightGate}
                onChange={(e) => setNightGate(e.target.value)}
                className={`mt-1 w-full rounded-xl border px-3 py-2 ${
                  dark ? 'border-[#2C3238] bg-[#14171A] text-white' : 'border-[#E2E8E5] bg-[#F2F4F3] text-[#111315]'
                }`}
              />
            </div>
            <div>
              <label htmlFor="ad-stair" className="block font-semibold">
                Staircase
              </label>
              <input
                id="ad-stair"
                value={staircase}
                onChange={(e) => setStaircase(e.target.value)}
                className={`mt-1 w-full rounded-xl border px-3 py-2 ${
                  dark ? 'border-[#2C3238] bg-[#14171A] text-white' : 'border-[#E2E8E5] bg-[#F2F4F3] text-[#111315]'
                }`}
              />
            </div>
            <div>
              <label htmlFor="ad-side" className="block font-semibold">
                Entrance Side
              </label>
              <input
                id="ad-side"
                value={entranceSide}
                onChange={(e) => setEntranceSide(e.target.value)}
                className={`mt-1 w-full rounded-xl border px-3 py-2 ${
                  dark ? 'border-[#2C3238] bg-[#14171A] text-white' : 'border-[#E2E8E5] bg-[#F2F4F3] text-[#111315]'
                }`}
              />
            </div>
          </div>
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#111315] py-2.5 font-bold text-white hover:bg-black"
          >
            <Save className="h-3.5 w-3.5 text-[#4ADE80]" />
            Save Pilot Defaults
          </button>
        </form>

        <section
          className={`rounded-2xl border p-4 space-y-3 ${
            dark
              ? 'border-[#2C3238] bg-[#1B1F23]'
              : 'border-[#E2E8E5] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)]'
          }`}
        >
          <h2 className="text-sm font-bold flex items-center gap-2">
            <ShieldCheck className={`h-4 w-4 ${dark ? 'text-[#4ADE80]' : 'text-[#16A34A]'}`} />
            Floor First-Aid Kit Seal Audit
          </h2>
          <p className={dark ? 'text-slate-400' : 'text-[#525860]'}>
            {kit.directions} • Status: <strong>{kit.sealStatus}</strong> ({kit.lastVerifiedLabel})
          </p>
          <button
            type="button"
            onClick={() => verifyKitSeal('Campus Admin Audit')}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#16A34A] py-2.5 font-bold text-white hover:bg-[#15803D]"
          >
            <PackageCheck className="h-4 w-4" />
            Restocked &amp; Seal Verified Now
          </button>
        </section>

        <section
          className={`rounded-2xl border p-4 space-y-3 ${
            dark
              ? 'border-[#2C3238] bg-[#1B1F23]'
              : 'border-[#E2E8E5] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)]'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-bold">Simulation Mode Banner</div>
              <p className={dark ? 'text-slate-400' : 'text-[#525860]'}>
                Show prototype-only disclaimers across SafeLink screens.
              </p>
            </div>
            <input
              type="checkbox"
              aria-label="Toggle Simulation Mode Banner"
              checked={settings.simulationBannerEnabled}
              onChange={(e) =>
                updateSettings({ simulationBannerEnabled: e.target.checked })
              }
              className="h-5 w-5 accent-[#16A34A]"
            />
          </div>

          <button
            type="button"
            onClick={resetDemoData}
            className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl border py-2.5 font-bold ${
              dark
                ? 'border-[#2C3238] bg-[#14171A] text-white hover:border-slate-500'
                : 'border-[#E2E8E5] bg-[#F2F4F3] text-[#111315] hover:bg-slate-200/60'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data (BH-6 Rm 214 &amp; #SL-204)
          </button>
        </section>
      </div>
    </SafeLinkSubpageShell>
  );
}
