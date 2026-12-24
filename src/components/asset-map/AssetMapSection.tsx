import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAppState } from '../../context/AppStateContext';
import { infrastructureProjects } from '../../data/infrastructureProjects';
import { clustersData, getClusterById } from '../../data/clustersData';
import { InfrastructureProject, AssetCategory, ClusterId } from '../../types';
import {
  Droplets,
  Warehouse,
  HeartPulse,
  Home,
  Wheat,
  X,
  Building2,
  Users,
  Calendar,
  CheckCircle2,
  HardHat,
  Filter,
  Globe,
  Map,
  Compass,
} from 'lucide-react';
import InteractiveGISMap from './InteractiveGISMap';

const CATEGORY_CONFIG: Record<
  AssetCategory,
  { icon: React.ElementType; om: string; label: string; am: string; color: string; bgColor: string }
> = {
  water_pipeline: {
    icon: Droplets,
    om: 'Bo’oo & Boolla Bishaanii',
    label: 'Water Infrastructure',
    am: 'የውሃ መሰረተ ልማት',
    color: 'text-blue-600',
    bgColor: 'bg-blue-100 dark:bg-blue-900/30',
  },
  storage_grain: {
    icon: Warehouse,
    om: 'Mana Kuusaa & Gombisaa',
    label: 'Mana Kuusaa & Silos',
    am: 'ማና ኩሳ እና ጎተራ',
    color: 'text-amber-600',
    bgColor: 'bg-amber-100 dark:bg-amber-900/30',
  },
  livestock_clinic: {
    icon: HeartPulse,
    om: 'Kilinika Fayyaa Beeyladaa',
    label: 'Livestock Clinic',
    am: 'የእንስሳት ህክምና ጣቢያ',
    color: 'text-green-600',
    bgColor: 'bg-green-100 dark:bg-green-900/30',
  },
  idp_shelter: {
    icon: Home,
    om: 'Mana Jireenyaa Buqqaatotaa',
    label: 'IDP Housing',
    am: 'የተፈናቃዮች መጠለያ',
    color: 'text-purple-600',
    bgColor: 'bg-purple-100 dark:bg-purple-900/30',
  },
  food_complex: {
    icon: Wheat,
    om: 'Warshaa Nyaata Qindaa’aa',
    label: 'Integrated Food Complex',
    am: 'የተቀናጀ የምግብ ኢንዱስትሪ',
    color: 'text-orange-600',
    bgColor: 'bg-orange-100 dark:bg-orange-900/30',
  },
};

const STATUS_CONFIG = {
  planning: {
    om: 'Karoora Irra',
    label: 'Planning',
    am: 'በእቅድ ላይ',
    badge: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
  },
  under_construction: {
    om: 'Ijaarsa Irra',
    label: 'Under Construction',
    am: 'በግንባታ ላይ',
    badge: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  },
  commissioned: {
    om: 'Eebbifameera',
    label: 'Commissioned',
    am: 'ተመርቋል',
    badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  },
  operational: {
    om: 'Hojii Irra',
    label: 'Operational',
    am: 'በስራ ላይ',
    badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
  },
};

