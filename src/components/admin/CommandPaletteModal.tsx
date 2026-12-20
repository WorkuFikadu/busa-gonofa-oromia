import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  X,
  CornerDownLeft,
  AlertTriangle,
  Truck,
  Coins,
  Warehouse,
  HeartHandshake,
  Users,
  FileText,
  RefreshCw,
  Download,
  Compass,
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';

export interface CommandPalettePanelTarget {
  id: string;
  label: string;
  keywords: string;
}

const PANEL_TARGETS: CommandPalettePanelTarget[] = [
  { id: 'dashboard', label: '6-Cluster Overview Dashboard', keywords: 'overview summary kpi metrics' },
  { id: 'tactical-map', label: 'Tactical GIS War Room Map', keywords: 'gis map leaflet weather open-meteo' },
  { id: 'incidents', label: 'Incident Triage & AI Dispatch', keywords: 'triage sla emergency disaster ticket' },
  { id: 'fleet', label: 'Fleet & Convoy Dispatch Board', keywords: 'fleet convoy truck tanker driver pod' },
  { id: 'budget', label: 'Cluster Budget & Gumaata Ledger', keywords: 'budget cash grant finance etb allocation' },
  { id: 'payments', label: 'Payment Confirmations (Paid / Pending)', keywords: 'telebirr cbe chapa swift tx confirmation' },
  { id: 'warehouses', label: 'Mana Kuusaa Warehouse Hubs', keywords: 'hub grain stock inventory rebalance' },
  { id: 'beneficiaries', label: 'Kebele Beneficiary Distribution Ledger', keywords: 'household qr beneficiary distribution' },
  { id: 'volunteers', label: 'Volunteer & Gaammee Corps', keywords: 'volunteer hours deployed' },
  { id: 'gadisa', label: 'Gaaddisa Oversight Audits', keywords: 'council signoff compliance quarterly' },
  { id: 'ticker', label: 'Geo-Alerts & Early Warning Ticker', keywords: 'ussd sms broadcast marquee alert' },
  { id: 'rbac', label: 'System Admin Users & RBAC Matrix', keywords: 'users staff role password admin' },
  { id: 'audit', label: 'Audit Trail & Offline Diagnostics', keywords: 'logs diagnostics offline' },
];

