import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Plus, RotateCcw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LpuTileIcon, type DashboardTileId } from '../components/LpuTileIcon';
import {
  ModalFrame,
  SharedSafeLinkModals,
  useSafeLinkConfig,
  type SharedSafeLinkModal,
} from '../components/SafeLinkFeatureModals';

interface DashboardTileDef {
  id: DashboardTileId;
  label: string;
  badge?: string;
  route: string;
  coralOutline?: boolean;
  essential?: boolean;
  description: string;
}

const LPU_TOUCH_TILES: DashboardTileDef[] = [
  {
    id: 'announce',
    label: 'Announce',
    badge: '2',
    route: '/campus/announce',
    description: 'Campus announcements (demo)',
  },
  {
    id: 'edu-revolution',
    label: 'Edu Revolution',
    route: '/campus/edu-revolution',
    coralOutline: true,
    description: 'Academic project track (demo)',
  },
  {
    id: 'fee-statement',
    label: 'Fee Statement',
    route: '/campus/fee-statement',
    description: 'Sample fee statement preview (demo)',
  },
  {
    id: 'attendance',
    label: 'Attendance',
    badge: '90 %',
    route: '/campus/attendance',
    description: 'Sample attendance summary (demo)',
  },
  {
    id: 'assignment',
    label: 'Assignment',
    badge: '18',
    route: '/campus/assignment',
    description: 'Coursework tracker (demo)',
  },
  {
    id: 'results',
    label: 'Results',
    badge: '8.91',
    route: '/campus/results',
    description: 'Academic results preview (demo)',
  },
  {
    id: 'exams',
    label: 'Exams',
    badge: '10',
    route: '/campus/exams',
    description: 'Exam schedule preview (demo)',
  },
  {
    id: 'rms-status',
    label: 'RMS Status',
    route: '/campus/rms-status',
    description: 'Relationship management status (demo)',
  },
  {
    id: 'practical-feedback',
    label: 'Practical Feedback',
    route: '/campus/practical-feedback',
    description: 'Lab feedback preview (demo)',
  },
  {
    id: 'view-marks',
    label: 'View Marks',
    badge: 'X',
    route: '/campus/view-marks',
    description: 'Assessment marks preview (demo)',
  },
  {
    id: 'make-up-adjustment',
    label: 'Make Up Adjustment',
    badge: 'X',
    route: '/campus/make-up-adjustment',
    description: 'Class adjustment schedule (demo)',
  },
  {
    id: 'mess-food-scanner',
    label: 'Mess Food Scanner',
    badge: 'X',
    route: '/campus/mess-food-scanner',
    description: 'Hostel dining scanner (demo)',
  },
  {
    id: 'time-table',
    label: 'Time table',
    badge: 'X',
    route: '/campus/time-table',
    description: 'Weekly timetable preview (demo)',
  },
  {
    id: 'safelink-entry',
    label: '2 A.M. SafeLink',
    badge: 'SOS',
    route: '/safelink',
    essential: true,
    description: 'Dedicated late-night emergency & safety portal',
  },
];

const DEFAULT_TILE_IDS: DashboardTileId[] = LPU_TOUCH_TILES.map((t) => t.id);
const STORAGE_TILES_KEY = 'safelink_lpu_dashboard_tiles_v2';

interface DemoCourse {
  id: string;
  code: string;
  room: string;
  time: string;
  pill: string;
}

const DEMO_TIMETABLE: DemoCourse[] = [
  {
    id: 'c1',
    code: 'MTH401',
    room: '28-506',
    time: '11:00-11:50 AM',
    pill: 'Not Marked (Demo)',
  },
  {
    id: 'c2',
    code: 'MTH401',
    room: '28-407A',
    time: '12:40-01:30 PM',
    pill: 'Not Marked (Demo)',
  },
  {
    id: 'c3',
    code: 'INT335',
    room: '28-506',
    time: '02:00-02:50 PM',
    pill: 'Demo Schedule',
  },
];

