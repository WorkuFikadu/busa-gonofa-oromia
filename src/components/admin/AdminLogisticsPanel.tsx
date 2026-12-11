import React, { useState, useMemo } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { warehouseHubs } from '../../data/warehouseHubs';
import { getClusterById } from '../../data/clustersData';
import { ClusterId, InKindDonationManifest } from '../../types';
import { MANIFEST_STATUS_BADGE_MAP, hasPermission } from './adminConfig';
import {
  Warehouse,
  PackageCheck,
  Coins,
  Phone,
  Truck,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

interface AdminLogisticsPanelProps {
  clusterFilter: ClusterId | 'all';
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

const AdminLogisticsPanel: React.FC<AdminLogisticsPanelProps> = ({ clusterFilter }) => {
  const { inKindManifests, updateManifestStatus, monetaryDonations, currentUser } = useAppState();
  const { getLocalized } = useLanguage();
  const [subTab, setSubTab] = useState<'hubs' | 'manifests' | 'ledger'>('hubs');

  const canManage = hasPermission(currentUser?.role, 'manage_warehouses');

  const filteredHubs = useMemo(
    () => (clusterFilter === 'all' ? warehouseHubs : warehouseHubs.filter((h) => h.clusterId === clusterFilter)),
    [clusterFilter]
  );

  const filteredManifests = useMemo(
    () => (clusterFilter === 'all' ? inKindManifests : inKindManifests.filter((m) => m.clusterId === clusterFilter)),
    [inKindManifests, clusterFilter]
  );

  const filteredDonations = useMemo(
    () => (clusterFilter === 'all' ? monetaryDonations : monetaryDonations.filter((d) => d.clusterId === clusterFilter)),
    [monetaryDonations, clusterFilter]
  );

  const totalLedgerETB = useMemo(
    () => filteredDonations.reduce((sum, d) => sum + d.amountETB, 0),
    [filteredDonations]
  );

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
            <Coins className="w-3.5 h-3.5" /> Gumaata Ledger ({filteredDonations.length})
          </button>
        </div>

        <div className="text-xs font-bold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3.5 py-2 rounded-xl">
          Total Ledger Settled:{' '}
          <span className="text-gadaa-green font-black">ETB {totalLedgerETB.toLocaleString()}</span>
        </div>
      </div>

      {/* Sub-Tab 1: 6 Sovereign Mana Kuusaa Hubs */}
      {subTab === 'hubs' && (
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
                      <span className={`font-bold ${capPct > 85 ? 'text-amber-600' : 'text-gadaa-green'}`}>
                        {capPct}%
                      </span>
                    </div>
                    <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${capPct > 85 ? 'bg-amber-500' : 'bg-gadaa-green'}`}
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
                          disabled={!canManage}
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

      {/* Sub-Tab 3: Monetary Gumaata Ledger */}
      {subTab === 'ledger' && (
        <div className="glass-card overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-xs uppercase text-slate-600 dark:text-slate-400">
              <tr>
                {['TX Hash / Receipt', 'Donor', 'Cluster & Campaign', 'Gateway', 'Amount (ETB)', 'Status'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-bold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredDonations.map((d) => {
                const cl = getClusterById(d.clusterId);
                return (
                  <tr key={d.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 text-xs font-mono">
                      <div className="font-bold text-gadaa-purple dark:text-regPurple-300">{d.transactionHash}</div>
                      {d.smsReceiptCode && <div className="text-[11px] text-slate-400">{d.smsReceiptCode}</div>}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div className="font-bold text-slate-800 dark:text-white">
                        {d.isAnonymous ? 'Anonymous Solidarity Donor' : d.donorName}
                      </div>
                      <div className="text-slate-500 capitalize">{d.membershipTier?.replace('_', ' ') || 'citizen'}</div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div className="font-bold text-slate-700 dark:text-slate-200">{cl.code} · {cl.shortName.en}</div>
                      <div className="text-slate-500 line-clamp-1">{d.campaignTitle}</div>
                    </td>
                    <td className="px-4 py-3 text-xs uppercase font-bold text-slate-600 dark:text-slate-300">
                      {d.paymentGateway.replace('_', ' ')}
                    </td>
                    <td className="px-4 py-3 text-xs font-black text-gadaa-green whitespace-nowrap">
                      ETB {d.amountETB.toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 capitalize">
                        {d.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminLogisticsPanel;