// All 21 Legacy Zones mapped cleanly to their 2026 Administrative Cluster colors
const ZONE_PATHS: {
  id: string;
  clusterId: ClusterId;
  name: string;
  d: string;
  labelX: number;
  labelY: number;
}[] = [
  { id: 'west_wollega', clusterId: 'west_oromia', name: 'W. Wollega', d: 'M30,88 L50,78 L55,85 L48,100 L30,105 Z', labelX: 40, labelY: 93 },
  { id: 'kelam_wollega', clusterId: 'west_oromia', name: 'Kellem', d: 'M25,105 L30,105 L48,100 L45,115 L28,118 Z', labelX: 36, labelY: 110 },
  { id: 'horo_guduru', clusterId: 'west_oromia', name: 'Horo Guduru', d: 'M80,75 L105,65 L115,78 L100,90 L78,88 Z', labelX: 95, labelY: 78 },
  { id: 'east_wollega', clusterId: 'west_oromia', name: 'E. Wollega', d: 'M55,85 L80,75 L78,88 L100,90 L95,105 L65,110 L48,100 Z', labelX: 72, labelY: 96 },

  { id: 'buno_bedele', clusterId: 'southwest_oromia', name: 'Buno Bedele', d: 'M45,115 L65,110 L75,125 L58,138 L40,132 Z', labelX: 58, labelY: 125 },
  { id: 'jimma', clusterId: 'southwest_oromia', name: 'Jimma', d: 'M58,138 L75,125 L95,130 L100,150 L80,160 L60,155 Z', labelX: 80, labelY: 143 },
  { id: 'ilu_aba_bor', clusterId: 'southwest_oromia', name: 'Ilu Ababor', d: 'M28,118 L45,115 L40,132 L58,138 L50,155 L28,148 Z', labelX: 40, labelY: 135 },

  { id: 'north_shewa', clusterId: 'central_oromia', name: 'N. Shewa', d: 'M115,78 L150,62 L170,72 L160,90 L135,95 L120,90 Z', labelX: 142, labelY: 80 },
  { id: 'west_shewa', clusterId: 'central_oromia', name: 'W. Shewa', d: 'M100,90 L120,90 L135,95 L130,115 L110,120 L95,105 Z', labelX: 115, labelY: 105 },
  { id: 'south_west_shewa', clusterId: 'central_oromia', name: 'SW. Shewa', d: 'M95,105 L110,120 L105,140 L90,142 L80,130 Z', labelX: 98, labelY: 126 },
  { id: 'finfinnee_special', clusterId: 'central_oromia', name: 'Shaggar', d: 'M155,88 L170,85 L175,98 L165,105 L152,100 Z', labelX: 163, labelY: 95 },
  { id: 'east_shewa', clusterId: 'central_oromia', name: 'E. Shewa', d: 'M160,90 L190,82 L210,95 L200,115 L175,120 L165,105 Z', labelX: 185, labelY: 102 },

  { id: 'west_hararghe', clusterId: 'east_oromia', name: 'W. Hararghe', d: 'M210,95 L245,80 L260,95 L250,115 L230,120 L215,110 Z', labelX: 235, labelY: 100 },
  { id: 'east_hararghe', clusterId: 'east_oromia', name: 'E. Hararghe', d: 'M260,95 L295,78 L310,90 L305,115 L280,125 L260,118 L250,115 Z', labelX: 280, labelY: 102 },

  { id: 'arsi', clusterId: 'southeast_oromia', name: 'Arsi', d: 'M175,120 L200,115 L215,130 L210,150 L185,155 L170,140 Z', labelX: 196, labelY: 145 },
  { id: 'west_arsi', clusterId: 'southeast_oromia', name: 'W. Arsi', d: 'M130,115 L170,140 L185,155 L175,175 L145,178 L120,160 L105,140 Z', labelX: 148, labelY: 155 },
  { id: 'bale', clusterId: 'southeast_oromia', name: 'Bale', d: 'M210,150 L250,140 L275,155 L270,185 L240,195 L210,185 Z', labelX: 240, labelY: 168 },
  { id: 'east_bale', clusterId: 'southeast_oromia', name: 'E. Bale', d: 'M275,155 L310,145 L320,170 L310,195 L280,200 L270,185 Z', labelX: 295, labelY: 175 },

  { id: 'guji', clusterId: 'south_oromia', name: 'Guji', d: 'M210,185 L240,195 L270,185 L265,215 L240,225 L215,220 L195,205 Z', labelX: 235, labelY: 205 },
  { id: 'west_guji', clusterId: 'south_oromia', name: 'W. Guji', d: 'M165,195 L195,205 L205,228 L175,235 L155,215 Z', labelX: 180, labelY: 215 },
  { id: 'borena', clusterId: 'south_oromia', name: 'Borana', d: 'M180,225 L215,220 L240,225 L230,255 L190,255 L175,238 Z', labelX: 205, labelY: 240 },
  { id: 'east_borana', clusterId: 'south_oromia', name: 'E. Borana', d: 'M240,225 L272,220 L275,252 L245,260 L230,255 Z', labelX: 254, labelY: 242 },
];

