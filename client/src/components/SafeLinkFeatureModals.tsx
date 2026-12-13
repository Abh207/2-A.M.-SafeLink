import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, MapPin, PhoneCall, ShieldCheck, Siren, X } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import {
  CATEGORY_META,
  type EmergencyCategory,
  type EmergencyContact,
  type FirstAidKit,
  type FirstAidStep,
  type HostelRoom,
} from '../types';

export const STORAGE_BANNER_KEY = 'safelink_dashboard_banner_v1';
export const STORAGE_ROOM_KEY = 'safelink_default_room_token_v1';
export const DEFAULT_BANNER_TEXT = 'Last Date to Clear Next Term Fee: 31st December 2026.';

export type SharedSafeLinkModal =
  | null
  | 'announcements'
  | 'contacts'
  | 'first-aid'
  | 'location-guide'
  | 'settings'
  | 'your-dost'
  | 'permission-info';

export function useSafeLinkConfig() {
  const { user } = useAuth();
  const [bannerText, setBannerText] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_BANNER_KEY) || DEFAULT_BANNER_TEXT;
    } catch {
      return DEFAULT_BANNER_TEXT;
    }
  });

  const [defaultRoomToken, setDefaultRoomToken] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_ROOM_KEY) || user?.roomPreference || 'SL-BH6-B-214';
    } catch {
      return 'SL-BH6-B-214';
    }
  });

  const [rooms, setRooms] = useState<HostelRoom[]>([]);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [activeRoom, setActiveRoom] = useState<HostelRoom | null>(null);
  const [firstAidKit, setFirstAidKit] = useState<FirstAidKit | null>(null);
  const [firstAidCategory, setFirstAidCategory] = useState<EmergencyCategory>('FEVER_DIZZINESS');
  const [firstAidSteps, setFirstAidSteps] = useState<FirstAidStep[]>([]);

  useEffect(() => {
    apiRequest<{ rooms: HostelRoom[] }>('/api/rooms')
      .then((d) => setRooms(d.rooms))
      .catch(() => {});

    apiRequest<{ contacts: EmergencyContact[] }>('/api/contacts/public')
      .then((d) => setContacts(d.contacts))
      .catch(() => {});

    apiRequest<{ room: HostelRoom; firstAidKit: FirstAidKit | null }>(
      `/api/qr/${encodeURIComponent(defaultRoomToken)}`
    )
      .then((d) => {
        setActiveRoom(d.room);
        setFirstAidKit(d.firstAidKit);
      })
      .catch(() => setActiveRoom(null));
  }, [defaultRoomToken]);

  useEffect(() => {
    apiRequest<{ steps: FirstAidStep[] }>(`/api/first-aid/${firstAidCategory}`)
      .then((d) => setFirstAidSteps(d.steps))
      .catch(() => {});
  }, [firstAidCategory]);

  const primaryOffline = contacts.find((c) => c.isPrimaryOffline) || contacts[0] || null;
  const offlineTel = primaryOffline?.phoneNumber.replace(/[^+\d]/g, '') || '+910000000200';

  const savePreferences = (nextBanner: string, nextRoomToken: string) => {
    const cleaned = nextBanner.trim() || DEFAULT_BANNER_TEXT;
    setBannerText(cleaned);
    setDefaultRoomToken(nextRoomToken);
    try {
      localStorage.setItem(STORAGE_BANNER_KEY, cleaned);
      localStorage.setItem(STORAGE_ROOM_KEY, nextRoomToken);
    } catch {
      // ignore storage errors
    }
  };

  return {
    bannerText,
    defaultRoomToken,
    rooms,
    contacts,
    activeRoom,
    firstAidKit,
    firstAidCategory,
    setFirstAidCategory,
    firstAidSteps,
    primaryOffline,
    offlineTel,
    savePreferences,
  };
}

export function ModalFrame({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-3 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
          <h3 className="text-sm font-bold text-[#262626]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-3">{children}</div>
      </div>
    </div>
  );
}

interface SharedSafeLinkModalsProps {
  modal: SharedSafeLinkModal;
  onClose: () => void;
  onOpenSettings: () => void;
  permissionNotice?: string;
  userSignedIn: boolean;
  configState: ReturnType<typeof useSafeLinkConfig>;
}

