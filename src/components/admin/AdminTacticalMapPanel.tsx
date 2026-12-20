import React, { useEffect, useState } from 'react';
import {
  MapPin,
  AlertTriangle,
  Truck,
  Thermometer,
  Droplets,
  RefreshCw,
  ArrowUpRight,
  Warehouse,
} from 'lucide-react';
import InteractiveGISMap from '../asset-map/InteractiveGISMap';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { ClusterId, IncidentReport, WeatherTelemetrySnapshot } from '../../types';
import { getClusterById } from '../../data/clustersData';
import { fetchClusterWeatherTelemetry } from '../../services/weatherTelemetry';
import { INCIDENT_STATUS_BADGE_MAP } from './adminConfig';

const SEVERITY_BADGE_MAP: Record<IncidentReport['severity'], string> = {
  low: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  medium: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  high: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  critical: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

interface AdminTacticalMapPanelProps {
  clusterFilter: ClusterId | 'all';
  onInspectIncident: (ticketNumber: string) => void;
  onOpenFleet?: () => void;
}

const SEVERITY_RANK: Record<IncidentReport['severity'], number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

export const AdminTacticalMapPanel: React.FC<AdminTacticalMapPanelProps> = ({
  clusterFilter,
  onInspectIncident,
  onOpenFleet,
}) => {
  const { incidents, warehouseHubs, convoyMissions } = useAppState();
  const { getLocalized } = useLanguage();

  const [weatherSnapshots, setWeatherSnapshots] = useState<WeatherTelemetrySnapshot[]>([]);
  const [weatherLoading, setWeatherLoading] = useState(false);

  const loadWeather = async (forceRefresh = false) => {
    setWeatherLoading(true);
    try {
      const data = await fetchClusterWeatherTelemetry(forceRefresh);
      setWeatherSnapshots(data);
    } finally {
      setWeatherLoading(false);
    }
  };

  useEffect(() => {
    loadWeather(false);
  }, []);

  const scopedIncidents = incidents
    .filter((inc) => (clusterFilter === 'all' || inc.clusterId === clusterFilter) && inc.status !== 'resolved')
    .sort((a, b) => SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity]);

  const activeConvoys = convoyMissions.filter(
    (c) => (clusterFilter === 'all' || c.clusterId === clusterFilter) && c.checkpointStatus !== 'delivered'
  );

  const scopedHubs = warehouseHubs.filter(
    (h) => clusterFilter === 'all' || h.clusterId === clusterFilter
  );

  const scopedWeather = weatherSnapshots.filter(
    (w) => clusterFilter === 'all' || w.clusterId === clusterFilter
  );

  return (
    <div className="space-y-6">
      {/* Hydro-Meteorological Early Warning Strip */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Thermometer className="w-4 h-4 text-gadaa-purple dark:text-purple-400" />
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              6-Cluster Live Hydro-Meteorological Watch (Open-Meteo)
            </h3>
          </div>
          <button
            type="button"
            onClick={() => loadWeather(true)}
            disabled={weatherLoading}
            className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${weatherLoading ? 'animate-spin' : ''}`} />
            Refresh Telemetry
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2.5">
          {scopedWeather.map((w) => {
            const cluster = getClusterById(w.clusterId);
            const hasAlert = w.floodRisk !== 'normal' || w.droughtStress !== 'normal';
            return (
              <div
                key={w.clusterId}
                className={`rounded-xl border p-2.5 text-xs ${
                  w.floodRisk === 'severe' || w.droughtStress === 'severe'
                    ? 'border-gadaa-red/40 bg-red-50/60 dark:bg-red-950/20'
                    : hasAlert
                    ? 'border-amber-300 bg-amber-50/60 dark:bg-amber-950/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="font-mono font-extrabold text-slate-900 dark:text-white">
                    {cluster?.code || w.clusterId}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                      w.source === 'open-meteo-live'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {w.source === 'open-meteo-live' ? 'LIVE' : 'CACHE'}
                  </span>
                </div>
                <p className="font-semibold text-slate-700 dark:text-slate-300 truncate">{w.hubName}</p>
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  <span>{w.tempMaxC}°C</span>
                  <span className="inline-flex items-center gap-0.5">
                    <Droplets className="w-3 h-3 text-blue-500" />
                    {w.rain24hMm}mm/24h
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-1 flex-wrap">
                  {w.floodRisk !== 'normal' && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 uppercase">
                      Flood {w.floodRisk}
                    </span>
                  )}
                  {w.droughtStress !== 'normal' && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 uppercase">
                      Drought {w.droughtStress}
                    </span>
                  )}
                  {!hasAlert && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      Normal Range
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main War Room Split: Embedded Tactical Leaflet Map + Live Command Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-800/40">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-gadaa-green" />
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Embedded Tactical Command GIS
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Click any live incident marker popup to open its Command Triage &amp; Dispatch modal directly.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold">
              <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300">
                {scopedIncidents.length} Open Incidents
              </span>
              <span className="px-2.5 py-1 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                {activeConvoys.length} Active Convoys
              </span>
            </div>
          </div>
          <InteractiveGISMap
            filterCluster={clusterFilter}
            onInspectIncident={onInspectIncident}
          />
        </div>

        {/* Right Tactical Dispatch Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          {/* Open Incident Priority Queue */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-gadaa-red" />
                Live Priority Triage Queue
              </h4>
              <span className="text-[11px] font-bold text-slate-400">{scopedIncidents.length} active</span>
            </div>

            {scopedIncidents.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                No unresolved incidents in this cluster scope.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {scopedIncidents.map((inc) => {
                  const cluster = getClusterById(inc.clusterId);
                  const severityCls = SEVERITY_BADGE_MAP[inc.severity] || '';
                  const statusCls = INCIDENT_STATUS_BADGE_MAP[inc.status];
                  return (
                    <button
                      key={inc.id}
                      type="button"
                      onClick={() => onInspectIncident(inc.ticketNumber)}
                      className="w-full text-left p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-gadaa-green dark:hover:border-gadaa-green bg-slate-50/70 dark:bg-slate-800/40 transition-colors group"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-mono text-xs font-extrabold text-gadaa-green">
                          {inc.ticketNumber}
                        </span>
                        <div className="flex items-center gap-1">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold uppercase ${severityCls}`}>
                            {inc.severity}
                          </span>
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold capitalize ${statusCls}`}>
                            {inc.status}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {inc.woreda} ({inc.kebele}) • {cluster?.code}
                      </p>
                      <div className="flex items-center justify-between mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <span>{inc.affectedPeopleEstimated.toLocaleString()} citizens affected</span>
                        <span className="inline-flex items-center gap-0.5 font-bold text-gadaa-purple dark:text-purple-400 group-hover:underline">
                          Triage <ArrowUpRight className="w-3 h-3" />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Active Convoys in Motion */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-gadaa-purple dark:text-purple-400" />
                Active Convoys in Transit
              </h4>
              {onOpenFleet && (
                <button
                  type="button"
                  onClick={onOpenFleet}
                  className="text-[11px] font-bold text-gadaa-purple dark:text-purple-400 hover:underline"
                >
                  Open Fleet Board →
                </button>
              )}
            </div>

            {activeConvoys.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-3 text-center">
                No active convoys currently dispatched.
              </p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {activeConvoys.map((c) => (
                  <div
                    key={c.id}
                    className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs"
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span className="font-mono text-slate-900 dark:text-white">{c.convoyCode}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 uppercase">
                        {c.checkpointStatus.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                      Plate <span className="font-mono font-semibold">{c.vehiclePlate}</span> → {c.destinationWoreda}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {c.cargoSummary}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Hub Stock Status */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5 mb-2.5">
              <Warehouse className="w-4 h-4 text-gadaa-green" />
              Mana Kuusaa Stock Readiness
            </h4>
            <div className="space-y-2">
              {scopedHubs.map((hub) => {
                const pct = Math.round((hub.currentStockTons / Math.max(1, hub.capacityTons)) * 100);
                return (
                  <div key={hub.id} className="text-xs">
                    <div className="flex items-center justify-between font-semibold text-slate-700 dark:text-slate-300">
                      <span className="truncate">{getLocalized(hub.name)}</span>
                      <span className="font-mono text-[11px]">{pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 mt-1 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          pct < 35 ? 'bg-gadaa-red' : pct < 60 ? 'bg-amber-500' : 'bg-gadaa-green'
                        }`}
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminTacticalMapPanel;
