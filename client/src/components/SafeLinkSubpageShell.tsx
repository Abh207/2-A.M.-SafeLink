import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Moon, Siren, Sun } from 'lucide-react';
import { getInitials, useSafeLink } from '../context/SafeLinkContext';

interface SafeLinkSubpageShellProps {
  title: string;
  subtitle?: string;
  backTo?: string;
  backLabel?: string;
  hideSosButton?: boolean;
  hideAuthControl?: boolean;
  children: React.ReactNode;
}

export function SafeLinkSubpageShell({
  title,
  subtitle,
  backTo = '/safelink',
  backLabel = 'Back',
  hideSosButton = false,
  hideAuthControl = false,
  children,
}: SafeLinkSubpageShellProps) {
  const { settings, toggleLowGlareDark, safeLinkUser } = useSafeLink();
  const dark = settings.lowGlareDark;

  return (
    <div
      className={`min-h-screen w-full transition-colors ${
        dark ? 'bg-[#0A0C0E] text-white' : 'bg-[#E8ECEA] text-[#111315]'
      }`}
    >
      {/* Centered Mobile-App Frame */}
      <div
        className={`mx-auto flex min-h-screen w-full max-w-[430px] flex-col transition-colors sm:border-x sm:shadow-sm ${
          dark
            ? 'border-[#2C3238] bg-[#111315] text-white'
            : 'border-[#E2E8E5] bg-[#F2F4F3] text-[#111315]'
        }`}
      >
        <header
          className={`no-print sticky top-0 z-40 border-b ${
            dark
              ? 'border-[#2C3238] bg-[#1B1F23] text-white'
              : 'border-[#E2E8E5] bg-white text-[#111315]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 px-3.5 py-3">
            <div className="flex items-center gap-2 min-w-0">
              <Link
                to={backTo}
                className={`inline-flex shrink-0 items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                  dark
                    ? 'border-[#2C3238] bg-[#14171A] text-white hover:border-slate-500'
                    : 'border-[#E2E8E5] bg-white text-[#111315] hover:bg-[#F2F4F3]'
                }`}
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{backLabel}</span>
              </Link>
              <Link
                to="/safelink"
                aria-label="2 A.M. SafeLink Home"
                className={`flex shrink-0 items-center justify-center rounded-xl border p-1 transition ${
                  dark
                    ? 'border-[#2C3238] bg-[#14171A]'
                    : 'border-[#E2E8E5] bg-white'
                }`}
              >
                <img
                  src={`${import.meta.env.BASE_URL}safelink-logo.png`}
                  alt="2 A.M. SafeLink Logo"
                  data-testid="subpage-brand-logo"
                  className="h-9 w-9 object-contain"
                />
              </Link>
              <div className="min-w-0">
                <h1 className="truncate text-sm font-bold leading-tight">{title}</h1>
                {subtitle && (
                  <p
                    className={`truncate text-[11px] ${
                      dark ? 'text-slate-400' : 'text-[#525860]'
                    }`}
                  >
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={toggleLowGlareDark}
                aria-label={dark ? 'Switch to light mode' : 'Enable 2 A.M. Low-Glare Dark Mode'}
                className={`flex h-8 w-8 items-center justify-center rounded-xl border transition ${
                  dark
                    ? 'border-[#4ADE80]/40 bg-[#14171A] text-[#4ADE80]'
                    : 'border-[#E2E8E5] bg-white text-[#111315] hover:bg-[#F2F4F3]'
                }`}
              >
                {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              {!hideSosButton && (
                <Link
                  to="/safelink/emergency/select-problem"
                  className="inline-flex items-center gap-1 rounded-xl bg-[#DC2626] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-[#B91C1C] transition"
                >
                  <Siren className="h-3.5 w-3.5" aria-hidden="true" />
                  SOS
                </Link>
              )}

              {!hideAuthControl && safeLinkUser && (
                <Link
                  to="/safelink/profile"
                  aria-label={`Open My Profile (${safeLinkUser.name})`}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#4ADE80]/50 bg-[#111315] text-[11px] font-extrabold text-[#4ADE80] shadow-sm hover:bg-black"
                >
                  {getInitials(safeLinkUser.name)}
                </Link>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 px-3.5 py-4 pb-10">
          {settings.simulationBannerEnabled && (
            <div
              className={`no-print mb-3.5 rounded-xl border px-3 py-2 text-[11px] font-medium ${
                dark
                  ? 'border-[#4ADE80]/30 bg-[#1B1F23] text-[#4ADE80]'
                  : 'border-[#BBF7D0] bg-[#DCFCE7] text-[#111315]'
              }`}
            >
              <strong>Simulation Mode:</strong> Prototype demonstration only — no live campus emergency line is contacted.
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
