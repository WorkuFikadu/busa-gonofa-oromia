import React, { useState, useMemo, useEffect } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { getClusterById } from '../../data/clustersData';
import { ClusterId, InKindDonationManifest, MonetaryDonation } from '../../types';
import { MANIFEST_STATUS_BADGE_MAP, PAYMENT_STATUS_DISPLAY, hasPermission } from './adminConfig';
import {
  Warehouse,
  PackageCheck,
  Coins,
  Phone,
  Truck,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  XCircle,
  Clock,
  Search,
  Eye,
  X,
  FileCheck,
  Check,
  AlertCircle,
  ArrowLeftRight,
  AlertTriangle,
} from 'lucide-react';

interface AdminLogisticsPanelProps {
  clusterFilter: ClusterId | 'all';
  initialSubTab?: 'hubs' | 'manifests' | 'ledger';
}

const NEXT_STATUS_ACTION: Record<
  InKindDonationManifest['status'],
  { next: InKindDonationManifest['status']; label: string } | null
> = {
  pledged: { next: 'in_transit', label: 'Mark In Transit' },
  in_transit: { next: 'verified_ingested', label: 'Verify & Ingest' },
  verified_ingested: { next: 'distributed', label: 'Mark Distributed' },
  distributed: null,
};

const GATEWAY_LABELS: Record<MonetaryDonation['paymentGateway'], string> = {
  telebirr: 'Telebirr',
  cbe_birr: 'CBE / CBE Birr',
  sinqee: 'Sinqee Bank',
  cooppay: 'CoopPay (CBO)',
  awash_birr: 'Awash Birr',
  chapa: 'Chapa Instant',
  card_visa: 'Visa Global Card',
  card_mastercard: 'Mastercard Global',
  paypal: 'PayPal / Apple Pay',
  international_wire: 'SWIFT / Remittance',
};

