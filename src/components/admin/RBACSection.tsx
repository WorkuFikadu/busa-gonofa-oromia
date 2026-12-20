import React, { useState, useEffect, useMemo } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAppState } from '../../context/AppStateContext';
import { zonesData } from '../../data/zonesData';
import { clustersData, getClusterById } from '../../data/clustersData';
import { backendService } from '../../services/backendService';
import { ClusterId } from '../../types';
import {
  ROLE_CONFIG,
  AUDIT_STATUS_CONFIG,
  RISK_BADGE_MAP,
  hasPermission,
} from './adminConfig';
import AdminIncidentsPanel from './AdminIncidentsPanel';
import AdminLogisticsPanel from './AdminLogisticsPanel';
import AdminTacticalMapPanel from './AdminTacticalMapPanel';
import AdminFleetBudgetPanel from './AdminFleetBudgetPanel';
import CommandPaletteModal from './CommandPaletteModal';
import SitRepModal from '../clearinghouse/SitRepModal';
import BeneficiaryLedgerSection from '../beneficiaries/BeneficiaryLedgerSection';
import {
  AdminVolunteersPanel,
  AdminGadisaPanel,
  AdminAlertsPanel,
  AdminGovernancePanel,
  AdminAuditPanel,
} from './AdminOperationsPanels';
import {
  AlertTriangle,
  Terminal,
  Warehouse,
  BarChart3,
  Users,
  Megaphone,
  Activity,
  ChevronDown,
  X,
  Sun,
  Moon,
  LogOut,
  ArrowLeft,
  Menu,
  PlusCircle,
  Send,
  FileText,
  Clock,
  Globe,
  Scale,
  Database,
  RefreshCw,
  UserCheck,
  ShieldCheck,
  WifiOff,
  Compass,
  Wheat,
  Coins,
  HeartHandshake,
  FileSpreadsheet,
  MapPin,
  Truck,
  Wallet,
  Search,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

type AdminPanelId =
  | 'dashboard'
  | 'tactical-map'
  | 'incidents'
  | 'fleet'
  | 'budget'
  | 'payments'
  | 'warehouses'
  | 'beneficiaries'
  | 'volunteers'
  | 'gadisa'
  | 'ticker'
  | 'rbac'
  | 'audit';

interface RBACSectionProps {
  darkMode: boolean;
  toggleDarkMode: () => void;
}

const HAZARD_COLORS: Record<string, string> = {
  drought: '#e6a117',
  flood: '#3b82f6',
  displacement: '#6b21a8',
  landslide: '#dc2626',
  crop_pest: '#0d6b3e',
  livestock_disease: '#0891b2',
  fire: '#ea580c',
  other: '#64748b',
};

const RBACSection: React.FC<RBACSectionProps> = ({ darkMode, toggleDarkMode }) => {
  const { language, setLanguage, getLocalized } = useLanguage();
  const {
    incidents,
    auditLog,
    logAction,
    monetaryDonations,
    inKindManifests,
    warehouseHubs,
    beneficiaries,
    distributions,
    rebalanceTransfers,
    volunteers,
    convoyMissions,
    budgetAllocations,
    staffAccounts,
    currentUser,
    logout,
    setActiveTab,
    resetDemoState,
    cloudSyncStatus,
    lastCloudSyncAt,
    refreshFromCloud,
    offlinePendingCount,
    syncOfflineQueue,
  } = useAppState();

  const [activePanel, setActivePanel] = useState<AdminPanelId>('dashboard');
  const [clusterScope, setClusterScope] = useState<ClusterId | 'all'>('all');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [sitRepOpen, setSitRepOpen] = useState(false);
  const [inspectTicket, setInspectTicket] = useState<string | null>(null);
  const [backendStatus, setBackendStatus] = useState<{
    mode: 'supabase' | 'local-indexeddb';
    serverReachable: boolean;
  }>({ mode: 'local-indexeddb', serverReachable: false });

  useEffect(() => {
    void backendService.checkHealth().then((res) => {
      setBackendStatus({ mode: res.mode, serverReachable: res.serverReachable });
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleInspectIncidentFromCommand = (ticketNumber: string) => {
    setInspectTicket(ticketNumber);
    setActivePanel('incidents');
  };

  const scopedIncidents = useMemo(
    () => (clusterScope === 'all' ? incidents : incidents.filter((i) => i.clusterId === clusterScope)),
    [incidents, clusterScope]
  );

  const scopedDonations = useMemo(
    () => (clusterScope === 'all' ? monetaryDonations : monetaryDonations.filter((d) => d.clusterId === clusterScope)),
    [monetaryDonations, clusterScope]
  );

  const scopedHubs = useMemo(
    () => (clusterScope === 'all' ? warehouseHubs : warehouseHubs.filter((h) => h.clusterId === clusterScope)),
    [warehouseHubs, clusterScope]
  );

  const pendingIncidents = scopedIncidents.filter((i) => i.status === 'pending').length;
  const pendingPayments = scopedDonations.filter((d) => d.status === 'pending').length;
  const pendingVolunteers = volunteers.filter((v) => v.status === 'pending').length;
  const activeConvoys = convoyMissions.filter(
    (c) => (clusterScope === 'all' || c.clusterId === clusterScope) && c.checkpointStatus !== 'delivered'
  ).length;
  const pendingBudgets = budgetAllocations.filter(
    (b) => (clusterScope === 'all' || b.clusterId === clusterScope) && b.status === 'pending_gadisa'
  ).length;
  const totalFunds = scopedDonations
    .filter((d) => d.status === 'settled')
    .reduce((s, d) => s + d.amountETB, 0);
  const totalZonesCritical = zonesData.filter(
    (z) => z.riskLevel === 'critical' && (clusterScope === 'all' || z.clusterId === clusterScope)
  ).length;
  const totalGrainQtl = scopedHubs.reduce((s, h) => s + h.grainStockQtl, 0);

  const clusterChartData = useMemo(
    () =>
      clustersData.map((c) => {
        const liveHub = warehouseHubs.find((h) => h.clusterId === c.id);
        return {
          name: getLocalized(c.shortName).replace(' Oromia', ''),
          reservesK: Math.round((liveHub ? liveHub.grainStockQtl : c.grainReserveQtl) / 1000),
          convoys: c.activeDispatches,
        };
      }),
    [warehouseHubs, getLocalized]
  );

  const hazardPieData = useMemo(() => {
    const counts: Record<string, number> = {};
    scopedIncidents.forEach((inc) => {
      counts[inc.category] = (counts[inc.category] || 0) + 1;
    });
    const entries = Object.entries(counts).map(([cat, value]) => ({
      name: cat.replace('_', ' ').replace(/\b\w/g, (m) => m.toUpperCase()),
      key: cat,
      value,
    }));
    return entries.length > 0 ? entries : [{ name: 'No Incidents', key: 'other', value: 1 }];
  }, [scopedIncidents]);

  const canExport = hasPermission(currentUser?.role, 'export_ledger');
  const canReset = hasPermission(currentUser?.role, 'reset_system');

  const handleExportLedger = () => {
    if (!canExport) return;
    const payload = {
      exportedAt: new Date().toISOString(),
      exportedBy: currentUser?.fullName || 'Command Admin',
      clusterScope,
      structure: 'Oromia 2026 6-Cluster Administrative Reform',
      clusters: clustersData.map((c) => ({ code: c.code, name: c.name.en, hubs: c.primaryHubs })),
      incidents: scopedIncidents,
      monetaryDonations: scopedDonations,
      inKindManifests,
      warehouseHubs: scopedHubs,
      rebalanceTransfers,
      beneficiaries,
      distributions,
      volunteers,
      auditLog,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `busa-gonofa-6cluster-ledger-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    logAction('LEDGER_EXPORTED', 'RBAC Audit', `Exported 6-Cluster JSON ledger (scope: ${clusterScope})`);
  };

  const handleExportClusterCSV = () => {
    if (!canExport) return;
    const header = [
      'Record Type',
      'Reference Code',
      'Cluster',
      'Legacy Zone / Woreda',
      'Status / Confirmation',
      'Metric / Amount',
      'Timestamp',
    ];
    const rows: string[] = [];
    scopedIncidents.forEach((i) => {
      rows.push(
        ['INCIDENT', i.ticketNumber, i.clusterId, `${i.legacy_zone_id} / ${i.woreda}`, i.status, `${i.affectedPeopleEstimated} affected`, i.createdAt]
          .map((c) => `"${String(c).replace(/"/g, '""')}"`)
          .join(',')
      );
    });
    scopedDonations.forEach((d) => {
      rows.push(
        ['GUMAATA_DONATION', d.transactionHash, d.clusterId, d.paymentGateway, d.status, `ETB ${d.amountETB}`, d.timestamp]
          .map((c) => `"${String(c).replace(/"/g, '""')}"`)
          .join(',')
      );
    });
    distributions.forEach((dist) => {
      if (clusterScope !== 'all' && dist.clusterId !== clusterScope) return;
      rows.push(
        ['KEBELE_DISTRIBUTION', dist.receiptCode, dist.clusterId, `${dist.woreda} / ${dist.kebele}`, dist.aidType, dist.quantityDisplay, dist.distributedAt]
          .map((c) => `"${String(c).replace(/"/g, '""')}"`)
          .join(',')
      );
    });
    const blob = new Blob([[header.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `busa-gonofa-gaaddisa-audit-${clusterScope}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    logAction('GADISA_CSV_EXPORTED', 'RBAC Audit', `Exported unified Gaaddisa CSV ledger (scope: ${clusterScope})`);
  };

  const navGroups: {
    groupLabel: string;
    items: { id: AdminPanelId; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[];
  }[] = [
    {
      groupLabel: 'Command & Operations',
      items: [
        { id: 'dashboard', label: '6-Cluster Overview', icon: BarChart3 },
        { id: 'tactical-map', label: 'Tactical GIS War Room', icon: MapPin },
        {
          id: 'incidents',
          label: 'Incident Triage',
          icon: AlertTriangle,
          badge: pendingIncidents > 0 ? pendingIncidents : undefined,
        },
        {
          id: 'fleet',
          label: 'Fleet & Convoys',
          icon: Truck,
          badge: activeConvoys > 0 ? activeConvoys : undefined,
        },
        {
          id: 'budget',
          label: 'Cluster Budget Ledger',
          icon: Wallet,
          badge: pendingBudgets > 0 ? pendingBudgets : undefined,
        },
        {
          id: 'payments',
          label: 'Payment Confirmations',
          icon: Coins,
          badge: pendingPayments > 0 ? pendingPayments : undefined,
        },
        { id: 'warehouses', label: 'Mana Kuusaa Hubs', icon: Warehouse },
        {
          id: 'beneficiaries',
          label: 'Kebele Beneficiaries',
          icon: HeartHandshake,
          badge: distributions.length,
        },
        {
          id: 'volunteers',
          label: 'Volunteer Corps',
          icon: UserCheck,
          badge: pendingVolunteers > 0 ? pendingVolunteers : undefined,
        },
      ],
    },
    {
      groupLabel: 'Oversight & Early Warning',
      items: [
        { id: 'gadisa', label: 'Gaaddisa Oversight', icon: Scale },
        { id: 'ticker', label: 'Geo-Alerts & Ticker', icon: Megaphone },
      ],
    },
    {
      groupLabel: 'System Administration',
      items: [
        {
          id: 'rbac',
          label: 'Users, Roles & RBAC',
          icon: Users,
          badge: staffAccounts.length,
        },
        { id: 'audit', label: 'Audit & Diagnostics', icon: Terminal },
      ],
    },
  ];

  const activePanelTitle =
    navGroups.flatMap((g) => g.items).find((item) => item.id === activePanel)?.label || '6-Cluster Overview';

  return (
    <div className="flex w-full flex-1 h-full overflow-hidden bg-gadaa-lattice">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/55 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Executive Command Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-gradient-to-b from-[#062415] via-[#0f172a] to-[#240a4d] border-r border-gadaa-purple/30 text-slate-300 flex flex-col transform transition-transform duration-300 lg:relative lg:translate-x-0 shrink-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 flex items-center justify-between px-5 border-b border-white/10 text-white shrink-0">
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="BG" className="w-9 h-9 rounded-full border-2 border-gadaa-gold bg-white object-cover" />
            <div>
              <span className="font-black text-sm block leading-tight">Busa Gonofaa RBAC</span>
              <span className="text-[10px] text-gadaa-gold font-bold tracking-wide">2026 6-Cluster Command</span>
            </div>
          </div>
          <button className="lg:hidden text-slate-400 hover:text-white" onClick={() => setSidebarOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-5">
          {navGroups.map((group) => (
            <div key={group.groupLabel} className="space-y-1">
              <div className="px-3 text-[10px] font-black uppercase tracking-widest text-slate-400/80 mb-1.5">
                {group.groupLabel}
              </div>
              {group.items.map((panel) => {
                const Icon = panel.icon;
                const isActive = activePanel === panel.id;
                return (
                  <button
                    key={panel.id}
                    onClick={() => {
                      setActivePanel(panel.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white shadow-md shadow-black/20'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{panel.label}</span>
                    {panel.badge !== undefined && (
                      <span className="ml-auto bg-gadaa-red text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                        {panel.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {currentUser && (
          <div className="p-4 border-t border-white/10 shrink-0 bg-black/20">
            <div className="p-3 rounded-2xl bg-white/[0.08] border border-white/10 text-xs mb-3 space-y-1.5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-gadaa-green to-gadaa-purple text-white font-black text-xs flex items-center justify-center flex-shrink-0 border border-gadaa-gold/50">
                  {currentUser.fullName.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-white truncate">{currentUser.fullName}</div>
                  <div className="text-[10px] font-mono text-emerald-300">{currentUser.badgeId}</div>
                </div>
              </div>
              <div className="text-[11px] text-gadaa-gold font-bold leading-snug pt-0.5">
                {ROLE_CONFIG[currentUser.role].shortLabel} · {ROLE_CONFIG[currentUser.role].tier}
              </div>
              {currentUser.assignedClusterId && (
                <div className="text-[11px] text-slate-300 flex items-center justify-between">
                  <span>Assigned: {getClusterById(currentUser.assignedClusterId).code}</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" title="Authenticated Session" />
                </div>
              )}
            </div>
            <button
              onClick={logout}
              className="w-full flex items-center justify-center gap-2 bg-red-500/20 hover:bg-red-500/35 border border-red-400/20 text-red-200 py-2 rounded-xl text-xs font-bold transition-colors"
            >
              <LogOut className="w-4 h-4" /> Log out
            </button>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <header className="h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 sm:px-6 shadow-sm z-10 shrink-0 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              className="lg:hidden p-2 -ml-2 text-slate-600 dark:text-slate-400 rounded-lg"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-black text-slate-900 dark:text-white truncate">
                {activePanelTitle}
              </h1>
              <p className="text-[11px] text-slate-500 hidden md:block">
                Proclamation 244/2014 & Reg. 235/2015 Command Console
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 transition-colors"
              title="Open Global Command Search (Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5 text-gadaa-purple" />
              <span>Command</span>
              <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                Ctrl+K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setSitRepOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gadaa-purple hover:bg-purple-800 text-white text-xs font-bold shadow-sm transition-colors"
            >
              <FileText className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print SitRep</span>
            </button>

            {/* Global Cluster Scope Filter */}
            <div className="hidden sm:flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-gadaa-purple" />
              <select
                value={clusterScope}
                onChange={(e) => setClusterScope(e.target.value as ClusterId | 'all')}
                className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold rounded-lg"
              >
                <option value="all">All 6 Clusters</option>
                {clustersData.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} · {getLocalized(c.shortName)}
                  </option>
                ))}
              </select>
            </div>

            {offlinePendingCount > 0 && (
              <button
                type="button"
                onClick={() => void syncOfflineQueue()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 text-xs font-bold"
              >
                <WifiOff className="w-3.5 h-3.5" /> Sync ({offlinePendingCount})
              </button>
            )}

            <div className="relative flex items-center">
              <Globe className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 pointer-events-none" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'om' | 'en' | 'am')}
                className="appearance-none pl-7 pr-6 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold rounded-lg"
              >
                <option value="en">Eng</option>
                <option value="om">Oro</option>
                <option value="am">አማ</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2 pointer-events-none" />
            </div>

            <button
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-gadaa-green px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Public Portal</span>
            </button>

            <button
              onClick={toggleDarkMode}
              aria-label="Toggle theme"
              className="p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {activePanel === 'dashboard' && (
              <div className="space-y-6">
                {/* Executive Command Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      onClick={() => setActiveTab('crisis-center')}
                      className="flex items-center gap-2 bg-gadaa-green hover:bg-gadaa-greenDark text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow transition-colors"
                    >
                      <PlusCircle className="w-4 h-4" /> New Field Report
                    </button>
                    <button
                      onClick={() => setActivePanel('tactical-map')}
                      className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold shadow-sm hover:border-gadaa-green/50"
                    >
                      <MapPin className="w-4 h-4 text-gadaa-green" /> Tactical GIS War Room
                    </button>
                    <button
                      onClick={() => setActivePanel('fleet')}
                      className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold shadow-sm hover:border-gadaa-purple/50"
                    >
                      <Truck className="w-4 h-4 text-gadaa-purple" /> Fleet &amp; Convoys
                    </button>
                    <button
                      onClick={() => setActivePanel('ticker')}
                      className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold shadow-sm hover:border-gadaa-red/50"
                    >
                      <Megaphone className="w-4 h-4 text-gadaa-red" /> Broadcast Alert
                    </button>
                    <button
                      onClick={() => setActivePanel('warehouses')}
                      className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold shadow-sm hover:border-amber-400"
                    >
                      <Send className="w-4 h-4 text-amber-500" /> Mana Kuusaa Pipeline
                    </button>
                    <button
                      disabled={!canExport}
                      onClick={handleExportLedger}
                      className="flex items-center gap-2 bg-gadaa-purple hover:bg-purple-800 disabled:opacity-40 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-sm"
                    >
                      <FileText className="w-4 h-4" /> Export Cluster JSON
                    </button>
                    <button
                      disabled={!canExport}
                      onClick={handleExportClusterCSV}
                      className="flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-sm"
                    >
                      <FileSpreadsheet className="w-4 h-4" /> Export Gaaddisa CSV
                    </button>
                    {canReset && (
                      <button
                        onClick={() => setConfirmResetOpen(true)}
                        className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 px-4 py-2.5 rounded-xl text-xs font-bold shadow-sm hover:border-red-400 hover:text-red-600"
                      >
                        <RefreshCw className="w-4 h-4" /> Reset Local Data
                      </button>
                    )}
                  </div>
                </div>

                {/* Persistence & API Health Bar */}
                <div className="glass-card rounded-2xl border border-gadaa-purple/25 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <Database className="w-4 h-4 text-gadaa-green" />
                    <span className="font-bold text-slate-800 dark:text-white">Persistence Engine:</span>
                    <span className="px-2.5 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300">
                      {backendStatus.mode === 'supabase'
                        ? 'Supabase PostgreSQL + IndexedDB Offline Sync'
                        : 'IndexedDB Persistent Store (Reload Safe)'}
                    </span>
                    {currentUser && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                        <ShieldCheck className="w-3.5 h-3.5 text-gadaa-purple" />
                        {ROLE_CONFIG[currentUser.role].shortLabel}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-slate-500">
                    <Activity className="w-3.5 h-3.5 text-gadaa-purple" />
                    <span>
                      Vercel Serverless API:{' '}
                      <strong className={backendStatus.serverReachable ? 'text-emerald-600' : 'text-amber-600'}>
                        {backendStatus.serverReachable ? 'Connected (/api/health)' : 'Local Static Mode'}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => void refreshFromCloud()}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gadaa-purple/10 text-gadaa-purple dark:text-regPurple-300 font-bold hover:bg-gadaa-purple hover:text-white transition-colors"
                    >
                      <RefreshCw className={`w-3 h-3 ${cloudSyncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                      {lastCloudSyncAt ? `Synced ${new Date(lastCloudSyncAt).toLocaleTimeString()}` : 'Sync Cloud'}
                    </button>
                  </div>
                </div>

                {/* 6 Interactive Executive KPIs */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                  {[
                    {
                      label: 'Active Clusters',
                      value: clusterScope === 'all' ? '6' : '1',
                      sub: '21 Legacy Zones',
                      color: 'text-gadaa-purple dark:text-regPurple-300',
                      target: 'rbac' as AdminPanelId,
                    },
                    {
                      label: 'Pending Incidents',
                      value: pendingIncidents,
                      sub: `${scopedIncidents.length} total filed`,
                      color: 'text-red-600',
                      target: 'incidents' as AdminPanelId,
                    },
                    {
                      label: 'Gumaata Paid (ETB)',
                      value: `${(totalFunds / 1000000).toFixed(2)}M`,
                      sub:
                        pendingPayments > 0
                          ? `${pendingPayments} awaiting confirm`
                          : `${scopedDonations.length} transactions`,
                      color: 'text-gadaa-green',
                      target: 'payments' as AdminPanelId,
                    },
                    {
                      label: 'Grain Reserve (Qtl)',
                      value: `${(totalGrainQtl / 1000000).toFixed(2)}M`,
                      sub: `${scopedHubs.length} Sovereign Hubs`,
                      color: 'text-amber-600',
                      target: 'warehouses' as AdminPanelId,
                    },
                    {
                      label: 'Critical Zones',
                      value: totalZonesCritical,
                      sub: `${volunteers.length} Volunteers`,
                      color: 'text-gadaa-red',
                      target: 'volunteers' as AdminPanelId,
                    },
                    {
                      label: 'Audit Entries',
                      value: auditLog.length,
                      sub: 'Immutable Log',
                      color: 'text-blue-600',
                      target: 'audit' as AdminPanelId,
                    },
                  ].map((stat) => (
                    <button
                      key={stat.label}
                      type="button"
                      onClick={() => setActivePanel(stat.target)}
                      className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-gadaa-purple/50 p-4 flex flex-col items-center justify-center transition-all hover:-translate-y-0.5 text-center"
                    >
                      <div className={`font-black text-2xl ${stat.color}`}>{stat.value}</div>
                      <div className="text-xs font-bold text-slate-700 dark:text-slate-200 mt-1">{stat.label}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{stat.sub}</div>
                    </button>
                  ))}
                </div>

                {/* Analytics Charts + Recent Activity */}
                <div className="grid lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 grid sm:grid-cols-2 gap-6">
                    <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
                      <h3 className="font-bold text-slate-800 dark:text-white text-sm mb-4 flex items-center gap-2">
                        <Wheat className="w-4 h-4 text-gadaa-green" /> 6-Cluster Grain Reserves (000s Qtl)
                      </h3>
                      <div className="h-60">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={clusterChartData} margin={{ top: 5, right: 12, left: 0, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.2} />
                            <XAxis
                              dataKey="name"
                              interval={0}
                              padding={{ left: 10, right: 10 }}
                              tick={{ fontSize: 9, fill: '#64748b' }}
                            />
                            <YAxis tick={{ fontSize: 11, fill: '#64748b' }} width={35} />
                            <RechartsTooltip />
                            <Bar dataKey="reservesK" name="Grain (K Qtl)" fill="#0d6b3e" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
                      <h3 className="font-bold text-slate-800 dark:text-white mb-4 text-sm flex items-center gap-2">
                        <Coins className="w-4 h-4 text-gadaa-gold" /> Live Incidents by Hazard Category
                      </h3>
                      <div className="h-60">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={hazardPieData}
                              cx="50%"
                              cy="50%"
                              innerRadius={52}
                              outerRadius={74}
                              paddingAngle={5}
                              dataKey="value"
                            >
                              {hazardPieData.map((entry) => (
                                <Cell key={entry.key} fill={HAZARD_COLORS[entry.key] || '#64748b'} />
                              ))}
                            </Pie>
                            <RechartsTooltip />
                            <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>

                  <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col h-[340px]">
                    <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                      <h3 className="font-bold text-slate-800 dark:text-white text-sm">Recent Cluster Activity</h3>
                      <button
                        onClick={() => setActivePanel('audit')}
                        className="text-xs text-gadaa-purple dark:text-regPurple-300 hover:underline font-bold"
                      >
                        View All
                      </button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                      {auditLog.slice(0, 6).map((log) => (
                        <div key={log.id} className="flex gap-3">
                          <div className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <div className={`w-2 h-2 rounded-full ${AUDIT_STATUS_CONFIG[log.status]?.dot}`} />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                              {log.action}
                            </div>
                            <div className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">{log.details}</div>
                            <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {new Date(log.timestamp).toLocaleTimeString()}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 6-Cluster Command Matrix Table */}
                <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 overflow-x-auto">
                  <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <h3 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
                      <Compass className="w-4 h-4 text-gadaa-purple" /> 6-Cluster Administrative Command Matrix
                    </h3>
                    <span className="text-[11px] text-slate-500">Click a cluster to filter command scope</span>
                  </div>
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 uppercase">
                      <tr>
                        {[
                          'Cluster & Hubs',
                          'Chief Administrator (VP)',
                          'Risk Level',
                          'Grain Reserve',
                          'Active Convoys',
                          'Aanaalee / Kebeles',
                          'Next Gaaddisa',
                        ].map((h) => (
                          <th key={h} className="text-left px-4 py-3 font-bold whitespace-nowrap">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {clustersData.map((c) => {
                        const isSelected = clusterScope === c.id;
                        return (
                          <tr
                            key={c.id}
                            onClick={() => setClusterScope((prev) => (prev === c.id ? 'all' : c.id))}
                            className={`cursor-pointer transition-colors ${
                              isSelected
                                ? 'bg-gadaa-purple/10 dark:bg-gadaa-purple/20'
                                : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                            }`}
                          >
                            <td className="px-4 py-3">
                              <div className="font-black text-slate-900 dark:text-white">
                                {c.code} · {getLocalized(c.shortName)}
                              </div>
                              <div className="text-[11px] text-slate-500">{c.primaryHubs.join(' & ')}</div>
                            </td>
                            <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-200">
                              {c.chiefAdministrator.split(' (')[0]}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                                  RISK_BADGE_MAP[c.riskLevel]
                                }`}
                              >
                                {c.riskLevel}
                              </span>
                            </td>
                            <td className="px-4 py-3 font-bold text-gadaa-green">
                              {c.grainReserveQtl.toLocaleString()} Qtl
                            </td>
                            <td className="px-4 py-3 font-bold text-slate-800 dark:text-white">{c.activeDispatches}</td>
                            <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                              {c.woredasCount} Aanaalee · {c.kebelesCount.toLocaleString()} Kebeles
                            </td>
                            <td className="px-4 py-3 font-mono text-slate-500">{c.gadisaNextSession}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activePanel === 'tactical-map' && (
              <AdminTacticalMapPanel
                clusterFilter={clusterScope}
                onInspectIncident={handleInspectIncidentFromCommand}
                onOpenFleet={() => setActivePanel('fleet')}
              />
            )}
            {activePanel === 'incidents' && (
              <AdminIncidentsPanel
                clusterFilter={clusterScope}
                initialInspectTicket={inspectTicket}
                onClearInspectTicket={() => setInspectTicket(null)}
                onOpenSitRep={() => setSitRepOpen(true)}
              />
            )}
            {activePanel === 'fleet' && (
              <AdminFleetBudgetPanel clusterFilter={clusterScope} mode="fleet" />
            )}
            {activePanel === 'budget' && (
              <AdminFleetBudgetPanel clusterFilter={clusterScope} mode="budget" />
            )}
            {(activePanel === 'warehouses' || activePanel === 'payments') && (
              <AdminLogisticsPanel
                clusterFilter={clusterScope}
                initialSubTab={activePanel === 'payments' ? 'ledger' : 'hubs'}
              />
            )}
            {activePanel === 'beneficiaries' && (
              <BeneficiaryLedgerSection clusterFilter={clusterScope} embedded />
            )}
            {activePanel === 'volunteers' && <AdminVolunteersPanel clusterFilter={clusterScope} />}
            {activePanel === 'gadisa' && <AdminGadisaPanel clusterFilter={clusterScope} />}
            {activePanel === 'ticker' && <AdminAlertsPanel />}
            {activePanel === 'rbac' && <AdminGovernancePanel />}
            {activePanel === 'audit' && <AdminAuditPanel onExportJSON={handleExportLedger} />}
          </div>
        </div>
      </div>

      {/* Global Ctrl+K Command Palette */}
      <CommandPaletteModal
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onNavigatePanel={(panelId) => setActivePanel(panelId as AdminPanelId)}
        onInspectIncident={handleInspectIncidentFromCommand}
        onOpenSitRep={() => setSitRepOpen(true)}
        onSyncOffline={() => void syncOfflineQueue()}
        onExportGadisaCsv={handleExportClusterCSV}
      />

      {/* Live Cluster SitRep Modal */}
      {sitRepOpen && <SitRepModal onClose={() => setSitRepOpen(false)} />}

      {/* Reset Confirmation Modal */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setConfirmResetOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center gap-3 text-red-600">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="font-black text-base text-slate-900 dark:text-white">Reset Local Sandbox Data?</h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              This will clear local IndexedDB records and restore the default 2026 6-Cluster seed dataset (incidents,
              Gumaata donations, manifests, volunteers, and audit log).
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  void resetDemoState();
                  setConfirmResetOpen(false);
                }}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RBACSection;