const OromiaProjectMap: React.FC<{
  projects: InfrastructureProject[];
  selected: string | null;
  onSelect: (id: string) => void;
  filterCat: AssetCategory | 'all';
  filterCluster: ClusterId | 'all';
}> = ({ projects, selected, onSelect, filterCat, filterCluster }) => {
  const { getLocalized, L } = useLanguage();
  const filtered = projects.filter(
    (p) =>
      (filterCat === 'all' || p.category === filterCat) &&
      (filterCluster === 'all' || p.clusterId === filterCluster)
  );
  const [hoveredZone, setHoveredZone] = useState<string | null>(null);

  return (
    <div
      className="relative bg-oromia-hero rounded-2xl overflow-hidden border-2 border-gadaa-purple/30"
      style={{ paddingBottom: '60%' }}
    >
      <div className="absolute inset-0">
        <svg viewBox="0 0 340 290" className="absolute inset-0 w-full h-full">
          {ZONE_PATHS.map((zone) => {
            const cl = getClusterById(zone.clusterId);
            const activeCluster = filterCluster === 'all' || filterCluster === zone.clusterId;
            return (
              <g
                key={zone.id}
                onMouseEnter={() => setHoveredZone(zone.id)}
                onMouseLeave={() => setHoveredZone(null)}
              >
                <path
                  d={zone.d}
                  fill={cl.color}
                  fillOpacity={hoveredZone === zone.id ? 0.72 : activeCluster ? 0.36 : 0.08}
                  stroke={hoveredZone === zone.id ? '#e6a117' : 'rgba(255,255,255,0.45)'}
                  strokeWidth={hoveredZone === zone.id ? '1.6' : '0.8'}
                  className="transition-all duration-200 cursor-pointer"
                />
                <text
                  x={zone.labelX}
                  y={zone.labelY}
                  textAnchor="middle"
                  className="pointer-events-none select-none"
                  fill={hoveredZone === zone.id ? '#e6a117' : 'rgba(255,255,255,0.62)'}
                  fontSize="4.6"
                  fontWeight="700"
                  opacity={hoveredZone === zone.id ? 1 : 0.75}
                >
                  {zone.name.replace('Wollega', 'W.').replace('Hararghe', 'Har.').replace('Buno Bedele', 'B.Bedele').replace('Ilu Ababor', 'Ilu A.B.')}
                </text>
              </g>
            );
          })}

          {hoveredZone &&
            (() => {
              const zone = ZONE_PATHS.find((z) => z.id === hoveredZone);
              if (!zone) return null;
              const cl = getClusterById(zone.clusterId);
              return (
                <g>
                  <rect
                    x={Math.min(250, Math.max(10, zone.labelX - 45))}
                    y={Math.max(5, zone.labelY - 25)}
                    width="90"
                    height="18"
                    rx="4"
                    fill="rgba(0,0,0,0.9)"
                    stroke="#e6a117"
                    strokeWidth="0.6"
                  />
                  <text
                    x={Math.min(295, Math.max(55, zone.labelX))}
                    y={Math.max(16, zone.labelY - 14)}
                    textAnchor="middle"
                    fill="#e6a117"
                    fontSize="6"
                    fontWeight="bold"
                  >
                    {zone.name} · {getLocalized(cl.shortName)}
                  </text>
                </g>
              );
            })()}
        </svg>

        {filtered.map((proj) => {
          const cfg = CATEGORY_CONFIG[proj.category];
          const Icon = cfg.icon;
          const isSelected = selected === proj.id;

          return (
            <button
              key={proj.id}
              onClick={() => onSelect(proj.id)}
              title={`${getLocalized(proj.name)} (${proj.completionPercentage}%)`}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 group"
              style={{ left: `${proj.coordinates.x}%`, top: `${proj.coordinates.y}%` }}
            >
              <div className={`relative transition-all ${isSelected ? 'scale-125 z-20' : 'scale-95 hover:scale-115 z-10'}`}>
                {proj.status === 'under_construction' && (
                  <div className="absolute inset-0 rounded-full bg-amber-400/35 animate-ping" />
                )}
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center shadow-lg border-2 ${
                    isSelected
                      ? 'bg-white border-gadaa-gold'
                      : 'bg-gadaa-greenDark border-gadaa-gold/80 hover:border-gadaa-gold'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isSelected ? cfg.color : 'text-white'}`} />
                </div>
                <div
                  className={`hidden sm:block absolute -bottom-4 left-1/2 -translate-x-1/2 text-[9px] font-bold whitespace-nowrap px-1 py-0 rounded-full ${
                    isSelected ? 'bg-gadaa-gold text-gadaa-black' : 'bg-black/80 text-white'
                  }`}
                >
                  {proj.completionPercentage}%
                </div>
              </div>
            </button>
          );
        })}

        {/* Cluster Color Legend */}
        <div className="absolute bottom-3 left-3 bg-black/75 backdrop-blur-sm rounded-xl p-2.5 text-[11px] text-white space-y-1">
          <div className="font-bold text-gadaa-gold uppercase text-[10px]">
            {L('Kilaastaroota Bulchiinsaa 6', '6 Administrative Clusters', '6 የአስተዳደር ክላስተሮች')}
          </div>
          {clustersData.map((c) => (
            <div key={c.id} className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: c.color }} />
              <span className="text-slate-200">{getLocalized(c.shortName)}</span>
            </div>
          ))}
        </div>

        <div className="absolute top-3 right-3 text-[11px] text-white/60 font-bold bg-black/40 px-2.5 py-1 rounded-lg">
          {L('KILAASTARA 6 · GODINAA 21', '6 CLUSTERS · 21 LEGACY ZONES', '6 ክላስተሮች · 21 ዞኖች')}
        </div>
      </div>
    </div>
  );
};

const ProjectDetailModal: React.FC<{ project: InfrastructureProject; onClose: () => void }> = ({
  project,
  onClose,
}) => {
  const { getLocalized, L } = useLanguage();
  const cfg = CATEGORY_CONFIG[project.category];
  const statusCfg = STATUS_CONFIG[project.status];
  const cluster = getClusterById(project.clusterId);
  const Icon = cfg.icon;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto border border-gadaa-purple/30"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-48 overflow-hidden rounded-t-2xl">
          <img src={project.imageUrl} alt={getLocalized(project.name)} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
          <button
            onClick={onClose}
            className="absolute top-3 right-3 bg-white/20 hover:bg-white/40 text-white p-1.5 rounded-lg backdrop-blur-sm"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-3 left-4 flex items-center gap-2">
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${statusCfg.badge}`}>
              {L(statusCfg.om, statusCfg.label, statusCfg.am)}
            </span>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-gadaa-purple text-white">
              {cluster.code} · {getLocalized(cluster.shortName)}
            </span>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-start gap-3">
            <div className={`w-10 h-10 rounded-xl ${cfg.bgColor} flex items-center justify-center flex-shrink-0`}>
              <Icon className={`w-5 h-5 ${cfg.color}`} />
            </div>
            <div>
              <h2 className="font-black text-lg text-slate-900 dark:text-white leading-tight">
                {getLocalized(project.name)}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {project.zoneName} · <code className="text-gadaa-purple dark:text-regPurple-300">{project.legacy_zone_id}</code>
              </p>
            </div>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {getLocalized(project.description)}
          </p>

          <div>
            <div className="flex items-center justify-between mb-1.5 text-xs font-semibold">
              <span className="text-slate-600 dark:text-slate-400">
                {L('Sadarkaa Raawwii', 'Execution Progress', 'የአፈጻጸም ደረጃ')}
              </span>
              <span className={project.completionPercentage === 100 ? 'text-emerald-600' : 'text-gadaa-gold'}>
                {project.completionPercentage}%
              </span>
            </div>
            <div className="h-2.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  project.completionPercentage === 100
                    ? 'bg-emerald-500'
                    : project.completionPercentage >= 80
                    ? 'bg-gadaa-green'
                    : 'bg-gadaa-gold'
                }`}
                style={{ width: `${project.completionPercentage}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Building2, label: L('Baajata Ramadame', 'Allocated Budget', 'የተመደበ በጀት'), value: `ETB ${(project.budgetETB / 1000000).toFixed(1)}M` },
              { icon: Users, label: L('Fayyadamtoota', 'Beneficiaries', 'ተጠቃሚዎች'), value: project.beneficiariesCount.toLocaleString() },
              { icon: HardHat, label: L('Raawwachiisaa', 'Implementing Body', 'አስፈጻሚ አካል'), value: project.contractor, small: true },
              { icon: Calendar, label: L('To’annoo Dhumaa', 'Last Inspection', 'የመጨረሻ ፍተሻ'), value: project.lastInspectionDate },
            ].map((item, i) => (
              <div key={i} className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-1">
                  <item.icon className="w-3.5 h-3.5" />
                  {item.label}
                </div>
                <div className={`font-bold text-slate-800 dark:text-white ${item.small ? 'text-xs' : 'text-sm'}`}>
                  {item.value}
                </div>
              </div>
            ))}
          </div>

          {project.completionPercentage === 100 && (
            <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl px-4 py-3 text-sm text-emerald-700 dark:text-emerald-400 font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              {L('Pirojektichi guutummaatti xumuramee tajaajila kennaa jira', 'Project fully commissioned and operational', 'ፕሮጀክቱ ሙሉ በሙሉ ተጠናቆ አገልግሎት እየሰጠ ነው')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const AssetMapSection: React.FC = () => {
  const { t, getLocalized, L } = useLanguage();
  const { selectedClusterFilter, setSelectedClusterFilter } = useAppState();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filterCat, setFilterCat] = useState<AssetCategory | 'all'>('all');
  const [detailProject, setDetailProject] = useState<InfrastructureProject | null>(null);
  const [mapView, setMapView] = useState<'gis' | 'schematic'>('gis');

  const handleSelectPin = (id: string) => {
    setSelectedId(id);
    setDetailProject(infrastructureProjects.find((p) => p.id === id) || null);
  };

  const visibleProjects = infrastructureProjects.filter(
    (p) =>
      (filterCat === 'all' || p.category === filterCat) &&
      (selectedClusterFilter === 'all' || p.clusterId === selectedClusterFilter)
  );

  return (
    <section className="py-12 px-4 sm:px-6 max-w-screen-2xl mx-auto space-y-8">
      {/* Decorated Header Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-oromia-hero text-white p-6 sm:p-8 shadow-xl border border-white/10">
        <div className="absolute inset-0 bg-oromo-weave opacity-50 pointer-events-none" />
        <div className="relative text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-3.5 py-1 rounded-full text-xs font-bold text-gadaa-gold mb-3">
            <Compass className="w-3.5 h-3.5" /> 6 Mega-Zones · 6 Strategic Hubs · Dual-Tagged GIS
          </div>
          <h2 className="text-2xl sm:text-3xl font-black mb-2">{t.assetMap?.title}</h2>
          <p className="text-green-100/90 text-sm">{t.assetMap?.subtitle}</p>
        </div>
      </div>

      {/* Cluster Filter Chips */}
      <div className="flex flex-wrap gap-2 justify-center">
        <button
          onClick={() => setSelectedClusterFilter('all')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold border transition-all ${
            selectedClusterFilter === 'all'
              ? 'bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white border-transparent shadow'
              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
          }`}
        >
          {L('Kilaastaroota 6 Hunda', 'All 6 Clusters', 'ሁሉም 6 ክላስተሮች')}
        </button>
        {clustersData.map((c) => (
          <button
            key={c.id}
            onClick={() => setSelectedClusterFilter(c.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
              selectedClusterFilter === c.id
                ? 'bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white border-transparent shadow'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-gadaa-purple/40'
            }`}
          >
            {c.code} · {getLocalized(c.shortName)}
          </button>
        ))}
      </div>

      {/* Map View Toggle & Category filter buttons */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
          <button
            onClick={() => setFilterCat('all')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-all ${
              filterCat === 'all'
                ? 'bg-gadaa-green text-white border-gadaa-green shadow'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-gadaa-green/50'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            {t.assetMap?.filterAll}
          </button>
          {Object.entries(CATEGORY_CONFIG).map(([cat, cfg]) => {
            const Icon = cfg.icon;
            return (
              <button
                key={cat}
                onClick={() => setFilterCat(cat as AssetCategory)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-all ${
                  filterCat === cat
                    ? `${cfg.bgColor} ${cfg.color} border-current shadow`
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-gadaa-green/50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {L(cfg.om, cfg.label, cfg.am)}
              </button>
            );
          })}
        </div>

        <div className="inline-flex rounded-xl p-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-inner flex-shrink-0">
          <button
            onClick={() => setMapView('gis')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              mapView === 'gis'
                ? 'bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white shadow'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Globe className="w-4 h-4" />
            {L('Kaartaa GIS Live', 'GIS Live Map', 'ቀጥታ GIS ካርታ')}
          </button>
          <button
            onClick={() => setMapView('schematic')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              mapView === 'schematic'
                ? 'bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white shadow'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Map className="w-4 h-4" />
            {L('Kaartaa Kilaastaroota 6', '6-Cluster Schematic', 'የ6ቱ ክላስተሮች ስዕላዊ ካርታ')}
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3">
          {mapView === 'gis' ? (
            <InteractiveGISMap
              selectedProjectId={selectedId}
              onSelectProject={handleSelectPin}
              filterCat={filterCat}
              filterCluster={selectedClusterFilter}
            />
          ) : (
            <OromiaProjectMap
              projects={infrastructureProjects}
              selected={selectedId}
              onSelect={handleSelectPin}
              filterCat={filterCat}
              filterCluster={selectedClusterFilter}
            />
          )}
          <p className="text-xs text-center text-slate-500 mt-2">
            {mapView === 'gis'
              ? L(
                  'Wiirtuu Kilaastaraa, Warshaa Nyaataa ykn sarara Konvooyii tuquun odeeffannoo live ilaalaa',
                  'Click any Cluster Hub (6 Hubs), Food Complex, or Convoy Route to inspect real-time logistics',
                  'የክላስተር ማዕከል፣ የምግብ ኢንዱስትሪ ወይም የኮንቮይ መስመርን በመንካት ቀጥታ መረጃ ይመልከቱ'
                )
              : L(
                  'Godina kamiyyuu irra deemuun Kilaastara 2026 isaa ilaalaa, ykn pin tuquun bal’ina argaa',
                  'Hover any legacy zone polygon to see its 2026 Cluster mapping, or click a pin for project details',
                  'የ2026 ክላስተሩን ለማየት በዞኖች ላይ ያንዣብቡ ወይም ዝርዝር ለማየት ምልክቱን ይንኩ'
                )}
          </p>
        </div>

        <div className="lg:col-span-2 space-y-3 max-h-[540px] overflow-y-auto pr-1">
          {visibleProjects.map((proj) => {
            const cfg = CATEGORY_CONFIG[proj.category];
            const Icon = cfg.icon;
            const statusCfg = STATUS_CONFIG[proj.status];
            const cl = getClusterById(proj.clusterId);
            return (
              <button
                key={proj.id}
                onClick={() => handleSelectPin(proj.id)}
                className={`w-full text-left glass-card rounded-xl border-2 p-4 transition-all hover:shadow-md ${
                  selectedId === proj.id
                    ? 'border-gadaa-purple bg-gadaa-purple/5 dark:bg-gadaa-purple/15'
                    : 'border-slate-200 dark:border-slate-700 hover:border-gadaa-green/50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-9 h-9 rounded-lg ${cfg.bgColor} flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`w-4.5 h-4.5 ${cfg.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-[10px] font-black uppercase text-gadaa-purple dark:text-regPurple-300">
                        {cl.code} · {proj.legacy_zone_id}
                      </span>
                    </div>
                    <div className="font-bold text-sm text-slate-800 dark:text-white leading-tight truncate">
                      {getLocalized(proj.name)}
                    </div>
                    <div className="text-xs text-slate-500 mb-1.5 truncate">{proj.zoneName}</div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div className="h-full bg-gadaa-green rounded-full" style={{ width: `${proj.completionPercentage}%` }} />
                      </div>
                      <span className="text-xs font-bold text-gadaa-green">{proj.completionPercentage}%</span>
                    </div>
                  </div>
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${statusCfg.badge}`}>
                    {L(statusCfg.om, statusCfg.label, statusCfg.am)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {detailProject && <ProjectDetailModal project={detailProject} onClose={() => setDetailProject(null)} />}
    </section>
  );
};

export default AssetMapSection;