export function HomeDashboard() {
  const { user, simulationMode } = useAuth();
  const navigate = useNavigate();
  const configState = useSafeLinkConfig();

  const [visibleTileIds, setVisibleTileIds] = useState<DashboardTileId[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_TILES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DashboardTileId[];
        const valid = parsed.filter((id) => LPU_TOUCH_TILES.some((t) => t.id === id));
        if (!valid.includes('safelink-entry')) valid.push('safelink-entry');
        return Array.from(new Set(valid));
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_TILE_IDS;
  });

  const [sharedModal, setSharedModal] = useState<SharedSafeLinkModal>(null);
  const [addTilesOpen, setAddTilesOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<DemoCourse | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TILES_KEY, JSON.stringify(visibleTileIds));
    } catch {
      // ignore
    }
  }, [visibleTileIds]);

  const visibleTiles = useMemo(
    () =>
      visibleTileIds
        .map((id) => LPU_TOUCH_TILES.find((t) => t.id === id))
        .filter((t): t is DashboardTileDef => Boolean(t)),
    [visibleTileIds]
  );

  const toggleOptionalTile = (tile: DashboardTileDef) => {
    if (tile.essential) return;
    setVisibleTileIds((prev) =>
      prev.includes(tile.id)
        ? prev.filter((id) => id !== tile.id)
        : [...prev, tile.id]
    );
  };

  return (
    <div className="px-4 pt-4 pb-6 space-y-5">
      {/* 1. Today's Timetable + Your Dost Badge (Image 2) */}
      <section aria-label="Today's Timetable">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[20px] font-normal tracking-tight text-[#262626]">
            Today&apos;s Timetable
          </h2>
          <button
            type="button"
            onClick={() => setSharedModal('your-dost')}
            className="rounded-md px-3.5 py-1 text-[13px] font-medium text-[#262626] shadow-sm transition hover:opacity-95"
            style={{
              background: 'linear-gradient(110deg, #F47F7F 0%, #FFB18B 55%, #FFD76D 100%)',
            }}
          >
            Your Dost
          </button>
        </div>

        <div className="flex gap-3 overflow-x-auto pb-1.5 snap-x">
          {DEMO_TIMETABLE.map((course) => (
            <button
              key={course.id}
              type="button"
              onClick={() => setSelectedCourse(course)}
              className="snap-start w-[68%] min-w-[218px] shrink-0 overflow-hidden rounded-xl border border-amber-200/60 text-left shadow-sm transition hover:shadow"
            >
              <div
                className="relative px-4 pt-3.5 pb-3"
                style={{
                  background: 'linear-gradient(115deg, #F47F7F 0%, #FFB18B 55%, #FFD76D 100%)',
                }}
              >
                <div className="relative z-10">
                  <div className="text-[19px] font-medium leading-tight text-[#262626]">
                    {course.code}
                  </div>
                  <div className="mt-0.5 text-[12px] font-normal text-[#262626]/85">
                    {course.room}
                  </div>
                  <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#FFE08A]/85 px-2.5 py-0.5 text-[11px] font-medium text-[#262626]">
                    <span className="h-2 w-2 rounded-full bg-[#E53935]" aria-hidden="true" />
                    {course.pill}
                  </div>
                </div>

                {/* Faint Stacked Books Illustration (Image 2) */}
                <svg
                  viewBox="0 0 80 64"
                  className="pointer-events-none absolute bottom-1 right-2 h-16 w-20 opacity-25"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect x="8" y="8" width="60" height="14" rx="4" stroke="#8C5319" strokeWidth="2.5" />
                  <path d="M16 15h42" stroke="#8C5319" strokeWidth="2" />
                  <rect x="12" y="24" width="58" height="14" rx="4" stroke="#8C5319" strokeWidth="2.5" />
                  <path d="M20 31h40" stroke="#8C5319" strokeWidth="2" />
                  <rect x="8" y="40" width="62" height="14" rx="4" stroke="#8C5319" strokeWidth="2.5" />
                  <path d="M54 44v14l4-4 4 4V44" stroke="#8C5319" strokeWidth="2" />
                </svg>
              </div>
              <div className="bg-[#2C2C2C] py-1.5 text-center text-[13px] font-semibold text-white">
                {course.time}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 2. Fee Deadline / Configurable Announcement Banner (Image 2) */}
      <button
        type="button"
        onClick={() => setSharedModal('announcements')}
        className="w-full rounded-lg border border-[#F47F7F]/80 bg-white px-3 py-2 text-center text-[13px] font-medium text-[#D64545] shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:bg-red-50/40 transition"
      >
        {configState.bannerText}
      </button>

      {/* 3. Add More Tiles + 13 Renamed LPU Touch Tiles + 2 A.M. SafeLink Entry Tile */}
      <section aria-label="Add More Tiles">
        <div className="flex items-center justify-between">
          <h2 className="text-[20px] font-normal tracking-tight text-[#262626]">
            Add More Tiles
          </h2>
          <button
            type="button"
            onClick={() => setAddTilesOpen(true)}
            aria-label="Customize dashboard tiles"
            data-testid="add-tiles-button"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1E1E1E] text-white shadow-sm hover:bg-black transition"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
          </button>
        </div>
        <p className="mt-1 mb-4 text-[13px] text-[#262626]">
          Click on the plus button to add menu grids.
        </p>

        <div className="grid grid-cols-3 gap-3">
          {visibleTiles.map((tile) => {
            const isSafeLink = tile.id === 'safelink-entry';

            return (
              <button
                key={tile.id}
                type="button"
                onClick={() => navigate(tile.route)}
                data-testid={`tile-${tile.id}`}
                className={`relative flex min-h-[132px] flex-col items-center justify-between rounded-xl bg-[#FFFBEF] px-2 pt-4 pb-2.5 text-center shadow-[0_2px_6px_rgba(0,0,0,0.04)] transition hover:-translate-y-0.5 hover:shadow-md ${
                  isSafeLink
                    ? 'border-[1.5px] border-[#E53935]'
                    : tile.coralOutline
                      ? 'border-[1.5px] border-[#F47F7F]'
                      : 'border border-[#EDE6D6]'
                }`}
              >
                {tile.badge && (
                  <span
                    className="absolute -top-2.5 -right-1 rounded-md px-2 py-0.5 text-[11px] font-bold shadow-sm"
                    style={{
                      background: isSafeLink
                        ? 'linear-gradient(110deg, #E53935 0%, #F47F7F 100%)'
                        : 'linear-gradient(110deg, #F47F7F 0%, #FFB18B 55%, #FFD76D 100%)',
                      color: isSafeLink ? '#FFFFFF' : '#262626',
                    }}
                  >
                    {tile.badge}
                  </span>
                )}

                <div className="flex flex-1 items-center justify-center py-1">
                  <LpuTileIcon id={tile.id} />
                </div>

                <span
                  className={`w-full rounded-md px-1.5 py-1 text-[11.5px] font-medium leading-tight break-words ${
                    isSafeLink
                      ? 'bg-[#E53935] text-white font-semibold'
                      : 'bg-[#FFC58F]/85 text-[#262626]'
                  }`}
                >
                  {tile.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="rounded-xl border border-[#EDE6D6] bg-white px-3 py-2 text-[11px] text-[#666666] flex items-center justify-between gap-2">
        <span>
          <strong>LPU Touch Demo Launcher</strong> •{' '}
          {simulationMode ? 'SafeLink Simulation Mode' : 'Active'}
        </span>
        <button
          type="button"
          onClick={() => navigate('/safelink')}
          className="font-bold text-[#E53935] underline"
        >
          Open 2 A.M. SafeLink →
        </button>
      </div>

      {/* Add / Remove Tiles Customization Modal */}
      {addTilesOpen && (
        <ModalFrame title="Add More Tiles" onClose={() => setAddTilesOpen(false)}>
          <p className="text-xs text-[#666666]">
            Toggle optional dashboard menu tiles. <strong>2 A.M. SafeLink</strong> stays pinned so emergency help is always one tap away.
          </p>
          <div className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
            {LPU_TOUCH_TILES.map((tile) => {
              const enabled = visibleTileIds.includes(tile.id);
              return (
                <button
                  key={tile.id}
                  type="button"
                  disabled={tile.essential}
                  onClick={() => toggleOptionalTile(tile)}
                  className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                    enabled
                      ? 'border-[#FFB18B] bg-[#FFFBEF]'
                      : 'border-slate-200 bg-white opacity-75'
                  } ${tile.essential ? 'cursor-not-allowed' : 'hover:border-[#F47F7F]'}`}
                >
                  <div>
                    <div className="font-bold text-[#262626]">
                      {tile.label}{' '}
                      {tile.essential && (
                        <span className="ml-1 rounded bg-red-100 px-1.5 py-0.5 text-[10px] text-[#E53935]">
                          Pinned
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#666666]">{tile.description}</div>
                  </div>
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                      enabled
                        ? 'border-[#C79A55] bg-[#C79A55] text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {enabled && <Check className="h-3.5 w-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => setVisibleTileIds(DEFAULT_TILE_IDS)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-[#262626] hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restore Defaults
            </button>
            <button
              type="button"
              onClick={() => setAddTilesOpen(false)}
              className="rounded-xl bg-[#262626] px-4 py-2 text-xs font-bold text-white"
            >
              Done
            </button>
          </div>
        </ModalFrame>
      )}

      {/* Timetable Card Detail Modal */}
      {selectedCourse && (
        <ModalFrame
          title={`${selectedCourse.code} (Demo Timetable)`}
          onClose={() => setSelectedCourse(null)}
        >
          <div className="space-y-2 text-xs">
            <p className="text-[#262626]">
              <strong>Classroom:</strong> {selectedCourse.room}
            </p>
            <p className="text-[#262626]">
              <strong>Slot:</strong> {selectedCourse.time}
            </p>
            <p className="rounded-lg bg-amber-50 p-2.5 text-[11px] text-amber-900">
              Demonstration timetable card for LPU Touch dashboard parity. SafeLink does not access live university academic records.
            </p>
          </div>
        </ModalFrame>
      )}

      {/* Shared Announcements / Your Dost / Settings Modals */}
      <SharedSafeLinkModals
        modal={sharedModal}
        onClose={() => setSharedModal(null)}
        onOpenSettings={() => setSharedModal('settings')}
        userSignedIn={Boolean(user)}
        configState={configState}
      />
    </div>
  );
}
