import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Info, Siren } from 'lucide-react';
import { LpuTileIcon, type DashboardTileId } from '../components/LpuTileIcon';

interface DemoModuleContent {
  id: DashboardTileId;
  title: string;
  badge?: string;
  summary: string;
  rows: Array<{ label: string; value: string }>;
}

const DEMO_MODULES: Record<string, DemoModuleContent> = {
  announce: {
    id: 'announce',
    title: 'Announce',
    badge: '2',
    summary: 'Sample campus announcements (demonstration preview).',
    rows: [
      { label: 'Notice 1 (Demo)', value: 'Late-night hostel gate entry via Gate 2 after 11:00 PM.' },
      { label: 'Notice 2 (Demo)', value: '2 A.M. SafeLink prototype active in BH-6 Wing B.' },
    ],
  },
  'edu-revolution': {
    id: 'edu-revolution',
    title: 'Edu Revolution',
    summary: 'Sample academic initiative tracker (local demo placeholder).',
    rows: [
      { label: 'Active Track (Demo)', value: 'Project-Based Learning & Design Thinking (INT335)' },
      { label: 'Status', value: 'Demonstration view — no live ERP link' },
    ],
  },
  'fee-statement': {
    id: 'fee-statement',
    title: 'Fee Statement',
    summary: 'Sample fee reminder preview (SafeLink does not access real fee records).',
    rows: [
      { label: 'Sample Notice', value: 'Last Date to Clear Next Term Fee: 31st December 2026.' },
      { label: 'Account Sync', value: 'Not connected to university finance systems' },
    ],
  },
  attendance: {
    id: 'attendance',
    title: 'Attendance',
    badge: '90 %',
    summary: 'Sample attendance summary (demonstration placeholder only).',
    rows: [
      { label: 'INT335 (Demo)', value: '92% — Design Thinking' },
      { label: 'MTH401 (Demo)', value: '88% — Applied Mathematics' },
    ],
  },
  assignment: {
    id: 'assignment',
    title: 'Assignment',
    badge: '18',
    summary: 'Sample coursework list (demonstration placeholder only).',
    rows: [
      { label: 'CP7.1 Portfolio (Demo)', value: '2 A.M. SafeLink Consolidated Report' },
      { label: 'Status', value: 'Local demo preview' },
    ],
  },
  results: {
    id: 'results',
    title: 'Results',
    badge: '8.91',
    summary: 'Sample grade preview (demonstration placeholder only).',
    rows: [
      { label: 'Sample TGPA', value: '8.91 (Placeholder figure from reference UI)' },
      { label: 'Data Source', value: 'Static demo view' },
    ],
  },
  exams: {
    id: 'exams',
    title: 'Exams',
    badge: '10',
    summary: 'Sample exam schedule preview (demonstration placeholder only).',
    rows: [
      { label: 'Next Demo Slot', value: 'Block 28 — Room 506 (Sample)' },
      { label: 'Data Source', value: 'Static demo view' },
    ],
  },
  'rms-status': {
    id: 'rms-status',
    title: 'RMS Status',
    summary: 'Sample relationship management status (demonstration placeholder only).',
    rows: [
      { label: 'Ticket Preview', value: 'Hostel & campus queries handled in demo mode' },
      { label: 'For Urgent Help', value: 'Use 2 A.M. SafeLink instead of RMS at night' },
    ],
  },
  'practical-feedback': {
    id: 'practical-feedback',
    title: 'Practical Feedback',
    summary: 'Sample lab feedback placeholder.',
    rows: [
      { label: 'Lab Course (Demo)', value: 'INT335 Prototyping Walkthrough' },
      { label: 'Status', value: 'Demonstration placeholder' },
    ],
  },
  'view-marks': {
    id: 'view-marks',
    title: 'View Marks',
    summary: 'Sample continuous assessment preview.',
    rows: [
      { label: 'MTH401 (Demo)', value: 'Sample score card' },
      { label: 'Data Source', value: 'Static demo view' },
    ],
  },
  'make-up-adjustment': {
    id: 'make-up-adjustment',
    title: 'Make Up Adjustment',
    summary: 'Sample class adjustment placeholder.',
    rows: [
      { label: 'Adjustments (Demo)', value: 'No scheduled make-up classes in demo' },
    ],
  },
  'mess-food-scanner': {
    id: 'mess-food-scanner',
    title: 'Mess Food Scanner',
    summary: 'Sample hostel dining scanner placeholder.',
    rows: [
      { label: 'Hostel Mess (Demo)', value: 'BH-6 Dining Hall — Sample view' },
    ],
  },
  'time-table': {
    id: 'time-table',
    title: 'Time table',
    summary: 'Sample weekly class timetable placeholder.',
    rows: [
      { label: '11:00–11:50 AM', value: 'MTH401 • 28-506 (Demo)' },
      { label: '12:40–01:30 PM', value: 'INT335 • 28-407A (Demo)' },
    ],
  },
};

export function DemoCampusModulePage() {
  const { slug = 'announce' } = useParams<{ slug: string }>();
  const mod = DEMO_MODULES[slug] || DEMO_MODULES.announce;

  return (
    <div className="px-4 py-5 space-y-4">
      <div className="flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#262626] hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Dashboard
        </Link>
        <Link
          to="/safelink"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#E53935] px-3 py-2 text-xs font-bold text-white"
        >
          <Siren className="h-3.5 w-3.5" aria-hidden="true" />
          Open SafeLink
        </Link>
      </div>

      <div className="rounded-2xl border border-[#EDE6D6] bg-[#FFFBEF] p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-[#EDE6D6] bg-white p-2">
            <LpuTileIcon id={mod.id} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-[#262626]">{mod.title}</h2>
              {mod.badge && (
                <span
                  className="rounded-md px-2 py-0.5 text-[11px] font-bold text-[#262626]"
                  style={{
                    background: 'linear-gradient(110deg, #F47F7F 0%, #FFB18B 55%, #FFD76D 100%)',
                  }}
                >
                  {mod.badge}
                </span>
              )}
            </div>
            <p className="text-xs text-[#666666]">{mod.summary}</p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] text-amber-950 flex items-start gap-2">
          <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#C79A55]" aria-hidden="true" />
          <span>
            <strong>Local Demonstration Page:</strong> This campus tile is a placeholder preview inspired by the LPU Touch menu. It does not connect to official LPU ERP or student academic/fee records.
          </span>
        </div>

        <div className="mt-4 space-y-2">
          {mod.rows.map((row) => (
            <div
              key={row.label}
              className="rounded-xl border border-[#EDE6D6] bg-white px-3.5 py-2.5 text-xs"
            >
              <div className="font-bold text-[#262626]">{row.label}</div>
              <div className="mt-0.5 text-[#666666]">{row.value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
