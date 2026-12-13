import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ClipboardList,
  LayoutGrid,
  LogIn,
  LogOut,
  PhoneCall,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Siren,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  href?: string;
}

interface TouchShellProps {
  title?: string;
  wide?: boolean;
  children: React.ReactNode;
}

export function TouchShell({ title = 'Dashboard', wide = false, children }: TouchShellProps) {
  const { user, logout, simulationMode } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loadingNotifs, setLoadingNotifs] = useState(false);

  // Load real notifications from persisted backend data (no invented counts)
  useEffect(() => {
    setLoadingNotifs(true);
    const items: NotificationItem[] = [];

    const checkSessionIncident = () => {
      try {
        const lastRef = localStorage.getItem('safelink_last_incident_ref');
        if (lastRef) {
          items.push({
            id: `local-${lastRef}`,
            title: `Recent SOS Session (${lastRef})`,
            detail: 'Tap to view tracking or your single-entry receipt.',
            time: 'This device',
            href: '/safelink/incidents',
          });
        }
      } catch {
        // ignore storage restrictions
      }
    };

    checkSessionIncident();

    if (user && (user.role === 'RESPONDER' || user.role === 'ADMIN')) {
      apiRequest<{ incidents: Array<{ id: string; publicRef: string; status: string; category: string; createdAt: string; room: { blockCode: string; roomNumber: string } }> }>(
        '/api/responder/incidents?status=SUBMITTED'
      )
        .then((res) => {
          const active = res.incidents.map((inc) => ({
            id: inc.id,
            title: `Active Alert ${inc.publicRef} (${inc.room.blockCode} Rm ${inc.room.roomNumber})`,
            detail: `${inc.category.replace('_', ' ')} — Status: ${inc.status}`,
            time: new Date(inc.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            href: '/portal/responder',
          }));
          setNotifications([...active, ...items]);
        })
        .catch(() => setNotifications(items))
        .finally(() => setLoadingNotifs(false));
    } else if (user) {
      apiRequest<{ incidents: Array<{ id: string; publicRef: string; receiptNumber: string | null; status: string; createdAt: string; room: { qrToken: string; blockCode: string; roomNumber: string } }> }>(
        '/api/auth/my-incidents'
      )
        .then((res) => {
          const openIncidents = res.incidents
            .filter((inc) => inc.status !== 'CLOSED')
            .map((inc) => ({
              id: inc.id,
              title: `Open Incident ${inc.publicRef}`,
              detail: `${inc.room.blockCode} Rm ${inc.room.roomNumber} — ${inc.status}`,
              time: new Date(inc.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              href: '/safelink/incidents',
            }));
          setNotifications([...openIncidents, ...items]);
        })
        .catch(() => setNotifications(items))
        .finally(() => setLoadingNotifs(false));
    } else {
      setNotifications(items);
      setLoadingNotifs(false);
    }
  }, [user, location.pathname]);

  const handleLogout = async () => {
    await logout();
    setDrawerOpen(false);
    navigate('/');
  };

  const containerWidth = wide ? 'max-w-5xl' : 'max-w-[480px]';
  const unreadCount = notifications.length;

  const isDashboardActive = location.pathname === '/';
  const isEmergencyActive =
    location.pathname.startsWith('/safelink/emergency') || location.pathname === '/safelink';
  const isIncidentsActive =
    location.pathname === '/incidents' || location.pathname === '/safelink/incidents';
  const isProfileActive =
    location.pathname === '/safelink/profile' ||
    location.pathname.startsWith('/portal/student') ||
    location.pathname === '/login' ||
    location.pathname === '/register';

  return (
    <div className="min-h-screen bg-[#FAFAF9] text-[#262626] flex flex-col overflow-x-hidden">
      {/* Fixed/Sticky Reference White Header */}
      <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
        <div
          className={`mx-auto flex h-14 items-center justify-between px-4 ${
            wide ? 'max-w-5xl' : 'max-w-[480px]'
          }`}
        >
          {/* Left: Gradient Hamburger */}
          <button
            type="button"
            onClick={() => {
              setNotifOpen(false);
              setDrawerOpen(true);
            }}
            aria-label="Open navigation drawer"
            className="flex h-10 w-10 items-center justify-start rounded-lg focus-visible:outline-none"
          >
            <svg viewBox="0 0 28 22" className="h-5 w-6" aria-hidden="true">
              <defs>
                <linearGradient id="hamburgerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#F47F7F" />
                  <stop offset="55%" stopColor="#FFB18B" />
                  <stop offset="100%" stopColor="#FFD76D" />
                </linearGradient>
              </defs>
              <rect x="1" y="2" width="24" height="3" rx="1.5" fill="url(#hamburgerGrad)" />
              <rect x="1" y="9.5" width="24" height="3" rx="1.5" fill="url(#hamburgerGrad)" />
              <rect x="1" y="17" width="24" height="3" rx="1.5" fill="url(#hamburgerGrad)" />
            </svg>
          </button>

          {/* Center: Title */}
          <h1 className="text-[19px] font-medium tracking-tight text-[#262626]">{title}</h1>

          {/* Right: Notification Bell with real badge only when count > 0 */}
          <div className="relative flex w-10 justify-end">
            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                setNotifOpen((prev) => !prev);
              }}
              aria-label="Open notifications"
              aria-expanded={notifOpen}
              className="relative flex h-10 w-10 items-center justify-end rounded-lg text-[#262626]"
            >
              <Bell className="h-6 w-6 stroke-[1.75]" aria-hidden="true" />
              {unreadCount > 0 && (
                <span
                  data-testid="notification-badge"
                  className="absolute -right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-bold text-[#262626] shadow-sm"
                  style={{
                    background: 'linear-gradient(110deg, #F47F7F 0%, #FFB18B 55%, #FFD76D 100%)',
                  }}
                >
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Real Notification Panel */}
            {notifOpen && (
              <div
                role="dialog"
                aria-label="Notifications"
                className="absolute right-0 top-12 z-50 w-72 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xl"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs font-bold text-[#262626]">
                    SafeLink Notifications
                  </span>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    aria-label="Close notifications"
                    className="rounded p-1 text-slate-400 hover:text-slate-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-2.5 space-y-2 max-h-64 overflow-y-auto">
                  {loadingNotifs ? (
                    <p className="py-3 text-center text-xs text-slate-500">Checking updates…</p>
                  ) : notifications.length === 0 ? (
                    <div className="py-4 text-center text-xs text-slate-500">
                      <p className="font-medium text-slate-700">No unread notifications</p>
                      <p className="mt-1">
                        Active simulated SOS alerts or pending incidents will appear here.
                      </p>
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          if (n.href) navigate(n.href);
                        }}
                        className="w-full rounded-xl border border-amber-200/70 bg-[#FFFBEF] p-2.5 text-left hover:bg-amber-50"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#262626]">{n.title}</span>
                          <span className="text-[10px] text-slate-500">{n.time}</span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#666666]">{n.detail}</p>
                      </button>
                    ))
                  )}
                </div>

                {simulationMode && (
                  <div className="mt-2.5 border-t border-slate-100 pt-2 text-[10px] text-slate-500">
                    Simulation mode active — no live campus alerts are dispatched.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className={`mx-auto w-full flex-1 pb-24 ${containerWidth}`}>{children}</main>

      {/* Slide-out Navigation Drawer */}
      {drawerOpen && (
        <div className="no-print fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside
            aria-label="SafeLink navigation drawer"
            className="relative z-10 flex h-full w-72 flex-col bg-white p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E53935] text-white">
                  <ShieldAlert className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <div className="text-sm font-bold text-[#262626]">2 A.M. SafeLink</div>
                  <div className="text-[11px] text-[#666666]">
                    P22 • {simulationMode ? 'Simulation Prototype' : 'Active'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation drawer"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="mt-4 flex-1 space-y-1 text-sm">
              <NavLink
                to="/"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-[#262626] hover:bg-[#FFFBEF]"
              >
                <LayoutGrid className="h-4 w-4 text-[#C79A55]" />
                Dashboard
              </NavLink>
              <NavLink
                to="/safelink"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-bold text-[#E53935] hover:bg-red-50"
              >
                <ShieldAlert className="h-4 w-4" />
                2 A.M. SafeLink Hub
              </NavLink>
              <NavLink
                to="/safelink/emergency/select-problem"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-semibold text-[#E53935] hover:bg-red-50"
              >
                <Siren className="h-4 w-4" />
                Start Emergency Flow (No Login)
              </NavLink>
              <NavLink
                to="/safelink/incidents"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-[#262626] hover:bg-[#FFFBEF]"
              >
                <ClipboardList className="h-4 w-4 text-slate-700" />
                My Incidents
              </NavLink>

              {(user?.role === 'RESPONDER' || user?.role === 'ADMIN') && (
                <NavLink
                  to="/portal/responder"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-emerald-700 hover:bg-emerald-50"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Responder Desk
                </NavLink>
              )}

              {user?.role === 'ADMIN' && (
                <NavLink
                  to="/portal/admin"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-[#262626] hover:bg-[#FFFBEF]"
                >
                  <Settings className="h-4 w-4" />
                  Admin Setup
                </NavLink>
              )}

              <a
                href="tel:7906706679"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-emerald-700 hover:bg-emerald-50"
              >
                <PhoneCall className="h-4 w-4" />
                Offline Direct Call
              </a>
            </nav>

            <div className="border-t border-slate-100 pt-4">
              {user ? (
                <div className="space-y-2">
                  <div className="text-xs text-[#666666]">
                    Signed in as <strong className="text-[#262626]">{user.name}</strong> ({user.role})
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-[#262626] hover:bg-slate-50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Link
                    to="/login"
                    onClick={() => setDrawerOpen(false)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-[#262626]"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setDrawerOpen(false)}
                    className="flex flex-1 items-center justify-center rounded-xl bg-[#262626] py-2 text-xs font-semibold text-white"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Fixed 4-Item Bottom Navigation Bar (Matching Images 2 & 3) */}
      <nav
        aria-label="Bottom Navigation"
        className="no-print fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white"
      >
        <div
          className={`mx-auto grid h-16 grid-cols-4 items-center ${
            wide ? 'max-w-5xl' : 'max-w-[480px]'
          }`}
        >
          <Link
            to="/"
            className={`flex flex-col items-center justify-center gap-1 py-1 text-[11px] font-medium transition ${
              isDashboardActive ? 'text-[#C79A55]' : 'text-[#666666] hover:text-[#262626]'
            }`}
          >
            <LayoutGrid className="h-5 w-5 stroke-[1.75]" aria-hidden="true" />
            <span>Dashboard</span>
          </Link>

          <Link
            to="/safelink/emergency/select-problem"
            className={`flex flex-col items-center justify-center gap-1 py-1 text-[11px] font-medium transition ${
              isEmergencyActive ? 'text-[#E53935]' : 'text-[#666666] hover:text-[#E53935]'
            }`}
          >
            <Siren className="h-5 w-5 stroke-[1.75]" aria-hidden="true" />
            <span>Emergency</span>
          </Link>

          <Link
            to="/safelink/incidents"
            className={`flex flex-col items-center justify-center gap-1 py-1 text-[11px] font-medium transition ${
              isIncidentsActive ? 'text-[#C79A55]' : 'text-[#666666] hover:text-[#262626]'
            }`}
          >
            <ClipboardList className="h-5 w-5 stroke-[1.75]" aria-hidden="true" />
            <span>Incidents</span>
          </Link>

          <Link
            to="/safelink/profile"
            className={`flex flex-col items-center justify-center gap-1 py-1 text-[11px] font-medium transition ${
              isProfileActive ? 'text-[#C79A55]' : 'text-[#666666] hover:text-[#262626]'
            }`}
          >
            <User className="h-5 w-5 stroke-[1.75]" aria-hidden="true" />
            <span>Profile</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
