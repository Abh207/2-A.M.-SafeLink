import { useState } from 'react';
import { Check, Megaphone } from 'lucide-react';
import { SafeLinkSubpageShell } from '../../components/SafeLinkSubpageShell';
import { useSafeLink, type SafeLinkAnnouncement } from '../../context/SafeLinkContext';

const CATEGORIES: Array<'All' | SafeLinkAnnouncement['category']> = [
  'All',
  'Night Gates',
  'Medical & Pharmacy',
  'Floor Kits',
  'Safety Drills',
];

export function AnnouncementsSubpage() {
  const { announcements, settings, toggleAnnouncementRead } = useSafeLink();
  const dark = settings.lowGlareDark;

  const [filter, setFilter] = useState<'All' | SafeLinkAnnouncement['category']>('All');

  const visible =
    filter === 'All'
      ? announcements
      : announcements.filter((a) => a.category === filter);

  return (
    <SafeLinkSubpageShell
      title="Announcements"
      subtitle="Campus night safety notices, gate hours & floor kit updates"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                filter === cat
                  ? 'bg-[#111315] text-white'
                  : dark
                    ? 'border border-[#2C3238] bg-[#1B1F23] text-slate-300'
                    : 'border border-[#E2E8E5] bg-white text-[#111315]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {visible.map((ann) => (
            <article
              key={ann.id}
              className={`rounded-2xl border p-4 ${
                dark
                  ? 'border-[#2C3238] bg-[#1B1F23]'
                  : 'border-[#E2E8E5] bg-white shadow-[0_2px_10px_rgba(17,19,21,0.04)]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[10px] font-bold text-[#15803D]">
                  <Megaphone className="h-3 w-3" />
                  {ann.category}
                </span>
                <div className="flex items-center gap-2">
                  <span className={`text-[11px] ${dark ? 'text-slate-400' : 'text-[#525860]'}`}>
                    {ann.timestamp}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleAnnouncementRead(ann.id)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-bold ${
                      ann.read
                        ? 'border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D]'
                        : 'border-red-300 bg-red-50 text-[#DC2626]'
                    }`}
                  >
                    <Check className="h-3 w-3" />
                    {ann.read ? 'Read' : 'Unread'}
                  </button>
                </div>
              </div>
              <h2 className="mt-2 text-sm font-bold">{ann.title}</h2>
              <p className={`mt-1 text-xs leading-relaxed ${dark ? 'text-slate-300' : 'text-[#525860]'}`}>
                {ann.body}
              </p>
            </article>
          ))}
        </div>
      </div>
    </SafeLinkSubpageShell>
  );
}
