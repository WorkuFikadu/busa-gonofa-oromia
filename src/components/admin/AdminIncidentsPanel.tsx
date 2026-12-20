import React, { useState, useMemo } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { clustersData, getClusterById } from '../../data/clustersData';
import { runLocalTriageCopilot } from '../../services/triageCopilot';
import { IncidentReport, IncidentStatus, ClusterId } from '../../types';
import { INCIDENT_STATUS_BADGE_MAP, hasPermission } from './adminConfig';
import {
  Search,
  Sparkles,
  Eye,
  X,
  Phone,
  MapPin,
  Users,
  CheckCircle2,
  Truck,
  ShieldAlert,
  WifiOff,
  Save,
} from 'lucide-react';

interface AdminIncidentsPanelProps {
  clusterFilter: ClusterId | 'all';
}

const SEVERITY_BADGE_MAP: Record<IncidentReport['severity'], string> = {
  low: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  medium: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  high: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  critical: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

const AdminIncidentsPanel: React.FC<AdminIncidentsPanelProps> = ({ clusterFilter }) => {
  const { incidents, updateIncidentStatus, dispatchIncidentResources, warehouseHubs, currentUser } = useAppState();
  const { getLocalized } = useLanguage();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<IncidentStatus | 'all'>('all');
  const [localClusterFilter, setLocalClusterFilter] = useState<ClusterId | 'all'>(clusterFilter);
  const [selectedIncident, setSelectedIncident] = useState<IncidentReport | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState<IncidentStatus>('pending');

  const canDispatch = hasPermission(currentUser?.role, 'dispatch_incidents');

  const activeCluster = clusterFilter !== 'all' ? clusterFilter : localClusterFilter;

  const filteredIncidents = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return incidents.filter((inc) => {
      if (activeCluster !== 'all' && inc.clusterId !== activeCluster) return false;
      if (statusFilter !== 'all' && inc.status !== statusFilter) return false;
      if (!query) return true;
      return (
        inc.ticketNumber.toLowerCase().includes(query) ||
        inc.woreda.toLowerCase().includes(query) ||
        inc.kebele.toLowerCase().includes(query) ||
        inc.legacy_zone_id.toLowerCase().includes(query) ||
        inc.reporterName.toLowerCase().includes(query)
      );
    });
  }, [incidents, activeCluster, statusFilter, searchTerm]);

  const countsByStatus = useMemo(() => {
    const base = { pending: 0, verified: 0, dispatched: 0, resolved: 0 };
    incidents.forEach((inc) => {
      if (activeCluster !== 'all' && inc.clusterId !== activeCluster) return;
      base[inc.status] += 1;
    });
    return base;
  }, [incidents, activeCluster]);

  const openInspector = (inc: IncidentReport) => {
    setSelectedIncident(inc);
    setNotesDraft(inc.statusNotes || '');
    setStatusDraft(inc.status);
  };

  const handleSaveInspection = (targetStatus?: IncidentStatus, overrideNote?: string) => {
    if (!selectedIncident || !canDispatch) return;
    const nextStatus = targetStatus || statusDraft;
    const finalNote = (overrideNote ?? notesDraft).trim() || `Updated by ${currentUser?.fullName || 'Command Admin'}`;
    updateIncidentStatus(selectedIncident.id, nextStatus, finalNote);
    setSelectedIncident(null);
  };

  return (
    <div className="space-y-5">
      {/* Status Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {(
          [
            { key: 'pending', label: 'Pending Triage', accent: 'border-l-amber-500 text-amber-600' },
            { key: 'verified', label: 'Verified Reports', accent: 'border-l-blue-500 text-blue-600' },
            { key: 'dispatched', label: 'Convoys Dispatched', accent: 'border-l-purple-600 text-gadaa-purple dark:text-regPurple-300' },
            { key: 'resolved', label: 'Resolved Cases', accent: 'border-l-emerald-600 text-gadaa-green' },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setStatusFilter((prev) => (prev === item.key ? 'all' : item.key))}
            className={`glass-card rounded-xl border border-slate-200 dark:border-slate-700 border-l-4 ${item.accent} p-3.5 text-left transition-all ${
              statusFilter === item.key ? 'ring-2 ring-gadaa-purple/40' : ''
            }`}
          >
            <div className="text-2xl font-black">{countsByStatus[item.key]}</div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">{item.label}</div>
          </button>
        ))}
      </div>

      {/* Filter Toolbar */}
      <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search ticket, Aanaa, Kebele, legacy_zone_id, or reporter..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {clusterFilter === 'all' && (
            <select
              value={localClusterFilter}
              onChange={(e) => setLocalClusterFilter(e.target.value as ClusterId | 'all')}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
            >
              <option value="all">All 6 Clusters</option>
              {clustersData.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} · {getLocalized(c.shortName)}
                </option>
              ))}
            </select>
          )}

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as IncidentStatus | 'all')}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="dispatched">Dispatched</option>
            <option value="resolved">Resolved</option>
          </select>

          {!canDispatch && (
            <span className="text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
              Read-Only Clearance ({currentUser?.role})
            </span>
          )}
        </div>
      </div>

      {/* Incidents Table */}
      <div className="glass-card overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/80 text-xs uppercase text-slate-600 dark:text-slate-400">
            <tr>
              {[
                'Ticket',
                'Cluster / Legacy Zone',
                'Aanaa & Kebele',
                'Category & Severity',
                'People',
                'AI Triage Copilot',
                'Status',
                'Actions',
              ].map((h) => (
                <th key={h} className="text-left px-4 py-3 font-bold whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredIncidents.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-10 text-center text-xs text-slate-500">
                  No field incidents match the current filter criteria.
                </td>
              </tr>
            ) : (
              filteredIncidents.map((inc) => {
                const cl = getClusterById(inc.clusterId);
                const copilot = runLocalTriageCopilot({
                  description: inc.description,
                  category: inc.category,
                  affectedPeople: inc.affectedPeopleEstimated,
                  clusterId: inc.clusterId,
                  woreda: inc.woreda,
                  availableHubs: warehouseHubs,
                });
                return (
                  <tr key={inc.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-mono font-bold text-gadaa-green text-xs">{inc.ticketNumber}</div>
                      {inc.syncedFromOffline && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-600 mt-0.5">
                          <WifiOff className="w-3 h-3" /> Offline Sync
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-black text-gadaa-purple dark:text-regPurple-300 block">
                        {cl.code} · {cl.shortName.en}
                      </span>
                      <code className="text-[11px] text-slate-500">{inc.legacy_zone_id}</code>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div className="font-bold text-slate-800 dark:text-white">{inc.woreda}</div>
                      <div className="text-slate-500">{inc.kebele}</div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div className="font-semibold capitalize text-slate-700 dark:text-slate-200">
                        {inc.category.replace('_', ' ')}
                      </div>
                      <span
                        className={`inline-block mt-1 text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                          SEVERITY_BADGE_MAP[inc.severity]
                        }`}
                      >
                        {inc.severity}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-800 dark:text-white text-xs">
                      {inc.affectedPeopleEstimated.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div className="flex items-center gap-1 font-bold text-gadaa-purple dark:text-regPurple-300">
                        <Sparkles className="w-3 h-3 text-gadaa-gold" />
                        <span>Risk {copilot.riskScore}/100</span>
                      </div>
                      <div className="text-[11px] text-slate-500 whitespace-nowrap">
                        {copilot.dispatchPlan.grainQuintals} Qtl · {copilot.dispatchPlan.waterTankers} Tankers
                      </div>
                      {copilot.stockWarning && (
                        <div className="text-[10px] text-amber-600 font-semibold max-w-[190px] truncate" title={copilot.stockWarning}>
                          ⚠ {copilot.stockWarning}
                        </div>
                      )}
                      {canDispatch && inc.status !== 'dispatched' && inc.status !== 'resolved' && (
                        <button
                          type="button"
                          onClick={() =>
                            dispatchIncidentResources(
                              inc.id,
                              {
                                hubId: copilot.assignedHubId,
                                grainQuintals: copilot.dispatchPlan.grainQuintals,
                                waterTankers: copilot.dispatchPlan.waterTankers,
                                medicalKits: copilot.dispatchPlan.medicalKits,
                                shelterKits: copilot.dispatchPlan.shelterKits,
                              },
                              copilot.rationale.en
                            )
                          }
                          className="mt-1 px-2.5 py-0.5 rounded-lg bg-gadaa-green text-white text-[10px] font-bold hover:bg-gadaa-greenDark transition-colors"
                        >
                          AI Dispatch ({copilot.etaHours}h)
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-full capitalize ${
                          INCIDENT_STATUS_BADGE_MAP[inc.status]
                        }`}
                      >
                        {inc.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openInspector(inc)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-gadaa-purple hover:text-white text-xs font-bold transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" /> Inspect
                        </button>
                        <select
                          disabled={!canDispatch}
                          value={inc.status}
                          onChange={(e) => {
                            const newStatus = e.target.value as IncidentReport['status'];
                            updateIncidentStatus(
                              inc.id,
                              newStatus,
                              `Status updated to ${newStatus} by ${currentUser?.fullName || 'Admin'}`
                            );
                          }}
                          className="text-xs px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-50"
                        >
                          {(['pending', 'verified', 'dispatched', 'resolved'] as IncidentStatus[]).map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Incident Detail & Dispatch Drawer Modal */}
      {selectedIncident && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setSelectedIncident(null)}
        >
          <div
            className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-700 max-w-2xl w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-black px-2.5 py-1 rounded-lg bg-gadaa-green/10 text-gadaa-green">
                    {selectedIncident.ticketNumber}
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full capitalize ${
                      INCIDENT_STATUS_BADGE_MAP[selectedIncident.status]
                    }`}
                  >
                    {selectedIncident.status}
                  </span>
                </div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white mt-2">
                  {selectedIncident.woreda} · {selectedIncident.kebele}
                </h3>
                <p className="text-xs text-slate-500">
                  {getClusterById(selectedIncident.clusterId).code} · legacy_zone_id: {selectedIncident.legacy_zone_id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedIncident(null)}
                className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-slate-50 dark:bg-slate-800/70 rounded-xl p-3">
                <div className="text-slate-400 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" /> Affected Population
                </div>
                <div className="font-black text-base text-slate-900 dark:text-white mt-1">
                  {selectedIncident.affectedPeopleEstimated.toLocaleString()}
                </div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800/70 rounded-xl p-3">
                <div className="text-slate-400 flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5" /> Field Reporter
                </div>
                <div className="font-bold text-slate-900 dark:text-white mt-1">{selectedIncident.reporterName}</div>
                <div className="text-slate-500">{selectedIncident.reporterPhone}</div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800/70 rounded-xl p-3">
                <div className="text-slate-400 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> Specific Site & GPS
                </div>
                <div className="font-semibold text-slate-800 dark:text-slate-200 mt-1">
                  {selectedIncident.specificLocation || selectedIncident.woreda}
                </div>
                {selectedIncident.coordinates && (
                  <div className="text-[11px] font-mono text-gadaa-green mt-0.5">
                    GPS: {selectedIncident.coordinates.lat}, {selectedIncident.coordinates.lng}
                  </div>
                )}
              </div>
            </div>

            {selectedIncident.photoUrl && (
              <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                <img
                  src={selectedIncident.photoUrl}
                  alt={`Field evidence for ${selectedIncident.ticketNumber}`}
                  className="w-full max-h-56 object-cover"
                />
                <div className="px-3 py-1.5 text-[11px] text-slate-500">
                  Attached Field Evidence Photo (2G Compressed)
                </div>
              </div>
            )}

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Field Description</h4>
              <p className="text-sm text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3.5 leading-relaxed">
                {selectedIncident.description}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {selectedIncident.urgentNeeds.map((need) => (
                  <span
                    key={need}
                    className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900"
                  >
                    {need}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Update Incident Status
                  </label>
                  <select
                    disabled={!canDispatch}
                    value={statusDraft}
                    onChange={(e) => setStatusDraft(e.target.value as IncidentStatus)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold"
                  >
                    {(['pending', 'verified', 'dispatched', 'resolved'] as IncidentStatus[]).map((s) => (
                      <option key={s} value={s}>
                        {s.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end gap-2">
                  <button
                    type="button"
                    disabled={!canDispatch}
                    onClick={() => handleSaveInspection('verified')}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-bold"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verify
                  </button>
                  <button
                    type="button"
                    disabled={!canDispatch}
                    onClick={() => handleSaveInspection('dispatched')}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-gadaa-green hover:bg-gadaa-greenDark disabled:opacity-40 text-white text-xs font-bold"
                  >
                    <Truck className="w-3.5 h-3.5" /> Dispatch
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Command Action / Convoy Dispatch Notes
                </label>
                <textarea
                  disabled={!canDispatch}
                  rows={2}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Enter convoy dispatch order, assigned hub, or resolution notes..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs resize-none"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedIncident(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold"
                >
                  Close
                </button>
                {canDispatch ? (
                  <button
                    type="button"
                    onClick={() => handleSaveInspection()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gadaa-purple hover:bg-purple-800 text-white text-xs font-bold shadow"
                  >
                    <Save className="w-3.5 h-3.5" /> Save Triage Decision
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-900/20 text-amber-700 text-xs font-bold">
                    <ShieldAlert className="w-3.5 h-3.5" /> Auditor Read-Only Mode
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminIncidentsPanel;
