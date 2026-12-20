import React, { useMemo, useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { clustersData, getClusterById } from '../../data/clustersData';
import { BudgetCategory, ClusterId, ConvoyCheckpointStatus, ConvoyMission } from '../../types';
import { hasPermission } from './adminConfig';
import {
  Truck,
  Coins,
  CheckCircle2,
  Clock,
  ShieldCheck,
  MapPin,
  Phone,
  Users,
  ArrowRight,
  Plus,
  X,
  AlertTriangle,
  Wallet,
} from 'lucide-react';

const CHECKPOINT_STEPS: { id: ConvoyCheckpointStatus; label: string }[] = [
  { id: 'loading_at_hub', label: 'Loading at Hub' },
  { id: 'in_transit', label: 'In Transit' },
  { id: 'kebele_checkpoint', label: 'Kebele Gate' },
  { id: 'delivered', label: 'POD Delivered' },
];

const CHECKPOINT_BADGE: Record<ConvoyCheckpointStatus, string> = {
  loading_at_hub: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  in_transit: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  kebele_checkpoint: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
  delivered: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
};

const BUDGET_CATEGORIES: { id: BudgetCategory; label: string }[] = [
  { id: 'water_trucking', label: 'Water Tankers & Borehole Ops' },
  { id: 'food_procurement', label: 'Mana Kuusaa Grain & Rations' },
  { id: 'cash_grants', label: 'Kebele Household Cash Grants' },
  { id: 'medical_cmam', label: 'Medical & CMAM Nutrition' },
  { id: 'shelter_idp', label: 'IDP Shelter & WASH Kits' },
  { id: 'fuel_convoy', label: 'Convoy Fuel & Rapid Fleet' },
];

interface AdminFleetBudgetPanelProps {
  clusterFilter: ClusterId | 'all';
  mode: 'fleet' | 'budget';
}

const AdminFleetBudgetPanel: React.FC<AdminFleetBudgetPanelProps> = ({ clusterFilter, mode }) => {
  const {
    convoyMissions,
    dispatchConvoyMission,
    advanceConvoyCheckpoint,
    budgetAllocations,
    createBudgetAllocation,
    approveBudgetAllocation,
    incidents,
    warehouseHubs,
    volunteers,
    monetaryDonations,
    distributions,
    currentUser,
  } = useAppState();
  const { getLocalized } = useLanguage();

  const canDispatch = hasPermission(currentUser?.role, 'dispatch_incidents');
  const canConfirmPayments = hasPermission(currentUser?.role, 'confirm_payments');
  const canGadisaSignoff = hasPermission(currentUser?.role, 'gadisa_signoff');

  // Fleet & Convoy state
  const [statusFilter, setStatusFilter] = useState<'all' | ConvoyCheckpointStatus>('all');
  const [showNewConvoy, setShowNewConvoy] = useState(false);
  const [podModal, setPodModal] = useState<ConvoyMission | null>(null);
  const [podNotes, setPodNotes] = useState('');
  const [resolveLinked, setResolveLinked] = useState(true);

  const [convoyForm, setConvoyForm] = useState({
    incidentTicket: incidents.find((i) => i.status !== 'resolved')?.ticketNumber || '',
    fromHubId: warehouseHubs[5]?.id || warehouseHubs[0]?.id || 'hub-yabelo',
    clusterId: (clusterFilter === 'all' ? 'south_oromia' : clusterFilter) as ClusterId,
    destinationWoreda: 'Dillo',
    destinationKebele: 'Toma Gayo',
    vehiclePlate: 'OR-3-81822',
    driverName: '',
    driverPhone: '',
    waterTankers: '2',
    grainQtl: '120',
    medicalKits: '20',
    shelterKits: '15',
    etaHours: '6',
    assignedVolunteerIds: [] as string[],
  });

  // Budget allocation state
  const [budgetForm, setBudgetForm] = useState({
    clusterId: (clusterFilter === 'all' ? 'south_oromia' : clusterFilter) as ClusterId,
    incidentTicket: incidents[0]?.ticketNumber || '',
    category: 'water_trucking' as BudgetCategory,
    amountETB: '250000',
    purpose: '',
  });
  const [budgetMsg, setBudgetMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const scopedConvoys = useMemo(
    () =>
      convoyMissions.filter(
        (c) =>
          (clusterFilter === 'all' || c.clusterId === clusterFilter) &&
          (statusFilter === 'all' || c.checkpointStatus === statusFilter)
      ),
    [convoyMissions, clusterFilter, statusFilter]
  );

  const convoyKpis = useMemo(() => {
    const base = convoyMissions.filter((c) => clusterFilter === 'all' || c.clusterId === clusterFilter);
    return {
      total: base.length,
      loading: base.filter((c) => c.checkpointStatus === 'loading_at_hub').length,
      transit: base.filter((c) => c.checkpointStatus === 'in_transit' || c.checkpointStatus === 'kebele_checkpoint').length,
      delivered: base.filter((c) => c.checkpointStatus === 'delivered').length,
    };
  }, [convoyMissions, clusterFilter]);

  const scopedAllocations = useMemo(
    () =>
      budgetAllocations.filter((b) => clusterFilter === 'all' || b.clusterId === clusterFilter),
    [budgetAllocations, clusterFilter]
  );

  const clusterBudgetBalances = useMemo(() => {
    return clustersData
      .filter((c) => clusterFilter === 'all' || c.id === clusterFilter)
      .map((c) => {
        const gumaataPaid = monetaryDonations
          .filter((d) => d.clusterId === c.id && d.status === 'settled')
          .reduce((s, d) => s + d.amountETB, 0);
        const allocatedReleased = budgetAllocations
          .filter((b) => b.clusterId === c.id && b.status === 'released')
          .reduce((s, b) => s + b.amountETB, 0);
        const pendingApproval = budgetAllocations
          .filter((b) => b.clusterId === c.id && b.status !== 'released')
          .reduce((s, b) => s + b.amountETB, 0);
        const cashGrantsOut = distributions
          .filter((d) => d.clusterId === c.id && d.aidType === 'cash_gumaata')
          .reduce((s, d) => s + (d.cashETB || 0), 0);
        const netAvailable = gumaataPaid - allocatedReleased - cashGrantsOut;
        return {
          cluster: c,
          gumaataPaid,
          allocatedReleased,
          pendingApproval,
          cashGrantsOut,
          netAvailable,
        };
      });
  }, [clustersData, clusterFilter, monetaryDonations, budgetAllocations, distributions]);

  const handleDispatchConvoy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canDispatch) return;
    const linked = incidents.find((i) => i.ticketNumber === convoyForm.incidentTicket);
    dispatchConvoyMission({
      incidentId: linked?.id,
      incidentTicket: linked?.ticketNumber || convoyForm.incidentTicket || undefined,
      fromHubId: convoyForm.fromHubId,
      clusterId: linked?.clusterId || convoyForm.clusterId,
      destinationWoreda: linked?.woreda || convoyForm.destinationWoreda,
      destinationKebele: linked?.kebele || convoyForm.destinationKebele,
      vehiclePlate: convoyForm.vehiclePlate,
      driverName: convoyForm.driverName || 'Cluster Convoy Commander',
      driverPhone: convoyForm.driverPhone || '0911-818100',
      waterTankers: Math.max(0, Number(convoyForm.waterTankers) || 0),
      grainQtl: Math.max(0, Number(convoyForm.grainQtl) || 0),
      medicalKits: Math.max(0, Number(convoyForm.medicalKits) || 0),
      shelterKits: Math.max(0, Number(convoyForm.shelterKits) || 0),
      assignedVolunteerIds: convoyForm.assignedVolunteerIds,
      etaHours: Math.max(1, Number(convoyForm.etaHours) || 6),
    });
    setShowNewConvoy(false);
    setConvoyForm((p) => ({ ...p, driverName: '', driverPhone: '', assignedVolunteerIds: [] }));
  };

  const handleCreateBudget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canConfirmPayments && !canDispatch) return;
    const res = createBudgetAllocation({
      clusterId: budgetForm.clusterId,
      incidentTicket: budgetForm.incidentTicket || undefined,
      category: budgetForm.category,
      amountETB: Number(budgetForm.amountETB) || 0,
      purpose: budgetForm.purpose,
    });
    if (!res.ok) {
      setBudgetMsg({ ok: false, text: res.error || 'Could not allocate funds.' });
      return;
    }
    setBudgetMsg({
      ok: true,
      text:
        res.allocation?.status === 'pending_gadisa'
          ? `${res.allocation.allocationCode} queued for Gaaddisa dual sign-off (≥ ETB 500,000 threshold).`
          : `${res.allocation?.allocationCode} approved & released to Cluster Operations.`,
    });
    setBudgetForm((p) => ({ ...p, purpose: '' }));
  };

  if (mode === 'fleet') {
    return (
      <div className="space-y-5">
        {/* Fleet KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total Active Missions', value: convoyKpis.total, filter: 'all' as const, color: 'text-gadaa-purple dark:text-regPurple-300' },
            { label: 'Loading at Hub', value: convoyKpis.loading, filter: 'loading_at_hub' as const, color: 'text-amber-600' },
            { label: 'In Transit / Gate', value: convoyKpis.transit, filter: 'in_transit' as const, color: 'text-blue-600' },
            { label: 'POD Delivered', value: convoyKpis.delivered, filter: 'delivered' as const, color: 'text-gadaa-green' },
          ].map((k) => (
            <button
              key={k.label}
              type="button"
              onClick={() => setStatusFilter((prev) => (prev === k.filter ? 'all' : k.filter))}
              className={`glass-card rounded-xl border border-slate-200 dark:border-slate-700 p-4 text-left transition-all ${
                statusFilter === k.filter ? 'ring-2 ring-gadaa-purple/50' : ''
              }`}
            >
              <div className={`text-2xl font-black ${k.color}`}>{k.value}</div>
              <div className="text-xs font-semibold text-slate-500 mt-0.5">{k.label}</div>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-500">
            Track physical trucks, water tankers, volunteer escorts, and Proof-of-Delivery (POD) across all 6 Hubs.
          </div>
          {canDispatch && (
            <button
              type="button"
              onClick={() => setShowNewConvoy((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white text-xs font-bold shadow"
            >
              <Plus className="w-4 h-4" /> {showNewConvoy ? 'Close Dispatch Form' : 'Dispatch New Convoy Mission'}
            </button>
          )}
        </div>

        {showNewConvoy && (
          <form
            onSubmit={handleDispatchConvoy}
            className="glass-card rounded-2xl border-2 border-gadaa-green/40 p-5 space-y-4"
          >
            <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Truck className="w-4 h-4 text-gadaa-green" /> Assign Vehicle, Driver & Escort Volunteers
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Linked Ticket</label>
                <select
                  value={convoyForm.incidentTicket}
                  onChange={(e) => {
                    const inc = incidents.find((i) => i.ticketNumber === e.target.value);
                    setConvoyForm((p) => ({
                      ...p,
                      incidentTicket: e.target.value,
                      clusterId: inc?.clusterId || p.clusterId,
                      destinationWoreda: inc?.woreda || p.destinationWoreda,
                      destinationKebele: inc?.kebele || p.destinationKebele,
                    }));
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                >
                  <option value="">Routine Hub Replenishment</option>
                  {incidents.map((i) => (
                    <option key={i.id} value={i.ticketNumber}>
                      {i.ticketNumber} · {i.woreda} ({i.status})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Origin Hub</label>
                <select
                  value={convoyForm.fromHubId}
                  onChange={(e) => setConvoyForm((p) => ({ ...p, fromHubId: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                >
                  {warehouseHubs.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name.en.split('—')[0].trim()}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Vehicle Plate *</label>
                <input
                  required
                  value={convoyForm.vehiclePlate}
                  onChange={(e) => setConvoyForm((p) => ({ ...p, vehiclePlate: e.target.value }))}
                  placeholder="OR-3-81822"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Driver Name *</label>
                <input
                  required
                  value={convoyForm.driverName}
                  onChange={(e) => setConvoyForm((p) => ({ ...p, driverName: e.target.value }))}
                  placeholder="e.g. Obbo Tolaa B."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Driver Phone</label>
                <input
                  value={convoyForm.driverPhone}
                  onChange={(e) => setConvoyForm((p) => ({ ...p, driverPhone: e.target.value }))}
                  placeholder="0911-..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Dest. Aanaa / Kebele</label>
                <input
                  value={convoyForm.destinationWoreda}
                  onChange={(e) => setConvoyForm((p) => ({ ...p, destinationWoreda: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Grain Qtl</label>
                  <input
                    type="number"
                    min={0}
                    value={convoyForm.grainQtl}
                    onChange={(e) => setConvoyForm((p) => ({ ...p, grainQtl: e.target.value }))}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Tankers</label>
                  <input
                    type="number"
                    min={0}
                    value={convoyForm.waterTankers}
                    onChange={(e) => setConvoyForm((p) => ({ ...p, waterTankers: e.target.value }))}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Escort Volunteers</label>
                <select
                  multiple
                  value={convoyForm.assignedVolunteerIds}
                  onChange={(e) =>
                    setConvoyForm((p) => ({
                      ...p,
                      assignedVolunteerIds: Array.from(e.target.selectedOptions).map((o) => o.value),
                    }))
                  }
                  className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 h-14 text-[11px]"
                >
                  {volunteers.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.fullName} ({v.skills[0]})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gadaa-green hover:bg-gadaa-greenDark text-white font-bold text-xs shadow"
            >
              Launch Convoy Mission
            </button>
          </form>
        )}

        {/* Convoy Mission Cards */}
        <div className="grid lg:grid-cols-2 gap-4">
          {scopedConvoys.map((mission) => {
            const cl = getClusterById(mission.clusterId);
            const currentIdx = CHECKPOINT_STEPS.findIndex((s) => s.id === mission.checkpointStatus);
            const nextStep = currentIdx >= 0 && currentIdx < CHECKPOINT_STEPS.length - 1 ? CHECKPOINT_STEPS[currentIdx + 1] : null;
            return (
              <div
                key={mission.id}
                className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-black text-sm text-gadaa-green">{mission.convoyCode}</span>
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-gadaa-purple/10 text-gadaa-purple dark:text-regPurple-300">
                        {cl.code} · {mission.vehiclePlate}
                      </span>
                      {mission.incidentTicket && (
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                          Ticket {mission.incidentTicket}
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white mt-1 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-gadaa-red" />
                      {mission.fromHubId} → {mission.destinationWoreda} ({mission.destinationKebele})
                    </div>
                  </div>
                  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${CHECKPOINT_BADGE[mission.checkpointStatus]}`}>
                    {CHECKPOINT_STEPS[currentIdx]?.label}
                  </span>
                </div>

                {/* Checkpoint Progress Bar */}
                <div className="grid grid-cols-4 gap-1.5 text-[10px]">
                  {CHECKPOINT_STEPS.map((step, idx) => {
                    const done = idx <= currentIdx;
                    return (
                      <div key={step.id} className="space-y-1 text-center">
                        <div className={`h-1.5 rounded-full ${done ? 'bg-gadaa-green' : 'bg-slate-200 dark:bg-slate-700'}`} />
                        <div className={done ? 'font-bold text-gadaa-green' : 'text-slate-400'}>{step.label}</div>
                      </div>
                    );
                  })}
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3 text-xs space-y-1">
                  <div className="font-semibold text-slate-800 dark:text-slate-200">{mission.cargoSummary}</div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span>
                      Driver: <strong>{mission.driverName}</strong> (<Phone className="w-3 h-3 inline" /> {mission.driverPhone})
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" /> {mission.assignedVolunteerIds.length} Escort(s) · ETA {mission.etaHours}h
                    </span>
                  </div>
                  {mission.podNotes && (
                    <div className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold pt-1">
                      POD Note: {mission.podNotes}
                    </div>
                  )}
                </div>

                {canDispatch && nextStep && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        if (nextStep.id === 'delivered') {
                          setPodModal(mission);
                          setPodNotes(`Delivered to ${mission.destinationKebele} Kebele Gadisa Committee`);
                        } else {
                          advanceConvoyCheckpoint(mission.id, nextStep.id);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gadaa-purple hover:bg-purple-800 text-white text-xs font-bold shadow"
                    >
                      Advance to {nextStep.label} <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Proof of Delivery Confirmation Modal */}
        {podModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setPodModal(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 max-w-md w-full p-5 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-black text-sm text-slate-900 dark:text-white">
                  Confirm Proof of Delivery · {podModal.convoyCode}
                </h4>
                <button type="button" onClick={() => setPodModal(null)} className="text-slate-400">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <textarea
                rows={3}
                value={podNotes}
                onChange={(e) => setPodNotes(e.target.value)}
                placeholder="Kebele receiving officer name & condition..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
              {podModal.incidentTicket && (
                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={resolveLinked}
                    onChange={(e) => setResolveLinked(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  <span>Also mark linked ticket {podModal.incidentTicket} as Resolved</span>
                </label>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPodModal(null)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    advanceConvoyCheckpoint(podModal.id, 'delivered', podNotes, resolveLinked);
                    setPodModal(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-gadaa-green text-white text-xs font-bold"
                >
                  Confirm POD Delivered
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Mode === 'budget' (Cluster Relief Budget & Gumaata-to-Response Ledger)
  return (
    <div className="space-y-6">
      {/* Cluster Reserve Balance Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {clusterBudgetBalances.map(({ cluster, gumaataPaid, allocatedReleased, pendingApproval, cashGrantsOut, netAvailable }) => (
          <div
            key={cluster.id}
            className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-gadaa-purple/10 text-gadaa-purple dark:text-regPurple-300">
                  {cluster.code}
                </span>
                <h4 className="font-black text-sm text-slate-900 dark:text-white mt-1">{getLocalized(cluster.shortName)}</h4>
              </div>
              <Wallet className="w-5 h-5 text-gadaa-green" />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-emerald-50 dark:bg-emerald-950/30 rounded-lg p-2">
                <div className="text-[10px] text-slate-500">Confirmed Gumaata</div>
                <div className="font-black text-gadaa-green">ETB {gumaataPaid.toLocaleString()}</div>
              </div>
              <div className="bg-purple-50 dark:bg-purple-950/30 rounded-lg p-2">
                <div className="text-[10px] text-slate-500">Released + Grants</div>
                <div className="font-black text-gadaa-purple dark:text-regPurple-300">
                  ETB {(allocatedReleased + cashGrantsOut).toLocaleString()}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 font-semibold">Net Available:</span>
              <span className={`font-black ${netAvailable >= 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
                ETB {netAvailable.toLocaleString()}
              </span>
            </div>
            {pendingApproval > 0 && (
              <div className="text-[11px] text-amber-600 font-bold flex items-center gap-1">
                <Clock className="w-3 h-3" /> ETB {pendingApproval.toLocaleString()} awaiting Gaaddisa sign-off
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Allocate Emergency Budget Form + Dual-Approval Ledger */}
      <div className="grid lg:grid-cols-5 gap-5">
        <form
          onSubmit={handleCreateBudget}
          className="lg:col-span-2 glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-3.5"
        >
          <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Coins className="w-4 h-4 text-gadaa-gold" /> Allocate Cluster Emergency Funds
          </h3>
          <p className="text-[11px] text-slate-500">
            Allocations ≥ ETB 500,000 require Gaaddisa Auditor or System Administrator dual sign-off.
          </p>
          <div className="space-y-3 text-xs">
            <select
              value={budgetForm.clusterId}
              onChange={(e) => setBudgetForm((p) => ({ ...p, clusterId: e.target.value as ClusterId }))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
            >
              {clustersData.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} · {getLocalized(c.shortName)}
                </option>
              ))}
            </select>
            <select
              value={budgetForm.category}
              onChange={(e) => setBudgetForm((p) => ({ ...p, category: e.target.value as BudgetCategory }))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
            >
              {BUDGET_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1000}
              required
              value={budgetForm.amountETB}
              onChange={(e) => setBudgetForm((p) => ({ ...p, amountETB: e.target.value }))}
              placeholder="Amount in ETB"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-black"
            />
            <select
              value={budgetForm.incidentTicket}
              onChange={(e) => setBudgetForm((p) => ({ ...p, incidentTicket: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              <option value="">General Cluster Reserve</option>
              {incidents.map((i) => (
                <option key={i.id} value={i.ticketNumber}>
                  {i.ticketNumber} · {i.woreda}
                </option>
              ))}
            </select>
            <textarea
              required
              rows={2}
              value={budgetForm.purpose}
              onChange={(e) => setBudgetForm((p) => ({ ...p, purpose: e.target.value }))}
              placeholder="Purpose & operational breakdown..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 resize-none"
            />
          </div>

          {budgetMsg && (
            <div
              className={`text-xs font-bold px-3 py-2 rounded-xl ${
                budgetMsg.ok
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                  : 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300'
              }`}
            >
              {budgetMsg.text}
            </div>
          )}

          <button
            type="submit"
            disabled={!canDispatch && !canConfirmPayments}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-gadaa-green to-gadaa-purple hover:opacity-95 disabled:opacity-40 text-white text-xs font-bold shadow"
          >
            Submit Budget Allocation
          </button>
        </form>

        <div className="lg:col-span-3 glass-card rounded-2xl border border-slate-200 dark:border-slate-700 overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 uppercase">
              <tr>
                {['Code & Cluster', 'Category & Purpose', 'Amount (ETB)', 'Status / Dual Sign-Off'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-bold whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {scopedAllocations.map((alloc) => {
                const cl = getClusterById(alloc.clusterId);
                return (
                  <tr key={alloc.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-mono font-bold text-gadaa-purple dark:text-regPurple-300">{alloc.allocationCode}</div>
                      <div className="text-[11px] font-bold">{cl.code}</div>
                      {alloc.incidentTicket && <div className="text-[10px] text-slate-400">{alloc.incidentTicket}</div>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-800 dark:text-white capitalize">
                        {alloc.category.replace('_', ' ')}
                      </div>
                      <div className="text-[11px] text-slate-500">{alloc.purpose}</div>
                    </td>
                    <td className="px-4 py-3 font-black text-gadaa-green whitespace-nowrap">
                      ETB {alloc.amountETB.toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      {alloc.status === 'released' ? (
                        <div>
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[11px]">
                            <CheckCircle2 className="w-3 h-3" /> Released
                          </span>
                          {alloc.gadisaCountersignedBy && (
                            <div className="text-[10px] text-slate-400 mt-0.5">{alloc.gadisaCountersignedBy}</div>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[11px]">
                            <AlertTriangle className="w-3 h-3" /> Pending Gaaddisa
                          </span>
                          {canGadisaSignoff && (
                            <div>
                              <button
                                type="button"
                                onClick={() => approveBudgetAllocation(alloc.id, 'released')}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gadaa-purple hover:bg-purple-800 text-white text-[10px] font-bold"
                              >
                                <ShieldCheck className="w-3 h-3" /> Countersign & Release
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminFleetBudgetPanel;