export function SharedSafeLinkModals({
  modal,
  onClose,
  onOpenSettings,
  permissionNotice,
  userSignedIn,
  configState,
}: SharedSafeLinkModalsProps) {
  const {
    bannerText,
    defaultRoomToken,
    rooms,
    contacts,
    firstAidKit,
    firstAidCategory,
    setFirstAidCategory,
    firstAidSteps,
    primaryOffline,
    offlineTel,
    savePreferences,
  } = configState;

  const [draftBanner, setDraftBanner] = useState(bannerText);
  const [draftRoom, setDraftRoom] = useState(defaultRoomToken);

  useEffect(() => {
    if (modal === 'settings') {
      setDraftBanner(bannerText);
      setDraftRoom(defaultRoomToken);
    }
  }, [modal, bannerText, defaultRoomToken]);

  if (!modal) return null;

  if (modal === 'announcements') {
    return (
      <ModalFrame title="Campus Safety & Banner Notices" onClose={onClose}>
        <div className="space-y-3 text-xs">
          <div className="rounded-xl border border-[#F47F7F]/60 bg-red-50/40 p-3">
            <div className="font-bold text-[#D64545]">Active Notice Banner</div>
            <p className="mt-1 text-[#262626]">{bannerText}</p>
            <p className="mt-1 text-[11px] text-[#666666]">
              Demonstration notice (SafeLink does not access university fee databases). Editable in Settings.
            </p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-[#FFFBEF] p-3">
            <div className="flex items-center gap-1.5 font-bold text-[#262626]">
              <AlertTriangle className="h-4 w-4 text-[#E53935]" />
              Simulation Mode Notice (P22)
            </div>
            <p className="mt-1 text-[#666666]">
              2 A.M. SafeLink is running in Simulation Mode. SOS submissions, 03:45 ETA timers, and #SL receipts demonstrate the 6-screen workflow without triggering live campus lines.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenSettings}
            className="w-full rounded-xl border border-slate-200 py-2 font-semibold text-[#262626] hover:bg-slate-50"
          >
            Replace Banner Text in Settings
          </button>
        </div>
      </ModalFrame>
    );
  }

  if (modal === 'contacts') {
    return (
      <ModalFrame title="Configured Emergency Contacts" onClose={onClose}>
        <div className="space-y-2.5 max-h-80 overflow-y-auto">
          {contacts.length === 0 ? (
            <p className="text-xs text-[#666666]">No contacts loaded. Check backend connection.</p>
          ) : (
            contacts.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#EDE6D6] bg-[#FFFBEF] p-3 text-xs"
              >
                <div>
                  <div className="font-bold text-[#262626]">{c.name}</div>
                  <div className="font-mono text-[#666666]">{c.phoneNumber}</div>
                  <span className="mt-1 inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">
                    {c.isVerified ? 'Verified Official' : 'Simulation / Test Config'}
                  </span>
                </div>
                <a
                  href={`tel:${c.phoneNumber.replace(/[^+\d]/g, '')}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#262626] px-3 py-2 text-[11px] font-bold text-white"
                >
                  <PhoneCall className="h-3.5 w-3.5" />
                  Call
                </a>
              </div>
            ))
          )}
        </div>
      </ModalFrame>
    );
  }

  if (modal === 'first-aid') {
    return (
      <ModalFrame title="Floor-Level First-Aid Guide" onClose={onClose}>
        <div className="space-y-3 text-xs">
          {firstAidKit && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
              <div className="font-bold text-emerald-900">{firstAidKit.locationLabel}</div>
              <div className="text-emerald-800">{firstAidKit.directions}</div>
            </div>
          )}

          <div>
            <label htmlFor="dash-fa-cat" className="block font-semibold text-[#262626]">
              Select Emergency Category
            </label>
            <select
              id="dash-fa-cat"
              value={firstAidCategory}
              onChange={(e) => setFirstAidCategory(e.target.value as EmergencyCategory)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              {(Object.keys(CATEGORY_META) as EmergencyCategory[]).map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_META[cat].label}
                </option>
              ))}
            </select>
          </div>

          <div className="max-h-56 space-y-2 overflow-y-auto">
            {firstAidSteps.map((st) => (
              <div key={st.id} className="rounded-xl border border-[#EDE6D6] bg-[#FFFBEF] p-3">
                <div className="font-bold text-[#262626]">
                  0{st.stepNumber}. {st.title}
                </div>
                <p className="mt-0.5 text-[#666666]">{st.description}</p>
              </div>
            ))}
          </div>

          <p className="text-[11px] text-[#666666]">
            First-aid guidance does not replace professional medical care.
          </p>
        </div>
      </ModalFrame>
    );
  }

  if (modal === 'location-guide') {
    return (
      <ModalFrame title="Hostel Room & Gate Route Guide" onClose={onClose}>
        <div className="space-y-2.5 max-h-80 overflow-y-auto text-xs">
          {rooms.length === 0 ? (
            <p className="text-[#666666]">
              No hostel rooms loaded yet. Configure rooms in the Admin Portal.
            </p>
          ) : (
            rooms.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#EDE6D6] bg-[#FFFBEF] p-3"
              >
                <div>
                  <div className="font-bold text-[#262626]">
                    {r.blockCode} • Wing {r.wing} • Room {r.roomNumber}
                  </div>
                  <div className="mt-0.5 flex items-center gap-1 text-emerald-700 font-semibold">
                    <MapPin className="h-3.5 w-3.5" />
                    {r.routeText}
                  </div>
                </div>
                <Link
                  to="/safelink/emergency/select-problem"
                  onClick={onClose}
                  className="rounded-lg bg-[#E53935] px-2.5 py-1.5 font-bold text-white"
                >
                  Open SOS
                </Link>
              </div>
            ))
          )}
        </div>
      </ModalFrame>
    );
  }

  if (modal === 'your-dost') {
    return (
      <ModalFrame title="Your Dost • Late-Night Support" onClose={onClose}>
        <p className="text-xs text-[#666666]">
          Experiencing acute anxiety, panic, or distress after midnight? 2 A.M. SafeLink supports a non-punitive{' '}
          <strong>No-Questioning First</strong> workflow.
        </p>
        <div className="mt-4 space-y-2">
          <Link
            to="/safelink/emergency/details?problem=ACUTE_DISTRESS_PANIC"
            onClick={onClose}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#E53935] py-3 text-xs font-bold text-white"
          >
            <Siren className="h-4 w-4" />
            Open Acute Distress / Panic Report
          </Link>
          <a
            href={`tel:${offlineTel}`}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-[#262626]"
          >
            <PhoneCall className="h-4 w-4 text-emerald-600" />
            Call Campus Control ({primaryOffline?.phoneNumber || '+91-0000-000-200'})
          </a>
        </div>
      </ModalFrame>
    );
  }

  if (modal === 'permission-info') {
    return (
      <ModalFrame title="Authorization Required" onClose={onClose}>
        <div className="space-y-3 text-xs">
          <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-amber-950">
            <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-[#C79A55]" />
            <p>{permissionNotice}</p>
          </div>
          {!userSignedIn && (
            <Link
              to="/login"
              onClick={onClose}
              className="block w-full rounded-xl bg-[#262626] py-2.5 text-center font-bold text-white"
            >
              Go to Sign In
            </Link>
          )}
        </div>
      </ModalFrame>
    );
  }

  return (
    <ModalFrame title="SafeLink Preferences & Settings" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          savePreferences(draftBanner, draftRoom);
          onClose();
        }}
        className="space-y-3 text-xs"
      >
        <div>
          <label htmlFor="set-room" className="block font-semibold text-[#262626]">
            Default Hostel Room
          </label>
          <select
            id="set-room"
            value={draftRoom}
            onChange={(e) => setDraftRoom(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            {rooms.length > 0 ? (
              rooms.map((r) => (
                <option key={r.qrToken} value={r.qrToken}>
                  {r.blockCode} • Wing {r.wing} • Rm {r.roomNumber}
                </option>
              ))
            ) : (
              <option value="SL-BH6-B-214">BH-6 • Wing B • Rm 214</option>
            )}
          </select>
        </div>

        <div>
          <label htmlFor="set-banner" className="block font-semibold text-[#262626]">
            Dashboard Announcement Banner Text
          </label>
          <input
            id="set-banner"
            type="text"
            maxLength={120}
            value={draftBanner}
            onChange={(e) => setDraftBanner(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <button
            type="button"
            onClick={() =>
              setDraftBanner('2 A.M. SafeLink Active: Tap 2 A.M. SafeLink or Call Campus Control.')
            }
            className="mt-1.5 text-[11px] font-semibold text-[#C79A55] underline"
          >
            Use SafeLink Campus Safety Notice preset
          </button>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-3 py-2 font-semibold text-[#262626]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-xl bg-[#262626] px-4 py-2 font-bold text-white"
          >
            Save Settings
          </button>
        </div>
      </form>
    </ModalFrame>
  );
}
