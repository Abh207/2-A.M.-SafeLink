import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  ClipboardList,
  Compass,
  HeartPulse,
  Megaphone,
  Moon,
  PhoneCall,
  ShieldCheck,
  Siren,
  Sliders,
  Sun,
  User,
  X,
} from 'lucide-react';
import { getInitials, useSafeLink } from '../context/SafeLinkContext';

export function SafeLinkPage() {
  const {
    room,
    profile,
    safeLinkUser,
    incidents,
    kit,
    announcements,
    settings,
    toggleLowGlareDark,
  } = useSafeLink();

  const dark = settings.lowGlareDark;
  const [notifOpen, setNotifOpen] = useState(false);

  const activeAlertsCount = incidents.filter((i) => i.status !== 'RESOLVED').length;
  const unreadNoticesCount = announcements.filter((a) => !a.read).length;

  const moduleCards = [
    {
      id: 'my-incidents',
      name: 'My Incidents',
      description: 'View submitted #SL receipts & 20-min live tracker.',
      statusPill: activeAlertsCount > 0 ? `${activeAlertsCount} Active` : `${incidents.length} Logged`,
      pillTone: activeAlertsCount > 0 ? 'mint' : 'neutral',
      icon: ClipboardList,
      to: '/safelink/incidents',
    },
    {
      id: 'announcements',
      name: 'Announcements',
      description: 'Night gate hours, pharmacy & floor kit notices.',
      statusPill: unreadNoticesCount > 0 ? `${unreadNoticesCount} Unread` : 'All Read',
      pillTone: unreadNoticesCount > 0 ? 'mint' : 'neutral',
      icon: Megaphone,
      to: '/safelink/announcements',
    },
    {
      id: 'responder-desk',
      name: 'Responder Desk',
      description: 'Live guard, caretaker & warden dispatch queue.',
      statusPill: activeAlertsCount > 0 ? `${activeAlertsCount} Active` : 'On Standby',
      pillTone: activeAlertsCount > 0 ? 'mint' : 'emerald',
      icon: ShieldCheck,
      to: '/safelink/responder',
    },
    {
      id: 'emergency-contacts',
      name: 'Emergency Contacts',
      description: '24/7 Campus Control, Guard, Warden & Uni-Health.',
      statusPill: '24/7 Verified',
      pillTone: 'emerald',
      icon: PhoneCall,
      to: '/safelink/contacts',
    },
    {
      id: 'first-aid-guide',
      name: 'First-Aid Guide',
      description: 'Floor kit inventory & symptom stabilization steps.',
      statusPill: kit.sealStatus === 'SEAL_VERIFIED' ? 'Seal Verified' : 'Check Stock',
      pillTone: 'emerald',
      icon: HeartPulse,
      to: '/safelink/first-aid',
    },
    {
      id: 'location-guide',
      name: 'Location Guide',
      description: 'Interactive LPU campus map, gates & route finder.',
      statusPill: `${room.nightGate} Open`,
      pillTone: 'emerald',
      icon: Compass,
      to: '/safelink/location',
    },
    {
      id: 'my-profile',
      name: 'My Profile',
      description: 'Edit room, gate & trusted roommate details.',
      statusPill: profile.roommateName ? 'Peer Ready' : `${room.blockCode} • ${room.roomNumber}`,
      pillTone: 'neutral',
      icon: User,
      to: '/safelink/profile',
    },
    {
      id: 'admin-setup',
      name: 'Admin Setup',
      description: 'Pilot defaults, floor kit seal audit & demo toggle.',
      statusPill: 'Pilot Config',
      pillTone: 'neutral',
      icon: Sliders,
      to: '/safelink/admin',
    },
    {
      id: 'offline-call',
      name: 'Offline Call',
      description: 'Direct 24/7 helpline call & offline SMS.',
      statusPill: 'Works Offline',
      pillTone: 'emerald',
      icon: PhoneCall,
      to: '/safelink/offline-call',
    },
  ] as const;

  const pillClasses = (tone: string) => {
    if (tone === 'mint' || tone === 'emerald') {
      return dark
        ? 'bg-[#16A34A]/15 text-[#4ADE80] border-[#4ADE80]/40'
        : 'bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]';
    }
    return dark
      ? 'bg-[#14171A] text-slate-300 border-[#2C3238]'
      : 'bg-[#F2F4F3] text-[#525860] border-[#E2E8E5]';
  };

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
        {/* Compact Top Navbar */}
        <header
          className={`sticky top-0 z-40 border-b ${
            dark
              ? 'border-[#2C3238] bg-[#1B1F23] text-white'
              : 'border-[#E2E8E5] bg-white text-[#111315]'
          }`}
        >
          <div className="flex items-center justify-between gap-1.5 px-3 py-2.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <Link
                to="/"
                aria-label="Back to Dashboard"
                className={`inline-flex shrink-0 items-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-semibold transition ${
                  dark
                    ? 'border-[#2C3238] bg-[#14171A] text-white hover:border-slate-500'
                    : 'border-[#E2E8E5] bg-white text-[#111315] hover:bg-[#F2F4F3]'
                }`}
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden min-[380px]:inline">Dashboard</span>
              </Link>

              <div className="flex items-center gap-1.5 min-w-0">
                <div
                  className={`flex shrink-0 items-center justify-center rounded-xl border p-1 ${
                    dark
                      ? 'border-[#2C3238] bg-[#14171A]'
                      : 'border-[#E2E8E5] bg-white'
                  }`}
                >
                  <img
                    src={`${import.meta.env.BASE_URL}safelink-logo.png`}
                    alt="2 A.M. SafeLink Logo"
                    data-testid="navbar-brand-logo"
                    className="h-9 w-9 object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <h1 className="truncate text-xs font-bold leading-tight">2 A.M. SafeLink</h1>
                  <p
                    className={`truncate text-[9.5px] font-medium ${
                      dark ? 'text-slate-400' : 'text-[#525860]'
                    }`}
                  >
                    Campus Emergency
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={toggleLowGlareDark}
                data-testid="toggle-low-glare-dark"
                aria-label={dark ? 'Switch to light mode' : 'Enable 2 A.M. Low-Glare Dark Mode'}
                className={`flex h-8 w-8 items-center justify-center rounded-xl border transition ${
                  dark
                    ? 'border-[#4ADE80]/40 bg-[#14171A] text-[#4ADE80]'
                    : 'border-[#E2E8E5] bg-white text-[#111315] hover:bg-[#F2F4F3]'
                }`}
              >
                {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((prev) => !prev)}
                  aria-label="Open SafeLink notifications"
                  aria-expanded={notifOpen}
                  className={`relative flex h-8 w-8 items-center justify-center rounded-xl border transition ${
                    dark
                      ? 'border-[#2C3238] bg-[#14171A] text-white'
                      : 'border-[#E2E8E5] bg-white text-[#111315]'
                  }`}
                >
                  <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                  {activeAlertsCount > 0 && (
                    <span
                      data-testid="safelink-active-badge"
                      className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#16A34A] px-1 text-[9.5px] font-bold text-white"
                    >
                      {activeAlertsCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div
                    role="dialog"
                    aria-label="SafeLink Notifications"
                    className={`absolute right-0 top-10 z-50 w-64 rounded-2xl border p-3 shadow-xl ${
                      dark
                        ? 'border-[#2C3238] bg-[#1B1F23] text-white'
                        : 'border-[#E2E8E5] bg-white text-[#111315]'
                    }`}
                  >
                    <div className="flex items-center justify-between border-b border-slate-200/20 pb-2">
                      <span className="text-xs font-bold">SafeLink Alerts</span>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        aria-label="Close notifications"
                        className="rounded p-1 text-slate-400"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="mt-2 space-y-2 max-h-56 overflow-y-auto">
                      {incidents.length === 0 ? (
                        <p className="py-2 text-center text-xs text-slate-500">
                          No incidents recorded.
                        </p>
                      ) : (
                        incidents.slice(0, 4).map((inc) => (
                          <Link
                            key={inc.id}
                            to="/safelink/incidents"
                            onClick={() => setNotifOpen(false)}
                            className={`block rounded-xl border p-2 text-xs ${
                              dark
                                ? 'border-[#2C3238] bg-[#14171A]'
                                : 'border-[#E2E8E5] bg-[#F2F4F3]'
                            }`}
                          >
                            <div className="font-bold">
                              {inc.receiptNumber} • {inc.status.replace('_', ' ')}
                            </div>
                            <div className={dark ? 'text-slate-400' : 'text-[#525860]'}>
                              {inc.problemTitle}
                            </div>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Navigate to /safelink/auth OR show circular avatar */}
              {safeLinkUser ? (
                <Link
                  to="/safelink/profile"
                  data-testid="navbar-profile-avatar"
                  aria-label={`Open My Profile (${safeLinkUser.name})`}
                  title={`${safeLinkUser.name} — My Profile`}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#4ADE80]/50 bg-[#111315] text-[11px] font-extrabold text-[#4ADE80] shadow-sm hover:bg-black transition"
                >
                  {getInitials(safeLinkUser.name)}
                </Link>
              ) : (
                <Link
                  to="/safelink/auth"
                  data-testid="navbar-signin-btn"
                  className="rounded-xl bg-[#111315] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-black transition whitespace-nowrap"
                >
                  Sign In / Sign Up
                </Link>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 px-3.5 py-4 pb-10 space-y-4">
          {settings.simulationBannerEnabled && (
            <div
              className={`rounded-xl border px-3 py-2 text-[11px] font-medium ${
                dark
                  ? 'border-[#4ADE80]/30 bg-[#1B1F23] text-[#4ADE80]'
                  : 'border-[#BBF7D0] bg-[#DCFCE7] text-[#111315]'
              }`}
            >
              <strong>Simulation Prototype:</strong> No live campus emergency line is contacted during demos.
            </div>
          )}

          {/* Crisp Elevated Hero Card */}
          <section
            aria-label="Welcome"
            className={`rounded-2xl border p-4 ${
              dark
                ? 'border-[#2C3238] bg-[#1B1F23]'
                : 'border-[#E2E8E5] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)]'
            }`}
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                  dark
                    ? 'border-[#4ADE80]/40 bg-[#16A34A]/15 text-[#4ADE80]'
                    : 'border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D]'
                }`}
              >
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                No-Questioning First Policy
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                  dark
                    ? 'border-[#2C3238] bg-[#14171A] text-slate-300'
                    : 'border-[#E2E8E5] bg-[#F2F4F3] text-[#525860]'
                }`}
              >
                No Sign-In Required
              </span>
            </div>

            <h2 className="mt-2.5 text-xl font-extrabold tracking-tight">
              Help is one tap away.
            </h2>
            <p
              className={`mt-1 text-xs leading-relaxed ${
                dark ? 'text-slate-300' : 'text-[#525860]'
              }`}
            >
              Report a 2 A.M. emergency, view immediate first-aid steps, alert campus responders, or call offline from one place.
            </p>

            <div className="mt-3.5 space-y-2">
              <Link
                to="/safelink/emergency/select-problem"
                data-testid="start-emergency-flow-btn"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#B91C1C] transition"
              >
                <Siren className="h-4 w-4" aria-hidden="true" />
                Start Emergency Flow
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/safelink/offline-call"
                className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                  dark
                    ? 'border border-[#2C3238] bg-[#14171A] text-white hover:border-[#4ADE80]'
                    : 'bg-[#111315] text-white hover:bg-black'
                }`}
              >
                <PhoneCall className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
                Offline Direct Call
              </Link>
            </div>
          </section>

          {/* SafeLink Tools & Modules — 2-Column Mobile Grid */}
          <section aria-label="SafeLink Tools & Modules">
            <div className="mb-2.5 flex items-center justify-between">
              <h2 className="text-sm font-bold">SafeLink Tools &amp; Modules</h2>
              <span
                data-testid="hub-room-badge"
                className={`rounded-full border px-2 py-0.5 text-[10.5px] font-bold ${
                  dark
                    ? 'border-[#4ADE80]/40 bg-[#16A34A]/15 text-[#4ADE80]'
                    : 'border-[#BBF7D0] bg-[#DCFCE7] text-[#111315]'
                }`}
              >
                {room.blockCode} • Rm {room.roomNumber}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {moduleCards.map((card) => {
                const Icon = card.icon;
                return (
                  <Link
                    key={card.id}
                    to={card.to}
                    data-testid={`safelink-card-${card.id}`}
                    className={`group flex flex-col justify-between rounded-2xl border p-3.5 text-left transition hover:-translate-y-0.5 ${
                      dark
                        ? 'border-[#2C3238] bg-[#1B1F23] hover:border-[#4ADE80]'
                        : 'border-[#E2E8E5] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)] hover:border-[#16A34A]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition ${
                          dark
                            ? 'border-[#2C3238] bg-[#14171A] text-[#4ADE80]'
                            : 'border-[#E2E8E5] bg-[#F2F4F3] text-[#111315] group-hover:bg-[#DCFCE7] group-hover:text-[#16A34A]'
                        }`}
                      >
                        <Icon className="h-4 w-4 stroke-[1.8]" aria-hidden="true" />
                      </div>
                      <span
                        className={`rounded-full border px-1.5 py-0.5 text-[9.5px] font-bold leading-tight ${pillClasses(
                          card.pillTone
                        )}`}
                      >
                        {card.statusPill}
                      </span>
                    </div>

                    <div className="mt-2.5">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[13px] font-bold leading-tight">{card.name}</span>
                        <ArrowRight
                          className="h-3 w-3 shrink-0 opacity-40 transition group-hover:translate-x-0.5 group-hover:opacity-100"
                          aria-hidden="true"
                        />
                      </div>
                      <p
                        className={`mt-1 text-[11px] leading-snug ${
                          dark ? 'text-slate-400' : 'text-[#525860]'
                        }`}
                      >
                        {card.description}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
