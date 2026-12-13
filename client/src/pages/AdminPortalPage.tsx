import React, { useCallback, useEffect, useState } from 'react';
import { PhoneCall, Plus, ScrollText, Trash2, Users, Building2 } from 'lucide-react';
import { apiRequest } from '../lib/api';
import type { EmergencyContact, HostelRoom, UserRole } from '../types';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  responderTitle: string | null;
  hostelBlock: string | null;
}

interface AuditEntry {
  id: string;
  actorEmail: string | null;
  action: string;
  targetType: string;
  targetId: string | null;
  detailsJson: string | null;
  createdAt: string;
}

export function AdminPortalPage() {
  const [rooms, setRooms] = useState<HostelRoom[]>([]);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [logs, setLogs] = useState<AuditEntry[]>([]);
  const [tab, setTab] = useState<'rooms' | 'contacts' | 'users' | 'audit'>('rooms');
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Add Room Form
  const [newRoom, setNewRoom] = useState({
    blockCode: 'BH-6',
    blockName: 'Boys Hostel 6',
    wing: 'B',
    floor: 2,
    roomNumber: '',
    nightGate: 'Gate 2',
    staircase: 'Staircase B',
    entranceSide: 'East Entrance',
  });

  // Add Contact Form
  const [newContact, setNewContact] = useState({
    name: '',
    role: 'NIGHT_GUARD',
    phoneNumber: '',
    hostelBlock: 'BH-6',
    isPrimaryOffline: false,
    isVerified: false,
    isSimulationOnly: true,
  });

  const loadAll = useCallback(async () => {
    try {
      const [rRes, cRes, uRes, lRes] = await Promise.all([
        apiRequest<{ rooms: HostelRoom[] }>('/api/admin/rooms'),
        apiRequest<{ contacts: EmergencyContact[] }>('/api/admin/contacts'),
        apiRequest<{ users: AdminUser[] }>('/api/admin/users'),
        apiRequest<{ logs: AuditEntry[] }>('/api/admin/audit-logs'),
      ]);
      setRooms(rRes.rooms);
      setContacts(cRes.contacts);
      setUsers(uRes.users);
      setLogs(lRes.logs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin data');
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setError(null);
    try {
      await apiRequest('/api/admin/rooms', {
        method: 'POST',
        body: JSON.stringify(newRoom),
      });
      setNewRoom((prev) => ({ ...prev, roomNumber: '' }));
      setNotice('Hostel room registered.');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add room');
    }
  };

  const handleDeleteRoom = async (roomId: string) => {
    if (!window.confirm('Delete or archive this room?')) return;
    try {
      await apiRequest(`/api/admin/rooms/${roomId}`, { method: 'DELETE' });
      setNotice('Room removed or archived.');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Room delete failed');
    }
  };

  const handleCreateContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setError(null);
    try {
      await apiRequest('/api/admin/contacts', {
        method: 'POST',
        body: JSON.stringify(newContact),
      });
      setNewContact({
        name: '',
        role: 'NIGHT_GUARD',
        phoneNumber: '',
        hostelBlock: 'BH-6',
        isPrimaryOffline: false,
        isVerified: false,
        isSimulationOnly: true,
      });
      setNotice('Emergency contact saved.');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create contact');
    }
  };

  const handleDeleteContact = async (id: string) => {
    if (!window.confirm('Remove this emergency contact?')) return;
    try {
      await apiRequest(`/api/admin/contacts/${id}`, { method: 'DELETE' });
      setNotice('Emergency contact deleted.');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const handleRoleChange = async (userId: string, role: UserRole) => {
    try {
      await apiRequest(`/api/admin/users/${userId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      });
      setNotice(`Updated user role to ${role}.`);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Role update failed');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">SafeLink Administrator Portal</h1>
        <p className="text-sm text-slate-600">
          Manage hostel rooms, verified vs. simulation contacts, responder roles, and audit events.
        </p>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900">
          {notice}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-900">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {(
          [
            { id: 'rooms', label: 'Hostel Rooms', icon: Building2 },
            { id: 'contacts', label: 'Emergency Contacts', icon: PhoneCall },
            { id: 'users', label: 'Responder & User Roles', icon: Users },
            { id: 'audit', label: 'Audit Logs', icon: ScrollText },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                tab === t.id
                  ? 'bg-night-950 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: ROOMS & QR */}
      {tab === 'rooms' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateRoom}
            className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3"
          >
            <h2 className="text-base font-bold text-slate-900">Register Hostel Room</h2>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="ar-block" className="text-xs font-semibold text-slate-700">
                  Block Code
                </label>
                <input
                  id="ar-block"
                  required
                  value={newRoom.blockCode}
                  onChange={(e) => setNewRoom({ ...newRoom, blockCode: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="ar-wing" className="text-xs font-semibold text-slate-700">
                  Wing
                </label>
                <input
                  id="ar-wing"
                  required
                  value={newRoom.wing}
                  onChange={(e) => setNewRoom({ ...newRoom, wing: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="ar-floor" className="text-xs font-semibold text-slate-700">
                  Floor
                </label>
                <input
                  id="ar-floor"
                  type="number"
                  required
                  value={newRoom.floor}
                  onChange={(e) => setNewRoom({ ...newRoom, floor: Number(e.target.value) })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="ar-room" className="text-xs font-semibold text-slate-700">
                  Room No.
                </label>
                <input
                  id="ar-room"
                  required
                  placeholder="e.g. 215"
                  value={newRoom.roomNumber}
                  onChange={(e) => setNewRoom({ ...newRoom, roomNumber: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                />
              </div>
            </div>
            <div>
              <label htmlFor="ar-gate" className="text-xs font-semibold text-slate-700">
                Open Night Gate
              </label>
              <input
                id="ar-gate"
                required
                value={newRoom.nightGate}
                onChange={(e) => setNewRoom({ ...newRoom, nightGate: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="ar-stair" className="text-xs font-semibold text-slate-700">
                  Staircase
                </label>
                <input
                  id="ar-stair"
                  required
                  value={newRoom.staircase}
                  onChange={(e) => setNewRoom({ ...newRoom, staircase: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="ar-side" className="text-xs font-semibold text-slate-700">
                  Entrance Side
                </label>
                <input
                  id="ar-side"
                  required
                  value={newRoom.entranceSide}
                  onChange={(e) => setNewRoom({ ...newRoom, entranceSide: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-night-950 py-2.5 text-xs font-bold text-white hover:bg-night-800"
            >
              <Plus className="h-4 w-4" />
              Create Room
            </button>
          </form>

          <div className="lg:col-span-8 space-y-3">
            {rooms.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm text-xs"
              >
                <div>
                  <div className="font-bold text-slate-900">
                    {r.blockCode} • Wing {r.wing} • Room {r.roomNumber}
                  </div>
                  <div className="text-emerald-700 font-semibold">{r.routeText}</div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleDeleteRoom(r.id)}
                    aria-label={`Delete room ${r.roomNumber}`}
                    className="rounded-lg border border-red-200 px-2.5 py-1.5 font-semibold text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: CONTACTS */}
      {tab === 'contacts' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateContact}
            className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3"
          >
            <h2 className="text-base font-bold text-slate-900">Configure Helpline Contact</h2>
            <div>
              <label htmlFor="ac-name" className="text-xs font-semibold text-slate-700">
                Contact Label
              </label>
              <input
                id="ac-name"
                required
                placeholder="e.g. Night Control Line"
                value={newContact.name}
                onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="ac-phone" className="text-xs font-semibold text-slate-700">
                Phone Number
              </label>
              <input
                id="ac-phone"
                required
                placeholder="+91-0000-000-299"
                value={newContact.phoneNumber}
                onChange={(e) => setNewContact({ ...newContact, phoneNumber: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="ac-role" className="text-xs font-semibold text-slate-700">
                Role
              </label>
              <select
                id="ac-role"
                value={newContact.role}
                onChange={(e) => setNewContact({ ...newContact, role: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
              >
                <option value="CONTROL_ROOM">CONTROL_ROOM</option>
                <option value="NIGHT_GUARD">NIGHT_GUARD</option>
                <option value="WARDEN">WARDEN</option>
                <option value="UNI_HEALTH">UNI_HEALTH</option>
              </select>
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={newContact.isPrimaryOffline}
                onChange={(e) =>
                  setNewContact({ ...newContact, isPrimaryOffline: e.target.checked })
                }
              />
              Set as Primary Offline Direct Call
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={newContact.isVerified}
                onChange={(e) => setNewContact({ ...newContact, isVerified: e.target.checked })}
              />
              Verified Official Campus Endpoint
            </label>
            <button
              type="submit"
              className="w-full rounded-xl bg-night-950 py-2.5 text-xs font-bold text-white hover:bg-night-800"
            >
              Add Contact
            </button>
          </form>

          <div className="lg:col-span-8 space-y-3">
            {contacts.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm text-xs"
              >
                <div>
                  <div className="font-bold text-slate-900">{c.name}</div>
                  <div className="font-mono text-slate-700">{c.phoneNumber}</div>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold">{c.role}</span>
                    {c.isPrimaryOffline && (
                      <span className="rounded bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800">
                        Primary Offline Fallback
                      </span>
                    )}
                    <span className="rounded bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
                      {c.isVerified ? 'Verified' : 'Simulation / Test Config'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteContact(c.id)}
                  aria-label={`Delete contact ${c.name}`}
                  className="rounded-lg border border-red-200 px-2.5 py-1.5 font-semibold text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: USERS & ROLES */}
      {tab === 'users' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-bold">Name</th>
                <th className="px-4 py-3 font-bold">Email</th>
                <th className="px-4 py-3 font-bold">Hostel / Title</th>
                <th className="px-4 py-3 font-bold">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-semibold text-slate-900">{u.name}</td>
                  <td className="px-4 py-3 font-mono text-slate-600">{u.email}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {u.responderTitle || u.hostelBlock || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      aria-label={`Role for ${u.email}`}
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold"
                    >
                      <option value="STUDENT">STUDENT</option>
                      <option value="RESPONDER">RESPONDER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 4: AUDIT LOGS */}
      {tab === 'audit' && (
        <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm text-xs">
          {logs.length === 0 ? (
            <p className="text-slate-500">No audit log events yet.</p>
          ) : (
            logs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2 last:border-b-0"
              >
                <div>
                  <span className="font-mono font-bold text-night-900">{log.action}</span>{' '}
                  <span className="text-slate-600">
                    ({log.targetType} {log.targetId || ''})
                  </span>
                  {log.actorEmail && (
                    <span className="ml-2 text-slate-500">by {log.actorEmail}</span>
                  )}
                </div>
                <span className="text-[11px] text-slate-400">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
