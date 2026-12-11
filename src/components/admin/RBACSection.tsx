import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAppState } from '../../context/AppStateContext';
import { zonesData } from '../../data/zonesData';
import { warehouseHubs } from '../../data/warehouseHubs';
import { clustersData, getClusterById, GADISA_COUNCIL_SESSIONS } from '../../data/clustersData';
import { backendService } from '../../services/backendService';
import { runLocalTriageCopilot } from '../../services/triageCopilot';
import { RBACRole, IncidentReport } from '../../types';
import {
  Shield,
  Lock,
  AlertTriangle,
  Terminal,
  Download,
  Warehouse,
  BarChart3,
  Users,
  Megaphone,
  Activity,
  ChevronDown,
  ChevronUp,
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
  Sparkles,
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

const ROLE_CONFIG: Record<
  RBACRole,
  { label: string; labelOm: string; color: string; bg: string; scope: string }
> = {
  super_admin: {
    label: 'Super-Admin (Finfinnee Executive HQ)',
    labelOm: 'Waajjira Muummee Finfinnee',
    color: 'text-gadaa-red',
    bg: 'bg-red-100 dark:bg-red-900/20',
    scope: 'Regional — Directly accountable to President of Oromia across 6 Clusters',
  },
  cluster_vp: {
    label: 'Cluster Chief Administrator (Regional VP)',
    labelOm: 'Bulchaa Kilaastaraa (Itti Aanaa Pireezidaantii)',
    color: 'text-gadaa-purple dark:text-regPurple-300',
    bg: 'bg-purple-100 dark:bg-purple-900/20',
    scope: 'Cluster-scoped — Development & Peace/Justice Deputies + 4 Sector Groupings',
  },
  gadisa_auditor: {
    label: 'Gaaddisa Oversight Council Auditor',
    labelOm: 'Odiitara Mana Maree Gaaddisaa',
    color: 'text-emerald-700 dark:text-emerald-300',
    bg: 'bg-emerald-100 dark:bg-emerald-900/20',
    scope: 'Quarterly Mobilization, Mana Kuusaa & Financial Audit Compliance',
  },
  zonal_manager: {
    label: 'Sub-Center / Legacy Zone Desk',
    labelOm: 'Wiirtuu Xiqqaafi Godina Duraanii',
    color: 'text-blue-600',
    bg: 'bg-blue-100 dark:bg-blue-900/20',
    scope: 'Sub-Center scoped — legacy_zone_id GIS & warehouse intake verification',
  },
  woreda_operator: {
    label: 'Aanaa / Kebele Offline Field Node',
    labelOm: 'Hojjataa Aanaa fi Gandaa (Offline)',
    color: 'text-amber-600',
    bg: 'bg-amber-100 dark:bg-amber-900/20',
    scope: 'IndexedDB Offline-First — Kebele beneficiary & hazard assessment sync',
  },
};

const AUDIT_STATUS_CONFIG = {
  SUCCESS: {
    badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400',
    dot: 'bg-emerald-500',
  },
  WARNING: {
    badge: 'bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400',
    dot: 'bg-amber-500',
  },
  CRITICAL: {
    badge: 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400',
    dot: 'bg-red-600',
  },
};

interface RBACSectionProps {
  darkMode: boolean;
  toggleDarkMode: () => void;
}

const RBACSection: React.FC<RBACSectionProps> = ({ darkMode, toggleDarkMode }) => {
  const { t, language, setLanguage, getLocalized } = useLanguage();
  const {
    incidents,
    updateIncidentStatus,
    auditLog,
    logAction,
    tickerActive,
    tickerMessage,
    setTickerActive,
    setTickerMessage,
    monetaryDonations,
    inKindManifests,
    currentUser,
    logout,
    setActiveTab,
    resetDemoState,
    cloudSyncStatus,
    lastCloudSyncAt,
    refreshFromCloud,
  } = useAppState();

  const [activePanel, setActivePanel] = useState<
    'dashboard' | 'incidents' | 'warehouses' | 'ticker' | 'gadisa' | 'audit' | 'rbac'
  >('dashboard');
  const [expandedAudit, setExpandedAudit] = useState<string | null>(null);
  const [tickerDraft, setTickerDraft] = useState('');
  const [statusUpdates, setStatusUpdates] = useState<Record<string, { status: string; notes: string }>>({});
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [backendStatus, setBackendStatus] = useState<{
    mode: 'supabase' | 'local-indexeddb';
    serverReachable: boolean;
  }>({ mode: 'local-indexeddb', serverReachable: false });

  useEffect(() => {
    void backendService.checkHealth().then((res) => {
      setBackendStatus({ mode: res.mode, serverReachable: res.serverReachable });
    });
  }, []);

  const pendingIncidents = incidents.filter((i) => i.status === 'pending').length;
  const totalFunds = monetaryDonations.reduce((s, d) => s + d.amountETB, 0);
  const totalZonesCritical = zonesData.filter((z) => z.riskLevel === 'critical').length;
  const totalGrainQtl = warehouseHubs.reduce((s, h) => s + h.grainStockQtl, 0);

  const clusterChartData = clustersData.map((c) => ({
    name: getLocalized(c.shortName).replace(' Oromia', ''),
    reservesK: Math.round(c.grainReserveQtl / 1000),
    convoys: c.activeDispatches,
  }));

  const handleExportLedger = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      structure: 'Oromia 2026 6-Cluster Administrative Reform',
      clusters: clustersData.map((c) => ({ code: c.code, name: c.name.en, hubs: c.primaryHubs })),
      incidents,
      monetaryDonations,
      inKindManifests,
      auditLog,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `busa-gonofa-6cluster-ledger-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    logAction('LEDGER_EXPORTED', 'RBAC Audit', 'Exported 6-Cluster full system JSON ledger');
  };

  const panels = [
    { id: 'dashboard', label: '6-Cluster Overview', icon: BarChart3 },
    {
      id: 'incidents',
      label: 'Cluster Incidents',
      icon: AlertTriangle,
      badge: pendingIncidents > 0 ? pendingIncidents : undefined,
    },
    { id: 'warehouses', label: 'Mana Kuusaa (6 Hubs)', icon: Warehouse },
    { id: 'gadisa', label: 'Gaaddisa Oversight', icon: Scale },
    { id: 'ticker', label: 'Geo-Alert Ticker', icon: Megaphone },
    { id: 'rbac', label: '2026 RBAC Roles', icon: Users },
    { id: 'audit', label: 'Immutable Audit Log', icon: Terminal },
  ];

  return (
    <div className="flex w-full flex-1 h-full overflow-hidden bg-gadaa-lattice">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-68 bg-gradient-to-b from-[#062415] via-[#0f172a] to-[#240a4d] border-r border-gadaa-purple/30 text-slate-300 flex flex-col transform transition-transform duration-300 lg:relative lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 flex items-center justify-between px-5 border-b border-white/10 text-white">
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="BG" className="w-8 h-8 rounded-full border border-gadaa-gold bg-white" />
            <div>
              <span className="font-black text-sm block leading-tight">Busa Gonofaa RBAC</span>
              <span className="text-[10px] text-gadaa-gold font-bold">2026 6-Cluster Command</span>
            </div>
          </div>
          <button className="lg:hidden text-slate-400 hover:text-white" onClick={() => setSidebarOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {panels.map((panel) => {
            const Icon = panel.icon;
            const isActive = activePanel === panel.id;
            return (
              <button
                key={panel.id}
                onClick={() => {
                  setActivePanel(panel.id as typeof activePanel);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white shadow-md'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                {panel.label}
                {panel.badge !== undefined && (
                  <span className="ml-auto bg-gadaa-red text-white text-xs font-bold px-2 py-0.5 rounded-full">
                    {panel.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {currentUser && (
          <div className="p-4 border-t border-white/10">
            <div className="px-3 py-2.5 rounded-xl bg-white/10 text-xs mb-3 space-y-1">
              <div className="font-bold text-white truncate">{currentUser.fullName}</div>
              <div className="text-gadaa-gold font-bold">{ROLE_CONFIG[currentUser.role].label}</div>
              {currentUser.assignedClusterId && (
                <div className="text-[11px] text-emerald-300">
                  Cluster: {getClusterById(currentUser.assignedClusterId).code}
                </div>
              )}
            </div>
            <button
              onClick={logout}
              className="w-full flex items-center justify-center gap-2 bg-red-500/20 text-red-300 hover:bg-red-500/30 py-2 rounded-xl text-xs font-bold transition-colors"
            >
              <LogOut className="w-4 h-4" /> Log out
            </button>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-[calc(100vh)] overflow-hidden">
        <header className="h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 sm:px-6 shadow-sm z-10 shrink-0">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 -ml-2 text-slate-600 dark:text-slate-400 rounded-lg"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-black text-slate-800 dark:text-white hidden sm:block">
              {panels.find((p) => p.id === activePanel)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex items-center">
              <Globe className="w-4 h-4 text-slate-500 absolute left-2 pointer-events-none" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'om' | 'en' | 'am')}
                className="appearance-none pl-8 pr-6 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold rounded-lg"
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
              <ArrowLeft className="w-4 h-4" /> <span className="hidden sm:inline">Public Portal</span>
            </button>
            <button
              onClick={toggleDarkMode}
              className="p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            {activePanel === 'dashboard' && (
              <div className="space-y-6">
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => setActiveTab('crisis-center')}
                    className="flex items-center gap-2 bg-gadaa-green hover:bg-green-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow"
                  >
                    <PlusCircle className="w-4 h-4" /> New Field Report
                  </button>
                  <button
                    onClick={() => setActivePanel('ticker')}
                    className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold shadow-sm"
                  >
                    <Megaphone className="w-4 h-4 text-gadaa-red" /> Broadcast Alert
                  </button>
                  <button
                    onClick={() => setActivePanel('warehouses')}
                    className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold shadow-sm"
                  >
                    <Send className="w-4 h-4 text-amber-500" /> Mana Kuusaa Status
                  </button>
                  <button
                    onClick={handleExportLedger}
                    className="flex items-center gap-2 bg-gadaa-purple text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-sm"
                  >
                    <FileText className="w-4 h-4" /> Export Cluster JSON
                  </button>
                  <button
                    onClick={() => void resetDemoState()}
                    className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 px-4 py-2.5 rounded-xl text-xs font-bold shadow-sm hover:border-red-400 hover:text-red-600"
                  >
                    <RefreshCw className="w-4 h-4" /> Reset Local Data
                  </button>
                </div>

                {/* Persistence & API Health Bar */}
                <div className="glass-card rounded-2xl border border-gadaa-purple/25 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <Database className="w-4 h-4 text-gadaa-green" />
                    <span className="font-bold text-slate-800 dark:text-white">
                      Persistence Engine:
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300">
                      {backendStatus.mode === 'supabase'
                        ? 'Supabase PostgreSQL + IndexedDB Offline Sync'
                        : 'IndexedDB Persistent Store (Reload Safe)'}
                    </span>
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

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                  {[
                    { label: 'Active Clusters', value: '6', color: 'text-gadaa-purple' },
                    { label: 'Pending Incidents', value: pendingIncidents, color: 'text-red-600' },
                    { label: 'Gumaata (ETB)', value: `${(totalFunds / 1000000).toFixed(2)}M`, color: 'text-gadaa-green' },
                    { label: 'Grain Reserve (Qtl)', value: `${(totalGrainQtl / 1000000).toFixed(2)}M`, color: 'text-amber-600' },
                    { label: 'Critical Legacy Zones', value: totalZonesCritical, color: 'text-gadaa-red' },
                    { label: 'Audit Entries', value: auditLog.length, color: 'text-blue-600' },
                  ].map((stat, i) => (
                    <div
                      key={i}
                      className="glass-card rounded-xl border border-slate-200 dark:border-slate-700 p-4 flex flex-col items-center justify-center"
                    >
                      <div className={`font-black text-2xl ${stat.color}`}>{stat.value}</div>
                      <div className="text-xs font-semibold text-slate-500 mt-1 text-center">{stat.label}</div>
                    </div>
                  ))}
                </div>

                <div className="grid lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 grid sm:grid-cols-2 gap-6">
                    <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
                      <h3 className="font-bold text-slate-800 dark:text-white text-sm mb-4">
                        6-Cluster Grain Reserves (000s Qtl)
                      </h3>
                      <div className="h-60">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={clusterChartData} margin={{ top: 5, right: 12, left: 0, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.2} />
                            <XAxis
                              dataKey="name"
                              interval={0}
                              padding={{ left: 16, right: 16 }}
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
                      <h3 className="font-bold text-slate-800 dark:text-white mb-4 text-sm">
                        Incidents by Hazard Category
                      </h3>
                      <div className="h-60">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={[
                                { name: 'Drought', value: 45 },
                                { name: 'Flood', value: 25 },
                                { name: 'Displacement', value: 20 },
                                { name: 'Pest / Other', value: 10 },
                              ]}
                              cx="50%"
                              cy="50%"
                              innerRadius={55}
                              outerRadius={75}
                              paddingAngle={5}
                              dataKey="value"
                            >
                              <Cell fill="#e6a117" />
                              <Cell fill="#3b82f6" />
                              <Cell fill="#6b21a8" />
                              <Cell fill="#0d6b3e" />
                            </Pie>
                            <RechartsTooltip />
                            <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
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
                        className="text-xs text-gadaa-purple hover:underline font-bold"
                      >
                        View All
                      </button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                      {auditLog.slice(0, 5).map((log, i) => (
                        <div key={i} className="flex gap-3">
                          <div className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <div className={`w-2 h-2 rounded-full ${AUDIT_STATUS_CONFIG[log.status]?.dot}`} />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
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
              </div>
            )}

            {activePanel === 'incidents' && (
              <div className="glass-card overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-800 text-xs uppercase text-slate-600 dark:text-slate-400">
                    <tr>
                      {['Ticket', 'Cluster / legacy_zone_id', 'Aanaa & Kebele', 'Category', 'People', 'AI Triage Copilot', 'Status', 'Update'].map(
                        (h) => (
                          <th key={h} className="text-left px-4 py-3 font-semibold">
                            {h}
                          </th>
                        )
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {incidents.map((inc) => {
                      const update = statusUpdates[inc.id];
                      const cl = getClusterById(inc.clusterId);
                      const copilot = runLocalTriageCopilot({
                        description: inc.description,
                        category: inc.category,
                        affectedPeople: inc.affectedPeopleEstimated,
                        clusterId: inc.clusterId,
                        woreda: inc.woreda,
                      });
                      return (
                        <tr key={inc.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="px-4 py-3 font-mono font-bold text-gadaa-green">{inc.ticketNumber}</td>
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
                          <td className="px-4 py-3 text-slate-600 dark:text-slate-400 capitalize text-xs">
                            {inc.category.replace('_', ' ')}
                          </td>
                          <td className="px-4 py-3 font-bold text-slate-800 dark:text-white">
                            {inc.affectedPeopleEstimated.toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            <div className="flex items-center gap-1 font-bold text-gadaa-purple dark:text-regPurple-300">
                              <Sparkles className="w-3 h-3 text-gadaa-gold" />
                              <span>Risk {copilot.riskScore}/100</span>
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {copilot.dispatchPlan.grainQuintals} Qtl · {copilot.dispatchPlan.waterTankers} Tankers
                            </div>
                            {inc.status !== 'dispatched' && inc.status !== 'resolved' && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateIncidentStatus(inc.id, 'dispatched', copilot.rationale.en)
                                }
                                className="mt-1 px-2 py-0.5 rounded bg-gadaa-green text-white text-[10px] font-bold hover:bg-gadaa-greenDark"
                              >
                                AI Dispatch ({copilot.etaHours}h)
                              </button>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`text-xs font-bold px-2 py-1 rounded-full ${
                                inc.status === 'pending'
                                  ? 'bg-amber-100 text-amber-700'
                                  : inc.status === 'verified'
                                  ? 'bg-blue-100 text-blue-700'
                                  : inc.status === 'dispatched'
                                  ? 'bg-gadaa-green/10 text-gadaa-green'
                                  : 'bg-emerald-100 text-emerald-700'
                              }`}
                            >
                              {inc.status}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={update?.status || inc.status}
                              onChange={(e) => {
                                const newStatus = e.target.value as IncidentReport['status'];
                                setStatusUpdates((prev) => ({
                                  ...prev,
                                  [inc.id]: { status: newStatus, notes: update?.notes || '' },
                                }));
                                updateIncidentStatus(inc.id, newStatus, `Updated by ${currentUser?.username || 'Cluster Admin'}`);
                              }}
                              className="text-xs px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                            >
                              {['pending', 'verified', 'dispatched', 'resolved'].map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {activePanel === 'warehouses' && (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {warehouseHubs.map((hub) => {
                  const capPct = Math.round((hub.currentStockTons / hub.capacityTons) * 100);
                  const cl = getClusterById(hub.clusterId);
                  return (
                    <div
                      key={hub.id}
                      className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-black uppercase text-gadaa-purple dark:text-regPurple-300">
                            {cl.code} · {hub.qaGrade}
                          </span>
                          <h3 className="font-bold text-slate-800 dark:text-white text-sm leading-tight mt-0.5">
                            {getLocalized(hub.name)}
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5">{hub.location}</p>
                        </div>
                        <Warehouse className="w-5 h-5 text-gadaa-green flex-shrink-0" />
                      </div>
                      <div>
                        <div className="flex justify-between text-xs mb-1.5">
                          <span className="text-slate-500">Capacity Utilization</span>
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
                          { label: 'Med. & Shelter', value: `${(hub.medicalKitsCount + hub.shelterKitsCount).toLocaleString()}` },
                        ].map((r, i) => (
                          <div key={i} className="bg-slate-50 dark:bg-slate-700/50 rounded-lg px-2.5 py-1.5">
                            <div className="text-slate-400">{r.label}</div>
                            <div className="font-bold text-slate-800 dark:text-white">{r.value}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {activePanel === 'gadisa' && (
              <div className="grid md:grid-cols-2 gap-4">
                {GADISA_COUNCIL_SESSIONS.map((ses) => (
                  <div key={ses.id} className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-xs font-bold text-gadaa-purple">{ses.level} · {ses.quarter}</span>
                        <h3 className="font-black text-base text-slate-900 dark:text-white mt-1">
                          {getLocalized(ses.title)}
                        </h3>
                      </div>
                      <span className="text-xs font-black text-gadaa-green">
                        ETB {(ses.mobilizedETB / 1000000).toFixed(0)}M
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{ses.auditFinding}</p>
                  </div>
                ))}
              </div>
            )}

            {activePanel === 'ticker' && (
              <div className="max-w-2xl glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                    <Megaphone className="w-5 h-5 text-gadaa-red" />
                    {t.rbac?.emergencyTickerToggle}
                  </h3>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tickerActive}
                      onChange={(e) => {
                        setTickerActive(e.target.checked);
                        logAction('TICKER_TOGGLED', 'Emergency Ticker', `Ticker ${e.target.checked ? 'activated' : 'deactivated'}`);
                      }}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 rounded-full peer dark:bg-slate-700 peer-checked:bg-gadaa-red after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full" />
                  </label>
                </div>
                {tickerMessage && (
                  <div className="bg-red-50 dark:bg-red-900/15 border border-red-200 dark:border-red-800 rounded-xl p-3 text-xs text-red-700 dark:text-red-300">
                    <strong>Active Custom Message:</strong> {tickerMessage}
                  </div>
                )}
                <textarea
                  value={tickerDraft}
                  onChange={(e) => setTickerDraft(e.target.value)}
                  placeholder="Enter new Cluster-targeted emergency ticker message..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm resize-none"
                />
                <button
                  onClick={() => {
                    if (tickerDraft.trim()) {
                      setTickerMessage(tickerDraft);
                      logAction('TICKER_UPDATED', 'Emergency Ticker', `Broadcasted: "${tickerDraft.slice(0, 60)}"`);
                      setTickerDraft('');
                    }
                  }}
                  disabled={!tickerDraft.trim()}
                  className="w-full bg-gadaa-red hover:bg-red-700 disabled:opacity-40 text-white py-2.5 rounded-xl font-bold text-sm"
                >
                  Broadcast Updated Alert to Portal Header
                </button>
              </div>
            )}

            {activePanel === 'rbac' && (
              <div className="space-y-4 max-w-3xl">
                {Object.entries(ROLE_CONFIG).map(([role, cfg]) => (
                  <div key={role} className={`${cfg.bg} rounded-2xl border border-current/20 p-5`}>
                    <div className="flex items-center gap-3 mb-2">
                      <Lock className={`w-5 h-5 ${cfg.color}`} />
                      <div>
                        <h3 className={`font-black text-base ${cfg.color}`}>
                          {language === 'om' ? cfg.labelOm : cfg.label}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300">{cfg.scope}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activePanel === 'audit' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                    <Terminal className="w-5 h-5 text-gadaa-purple" />
                    Immutable Audit Trail ({auditLog.length} entries)
                  </h3>
                  <button
                    onClick={handleExportLedger}
                    className="flex items-center gap-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 rounded-xl text-xs font-bold"
                  >
                    <Download className="w-4 h-4" /> {t.rbac?.exportLedger}
                  </button>
                </div>
                <div className="font-mono text-xs space-y-2 max-h-[500px] overflow-y-auto">
                  {auditLog.map((entry) => {
                    const statusCfg = AUDIT_STATUS_CONFIG[entry.status];
                    const isExpanded = expandedAudit === entry.id;
                    return (
                      <div
                        key={entry.id}
                        className="bg-slate-900 dark:bg-slate-950 rounded-xl p-3 border border-slate-700 cursor-pointer"
                        onClick={() => setExpandedAudit(isExpanded ? null : entry.id)}
                      >
                        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                          <span className={`w-2 h-2 rounded-full flex-shrink-0 ${statusCfg.dot}`} />
                          <span className="text-slate-400">{new Date(entry.timestamp).toLocaleString()}</span>
                          <span className={`px-1.5 py-0.5 rounded text-xs font-bold ${statusCfg.badge}`}>{entry.status}</span>
                          <span className="text-amber-400 font-bold">[{entry.action}]</span>
                          <span className="text-slate-300">{entry.targetModule}</span>
                          <span className="ml-auto text-slate-500">
                            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </span>
                        </div>
                        {isExpanded && (
                          <div className="mt-2 pt-2 border-t border-slate-700 text-slate-400 space-y-0.5">
                            <div>actor: <span className="text-green-400">{entry.actor}</span></div>
                            <div>role: <span className="text-purple-400">{entry.role}</span></div>
                            <div>details: <span className="text-slate-200">{entry.details}</span></div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RBACSection;
