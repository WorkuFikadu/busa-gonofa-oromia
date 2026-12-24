import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAppState } from '../../context/AppStateContext';
import { zonesData } from '../../data/zonesData';
import { clustersData, getClusterById } from '../../data/clustersData';
import { ZoneData, AlertSeverity, DisasterCategory, ClusterId, WeatherTelemetrySnapshot } from '../../types';
import {
  Droplets,
  Flame,
  AlertTriangle,
  Bug,
  Milk,
  Users,
  ChevronRight,
  Filter,
  X,
  Clock,
  Truck,
  Package,
  Radio,
  Compass,
  Send,
  BellRing,
  CloudRain,
  ThermometerSun,
  RefreshCw,
} from 'lucide-react';
import AudioAlertPlayer from '../common/AudioAlertPlayer';
import SocialShareBar from '../common/SocialShareBar';
import { fetchClusterWeatherTelemetry } from '../../services/weatherTelemetry';

const SEVERITY_CONFIG: Record<
  AlertSeverity,
  {
    label: string;
    labelOm: string;
    labelAm: string;
    dot: string;
    badge: string;
    ring: string;
    pulse: boolean;
  }
> = {
  normal: {
    label: 'Normal',
    labelOm: 'Nagaa',
    labelAm: 'ሰላም',
    dot: 'bg-emerald-500',
    badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
    ring: 'border-emerald-400/70',
    pulse: false,
  },
  watch: {
    label: 'Watch',
    labelOm: 'Eeggannoo',
    labelAm: 'ጥንቃቄ',
    dot: 'bg-amber-400',
    badge: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
    ring: 'border-amber-400/80',
    pulse: false,
  },
  severe: {
    label: 'Severe',
    labelOm: 'Cimaa',
    labelAm: 'ከፍተኛ',
    dot: 'bg-orange-500',
    badge: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300',
    ring: 'border-orange-500',
    pulse: true,
  },
  critical: {
    label: 'Critical',
    labelOm: 'Balaa Olaanaa',
    labelAm: 'አስቸኳይ',
    dot: 'bg-red-600',
    badge: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
    ring: 'border-red-600',
    pulse: true,
  },
};

const RISK_ICONS: Record<DisasterCategory, React.ElementType> = {
  drought: Flame,
  flood: Droplets,
  landslide: AlertTriangle,
  fire: Flame,
  displacement: Users,
  crop_pest: Bug,
  livestock_disease: Milk,
  other: AlertTriangle,
};

