import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Siren, Save, CheckCircle2, FileText } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { CATEGORY_META, type HostelRoom, type Incident } from '../types';

export function StudentPortalPage() {
  const { user, updateProfile } = useAuth();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [rooms, setRooms] = useState<HostelRoom[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState(user?.name || '');
  const [hostelBlock, setHostelBlock] = useState(user?.hostelBlock || 'BH-6');
  const [roomPreference, setRoomPreference] = useState(user?.roomPreference || 'SL-BH6-B-214');
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      apiRequest<{ incidents: Incident[] }>('/api/auth/my-incidents'),
      apiRequest<{ rooms: HostelRoom[] }>('/api/rooms'),
    ])
      .then(([incRes, roomRes]) => {
        setIncidents(incRes.incidents);
        setRooms(roomRes.rooms);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveMsg(null);
    setErrorMsg(null);
    try {
      await updateProfile({
        name: name.trim(),
        hostelBlock: hostelBlock.trim() || null,
        roomPreference: roomPreference || null,
      });
      setSaveMsg('Room preferences updated.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Student Portal</h1>
          <p className="text-sm text-slate-600">
            Manage your hostel room preference and review receipts from past simulated SOS sessions.
          </p>
        </div>
        <Link
          to="/safelink/emergency/select-problem"
          className="inline-flex items-center gap-2 rounded-xl bg-coral-600 px-4 py-2.5 text-sm font-bold text-white shadow hover:bg-coral-700"
        >
          <Siren className="h-4 w-4" aria-hidden="true" />
          Start Emergency Flow
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        {/* Profile & Room Preferences */}
        <form
          onSubmit={handleSaveProfile}
          className="md:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
        >
          <h2 className="text-base font-bold text-slate-900">Room &amp; Profile Settings</h2>
          <div>
            <label htmlFor="sp-name" className="block text-xs font-semibold text-slate-700">
              Name
            </label>
            <input
              id="sp-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="sp-block" className="block text-xs font-semibold text-slate-700">
              Hostel Block
            </label>
            <input
              id="sp-block"
              type="text"
              value={hostelBlock}
              onChange={(e) => setHostelBlock(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="sp-room" className="block text-xs font-semibold text-slate-700">
              Default Hostel Room
            </label>
            <select
              id="sp-room"
              value={roomPreference}
              onChange={(e) => setRoomPreference(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {rooms.map((r) => (
                <option key={r.qrToken} value={r.qrToken}>
                  {r.blockCode} • Wing {r.wing} • Rm {r.roomNumber}
                </option>
              ))}
            </select>
          </div>

          {saveMsg && (
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              {saveMsg}
            </div>
          )}
          {errorMsg && <div className="text-xs font-semibold text-red-700">{errorMsg}</div>}

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-night-950 px-4 py-2 text-xs font-bold text-white hover:bg-night-800 disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              {saving ? 'Saving…' : 'Save Preferences'}
            </button>
          </div>
        </form>

        {/* Personal Incident History */}
        <section className="md:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-slate-700" aria-hidden="true" />
            <h2 className="text-base font-bold text-slate-900">
              My Recorded Simulated Incidents
            </h2>
          </div>

          {loading ? (
            <p className="mt-4 text-sm text-slate-500">Loading your records…</p>
          ) : incidents.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
              No signed-in SOS records yet. Triggers initiated while signed in appear here with their single-entry receipt.
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {incidents.map((inc) => (
                <div
                  key={inc.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">
                      {inc.receiptNumber || inc.publicRef} — {CATEGORY_META[inc.category].label}
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                      {inc.status} {inc.isSimulation ? '• Simulation' : ''}
                    </span>
                  </div>
                  <div className="mt-1 text-slate-600">
                    {inc.room.blockCode} • Wing {inc.room.wing} • Rm {inc.room.roomNumber} •{' '}
                    {inc.room.routeText}
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                    <span>{new Date(inc.createdAt).toLocaleString()}</span>
                    <Link
                      to="/safelink/incidents"
                      className="font-semibold text-night-900 underline"
                    >
                      Open in My Incidents
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