interface PaletteItem {
  id: string;
  group: string;
  title: string;
  subtitle: string;
  badge?: string;
  icon: React.ComponentType<{ className?: string }>;
  onSelect: () => void;
}

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigatePanel: (panelId: string) => void;
  onInspectIncident: (ticketNumber: string) => void;
  onOpenSitRep: () => void;
  onSyncOffline: () => void;
  onExportGadisaCsv: () => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  onNavigatePanel,
  onInspectIncident,
  onOpenSitRep,
  onSyncOffline,
  onExportGadisaCsv,
}) => {
  const {
    incidents,
    convoyMissions,
    monetaryDonations,
    warehouseHubs,
    beneficiaries,
    staffAccounts,
  } = useAppState();
  const { getLocalized } = useLanguage();

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const allItems = useMemo<PaletteItem[]>(() => {
    const items: PaletteItem[] = [
      {
        id: 'action-sitrep',
        group: 'Quick Action',
        title: 'Generate & Print Live Cluster SitRep',
        subtitle: 'Open official Proclamation 244/2014 operational report modal',
        badge: 'PDF / Print',
        icon: FileText,
        onSelect: () => {
          onOpenSitRep();
          onClose();
        },
      },
      {
        id: 'action-sync',
        group: 'Quick Action',
        title: 'Sync Offline 2G / Edge Field Queue',
        subtitle: 'Push queued incidents & beneficiary entries to regional ledger',
        badge: 'Offline Sync',
        icon: RefreshCw,
        onSelect: () => {
          onSyncOffline();
          onClose();
        },
      },
      {
        id: 'action-csv',
        group: 'Quick Action',
        title: 'Export Gaaddisa Compliance CSV Ledger',
        subtitle: 'Download regional Gumaata, convoy, and inventory transparency CSV',
        badge: 'CSV',
        icon: Download,
        onSelect: () => {
          onExportGadisaCsv();
          onClose();
        },
      },
      ...PANEL_TARGETS.map((p) => ({
        id: `nav-${p.id}`,
        group: 'Command Module',
        title: p.label,
        subtitle: `Jump to module (${p.keywords})`,
        icon: Compass,
        onSelect: () => {
          onNavigatePanel(p.id);
          onClose();
        },
      })),
      ...incidents.map((inc) => ({
        id: `inc-${inc.id}`,
        group: 'Incident Ticket',
        title: `${inc.ticketNumber} · ${inc.woreda} (${inc.kebele})`,
        subtitle: `${inc.category.toUpperCase()} • ${inc.affectedPeopleEstimated.toLocaleString()} affected • Reporter: ${inc.reporterName}`,
        badge: inc.severity.toUpperCase(),
        icon: AlertTriangle,
        onSelect: () => {
          onInspectIncident(inc.ticketNumber);
          onClose();
        },
      })),
      ...convoyMissions.map((c) => ({
        id: `convoy-${c.id}`,
        group: 'Fleet Convoy',
        title: `${c.convoyCode} · Plate ${c.vehiclePlate}`,
        subtitle: `${c.cargoSummary} → ${c.destinationWoreda} (${c.driverName})`,
        badge: c.checkpointStatus.replace(/_/g, ' '),
        icon: Truck,
        onSelect: () => {
          onNavigatePanel('fleet');
          onClose();
        },
      })),
      ...monetaryDonations.slice(0, 15).map((tx) => ({
        id: `tx-${tx.id}`,
        group: 'Payment TX',
        title: `${tx.transactionHash} · ETB ${tx.amountETB.toLocaleString()}`,
        subtitle: `${tx.donorName} via ${tx.paymentGateway.toUpperCase()} • ${tx.campaignTitle}`,
        badge: tx.status,
        icon: Coins,
        onSelect: () => {
          onNavigatePanel('payments');
          onClose();
        },
      })),
      ...warehouseHubs.map((hub) => ({
        id: `hub-${hub.id}`,
        group: 'Mana Kuusaa Hub',
        title: `${getLocalized(hub.name)} (${hub.location})`,
        subtitle: `Grain: ${hub.grainStockQtl.toLocaleString()} Qtl · Medical: ${hub.medicalKitsCount} kits`,
        badge: hub.qaGrade,
        icon: Warehouse,
        onSelect: () => {
          onNavigatePanel('warehouses');
          onClose();
        },
      })),
      ...beneficiaries.slice(0, 15).map((hh) => ({
        id: `hh-${hh.id}`,
        group: 'Beneficiary HH',
        title: `${hh.householdCode} · ${hh.headOfHousehold}`,
        subtitle: `${hh.woreda} (${hh.kebele}) • Family size ${hh.familySize}`,
        badge: hh.status,
        icon: HeartHandshake,
        onSelect: () => {
          onNavigatePanel('beneficiaries');
          onClose();
        },
      })),
      ...staffAccounts.map((st) => ({
        id: `staff-${st.id}`,
        group: 'Staff Account',
        title: `${st.fullName} (@${st.username})`,
        subtitle: `Badge: ${st.badgeId} • Role: ${st.role} • Cluster: ${st.assignedClusterId}`,
        badge: st.isActive ? 'Active' : 'Suspended',
        icon: Users,
        onSelect: () => {
          onNavigatePanel('rbac');
          onClose();
        },
      })),
    ];
    return items;
  }, [
    incidents,
    convoyMissions,
    monetaryDonations,
    warehouseHubs,
    beneficiaries,
    staffAccounts,
    getLocalized,
    onNavigatePanel,
    onInspectIncident,
    onOpenSitRep,
    onSyncOffline,
    onExportGadisaCsv,
    onClose,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 14);
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q) ||
          (item.badge && item.badge.toLowerCase().includes(q))
      )
      .slice(0, 20);
  }, [allItems, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!isOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length === 0 ? 0 : (prev + 1) % filtered.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length === 0 ? 0 : (prev - 1 + filtered.length) % filtered.length
      );
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      filtered[activeIndex].onSelect();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-16 px-4"
      onClick={onClose}
      onKeyDown={handleKeyDown}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 dark:border-slate-800">
          <Search className="w-4 h-4 text-gadaa-purple shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tickets (BG-2026-...), convoys, TX hashes, HH codes, hubs, staff, or actions..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              No matching Command Console modules or operational records for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={item.onSelect}
                  className={`w-full text-left px-4 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                    isSelected
                      ? 'bg-gadaa-purple/10 dark:bg-purple-900/30'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-gadaa-purple text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {item.group} • {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {item.badge && (
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {item.badge}
                      </span>
                    )}
                    {isSelected && <CornerDownLeft className="w-3.5 h-3.5 text-gadaa-purple" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
          <span>↑↓ Navigate • Enter Open • Esc Close</span>
          <span className="font-mono font-semibold">Ctrl+K / ⌘K</span>
        </div>
      </div>
    </div>
  );
};

export default CommandPaletteModal;