const AdminLogisticsPanel: React.FC<AdminLogisticsPanelProps> = ({
  clusterFilter,
  initialSubTab = 'hubs',
}) => {
  const {
    warehouseHubs,
    rebalanceTransfers,
    executeClusterRebalance,
    inKindManifests,
    updateManifestStatus,
    monetaryDonations,
    confirmMonetaryDonation,
    currentUser,
  } = useAppState();
  const { getLocalized } = useLanguage();

  const [subTab, setSubTab] = useState<'hubs' | 'manifests' | 'ledger'>(initialSubTab);
  const [paymentSearch, setPaymentSearch] = useState('');
  const [gatewayFilter, setGatewayFilter] = useState<MonetaryDonation['paymentGateway'] | 'all'>('all');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<MonetaryDonation['status'] | 'all'>('all');
  const [reviewDonation, setReviewDonation] = useState<MonetaryDonation | null>(null);
  const [reviewNote, setReviewNote] = useState('');

  const [rebalFrom, setRebalFrom] = useState('hub-robe');
  const [rebalTo, setRebalTo] = useState('hub-yabelo');
  const [rebalGrain, setRebalGrain] = useState('10000');
  const [rebalMed, setRebalMed] = useState('300');
  const [rebalShelter, setRebalShelter] = useState('200');
  const [rebalReason, setRebalReason] = useState('');
  const [rebalMsg, setRebalMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const canManageWarehouses = hasPermission(currentUser?.role, 'manage_warehouses');
  const canConfirmPayments = hasPermission(currentUser?.role, 'confirm_payments');

  const filteredHubs = useMemo(
    () => (clusterFilter === 'all' ? warehouseHubs : warehouseHubs.filter((h) => h.clusterId === clusterFilter)),
    [warehouseHubs, clusterFilter]
  );

  const deficitHubs = useMemo(
    () => warehouseHubs.filter((h) => h.currentStockTons / h.capacityTons < 0.72 || h.grainStockQtl < 245000),
    [warehouseHubs]
  );

  const surplusHub = useMemo(
    () => [...warehouseHubs].sort((a, b) => b.grainStockQtl - a.grainStockQtl)[0],
    [warehouseHubs]
  );

  const handleSubmitRebalance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageWarehouses) return;
    const res = executeClusterRebalance({
      fromHubId: rebalFrom,
      toHubId: rebalTo,
      grainQtl: Math.max(0, Number(rebalGrain) || 0),
      medicalKits: Math.max(0, Number(rebalMed) || 0),
      shelterKits: Math.max(0, Number(rebalShelter) || 0),
      reason: rebalReason,
    });
    if (res.ok) {
      setRebalMsg({ ok: true, text: 'Inter-cluster rebalance dispatched & hub stock updated.' });
      setRebalReason('');
    } else {
      setRebalMsg({ ok: false, text: res.error || 'Transfer failed.' });
    }
  };

  const filteredManifests = useMemo(
    () => (clusterFilter === 'all' ? inKindManifests : inKindManifests.filter((m) => m.clusterId === clusterFilter)),
    [inKindManifests, clusterFilter]
  );

  const scopedDonations = useMemo(
    () => (clusterFilter === 'all' ? monetaryDonations : monetaryDonations.filter((d) => d.clusterId === clusterFilter)),
    [monetaryDonations, clusterFilter]
  );

  const filteredDonations = useMemo(() => {
    const q = paymentSearch.trim().toLowerCase();
    return scopedDonations.filter((d) => {
      if (gatewayFilter !== 'all' && d.paymentGateway !== gatewayFilter) return false;
      if (paymentStatusFilter !== 'all' && d.status !== paymentStatusFilter) return false;
      if (!q) return true;
      return (
        d.donorName.toLowerCase().includes(q) ||
        d.transactionHash.toLowerCase().includes(q) ||
        (d.externalReference || '').toLowerCase().includes(q) ||
        (d.smsReceiptCode || '').toLowerCase().includes(q) ||
        d.donorContact.toLowerCase().includes(q)
      );
    });
  }, [scopedDonations, gatewayFilter, paymentStatusFilter, paymentSearch]);

  const paymentStats = useMemo(() => {
    const paid = scopedDonations.filter((d) => d.status === 'settled');
    const pending = scopedDonations.filter((d) => d.status === 'pending');
    const unpaid = scopedDonations.filter((d) => d.status === 'failed');
    return {
      paidCount: paid.length,
      paidETB: paid.reduce((s, d) => s + d.amountETB, 0),
      pendingCount: pending.length,
      pendingETB: pending.reduce((s, d) => s + d.amountETB, 0),
      unpaidCount: unpaid.length,
      unpaidETB: unpaid.reduce((s, d) => s + d.amountETB, 0),
    };
  }, [scopedDonations]);

  const openPaymentReview = (d: MonetaryDonation) => {
    setReviewDonation(d);
    setReviewNote(d.confirmationNote || '');
  };

  const submitDecision = (id: string, decision: 'paid' | 'not_paid' | 'pending', customNote?: string) => {
    if (!canConfirmPayments) return;
    confirmMonetaryDonation(id, decision, customNote);
    setReviewDonation(null);
    setReviewNote('');
  };

  return (
    <div className="space-y-5">
      {/* Sub-Navigation Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-1.5 p-1 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm">
          <button
            type="button"
            onClick={() => setSubTab('hubs')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              subTab === 'hubs'
                ? 'bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white shadow'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Warehouse className="w-3.5 h-3.5" /> 6 Sovereign Hubs ({filteredHubs.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('manifests')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              subTab === 'manifests'
                ? 'bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white shadow'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <PackageCheck className="w-3.5 h-3.5" /> In-Kind Manifests ({filteredManifests.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('ledger')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              subTab === 'ledger'
                ? 'bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white shadow'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Coins className="w-3.5 h-3.5" /> Payment Confirmations ({scopedDonations.length})
            {paymentStats.pendingCount > 0 && (
              <span className="bg-amber-400 text-slate-900 text-[10px] font-black px-1.5 py-0.2 rounded-full">
                {paymentStats.pendingCount}
              </span>
            )}
          </button>
        </div>

        <div className="text-xs font-bold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3.5 py-2 rounded-xl">
          Confirmed Paid:{' '}
          <span className="text-gadaa-green font-black">ETB {paymentStats.paidETB.toLocaleString()}</span>
        </div>
      </div>

      {/* Sub-Tab 1: 6 Sovereign Mana Kuusaa Hubs & Rebalancing */}
      {subTab === 'hubs' && (
        <div className="space-y-6">
          {/* Deficit Detection Alert Banner */}
          {deficitHubs.length > 0 && surplusHub && (
            <div className="rounded-2xl border-2 border-amber-400/50 bg-amber-50/70 dark:bg-amber-950/25 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-black text-slate-900 dark:text-white">
                    Stock Rebalance Advisory ({deficitHubs.length} Hub{deficitHubs.length > 1 ? 's' : ''} Below 72% Reserve Threshold)
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 mt-0.5">
                    Recommended transfer from surplus{' '}
                    <strong>{surplusHub.name.en.split('—')[0].trim()}</strong> ({surplusHub.grainStockQtl.toLocaleString()} Qtl) →{' '}
                    <strong>{deficitHubs[0].name.en.split('—')[0].trim()}</strong> ({deficitHubs[0].grainStockQtl.toLocaleString()} Qtl).
                  </div>
                </div>
              </div>
              {canManageWarehouses && (
                <button
                  type="button"
                  onClick={() => {
                    setRebalFrom(surplusHub.id);
                    setRebalTo(deficitHubs[0].id);
                    setRebalGrain('15000');
                    setRebalReason(`Auto-suggested surplus transfer to ${deficitHubs[0].id}`);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-gadaa-purple hover:bg-purple-800 text-white font-bold inline-flex items-center gap-1.5"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" /> Pre-fill Rebalance
                </button>
              )}
            </div>
          )}

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredHubs.map((hub) => {
              const capPct = Math.round((hub.currentStockTons / hub.capacityTons) * 100);
              const cl = getClusterById(hub.clusterId);
              return (
                <div
                  key={hub.id}
                  className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-gadaa-purple/10 text-gadaa-purple dark:text-regPurple-300">
                          {cl.code} · {hub.qaGrade}
                        </span>
                        <h3 className="font-bold text-slate-800 dark:text-white text-sm leading-tight mt-1.5">
                          {getLocalized(hub.name)}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">{hub.location}</p>
                      </div>
                      <Warehouse className="w-5 h-5 text-gadaa-green flex-shrink-0" />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-slate-500">
                          Capacity ({hub.currentStockTons.toLocaleString()} / {hub.capacityTons.toLocaleString()} t)
                        </span>
                        <span className={`font-bold ${capPct > 85 ? 'text-amber-600' : capPct < 70 ? 'text-red-600' : 'text-gadaa-green'}`}>
                          {capPct}%
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${capPct > 85 ? 'bg-amber-500' : capPct < 70 ? 'bg-red-500' : 'bg-gadaa-green'}`}
                          style={{ width: `${capPct}%` }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {[
                        { label: 'Grain (Qtl)', value: hub.grainStockQtl.toLocaleString() },
                        { label: 'Livestock (Hd)', value: hub.livestockHoldingHead.toLocaleString() },
                        { label: 'Kebeles Served', value: hub.kebeleDistributionCount.toString() },
                        { label: 'Med. & Shelter', value: (hub.medicalKitsCount + hub.shelterKitsCount).toLocaleString() },
                      ].map((r, i) => (
                        <div key={i} className="bg-slate-50 dark:bg-slate-800/70 rounded-lg px-2.5 py-1.5">
                          <div className="text-[11px] text-slate-400">{r.label}</div>
                          <div className="font-bold text-slate-800 dark:text-white">{r.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 truncate font-medium">{hub.chiefCoordinator}</span>
                    <a
                      href={`tel:${hub.contactPhone}`}
                      className="inline-flex items-center gap-1 font-bold text-gadaa-green hover:underline flex-shrink-0"
                    >
                      <Phone className="w-3 h-3" /> {hub.contactPhone}
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Inter-Cluster Reserve Rebalancing Console */}
          <div className="grid lg:grid-cols-2 gap-5">
            <form
              onSubmit={handleSubmitRebalance}
              className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-3.5"
            >
              <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <ArrowLeftRight className="w-4 h-4 text-gadaa-purple" />
                Inter-Cluster Stock Rebalance Dispatch
              </h3>
              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Source Surplus Hub</label>
                  <select
                    disabled={!canManageWarehouses}
                    value={rebalFrom}
                    onChange={(e) => setRebalFrom(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                  >
                    {warehouseHubs.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name.en.split('—')[0].trim()} ({h.grainStockQtl.toLocaleString()} Qtl)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Destination Deficit Hub</label>
                  <select
                    disabled={!canManageWarehouses}
                    value={rebalTo}
                    onChange={(e) => setRebalTo(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                  >
                    {warehouseHubs.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name.en.split('—')[0].trim()} ({h.grainStockQtl.toLocaleString()} Qtl)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Grain (Qtl)</label>
                  <input
                    type="number"
                    min={0}
                    disabled={!canManageWarehouses}
                    value={rebalGrain}
                    onChange={(e) => setRebalGrain(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Medical Kits</label>
                  <input
                    type="number"
                    min={0}
                    disabled={!canManageWarehouses}
                    value={rebalMed}
                    onChange={(e) => setRebalMed(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">Shelter Kits</label>
                  <input
                    type="number"
                    min={0}
                    disabled={!canManageWarehouses}
                    value={rebalShelter}
                    onChange={(e) => setRebalShelter(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold"
                  />
                </div>
              </div>

              <input
                type="text"
                disabled={!canManageWarehouses}
                value={rebalReason}
                onChange={(e) => setRebalReason(e.target.value)}
                placeholder="Reason / Convoy Authorization Ref..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
              />

              {rebalMsg && (
                <div
                  className={`text-xs font-bold px-3 py-2 rounded-xl ${
                    rebalMsg.ok
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                      : 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                  }`}
                >
                  {rebalMsg.text}
                </div>
              )}

              <button
                type="submit"
                disabled={!canManageWarehouses}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-gadaa-green to-gadaa-purple hover:opacity-95 disabled:opacity-40 text-white text-xs font-bold shadow"
              >
                Execute Inter-Cluster Rebalance
              </button>
            </form>

            <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-3">
              <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Truck className="w-4 h-4 text-gadaa-green" />
                Active Inter-Cluster Rebalance Corridors ({rebalanceTransfers.length})
              </h3>
              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {rebalanceTransfers.map((tr) => (
                  <div
                    key={tr.id}
                    className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-gadaa-purple dark:text-regPurple-300">
                        {tr.transferCode}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase">
                        {tr.status}
                      </span>
                    </div>
                    <div className="font-bold text-slate-800 dark:text-white">
                      {tr.fromHubId} → {tr.toHubId}
                    </div>
                    <div className="text-slate-600 dark:text-slate-300">
                      {tr.grainQtl.toLocaleString()} Qtl grain · {tr.medicalKits} med kits · {tr.shelterKits} shelter kits
                    </div>
                    <div className="text-[11px] text-slate-500">{tr.reason}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sub-Tab 2: In-Kind Manifests Pipeline */}
      {subTab === 'manifests' && (
        <div className="glass-card overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-xs uppercase text-slate-600 dark:text-slate-400">
              <tr>
                {['Tracking Code', 'Donor & Origin', 'Commodity & Qty', 'Target Hub', 'Status', 'Pipeline Action'].map(
                  (h) => (
                    <th key={h} className="text-left px-4 py-3 font-bold">
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredManifests.map((m) => {
                const cl = getClusterById(m.clusterId);
                const nextAction = NEXT_STATUS_ACTION[m.status];
                return (
                  <tr key={m.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-mono font-bold text-xs text-gadaa-green whitespace-nowrap">
                      {m.trackingCode}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div className="font-bold text-slate-800 dark:text-white">{m.donorName}</div>
                      <div className="text-slate-500">
                        {cl.code} · {m.originWoreda} ({m.legacy_zone_id})
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">{m.itemDescription}</div>
                      <div className="text-slate-500">
                        {m.quantityUnits} · {m.estimatedWeightKg.toLocaleString()} kg
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      <div>{m.allocatedWarehouseName}</div>
                      {m.verifiedByOfficer && (
                        <div className="text-[11px] text-emerald-600 flex items-center gap-1 mt-0.5">
                          <ShieldCheck className="w-3 h-3" /> {m.verifiedByOfficer}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-full capitalize whitespace-nowrap ${
                          MANIFEST_STATUS_BADGE_MAP[m.status]
                        }`}
                      >
                        {m.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {nextAction ? (
                        <button
                          type="button"
                          disabled={!canManageWarehouses}
                          onClick={() =>
                            updateManifestStatus(m.id, nextAction.next, currentUser?.fullName || 'Warehouse Officer')
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gadaa-green hover:bg-gadaa-greenDark disabled:opacity-40 text-white text-xs font-bold whitespace-nowrap transition-colors"
                        >
                          <Truck className="w-3 h-3" /> {nextAction.label} <ArrowRight className="w-3 h-3" />
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Sub-Tab 3: Admin Payment Confirmation & Gumaata Ledger */}
      {subTab === 'ledger' && (
        <div className="space-y-4">
          {/* Payment Confirmation KPIs */}
          <div className="grid sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setPaymentStatusFilter((p) => (p === 'pending' ? 'all' : 'pending'))}
              className={`glass-card rounded-xl border border-slate-200 dark:border-slate-700 border-l-4 border-l-amber-500 p-4 text-left transition-all ${
                paymentStatusFilter === 'pending' ? 'ring-2 ring-amber-400/50' : ''
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold text-amber-600">
                <span>Pending Admin Confirmation</span>
                <Clock className="w-4 h-4" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                {paymentStats.pendingCount}{' '}
                <span className="text-xs font-bold text-slate-500">
                  (ETB {paymentStats.pendingETB.toLocaleString()})
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setPaymentStatusFilter((p) => (p === 'settled' ? 'all' : 'settled'))}
              className={`glass-card rounded-xl border border-slate-200 dark:border-slate-700 border-l-4 border-l-emerald-600 p-4 text-left transition-all ${
                paymentStatusFilter === 'settled' ? 'ring-2 ring-emerald-500/50' : ''
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold text-emerald-600">
                <span>Confirmed Paid</span>
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div className="text-2xl font-black text-gadaa-green mt-1">
                {paymentStats.paidCount}{' '}
                <span className="text-xs font-bold text-slate-500">
                  (ETB {paymentStats.paidETB.toLocaleString()})
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setPaymentStatusFilter((p) => (p === 'failed' ? 'all' : 'failed'))}
              className={`glass-card rounded-xl border border-slate-200 dark:border-slate-700 border-l-4 border-l-red-600 p-4 text-left transition-all ${
                paymentStatusFilter === 'failed' ? 'ring-2 ring-red-500/50' : ''
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold text-red-600">
                <span>Not Paid / Unverified</span>
                <XCircle className="w-4 h-4" />
              </div>
              <div className="text-2xl font-black text-red-600 mt-1">
                {paymentStats.unpaidCount}{' '}
                <span className="text-xs font-bold text-slate-500">
                  (ETB {paymentStats.unpaidETB.toLocaleString()})
                </span>
              </div>
            </button>
          </div>

          {/* Search & Gateway Filter Bar */}
          <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={paymentSearch}
                onChange={(e) => setPaymentSearch(e.target.value)}
                placeholder="Search donor, TX hash, SMS/FT ref, or phone..."
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={gatewayFilter}
                onChange={(e) => setGatewayFilter(e.target.value as MonetaryDonation['paymentGateway'] | 'all')}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
              >
                <option value="all">All Payment Methods</option>
                {(Object.keys(GATEWAY_LABELS) as MonetaryDonation['paymentGateway'][]).map((gw) => (
                  <option key={gw} value={gw}>
                    {GATEWAY_LABELS[gw]}
                  </option>
                ))}
              </select>

              <select
                value={paymentStatusFilter}
                onChange={(e) => setPaymentStatusFilter(e.target.value as MonetaryDonation['status'] | 'all')}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending Admin Confirmation</option>
                <option value="settled">Confirmed Paid</option>
                <option value="failed">Not Paid</option>
              </select>
            </div>
          </div>

          {/* Payment Confirmation Table */}
          <div className="glass-card overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-xs uppercase text-slate-600 dark:text-slate-400">
                <tr>
                  {[
                    'TX / Reference & Slip',
                    'Donor & Contact',
                    'Method & Account',
                    'Amount',
                    'Admin Confirmation',
                    'Confirm Paid / Not Paid',
                  ].map((h) => (
                    <th key={h} className="text-left px-4 py-3 font-bold whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredDonations.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-xs text-slate-500">
                      No payments match the selected method or confirmation filter.
                    </td>
                  </tr>
                ) : (
                  filteredDonations.map((d) => {
                    const cl = getClusterById(d.clusterId);
                    const statusDisplay = PAYMENT_STATUS_DISPLAY[d.status];
                    return (
                      <tr key={d.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3 text-xs font-mono">
                          <div className="font-bold text-gadaa-purple dark:text-regPurple-300">
                            {d.transactionHash}
                          </div>
                          {d.externalReference && (
                            <div className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                              Ref: {d.externalReference}
                            </div>
                          )}
                          {d.slipFileName && (
                            <div className="inline-flex items-center gap-1 text-[10px] text-emerald-600 font-sans font-semibold mt-0.5">
                              <FileCheck className="w-3 h-3" /> {d.slipFileName}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <div className="font-bold text-slate-800 dark:text-white">
                            {d.isAnonymous ? 'Anonymous Solidarity Donor' : d.donorName}
                          </div>
                          <div className="text-slate-500">
                            {cl.code} · {d.donorContact || 'No contact'}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <div className="font-bold text-slate-800 dark:text-slate-200">
                            {GATEWAY_LABELS[d.paymentGateway] || d.paymentGateway}
                          </div>
                          <div className="font-mono text-[11px] text-slate-500">
                            {d.targetAccount || (d.paymentGateway === 'telebirr' ? '0919639519' : '1000309599164')}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs font-black text-gadaa-green whitespace-nowrap">
                          <div>ETB {d.amountETB.toLocaleString()}</div>
                          {d.amountUSD && (
                            <div className="text-[10px] text-slate-400 font-semibold">
                              ({d.currency} {d.amountUSD.toLocaleString()})
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <span
                            className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap ${statusDisplay.badgeClass}`}
                          >
                            {statusDisplay.label}
                          </span>
                          {d.confirmedBy && (
                            <div className="text-[10px] text-slate-500 mt-1 truncate max-w-[180px]" title={d.confirmationNote}>
                              by {d.confirmedBy}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              disabled={!canConfirmPayments || d.status === 'settled'}
                              onClick={() => submitDecision(d.id, 'paid')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-[11px] font-bold transition-colors"
                              title="Confirm Payment Received (Paid)"
                            >
                              <Check className="w-3 h-3" /> Paid
                            </button>
                            <button
                              type="button"
                              disabled={!canConfirmPayments || d.status === 'failed'}
                              onClick={() => submitDecision(d.id, 'not_paid')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white text-[11px] font-bold transition-colors"
                              title="Mark as Not Paid / Unverified"
                            >
                              <X className="w-3 h-3" /> Not Paid
                            </button>
                            <button
                              type="button"
                              onClick={() => openPaymentReview(d)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-gadaa-purple hover:text-white text-xs font-bold transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" /> Review
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Payment Slip & Admin Confirmation Review Modal */}
      {reviewDonation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
          onClick={() => setReviewDonation(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-700 max-w-xl w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <span
                  className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                    PAYMENT_STATUS_DISPLAY[reviewDonation.status].badgeClass
                  }`}
                >
                  {PAYMENT_STATUS_DISPLAY[reviewDonation.status].label}
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white mt-2">
                  Verify Payment · ETB {reviewDonation.amountETB.toLocaleString()}
                </h3>
                <p className="text-xs font-mono text-slate-500">{reviewDonation.transactionHash}</p>
              </div>
              <button
                type="button"
                onClick={() => setReviewDonation(null)}
                className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-xs bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl">
              <div>
                <span className="text-slate-400 block">Donor</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {reviewDonation.isAnonymous ? 'Anonymous' : reviewDonation.donorName}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Contact</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {reviewDonation.donorContact || 'Not provided'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Payment Method</span>
                <span className="font-bold text-gadaa-purple dark:text-regPurple-300">
                  {GATEWAY_LABELS[reviewDonation.paymentGateway] || reviewDonation.paymentGateway}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Receiving Account</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {reviewDonation.targetAccount || '1000309599164'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Bank FT / SMS Reference</span>
                <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">
                  {reviewDonation.externalReference || 'None entered'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">SMS Receipt Code</span>
                <span className="font-mono font-bold text-slate-700 dark:text-slate-200">
                  {reviewDonation.smsReceiptCode || 'N/A'}
                </span>
              </div>
            </div>

            {reviewDonation.slipPreviewUrl ? (
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  Uploaded Payment Slip ({reviewDonation.slipFileName})
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-slate-100 dark:bg-slate-800 max-h-56 flex items-center justify-center">
                  <img
                    src={reviewDonation.slipPreviewUrl}
                    alt="Payment slip preview"
                    className="max-h-56 object-contain"
                  />
                </div>
              </div>
            ) : (
              reviewDonation.slipFileName && (
                <div className="text-xs bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-xl p-3 flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-semibold">
                  <FileCheck className="w-4 h-4" /> Attached slip file: {reviewDonation.slipFileName}
                </div>
              )
            )}

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Admin Reconciliation / Confirmation Note
              </label>
              <textarea
                disabled={!canConfirmPayments}
                rows={2}
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="e.g. Verified CBE statement FT2634... or No matching credit found on Telebirr 0919639519"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs resize-none"
              />
            </div>

            {canConfirmPayments ? (
              <div className="grid grid-cols-3 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => submitDecision(reviewDonation.id, 'paid', reviewNote)}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow"
                >
                  <CheckCircle2 className="w-4 h-4" /> Confirm Paid
                </button>
                <button
                  type="button"
                  onClick={() => submitDecision(reviewDonation.id, 'not_paid', reviewNote)}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow"
                >
                  <XCircle className="w-4 h-4" /> Mark Not Paid
                </button>
                <button
                  type="button"
                  onClick={() => submitDecision(reviewDonation.id, 'pending', reviewNote)}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow"
                >
                  <Clock className="w-4 h-4" /> Keep Pending
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50 dark:bg-amber-900/20 p-3 rounded-xl font-bold">
                <AlertCircle className="w-4 h-4" /> Your role ({currentUser?.role}) does not have payment confirmation clearance.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminLogisticsPanel;