const ZoneCard: React.FC<{ zone: ZoneData; onSelect: (z: ZoneData) => void }> = ({ zone, onSelect }) => {
  const { language, getLocalized, L } = useLanguage();
  const cfg = SEVERITY_CONFIG[zone.riskLevel];
  const Icon = RISK_ICONS[zone.primaryRisk];
  const cluster = getClusterById(zone.clusterId);

  return (
    <div
      onClick={() => onSelect(zone)}
      className={`cursor-pointer glass-card rounded-2xl border-2 ${cfg.ring} p-4 hover:shadow-xl transition-all hover:scale-[1.02] group flex flex-col`}
    >
      <div className="flex items-start justify-between mb-2">
        <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-gadaa-purple/10 text-gadaa-purple dark:bg-gadaa-purple/30 dark:text-regPurple-300">
          {cluster.code} · {getLocalized(cluster.shortName)}
        </span>
        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1.5 ${cfg.badge}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} ${cfg.pulse ? 'animate-pulse' : ''}`} />
          {language === 'om' ? cfg.labelOm : language === 'am' ? cfg.labelAm : cfg.label}
        </span>
      </div>

      <div className="mb-3">
        <h3 className="font-black text-slate-900 dark:text-slate-100 text-sm leading-tight">
          {getLocalized(zone.name)}
        </h3>
        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
          <span>{L('Wiirtuu:', 'Hub:', 'ማዕከል:')} {zone.capital}</span>
          <code className="text-[10px] text-slate-400 font-mono">id: {zone.legacy_zone_id}</code>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <div
          className={`w-7 h-7 rounded-lg flex items-center justify-center ${
            zone.riskLevel === 'critical'
              ? 'bg-red-100 dark:bg-red-900/30'
              : zone.riskLevel === 'severe'
              ? 'bg-orange-100 dark:bg-orange-900/30'
              : 'bg-slate-100 dark:bg-slate-700'
          }`}
        >
          <Icon
            className={`w-4 h-4 ${
              zone.riskLevel === 'critical'
                ? 'text-red-600'
                : zone.riskLevel === 'severe'
                ? 'text-orange-500'
                : 'text-slate-500'
            }`}
          />
        </div>
        <span className="text-xs font-medium text-slate-600 dark:text-slate-300 capitalize">
          {zone.primaryRisk.replace('_', ' ')}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center mb-3">
        <div>
          <div className="font-bold text-slate-800 dark:text-white text-sm">
            {(zone.populationAtRisk / 1000).toFixed(0)}K
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {L('Balaaf Saaxilamaa', 'At Risk', 'ለአደጋ የተጋለጠ')}
          </div>
        </div>
        <div>
          <div className="font-bold text-slate-800 dark:text-white text-sm flex items-center justify-center gap-1">
            <Truck className="w-3 h-3 text-gadaa-green" />
            {zone.activeDispatches}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {L('Konvooyii', 'Convoys', 'ኮንቮዮች')}
          </div>
        </div>
        <div>
          <div className="font-bold text-slate-800 dark:text-white text-sm">{zone.reliefStockPercent}%</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {L('Kuusaa', 'Stock', 'ክምችት')}
          </div>
        </div>
      </div>

      <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden mb-3">
        <div
          className={`h-full rounded-full transition-all ${
            zone.reliefStockPercent < 65
              ? 'bg-red-500'
              : zone.reliefStockPercent < 80
              ? 'bg-amber-500'
              : 'bg-emerald-500'
          }`}
          style={{ width: `${zone.reliefStockPercent}%` }}
        />
      </div>

      <div className="mt-auto flex items-center justify-between text-xs text-slate-500">
        <span className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          {zone.lastUpdated}
        </span>
        <span className="text-gadaa-green font-bold flex items-center gap-0.5 group-hover:gap-1.5 transition-all">
          {L('Bal’inaan', 'Details', 'ዝርዝር')} <ChevronRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </div>
  );
};

const ZoneModal: React.FC<{ zone: ZoneData; onClose: () => void }> = ({ zone, onClose }) => {
  const { language, getLocalized, L } = useLanguage();
  const cfg = SEVERITY_CONFIG[zone.riskLevel];
  const cluster = getClusterById(zone.clusterId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className={`bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border-2 ${cfg.ring} w-full max-w-lg max-h-[90vh] overflow-y-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`p-5 border-b ${cfg.ring} border-b-2`}>
          <div className="flex items-start justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1.5 ${cfg.badge}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} ${cfg.pulse ? 'animate-pulse' : ''}`} />
                  {language === 'om' ? cfg.labelOm : language === 'am' ? cfg.labelAm : cfg.label}
                </span>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-gadaa-purple/10 text-gadaa-purple dark:bg-gadaa-purple/30 dark:text-regPurple-300">
                  {cluster.code} · {getLocalized(cluster.name)}
                </span>
              </div>
              <h2 className="font-black text-xl text-slate-900 dark:text-white">{getLocalized(zone.name)}</h2>
              <p className="text-slate-500 text-xs mt-1">
                Hub: {zone.capital} · Primary Cluster Hubs: {cluster.primaryHubs.join(' & ')} ·{' '}
                <code className="font-mono">legacy_zone_id: {zone.legacy_zone_id}</code>
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {L('Gabaasa Kilaastara & Godina Duraanii', 'Cluster & Legacy Zone Brief', 'የክላስተር እና ነባር ዞን አጭር መግለጫ')}
            </span>
            <AudioAlertPlayer
              text={`${getLocalized(zone.name)}. ${getLocalized(zone.summary)}`}
              lang={language}
              label={L('Sagaleen Dhaggeeffadhaa', 'Listen Voice Brief', 'በድምጽ ያዳምጡ')}
            />
          </div>

          <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4">
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{getLocalized(zone.summary)}</p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { Icon: Users, label: L('Ummata Balaaf Saaxilamaa', 'Population at Risk', 'ለአደጋ የተጋለጠ ህዝብ'), value: zone.populationAtRisk.toLocaleString() },
              { Icon: Truck, label: L('Konvooyii Hojii Irraa', 'Active Convoys', 'ንቁ ኮንቮዮች'), value: zone.activeDispatches },
              { Icon: Package, label: L('Kuusaa Birmannaa', 'Relief Stock', 'የእርዳታ ክምችት'), value: `${zone.reliefStockPercent}%` },
            ].map((item, i) => (
              <div
                key={i}
                className="text-center bg-white dark:bg-slate-700 rounded-xl p-3 border border-slate-100 dark:border-slate-600"
              >
                <item.Icon className="w-5 h-5 mx-auto mb-1 text-gadaa-green" />
                <div className="font-bold text-slate-800 dark:text-white text-base">{item.value}</div>
                <div className="text-xs text-slate-500">{item.label}</div>
              </div>
            ))}
          </div>

          <div>
            <h4 className="font-bold text-sm text-slate-700 dark:text-slate-300 mb-2">
              {L('Aanaalee Balaa Olaanaa Irra Jiran', 'Aanaalee (Woredas) at Elevated Risk', 'ከፍተኛ ስጋት ላይ ያሉ ወረዳዎች')}
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {zone.woredasAtRisk.map((w) => (
                <span key={w} className="text-xs bg-gadaa-green/10 text-gadaa-green dark:text-emerald-300 px-2.5 py-1 rounded-full font-semibold">
                  {w}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-700">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> {L('Yeroo dhumaa kan haarome:', 'Last updated:', 'መጨረሻ የታደሰው:')} {zone.lastUpdated}
            </span>
            <span className="font-semibold text-gadaa-purple dark:text-regPurple-300">
              {cluster.chiefAdministrator.split(' (')[0]}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

const EarlyWarningSection: React.FC = () => {
  const { t, language, getLocalized, L } = useLanguage();
  const {
    selectedClusterFilter,
    setSelectedClusterFilter,
    earlyWarningAlerts,
    dispatchEarlyWarningAlert,
  } = useAppState();
  const [selectedZone, setSelectedZone] = useState<ZoneData | null>(null);
  const [riskFilter, setRiskFilter] = useState<AlertSeverity | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showDispatcher, setShowDispatcher] = useState(false);

  const [alertCluster, setAlertCluster] = useState<ClusterId>('south_oromia');
  const [alertAanaalee, setAlertAanaalee] = useState('Dillo, Moyale, Teltele');
  const [alertHazard, setAlertHazard] = useState<DisasterCategory>('drought');
  const [alertSeverity, setAlertSeverity] = useState<AlertSeverity>('severe');
  const [alertChannel, setAlertChannel] = useState<'Push + SMS' | 'USSD *8181# + SMS' | 'Radio + Siren'>('Push + SMS');
  const [alertMsg, setAlertMsg] = useState('');
  const [weatherSnapshots, setWeatherSnapshots] = useState<WeatherTelemetrySnapshot[]>([]);
  const [weatherLoading, setWeatherLoading] = useState(false);

  const loadWeather = async (force: boolean = false) => {
    setWeatherLoading(true);
    const data = await fetchClusterWeatherTelemetry(force);
    setWeatherSnapshots(data);
    setWeatherLoading(false);
  };

  useEffect(() => {
    void loadWeather(false);
  }, []);

  const prefillAlertFromWeather = (snap: WeatherTelemetrySnapshot) => {
    const isFlood = snap.floodRisk !== 'normal';
    setAlertCluster(snap.clusterId);
    setAlertHazard(isFlood ? 'flood' : 'drought');
    setAlertSeverity(
      snap.floodRisk === 'severe' || snap.droughtStress === 'severe' ? 'severe' : 'watch'
    );
    setAlertMsg(language === 'om' ? snap.advisoryOm : snap.advisoryEn);
    setShowDispatcher(true);
  };

  const clusterScopedZones =
    selectedClusterFilter === 'all'
      ? zonesData
      : zonesData.filter((z) => z.clusterId === selectedClusterFilter);

  const filtered = clusterScopedZones.filter((z) => {
    const matchesRisk = riskFilter === 'all' || z.riskLevel === riskFilter;
    const name = getLocalized(z.name);
    const matchesSearch =
      name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      z.capital.toLowerCase().includes(searchTerm.toLowerCase()) ||
      z.legacy_zone_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      z.woredasAtRisk.some((w) => w.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesRisk && matchesSearch;
  });

  const counts = {
    critical: clusterScopedZones.filter((z) => z.riskLevel === 'critical').length,
    severe: clusterScopedZones.filter((z) => z.riskLevel === 'severe').length,
    watch: clusterScopedZones.filter((z) => z.riskLevel === 'watch').length,
    normal: clusterScopedZones.filter((z) => z.riskLevel === 'normal').length,
  };

  const handleDispatchAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertMsg.trim()) return;
    dispatchEarlyWarningAlert({
      clusterId: alertCluster,
      targetAanaalee: alertAanaalee.split(',').map((s) => s.trim()).filter(Boolean),
      hazardType: alertHazard,
      severity: alertSeverity,
      channel: alertChannel,
      message: {
        om: alertMsg,
        en: alertMsg,
        am: alertMsg,
      },
      recipientsReached: 45000 + Math.floor(Math.random() * 35000),
    });
    setAlertMsg('');
    setShowDispatcher(false);
  };

  return (
    <section className="py-12 px-4 sm:px-6 max-w-screen-2xl mx-auto space-y-8">
      {/* Decorated Header Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-oromia-hero text-white p-6 sm:p-8 shadow-xl border border-white/10">
        <div className="absolute inset-0 bg-oromo-weave opacity-50 pointer-events-none" />
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-3 py-1 rounded-full text-xs font-bold text-gadaa-gold mb-2">
              <Radio className="w-3.5 h-3.5 animate-pulse" />
              Dual-Tagged GIS Telemetry · 6 Clusters + 21 legacy_zone_id
            </div>
            <h2 className="text-2xl sm:text-3xl font-black mb-2">{t.ewSectionTitle}</h2>
            <p className="text-green-100/90 max-w-2xl text-sm">{t.ewSectionSubtitle}</p>
          </div>
          <button
            onClick={() => setShowDispatcher((s) => !s)}
            className="self-start lg:self-auto flex items-center gap-2 bg-gadaa-gold hover:bg-amber-400 text-gadaa-black px-5 py-3 rounded-xl font-black text-xs sm:text-sm shadow-lg transition-all"
          >
            <BellRing className="w-4 h-4" />
            {showDispatcher
              ? L('Studio Akeekkachiisaa Cufi', 'Close Geo-Alert Studio', 'የማንቂያ ስቱዲዮውን ዝጋ')
              : L('Akeekkachiisa Kallattii Ergi', 'Dispatch Geo-Targeted Alert', 'አካባቢያዊ ማንቂያ ላክ')}
          </button>
        </div>
      </div>

      {/* Geo-Targeted Early Warning Dispatcher */}
      {showDispatcher && (
        <form
          onSubmit={handleDispatchAlert}
          className="glass-card rounded-2xl border-2 border-gadaa-purple/40 p-6 space-y-4 shadow-xl"
        >
          <h3 className="font-black text-lg text-slate-900 dark:text-white flex items-center gap-2">
            <Send className="w-5 h-5 text-gadaa-purple" />
            {L(
              'Tamsaasa Akeekkachiisa Dursoo (Push / SMS / USSD *8181#)',
              'Geo-Targeted Early Warning Broadcaster (Push / SMS / USSD *8181#)',
              'አካባቢያዊ ቅድመ ማስጠንቀቂያ ማሰራጫ (Push / SMS / USSD *8181#)'
            )}
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                {L('Kilaastara Xiyyeeffannoo', 'Target Cluster', 'ዒላማ ክላስተር')}
              </label>
              <select
                value={alertCluster}
                onChange={(e) => setAlertCluster(e.target.value as ClusterId)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              >
                {clustersData.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} · {getLocalized(c.shortName)} ({c.primaryHubs.join('/')})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                {L('Aanaalee Filataman', 'Scoped Aanaalee', 'የተመረጡ ወረዳዎች')}
              </label>
              <input
                value={alertAanaalee}
                onChange={(e) => setAlertAanaalee(e.target.value)}
                placeholder="Dillo, Moyale"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                {L('Gosa & Sadarkaa Balaa', 'Hazard & Severity', 'የአደጋ አይነትና ደረጃ')}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={alertHazard}
                  onChange={(e) => setAlertHazard(e.target.value as DisasterCategory)}
                  className="px-2 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                >
                  <option value="drought">{L('Hongee', 'Drought', 'ድርቅ')}</option>
                  <option value="flood">{L('Lolaa', 'Flood', 'ጎርፍ')}</option>
                  <option value="landslide">{L('Sigiga Lafaa', 'Landslide', 'የመሬት መንሸራተት')}</option>
                  <option value="crop_pest">{L('Ilbiisota', 'Crop Pest', 'የሰብል ተባይ')}</option>
                </select>
                <select
                  value={alertSeverity}
                  onChange={(e) => setAlertSeverity(e.target.value as AlertSeverity)}
                  className="px-2 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                >
                  <option value="watch">{L('Eeggannoo', 'Watch', 'ጥንቃቄ')}</option>
                  <option value="severe">{L('Cimaa', 'Severe', 'ከፍተኛ')}</option>
                  <option value="critical">{L('Balaa Olaanaa', 'Critical', 'አስቸኳይ')}</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                {L('Karaa Tamsaasaa', 'Delivery Channel', 'የማሰራጫ መንገድ')}
              </label>
              <select
                value={alertChannel}
                onChange={(e) => setAlertChannel(e.target.value as typeof alertChannel)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              >
                <option value="Push + SMS">Push + SMS</option>
                <option value="USSD *8181# + SMS">USSD *8181# + SMS</option>
                <option value="Radio + Siren">{L('Raadiyoo + Siireenii', 'Radio + Siren', 'ሬዲዮ + ሳይረን')}</option>
              </select>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              required
              value={alertMsg}
              onChange={(e) => setAlertMsg(e.target.value)}
              placeholder={L(
                'Ergaa akeekkachiisa dursoo Aanaalee fi Gandootaaf barreessaa...',
                'Enter anticipatory hazard alert message for Aanaa & Kebele mobile receivers...',
                'ለወረዳና ቀበሌ ነዋሪዎች የቅድመ ማስጠንቀቂያ መልዕክት ይጻፉ...'
              )}
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            />
            <button
              type="submit"
              className="bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:opacity-90"
            >
              {L('Akeekkachiisa Tamsaasi', 'Broadcast Alert', 'ማንቂያውን አሰራጭ')}
            </button>
          </div>
        </form>
      )}

      {/* Live 6-Cluster Hydro-Meteorological Telemetry (Open-Meteo + Offline Cache) */}
      <div className="glass-card rounded-2xl border border-gadaa-green/30 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-gadaa-green dark:text-emerald-300">
              <CloudRain className="w-4 h-4" />
              <span>
                {L(
                  'Haala Qilleensaa & Roobaa Kilaastaroota 6 (Raaga Guyyaa 7)',
                  '6-Cluster Live Hydro-Meteorological Telemetry (7-Day Forecast)',
                  'የ6ቱ ክላስተሮች የ7 ቀን የአየር ሁኔታ እና ዝናብ ትንበያ'
                )}
              </span>
              {weatherSnapshots[0] && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] ${
                    weatherSnapshots[0].source === 'open-meteo-live'
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                      : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                  }`}
                >
                  {weatherSnapshots[0].source === 'open-meteo-live'
                    ? L('Open-Meteo Live', 'Live Open-Meteo', 'Open-Meteo ቀጥታ')
                    : L('Kuusaa Sarara-Albee', 'Offline Cached', 'ከመስመር ውጭ የተቀመጠ')}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {L(
                'Raaga roobaa sa’aa 24 & guyyaa 7, jiidhinsa biyyee fi hoo’a olaanaa Wiirtuulee 6n keessatti.',
                'Real-time 24h & 7-day precipitation, soil moisture, and peak heat across all 6 Cluster Hubs.',
                'በ6ቱ ክላስተር ማዕከላት የ24 ሰዓትና የ7 ቀን ዝናብ፣ የአፈር እርጥበት እና የሙቀት መጠን።'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadWeather(true)}
            disabled={weatherLoading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gadaa-purple/10 hover:bg-gadaa-purple hover:text-white text-gadaa-purple dark:text-regPurple-300 text-xs font-bold transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${weatherLoading ? 'animate-spin' : ''}`} />
            {weatherLoading
              ? L('Haaromfamaa Jira...', 'Refreshing...', 'በማደስ ላይ...')
              : L('Raaga Haaromsi', 'Refresh Telemetry', 'መረጃ አድስ')}
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {weatherSnapshots
            .filter((s) => selectedClusterFilter === 'all' || s.clusterId === selectedClusterFilter)
            .map((snap) => {
              const cl = getClusterById(snap.clusterId);
              const elevated = snap.floodRisk !== 'normal' || snap.droughtStress !== 'normal';
              return (
                <div
                  key={snap.clusterId}
                  className={`rounded-xl border p-3.5 space-y-2 transition-all ${
                    elevated
                      ? 'border-amber-400/70 bg-amber-50/50 dark:bg-amber-950/20'
                      : 'border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-900/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-gadaa-purple dark:text-regPurple-300">
                      {cl.code} · {snap.hubName}
                    </span>
                    <div className="flex items-center gap-1">
                      {snap.floodRisk !== 'normal' && (
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                          {L('Lolaa', 'Flood', 'ጎርፍ')} {snap.floodRisk}
                        </span>
                      )}
                      {snap.droughtStress !== 'normal' && (
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300">
                          {L('Hongee', 'Dry', 'ድርቅ')} {snap.droughtStress}
                        </span>
                      )}
                      {!elevated && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                          {L('Nagaa', 'Normal', 'መደበኛ')}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="bg-white dark:bg-slate-800 rounded-lg p-1.5 border border-slate-100 dark:border-slate-700">
                      <div className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                        <ThermometerSun className="w-3 h-3 text-amber-500" /> {L('Hoo’a', 'Peak', 'ከፍተኛ')}
                      </div>
                      <div className="font-black text-slate-800 dark:text-white">{snap.tempMaxC}°C</div>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-lg p-1.5 border border-slate-100 dark:border-slate-700">
                      <div className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                        <Droplets className="w-3 h-3 text-blue-500" /> {L('Rooba 7d', '7d Rain', '7ቀን ዝናብ')}
                      </div>
                      <div className="font-black text-blue-600 dark:text-blue-400">{snap.rain7dMm} mm</div>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-lg p-1.5 border border-slate-100 dark:border-slate-700">
                      <div className="text-[10px] text-slate-400">{L('Jiidhinsa', 'Soil Moist', 'እርጥበት')}</div>
                      <div className="font-black text-gadaa-green">{snap.soilMoisturePct}%</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-1">
                      {language === 'om' ? snap.advisoryOm : snap.advisoryEn}
                    </span>
                    {elevated && (
                      <button
                        type="button"
                        onClick={() => prefillAlertFromWeather(snap)}
                        className="flex-shrink-0 px-2 py-1 rounded-lg bg-gadaa-red text-white text-[10px] font-bold hover:bg-red-700"
                      >
                        {L('Akeekkachiisa Qopheessi', 'Draft Alert', 'ማንቂያ አዘጋጅ')}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Active Geo-Targeted Dispatch Stream */}
      <div className="grid md:grid-cols-2 gap-4">
        {earlyWarningAlerts.slice(0, 4).map((al) => {
          const cl = getClusterById(al.clusterId);
          return (
            <div
              key={al.id}
              className="glass-card rounded-2xl border-l-4 border-l-gadaa-red border border-slate-200 dark:border-slate-700 p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-gadaa-purple/10 text-gadaa-purple dark:bg-gadaa-purple/30 dark:text-regPurple-300">
                    {cl.code} · {getLocalized(cl.shortName)}
                  </span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 uppercase">
                    {al.severity} · {al.hazardType}
                  </span>
                </div>
                <AudioAlertPlayer compact text={getLocalized(al.message)} lang={language} />
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 font-medium leading-relaxed">
                {getLocalized(al.message)}
              </p>
              <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500 pt-1">
                <span>
                  <strong>{L('Aanaalee:', 'Scoped Aanaalee:', 'ወረዳዎች:')}</strong> {al.targetAanaalee.join(', ')}
                </span>
                <span>
                  {al.channel} · <strong>{al.recipientsReached.toLocaleString()}</strong>{' '}
                  {L('lammiilee qaqqabe', 'citizens notified', 'ዜጎች ደርሷል')}
                </span>
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <SocialShareBar
                  title={`Busa Gonofaa Alert: ${cl.shortName.en} (${al.severity.toUpperCase()})`}
                  message={getLocalized(al.message)}
                  compact
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* 6-Cluster Primary Selector Strip */}
      <div>
        <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
          <Compass className="w-4 h-4 text-gadaa-purple" />
          {L(
            'Kilaastara Bulchiinsaa 2026tiin Calali',
            'Filter by 2026 Administrative Cluster (Primary Routing Layer)',
            'በ2026 አስተዳደር ክላስተር አጣራ'
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedClusterFilter('all')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold border transition-all ${
              selectedClusterFilter === 'all'
                ? 'bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white border-transparent shadow-md'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-gadaa-green'
            }`}
          >
            {L('Kilaastaroota 6 Hunda (Godina 21)', 'All 6 Clusters (21 Legacy Zones)', 'ሁሉም 6 ክላስተሮች (21 ነባር ዞኖች)')}
          </button>
          {clustersData.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedClusterFilter(c.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                selectedClusterFilter === c.id
                  ? 'bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white border-transparent shadow-md'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-gadaa-purple/50'
              }`}
            >
              {c.code} · {getLocalized(c.shortName)} ({c.primaryHubs.join(' & ')})
            </button>
          ))}
        </div>
      </div>

      {/* Summary severity badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { key: 'critical' as const, label: L('Balaa Olaanaa', 'Critical', 'አስቸኳይ'), color: 'bg-red-600', count: counts.critical },
          { key: 'severe' as const, label: L('Cimaa', 'Severe', 'ከፍተኛ'), color: 'bg-orange-500', count: counts.severe },
          { key: 'watch' as const, label: L('Eeggannoo', 'Watch', 'ጥንቃቄ'), color: 'bg-amber-400', count: counts.watch },
          { key: 'normal' as const, label: L('Nagaa', 'Normal', 'ሰላም'), color: 'bg-emerald-500', count: counts.normal },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setRiskFilter(riskFilter === item.key ? 'all' : item.key)}
            className={`flex items-center justify-between p-3.5 rounded-xl border-2 transition-all ${
              riskFilter === item.key
                ? 'border-gadaa-purple bg-gadaa-purple/10 dark:bg-gadaa-purple/20'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${item.color}`} />
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{item.label}</span>
            </div>
            <span className="font-black text-lg text-slate-900 dark:text-white">{item.count}</span>
          </button>
        ))}
      </div>

      {/* Search Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <input
            type="text"
            placeholder={
              L(
                'Godina, legacy_zone_id ykn Aanaa barbaadaa...',
                'Search by Zone, Hub, legacy_zone_id, or Aanaa...',
                'ዞን፣ ማዕከል፣ legacy_zone_id ወይም ወረዳ ይፈልጉ...'
              )
            }
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-gadaa-purple/50 text-sm"
          />
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        </div>
        {(riskFilter !== 'all' || selectedClusterFilter !== 'all') && (
          <button
            onClick={() => {
              setRiskFilter('all');
              setSelectedClusterFilter('all');
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
          >
            <X className="w-4 h-4" /> {L('Calallii Haqi', 'Reset Filters', 'ማጣሪያ አጽዳ')}
          </button>
        )}
      </div>

      {/* Zone Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((zone) => (
          <ZoneCard key={zone.id} zone={zone} onSelect={setSelectedZone} />
        ))}
      </div>
      {filtered.length === 0 && (
        <div className="text-center py-16 text-slate-500">
          <AlertTriangle className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p>{L('Godinni ulaagaa calallii kana guutu hin argamne.', 'No legacy zones match current Cluster or severity filters.', 'ከተመረጠው ክላስተር ወይም የስጋት ደረጃ ጋር የሚዛመድ ዞን የለም።')}</p>
        </div>
      )}

      {selectedZone && <ZoneModal zone={selectedZone} onClose={() => setSelectedZone(null)} />}
    </section>
  );
};

export default EarlyWarningSection;
