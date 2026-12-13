import { useCallback, useEffect, useState } from 'react';
import {
  RefreshCw,
  Search,
  ShieldCheck,
  CheckCircle2,
  MapPin,
  Clock,
  PackageCheck,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import {
  CATEGORY_META,
  type FirstAidKit,
  type Incident,
  type IncidentStatus,
} from '../types';

const STATUS_BADGE: Record<IncidentStatus, string> = {
  CREATED: 'bg-slate-100 text-slate-700',
  SUBMITTED: 'bg-red-100 text-red-800',
  ACKNOWLEDGED: 'bg-amber-100 text-amber-800',
  RESPONDER_ASSIGNED: 'bg-amber-100 text-amber-900',
  EN_ROUTE: 'bg-blue-100 text-blue-800',
  ARRIVED: 'bg-emerald-100 text-emerald-800',
  HANDED_OVER: 'bg-emerald-100 text-emerald-900',
  CLOSED: 'bg-slate-200 text-slate-800',
};

export function ResponderPortalPage() {
  const { user } = useAuth();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [kits, setKits] = useState<FirstAidKit[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'ALL') params.set('status', statusFilter);
      if (categoryFilter !== 'ALL') params.set('category', categoryFilter);
      if (searchQuery.trim()) params.set('q', searchQuery.trim());

      const [incRes, kitRes] = await Promise.all([
        apiRequest<{ incidents: Incident[] }>(`/api/responder/incidents?${params.toString()}`),
        apiRequest<{ kits: FirstAidKit[] }>('/api/responder/kits'),
      ]);
      setIncidents(incRes.incidents);
      setKits(kitRes.kits);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to fetch responder queue');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter, searchQuery]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleTransition = async (incidentId: string, nextStatus: IncidentStatus) => {
    setBusyId(incidentId);
    setFeedback(null);
    try {
      await apiRequest(`/api/responder/incidents/${incidentId}/transition`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: nextStatus,
          assignToSelf: true,
          note: `${user?.name || 'Responder'} marked ${nextStatus}`,
        }),
      });
      setFeedback(`Updated incident status to ${nextStatus}.`);
      await loadData();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Status update failed');
    } finally {
      setBusyId(null);
    }
  };

  const handleVerifyKit = async (kitId: string, sealStatus: 'SEAL_VERIFIED' | 'NEEDS_RESTOCK') => {
    setBusyId(kitId);
    try {
      await apiRequest(`/api/responder/kits/${kitId}/verify`, {
        method: 'PATCH',
        body: JSON.stringify({ sealStatus }),
      });
      setFeedback(`Updated kit seal status to ${sealStatus}.`);
      await loadData();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Kit update failed');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Authorized Responder Desk • {user?.responderTitle || user?.role}
          </span>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Night Guard, Warden &amp; Uni-Health Dispatch Queue
          </h1>
          <p className="text-sm text-slate-600">
            Simulated incoming SOS alerts with locked block, wing, room, gate, and staircase routing.
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadData()}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Refresh Queue
        </button>
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900">
          {feedback}
        </div>
      )}

      {/* Search & Filters */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search incidents by reference, receipt, block, or room"
            placeholder="Search room (e.g. 214), block, #SL-204, or INC ref…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          aria-label="Filter by incident status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="ALL">All Statuses</option>
          <option value="SUBMITTED">Submitted</option>
          <option value="ACKNOWLEDGED">Acknowledged</option>
          <option value="EN_ROUTE">En Route</option>
          <option value="ARRIVED">Arrived</option>
          <option value="CLOSED">Closed</option>
        </select>
        <select
          aria-label="Filter by emergency category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="ALL">All Categories</option>
          <option value="FEVER_DIZZINESS">High Fever / Dizziness</option>
          <option value="PAIN_INJURY">Severe Pain / Injury</option>
          <option value="SECURITY_THREAT">Safety / Security Threat</option>
          <option value="ACUTE_DISTRESS">Acute Distress / Other Help</option>
        </select>
      </div>

      {/* Incident List */}
      <div className="space-y-3">
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading incoming simulated alerts…
          </div>
        ) : incidents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No matching emergency incidents found.
          </div>
        ) : (
          incidents.map((inc) => (
            <div
              key={inc.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-500">
                      {inc.publicRef}
                    </span>
                    {inc.receiptNumber && (
                      <span className="rounded-md bg-night-900 px-2 py-0.5 font-mono text-xs font-bold text-amberwarm-400">
                        {inc.receiptNumber}
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${STATUS_BADGE[inc.status]}`}
                    >
                      {inc.status}
                    </span>
                    <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-bold text-coral-700">
                      {inc.severity}
                    </span>
                    {inc.isSimulation && (
                      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                        Simulation Only
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2 text-base font-bold text-slate-900">
                    {CATEGORY_META[inc.category].label} — {inc.room.blockCode}, Wing {inc.room.wing}, Room{' '}
                    {inc.room.roomNumber}
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      {inc.room.routeText}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {new Date(inc.createdAt).toLocaleString()}
                    </span>
                    <span>Assigned: {inc.assignedResponderName}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                {inc.status !== 'CLOSED' && (
                  <div className="flex flex-wrap gap-2">
                    {inc.status === 'SUBMITTED' && (
                      <button
                        type="button"
                        disabled={busyId === inc.id}
                        onClick={() => handleTransition(inc.id, 'ACKNOWLEDGED')}
                        className="rounded-xl bg-amber-500 px-3 py-2 text-xs font-bold text-night-950 hover:bg-amber-400"
                      >
                        Acknowledge &amp; Claim
                      </button>
                    )}
                    {(inc.status === 'SUBMITTED' ||
                      inc.status === 'ACKNOWLEDGED' ||
                      inc.status === 'RESPONDER_ASSIGNED') && (
                      <button
                        type="button"
                        disabled={busyId === inc.id}
                        onClick={() => handleTransition(inc.id, 'EN_ROUTE')}
                        className="rounded-xl bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-700"
                      >
                        Mark En Route
                      </button>
                    )}
                    {inc.status !== 'ARRIVED' && (
                      <button
                        type="button"
                        disabled={busyId === inc.id}
                        onClick={() => handleTransition(inc.id, 'ARRIVED')}
                        className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        Mark Arrived
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busyId === inc.id}
                      onClick={() => handleTransition(inc.id, 'CLOSED')}
                      className="rounded-xl bg-night-950 px-3 py-2 text-xs font-bold text-white hover:bg-night-800"
                    >
                      Close &amp; Issue Receipt
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Floor First-Aid Kits Seal Audit Section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <PackageCheck className="h-5 w-5 text-emerald-700" aria-hidden="true" />
          <h2 className="text-base font-bold text-slate-900">
            Floor First-Aid Kit Seal Verification
          </h2>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {kits.map((kit) => (
            <div key={kit.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">
                  {kit.blockCode} • Floor {kit.floor} • Wing {kit.wing}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    kit.sealStatus === 'SEAL_VERIFIED'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  <CheckCircle2 className="h-3 w-3" />
                  {kit.sealStatus}
                </span>
              </div>
              <p className="mt-1 text-slate-600">{kit.directions}</p>
              <p className="mt-1 text-[11px] text-slate-500">
                Verified by {kit.verifiedBy} at {new Date(kit.lastVerifiedAt).toLocaleTimeString()}
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  disabled={busyId === kit.id}
                  onClick={() => handleVerifyKit(kit.id, 'SEAL_VERIFIED')}
                  className="flex-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 font-bold text-white hover:bg-emerald-700"
                >
                  Verify Seal
                </button>
                <button
                  type="button"
                  disabled={busyId === kit.id}
                  onClick={() => handleVerifyKit(kit.id, 'NEEDS_RESTOCK')}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Flag Restock
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
