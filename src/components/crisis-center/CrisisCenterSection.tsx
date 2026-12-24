import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAppState } from '../../context/AppStateContext';
import { zonesData } from '../../data/zonesData';
import { clustersData, getClusterById } from '../../data/clustersData';
import { IncidentReport, DisasterCategory, ClusterId } from '../../types';
import {
  AlertTriangle,
  Droplets,
  Flame,
  Users,
  Bug,
  CheckCircle2,
  Clock,
  Search,
  ChevronRight,
  Send,
  Smartphone,
  WifiOff,
  Database,
  RefreshCw,
  Sparkles,
  ShieldCheck,
  MapPin,
  Camera,
  X,
  QrCode,
} from 'lucide-react';
import USSDSimulatorModal from './USSDSimulatorModal';
import RealQRCode from '../common/RealQRCode';
import SocialShareBar from '../common/SocialShareBar';
import { analyzeHazardWithCopilot, TriageRecommendation } from '../../services/triageCopilot';
import { captureCurrentGps, compressImageToDataUrl } from '../../utils/mediaAndGeo';

const generateId = () => Math.random().toString(36).slice(2, 11).toUpperCase();
const generateTicket = () => `BG-2026-${Math.floor(1000 + Math.random() * 8999)}`;

const CATEGORY_OPTIONS: { value: DisasterCategory; label: string; labelOm: string; labelAm: string; icon: React.ElementType }[] = [
  { value: 'drought', label: 'Drought / Water Shortage', labelOm: 'Hongee / Bishaan Dhabuu', labelAm: 'ድርቅ / የውሃ እጥረት', icon: Flame },
  { value: 'flood', label: 'Flood / Flash Flood', labelOm: 'Lola / Lola Hatattamaa', labelAm: 'ጎርፍ / ድንገተኛ ጎርፍ', icon: Droplets },
  { value: 'landslide', label: 'Landslide', labelOm: 'Sigiga Lafaa', labelAm: 'የመሬት መንሸራተት', icon: AlertTriangle },
  { value: 'fire', label: 'Wildfire / Structure Fire', labelOm: 'Ibiddaa', labelAm: 'የእሳት አደጋ', icon: Flame },
  { value: 'displacement', label: 'Displacement / Conflict', labelOm: "Buqqa'insa / Walitti Bu'insa", labelAm: 'መፈናቀል / ግጭት', icon: Users },
  { value: 'crop_pest', label: 'Crop Pest / Locust', labelOm: 'Ilbiisota Midhaanii', labelAm: 'የሰብል ተባይ / አንበጣ', icon: Bug },
  { value: 'livestock_disease', label: 'Livestock Disease Outbreak', labelOm: 'Dhukkuba Beeyladaa', labelAm: 'የእንስሳት በሽታ ወረርሽኝ', icon: AlertTriangle },
  { value: 'other', label: 'Other Emergency', labelOm: 'Balaa Biroo', labelAm: 'ሌላ አስቸኳይ አደጋ', icon: AlertTriangle },
];

const STATUS_STEPS: IncidentReport['status'][] = ['pending', 'verified', 'dispatched', 'resolved'];

const STATUS_CONFIG = {
  pending: {
    label: 'Pending Verification',
    labelOm: 'Qorannoo Eegaa',
    labelAm: 'ማረጋገጫ በመጠባበቅ ላይ',
    color: 'text-amber-600',
    bg: 'bg-amber-100 dark:bg-amber-900/20',
    icon: Clock,
  },
  verified: {
    label: 'Verified by Cluster Desk',
    labelOm: "Mirkanaa'eera",
    labelAm: 'በክላስተር ዴስክ ተረጋግጧል',
    color: 'text-blue-600',
    bg: 'bg-blue-100 dark:bg-blue-900/20',
    icon: CheckCircle2,
  },
  dispatched: {
    label: 'Cluster Convoy Dispatched',
    labelOm: "Gargaarsi Bobba'eera",
    labelAm: 'የክላስተር ኮንቮይ ተልኳል',
    color: 'text-gadaa-green',
    bg: 'bg-gadaa-green/10',
    icon: ChevronRight,
  },
  resolved: {
    label: 'Resolved & Stabilized',
    labelOm: 'Xumurame',
    labelAm: 'ተፈትቷል / ተረጋግቷል',
    color: 'text-emerald-600',
    bg: 'bg-emerald-100 dark:bg-emerald-900/20',
    icon: CheckCircle2,
  },
};

const CrisisCenterSection: React.FC = () => {
  const { t, language, getLocalized, L } = useLanguage();
  const {
    incidents,
    addIncident,
    isOfflineSimulated,
    setIsOfflineSimulated,
    offlinePendingCount,
    syncOfflineQueue,
    deepLinkTicket,
    setDeepLinkTicket,
    openVerifyPortal,
    warehouseHubs,
  } = useAppState();
  const [tab, setTab] = useState<'report' | 'track'>('report');
  const [trackCode, setTrackCode] = useState('');
  const [trackedIncident, setTrackedIncident] = useState<IncidentReport | null>(null);
  const [trackError, setTrackError] = useState(false);
  const [submitted, setSubmitted] = useState<IncidentReport | null>(null);
  const [queuedNotice, setQueuedNotice] = useState(false);
  const [showUSSD, setShowUSSD] = useState(false);
  const [triageLoading, setTriageLoading] = useState(false);
  const [triageResult, setTriageResult] = useState<TriageRecommendation | null>(null);
  const [gpsStatus, setGpsStatus] = useState<{ loading: boolean; error?: string }>({ loading: false });
  const [photoPreview, setPhotoPreview] = useState<{ dataUrl: string; sizeKb: number } | null>(null);
  const [photoError, setPhotoError] = useState('');

  const [form, setForm] = useState({
    category: 'drought' as DisasterCategory,
    severity: 'high' as IncidentReport['severity'],
    clusterId: 'south_oromia' as ClusterId,
    zoneId: 'borena',
    woreda: '',
    kebele: '',
    gare: '',
    specificLocation: '',
    affectedPeopleEstimated: '',
    description: '',
    reporterName: '',
    reporterPhone: '',
    reporterRole: 'citizen' as IncidentReport['reporterRole'],
    urgentNeedsInput: '',
    coordinates: undefined as { lat: number; lng: number } | undefined,
  });

  useEffect(() => {
    if (!deepLinkTicket) return;
    const found = incidents.find((i) => i.ticketNumber.toUpperCase() === deepLinkTicket.toUpperCase());
    setTab('track');
    setTrackCode(deepLinkTicket);
    if (found) {
      setTrackedIncident(found);
      setTrackError(false);
    }
    setDeepLinkTicket('');
  }, [deepLinkTicket, incidents, setDeepLinkTicket]);

  const clusterZones = zonesData.filter((z) => z.clusterId === form.clusterId);
  const isActuallyOffline = isOfflineSimulated || (typeof navigator !== 'undefined' && !navigator.onLine);

  const handleCaptureGps = async () => {
    setGpsStatus({ loading: true });
    try {
      const coords = await captureCurrentGps();
      setForm((prev) => ({ ...prev, coordinates: coords }));
      setGpsStatus({ loading: false });
    } catch (err) {
      setGpsStatus({ loading: false, error: err instanceof Error ? err.message : 'GPS failed' });
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError('');
    try {
      const compressed = await compressImageToDataUrl(file, 720, 0.72);
      setPhotoPreview(compressed);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Could not process photo');
    }
  };

  const handleClusterChange = (cid: ClusterId) => {
    const firstZone = zonesData.find((z) => z.clusterId === cid);
    setForm((prev) => ({
      ...prev,
      clusterId: cid,
      zoneId: firstZone ? firstZone.legacy_zone_id : prev.zoneId,
    }));
  };

  const handleRunCopilot = async () => {
    setTriageLoading(true);
    const result = await analyzeHazardWithCopilot({
      description: form.description || `${form.category} emergency in ${form.woreda || 'Oromia'}`,
      category: form.category,
      affectedPeople: Number(form.affectedPeopleEstimated) || 0,
      clusterId: form.clusterId,
      woreda: form.woreda,
      availableHubs: warehouseHubs,
    });
    setTriageResult(result);
    setTriageLoading(false);
  };

  const handleApplyCopilot = () => {
    if (!triageResult) return;
    setForm((prev) => ({
      ...prev,
      category: triageResult.detectedCategory,
      severity: triageResult.recommendedSeverity,
      urgentNeedsInput: triageResult.suggestedNeeds.join(', '),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ticket = generateTicket();
    const incident: IncidentReport = {
      id: `inc-${generateId()}`,
      ticketNumber: ticket,
      category: form.category,
      severity: form.severity,
      clusterId: form.clusterId,
      legacy_zone_id: form.zoneId,
      zoneId: form.zoneId,
      woreda: form.woreda,
      kebele: form.kebele || 'Kebele 01',
      gare: form.gare || 'Garee 01',
      specificLocation: form.specificLocation,
      affectedPeopleEstimated: Number(form.affectedPeopleEstimated) || 0,
      description: form.description,
      reporterName: form.reporterName,
      reporterPhone: form.reporterPhone,
      reporterRole: form.reporterRole,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      photoUrl: photoPreview?.dataUrl,
      coordinates: form.coordinates,
      urgentNeeds: form.urgentNeedsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      syncedFromOffline: isActuallyOffline,
    };
    addIncident(incident);
    setQueuedNotice(isActuallyOffline);
    setSubmitted(incident);
    setPhotoPreview(null);
  };

  const handleTrack = () => {
    const found = incidents.find((inc) => inc.ticketNumber.toUpperCase() === trackCode.toUpperCase());
    if (found) {
      setTrackedIncident(found);
      setTrackError(false);
    } else {
      setTrackedIncident(null);
      setTrackError(true);
    }
  };

  return (
    <section className="py-12 px-4 sm:px-6 max-w-screen-2xl mx-auto space-y-8">
      {/* Decorated Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-oromia-hero text-white p-6 sm:p-8 shadow-xl border border-white/10 text-center">
        <div className="absolute inset-0 bg-oromo-weave opacity-50 pointer-events-none" />
        <div className="relative max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-red-600/80 border border-red-400/50 text-white px-4 py-1 rounded-full text-xs font-extrabold mb-3">
            <AlertTriangle className="w-4 h-4 animate-pulse" />
            {language === 'om'
              ? 'Giddugala Balaa Hatattamaa · Kilaastaroota 6'
              : language === 'am'
              ? 'የ6ቱ ክላስተሮች የአደጋ ምላሽ ማዕከል'
              : '6-Cluster Emergency Crisis Center · Offline IndexedDB Ready'}
          </div>
          <h2 className="text-2xl sm:text-3xl font-black mb-2">{t.reportTitle}</h2>
          <p className="text-green-100/90 text-sm">{t.reportSubtitle}</p>
        </div>
      </div>

      {/* Offline IndexedDB Field Readiness Bar */}
      <div className="max-w-2xl mx-auto glass-card rounded-2xl border border-gadaa-purple/30 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-gadaa-purple" />
          <span className="font-bold text-slate-700 dark:text-slate-200">
            {L('Kuusaa IndexedDB Gandaa:', 'Rural Kebele IndexedDB Queue:', 'የገጠር ቀበሌ IndexedDB ወረፋ:')}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-black">
            {offlinePendingCount} {L('eegaa', 'pending', 'በመጠባበቅ ላይ')}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsOfflineSimulated(!isOfflineSimulated)}
            className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-colors ${
              isOfflineSimulated
                ? 'bg-amber-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            <WifiOff className="w-3.5 h-3.5" />
            {isOfflineSimulated
              ? L('Sarara-Alaa ON', 'Offline Mode ON', 'ከመስመር ውጭ ON')
              : L('Sarara-Alaa Yaali', 'Test Offline Mode', 'ከመስመር ውጭ ሞክር')}
          </button>
          {offlinePendingCount > 0 && (
            <button
              type="button"
              onClick={() => void syncOfflineQueue()}
              className="px-3 py-1.5 rounded-lg font-bold bg-gadaa-green text-white flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" /> {L('Amma Sync Godhi', 'Sync Now', 'አሁን አመሳስል')}
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <div className="flex bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-1 gap-1 shadow-sm">
          <button
            onClick={() => {
              setTab('report');
              setSubmitted(null);
            }}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-bold text-sm transition-all ${
              tab === 'report'
                ? 'bg-gadaa-red text-white shadow'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <Send className="w-4 h-4" />
            {L('Gabaasa Haaraa', 'Submit Report', 'አዲስ ሪፖርት አስገባ')}
          </button>
          <button
            onClick={() => setTab('track')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-bold text-sm transition-all ${
              tab === 'track'
                ? 'bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white shadow'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <Search className="w-4 h-4" />
            {L('Gabaasa Hordofi', 'Track Response', 'ምላሽን ይከታተሉ')}
          </button>
        </div>

        <button
          onClick={() => setShowUSSD(true)}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl font-bold text-sm shadow transition-all hover:scale-105 active:scale-95"
        >
          <Smartphone className="w-4 h-4" />
          <span>{L('USSD *8181# (Offline 2G)', 'USSD *8181# Simulator', 'USSD *8181# ሲሙሌተር (2G)')}</span>
        </button>
      </div>

      {showUSSD && <USSDSimulatorModal onClose={() => setShowUSSD(false)} />}

      <div className="max-w-2xl mx-auto">
        {tab === 'report' &&
          (!submitted ? (
            <form
              onSubmit={handleSubmit}
              className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-6 space-y-5 shadow-lg"
            >
              {/* Category */}
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                  {t.formCategory}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CATEGORY_OPTIONS.map((cat) => {
                    const Icon = cat.icon;
                    return (
                      <button
                        type="button"
                        key={cat.value}
                        onClick={() => setForm({ ...form, category: cat.value })}
                        className={`flex items-center gap-2 p-2.5 rounded-xl border-2 text-sm transition-all text-left ${
                          form.category === cat.value
                            ? 'border-gadaa-red bg-red-50 dark:bg-red-900/10 text-gadaa-red'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-gadaa-red/40'
                        }`}
                      >
                        <Icon className="w-4 h-4 flex-shrink-0" />
                        <span className="text-xs font-semibold leading-tight">
                          {L(cat.labelOm, cat.label, cat.labelAm)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Severity */}
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                  {t.formSeverity}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { id: 'low', om: 'Xiqqaa', en: 'Low', am: 'ዝቅተኛ' },
                      { id: 'medium', om: 'Giddugaleessa', en: 'Medium', am: 'መካከለኛ' },
                      { id: 'high', om: 'Olaanaa', en: 'High', am: 'ከፍተኛ' },
                      { id: 'critical', om: 'Hatattamaa', en: 'Critical', am: 'አስቸኳይ' },
                    ] as const
                  ).map((sevObj) => (
                    <button
                      type="button"
                      key={sevObj.id}
                      onClick={() => setForm({ ...form, severity: sevObj.id })}
                      className={`py-2 rounded-xl border-2 text-xs font-bold capitalize transition-all ${
                        form.severity === sevObj.id
                          ? sevObj.id === 'critical'
                            ? 'border-red-600 bg-red-600 text-white'
                            : sevObj.id === 'high'
                            ? 'border-orange-500 bg-orange-500 text-white'
                            : sevObj.id === 'medium'
                            ? 'border-amber-500 bg-amber-500 text-white'
                            : 'border-slate-500 bg-slate-500 text-white'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-400'
                      }`}
                    >
                      {L(sevObj.om, sevObj.en, sevObj.am)}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2026 Location Hierarchy: Cluster -> Legacy Zone -> Woreda -> Kebele -> Gare */}
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                    {L('Kilaastara 2026 (Sarara Muummee)', '2026 Cluster (Primary Routing)', 'የ2026 ክላስተር (ዋና መስመር)')}
                  </label>
                  <select
                    value={form.clusterId}
                    onChange={(e) => handleClusterChange(e.target.value as ClusterId)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold"
                  >
                    {clustersData.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} · {getLocalized(c.shortName)} ({c.primaryHubs.join('/')})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                    {L('Godina Duraanii', 'Legacy Zone', 'ነባር ዞን')} (<code className="font-mono text-gadaa-purple">legacy_zone_id</code>)
                  </label>
                  <select
                    value={form.zoneId}
                    onChange={(e) => setForm({ ...form, zoneId: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  >
                    {clusterZones.map((z) => (
                      <option key={z.id} value={z.legacy_zone_id}>
                        {getLocalized(z.name)} ({z.legacy_zone_id})
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  required
                  value={form.woreda}
                  onChange={(e) => setForm({ ...form, woreda: e.target.value })}
                  placeholder={`${t.formWoreda} *`}
                  className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
                <input
                  value={form.kebele}
                  onChange={(e) => setForm({ ...form, kebele: e.target.value })}
                  placeholder={t.formKebele}
                  className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
                <input
                  value={form.gare}
                  onChange={(e) => setForm({ ...form, gare: e.target.value })}
                  placeholder={L('Garee (Ganda Keessaa)', 'Gare (Sub-Kebele Cell)', 'ጋሬ (የቀበሌ ንዑስ ክፍል)')}
                  className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
                <input
                  value={form.specificLocation}
                  onChange={(e) => setForm({ ...form, specificLocation: e.target.value })}
                  placeholder={t.formLocationDetail}
                  className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
              </div>

              {/* GPS Pin & Compressed Rural Photo Evidence */}
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-gadaa-green" />{' '}
                      {L('Teessoo GPS Bakkaa', 'Field GPS Coordinates', 'የቦታው GPS መገኛ')}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCaptureGps()}
                      disabled={gpsStatus.loading}
                      className="px-2.5 py-1 rounded-lg bg-gadaa-green hover:bg-gadaa-greenDark text-white text-[11px] font-bold disabled:opacity-50"
                    >
                      {gpsStatus.loading
                        ? L('Barbaadaa...', 'Locating...', 'በመፈለግ ላይ...')
                        : form.coordinates
                        ? L('GPS Haaromsi', 'Refresh GPS', 'GPS አድስ')
                        : L('GPS Qabi', 'Capture GPS Pin', 'GPS ያዝ')}
                    </button>
                  </div>
                  {form.coordinates ? (
                    <div className="flex items-center justify-between text-[11px] font-mono bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 px-2.5 py-1.5 rounded-lg">
                      <span>
                        {form.coordinates.lat}, {form.coordinates.lng}
                      </span>
                      <button
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, coordinates: undefined }))}
                        className="text-slate-500 hover:text-red-600"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-500">
                      {gpsStatus.error ||
                        L(
                          'Filannoo: mallattoo GPS qabachuun Kaartaa GIS irratti mul’isi.',
                          'Optional: attach exact lat/lng pin to appear directly on the 6-Cluster GIS Map.',
                          'አማራጭ: በ6ቱ ክላስተሮች GIS ካርታ ላይ በቀጥታ እንዲታይ የGPS መገኛ ያያይዙ።'
                        )}
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                      <Camera className="w-3.5 h-3.5 text-gadaa-purple" />{' '}
                      {L('Suuraa Ragaa (2G Xiqqaa)', 'Field Photo (2G Compressed)', 'የመስክ ፎቶ (2G የተመጠነ)')}
                    </span>
                    <label className="cursor-pointer px-2.5 py-1 rounded-lg bg-gadaa-purple hover:bg-purple-800 text-white text-[11px] font-bold">
                      {photoPreview ? L('Jijjiiri', 'Replace', 'ቀይር') : L('Suuraa Fe’i', 'Attach Photo', 'ፎቶ አያይዝ')}
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={(e) => void handlePhotoUpload(e)}
                        className="hidden"
                      />
                    </label>
                  </div>
                  {photoPreview ? (
                    <div className="flex items-center gap-2.5 bg-white dark:bg-slate-900 p-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
                      <img src={photoPreview.dataUrl} alt="Field evidence" className="w-10 h-10 object-cover rounded" />
                      <div className="flex-1 text-[11px]">
                        <div className="font-bold text-emerald-700 dark:text-emerald-300">
                          {L('Xiqqeeffame', 'Compressed', 'የተመጠነ')} ({photoPreview.sizeKb} KB)
                        </div>
                        <div className="text-slate-400">
                          {L('Kuusaa IndexedDB qophaa’aa', 'Offline IndexedDB ready', 'ከመስመር ውጭ ዝግጁ')}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPhotoPreview(null)}
                        className="p-1 text-slate-400 hover:text-red-600"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-500">
                      {photoError ||
                        L(
                          'Suuraa gara ~50 KBtti xiqqeessuun sarara laafaa (2G) irratti dabarsa.',
                          'Auto-compressed to ~50 KB WebP/JPEG for rural offline caching.',
                          'ለገጠር ዝቅተኛ ኔትወርክ በራሱ ወደ ~50 KB ተመጥኖ ይቀመጣል።'
                        )}
                    </p>
                  )}
                </div>
              </div>

              <input
                type="number"
                value={form.affectedPeopleEstimated}
                onChange={(e) => setForm({ ...form, affectedPeopleEstimated: e.target.value })}
                placeholder={t.formPeopleAffected}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />

              <textarea
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder={`${t.formDescription} *`}
                rows={3}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm resize-none"
              />

              {/* Feature 1: AI Hazard Triage & Relief Resource Copilot */}
              <div className="rounded-2xl border border-gadaa-purple/35 bg-gradient-to-br from-purple-50/80 via-white to-emerald-50/70 dark:from-purple-950/30 dark:via-slate-900 dark:to-emerald-950/20 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-black text-gadaa-purple dark:text-regPurple-300">
                    <Sparkles className="w-4 h-4 text-gadaa-gold" />
                    <span>
                      {L(
                        'Gargaaraa AI Xiinxala Balaa & Ramaddii Qabeenyaa',
                        'AI Hazard Triage & Relief Resource Copilot (OM · AM · EN)',
                        'የAI አደጋ መለያ እና የድጋፍ ግብዓት አማካሪ (OM · AM · EN)'
                      )}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleRunCopilot()}
                    disabled={triageLoading}
                    className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white text-xs font-bold shadow hover:opacity-90 disabled:opacity-50 flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {triageLoading
                      ? L('Xiinxalaa Jira...', 'Analyzing Hazard...', 'በመተንተን ላይ...')
                      : L('Xiinxali & Gargaarsa Eeri', 'Analyze & Recommend Dispatch', 'ተንትን እና ስምሪት ጠቁም')}
                  </button>
                </div>

                {triageResult && (
                  <div className="space-y-2.5 pt-2 border-t border-gadaa-purple/20">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-gadaa-red/10 text-gadaa-red font-black uppercase">
                          {L('Qabxii Balaa:', 'Risk Score:', 'የስጋት ነጥብ:')} {triageResult.riskScore}/100 ({triageResult.recommendedSeverity})
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 font-bold">
                          ETA: {triageResult.etaHours}h · {triageResult.assignedHubName}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleApplyCopilot}
                        className="px-2.5 py-1 rounded-lg bg-gadaa-gold text-gadaa-black text-[11px] font-black hover:bg-amber-400"
                      >
                        {L('Gara Gucaatti Galchi', 'Apply to Form', 'ወደ ቅጹ አስገባ')}
                      </button>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                      {language === 'om'
                        ? triageResult.rationale.om
                        : language === 'am'
                        ? triageResult.rationale.am
                        : triageResult.rationale.en}
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                      <div className="bg-white/80 dark:bg-slate-800 rounded-lg p-2 border border-slate-200 dark:border-slate-700">
                        <div className="text-slate-400">{L('Midhaan', 'Grain', 'እህል')}</div>
                        <div className="font-black text-gadaa-green">{triageResult.dispatchPlan.grainQuintals} Qtl</div>
                      </div>
                      <div className="bg-white/80 dark:bg-slate-800 rounded-lg p-2 border border-slate-200 dark:border-slate-700">
                        <div className="text-slate-400">{L('Boote Bishaanii', 'Water Tankers', 'የውሃ ቦቴ')}</div>
                        <div className="font-black text-blue-600">{triageResult.dispatchPlan.waterTankers} {L('Konkolaataa', 'Trucks', 'ቦቴዎች')}</div>
                      </div>
                      <div className="bg-white/80 dark:bg-slate-800 rounded-lg p-2 border border-slate-200 dark:border-slate-700">
                        <div className="text-slate-400">{L('Qoricha / CMAM', 'CMAM / Med', 'ህክምና / CMAM')}</div>
                        <div className="font-black text-gadaa-purple">{triageResult.dispatchPlan.medicalKits} Kits</div>
                      </div>
                      <div className="bg-white/80 dark:bg-slate-800 rounded-lg p-2 border border-slate-200 dark:border-slate-700">
                        <div className="text-slate-400">{L('Dunkaanii / Nyaata Loonii', 'Shelter / Fodder', 'መጠለያ / መኖ')}</div>
                        <div className="font-black text-amber-600">
                          {triageResult.dispatchPlan.shelterKits} / {triageResult.dispatchPlan.fodderBales}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <input
                value={form.urgentNeedsInput}
                onChange={(e) => setForm({ ...form, urgentNeedsInput: e.target.value })}
                placeholder={`${t.formUrgentNeeds} (${L('fkn: Bishaan, Nyaata, Dunkaanii...', 'comma-separated: Water, Food, Shelter...', 'ለምሳሌ: ውሃ፣ ምግብ፣ መጠለያ...')})`}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />

              <div className="grid sm:grid-cols-3 gap-3">
                <input
                  required
                  value={form.reporterName}
                  onChange={(e) => setForm({ ...form, reporterName: e.target.value })}
                  placeholder={`${t.formReporterName} *`}
                  className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
                <input
                  required
                  value={form.reporterPhone}
                  onChange={(e) => setForm({ ...form, reporterPhone: e.target.value })}
                  placeholder={`${t.formReporterPhone} *`}
                  className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
                <select
                  value={form.reporterRole}
                  onChange={(e) => setForm({ ...form, reporterRole: e.target.value as IncidentReport['reporterRole'] })}
                  className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                >
                  <option value="citizen">{L('Lammii', 'Citizen', 'ዜጋ')}</option>
                  <option value="local_leader">{L('Hoggansa Aanaa / Gandaa', 'Aanaa / Kebele Leader', 'የወረዳ / ቀበሌ አመራር')}</option>
                  <option value="gadisa_member">{L('Miseensa Gaaddisaa', 'Gadisa Committee Member', 'የጋዲሳ ኮሚቴ አባል')}</option>
                  <option value="volunteer">{L('Tola Ooltaa', 'Volunteer', 'በጎ ፈቃደኛ')}</option>
                  <option value="ngo_partner">{L('Dhaabbata Tumsa (NGO)', 'NGO / Partner', 'አጋር ድርጅት (NGO)')}</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-gadaa-red hover:bg-red-700 text-white py-4 rounded-xl font-black text-base transition-all hover:scale-[1.01] active:scale-95 flex items-center justify-center gap-3 shadow-lg shadow-red-900/30"
              >
                <AlertTriangle className="w-5 h-5" />
                {isActuallyOffline
                  ? L('Kuusaa IndexedDB Sarara-Alaatti Olkaa’i', 'Save to Offline IndexedDB Queue', 'ከመስመር ውጭ IndexedDB ላይ አስቀምጥ')
                  : t.btnSubmitReport}
                <ChevronRight className="w-5 h-5" />
              </button>
            </form>
          ) : (
            <div className="glass-card rounded-2xl border-2 border-gadaa-green shadow-xl p-8 text-center">
              <div className="w-16 h-16 bg-gadaa-green/10 rounded-full flex items-center justify-center mx-auto mb-4">
                {queuedNotice ? (
                  <Database className="w-8 h-8 text-amber-600" />
                ) : (
                  <CheckCircle2 className="w-8 h-8 text-gadaa-green" />
                )}
              </div>
              <h3 className="font-black text-xl text-slate-900 dark:text-white mb-2">
                {queuedNotice
                  ? L('Kuusaa IndexedDB Sarara-Alaatti Olkaa’ameera!', 'Saved Offline in IndexedDB!', 'ከመስመር ውጭ በIndexedDB ተቀምጧል!')
                  : t.reportSuccessTitle}
              </h3>
              <p className="text-slate-500 text-sm mb-6">
                {queuedNotice
                  ? L(
                      'Gabaasni keessan naannoo IndexedDB keessatti olkaa’ameera; yeroo intarneetiin deebi’u ofiin ergama.',
                      'Your rural Kebele assessment is stored locally in IndexedDB and will auto-sync when connectivity returns.',
                      'የቀበሌው መረጃ በIndexedDB ላይ ተቀምጧል፤ ኢንተርኔት ሲመለስ በራሱ ይላካል።'
                    )
                  : t.reportSuccessMessage}
              </p>
              <div className="bg-gadaa-green/5 dark:bg-gadaa-green/10 border border-gadaa-green/30 rounded-2xl p-5 mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-center sm:text-left">
                  <div className="text-xs text-slate-500 mb-1">{t.yourTicketNumber}</div>
                  <div className="font-black text-3xl text-gadaa-green tracking-wider">{submitted.ticketNumber}</div>
                  <div className="text-xs text-gadaa-purple dark:text-regPurple-300 font-bold mt-2">
                    Cluster: {getClusterById(submitted.clusterId).code} · legacy_zone_id: {submitted.legacy_zone_id}
                  </div>
                  <div className="mt-3">
                    <SocialShareBar
                      title={`Busa Gonofaa Emergency Dispatch ${submitted.ticketNumber}`}
                      message={`${submitted.category.toUpperCase()} (${submitted.severity}) reported in ${submitted.woreda} (${submitted.kebele}). Track live at Busa Gonofaa Portal.`}
                      compact
                    />
                  </div>
                </div>
                <RealQRCode
                  value={`BG-TICKET|${submitted.ticketNumber}|${submitted.clusterId}|${submitted.legacy_zone_id}|${submitted.severity}`}
                  size={104}
                  label={L('QR Mirkaneessi', 'Scan Dispatch QR', 'የስምሪት QR ይቃኙ')}
                  darkColor="#08482a"
                />
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => {
                    setSubmitted(null);
                    setTab('track');
                    setTrackCode(submitted.ticketNumber);
                    setTrackedIncident(submitted);
                  }}
                  className="flex-1 border-2 border-gadaa-green text-gadaa-green py-3 rounded-xl font-bold text-sm hover:bg-gadaa-green/5 transition-colors"
                >
                  {L('Gabaasa Kana Hordofi', 'Track This Report', 'ይህንን ሪፖርት ይከታተሉ')}
                </button>
                <button
                  type="button"
                  onClick={() => openVerifyPortal(submitted.ticketNumber)}
                  className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gadaa-purple text-white font-bold text-sm hover:bg-purple-800 transition-colors"
                >
                  <QrCode className="w-4 h-4" /> {L('QR Mirkaneessi', 'Verify QR', 'QR አረጋግጥ')}
                </button>
              </div>
            </div>
          ))}

        {tab === 'track' && (
          <div className="space-y-4">
            <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
              <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-4">{t.trackReportSubtitle}</h3>
              <div className="flex gap-3">
                <input
                  value={trackCode}
                  onChange={(e) => setTrackCode(e.target.value)}
                  placeholder={t.ticketPlaceholder}
                  className="flex-1 px-4 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono focus:outline-none focus:border-gadaa-purple"
                  onKeyDown={(e) => e.key === 'Enter' && handleTrack()}
                />
                <button
                  onClick={handleTrack}
                  className="bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2"
                >
                  <Search className="w-4 h-4" /> {t.btnTrack}
                </button>
              </div>
              {trackError && (
                <p className="text-red-500 text-xs mt-2 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {L(
                    'Kaardiin hin argamne. Lakk. sirrii ta’uu mirkaneessi ykn IndexedDB sync godhi.',
                    'Ticket not found. Check the code or sync offline IndexedDB queue first.',
                    'ቲኬቱ አልተገኘም። ቁጥሩን ያረጋግጡ ወይም መጀመሪያ ከመስመር ውጭ መረጃን sync ያድርጉ።'
                  )}
                </p>
              )}
            </div>

            {trackedIncident &&
              (() => {
                const currentStep = STATUS_STEPS.indexOf(trackedIncident.status);
                const cfg = STATUS_CONFIG[trackedIncident.status];
                const CfgIcon = cfg.icon;
                const cl = getClusterById(trackedIncident.clusterId);
                return (
                  <div className="glass-card rounded-2xl border-2 border-gadaa-purple/40 shadow-lg p-5 space-y-4">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div>
                        <div className="font-black text-xl text-gadaa-green font-mono">
                          {trackedIncident.ticketNumber}
                        </div>
                        <div className="text-xs text-slate-500">
                          {new Date(trackedIncident.createdAt).toLocaleString()} ·{' '}
                          <span className="font-bold text-gadaa-purple dark:text-regPurple-300">
                            {cl.code} ({trackedIncident.legacy_zone_id})
                          </span>
                        </div>
                      </div>
                      <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${cfg.bg} ${cfg.color} text-sm font-bold`}>
                        <CfgIcon className="w-4 h-4" />
                        {L(cfg.labelOm, cfg.label, cfg.labelAm)}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 overflow-x-auto pb-2 min-w-full">
                      {STATUS_STEPS.map((s, i) => {
                        const isDone = i <= currentStep;
                        return (
                          <React.Fragment key={s}>
                            <div className={`flex flex-col items-center ${i === currentStep ? 'scale-110' : ''}`}>
                              <div
                                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black border-2 ${
                                  isDone
                                    ? 'bg-gadaa-green border-gadaa-green text-white'
                                    : 'bg-slate-100 dark:bg-slate-700 border-slate-300 dark:border-slate-600 text-slate-400'
                                }`}
                              >
                                {isDone ? '✓' : i + 1}
                              </div>
                              <div
                                className={`text-xs mt-1 capitalize text-center w-16 leading-tight ${
                                  isDone ? 'text-gadaa-green font-semibold' : 'text-slate-400'
                                }`}
                              >
                                {s === 'pending'
                                  ? L('Eegaa', 'Pending', 'በመጠባበቅ')
                                  : s === 'verified'
                                  ? L('Mirkanaa’e', 'Verified', 'ተረጋግጧል')
                                  : s === 'dispatched'
                                  ? L('Bobba’eera', 'Dispatched', 'ተልኳል')
                                  : L('Xumurame', 'Resolved', 'ተፈትቷል')}
                              </div>
                            </div>
                            {i < STATUS_STEPS.length - 1 && (
                              <div className={`flex-1 h-0.5 mb-4 ${i < currentStep ? 'bg-gadaa-green' : 'bg-slate-200 dark:bg-slate-700'}`} />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-sm">
                      {[
                        { label: L('Kilaastara 2026', '2026 Cluster', 'የ2026 ክላስተር'), value: `${cl.code} · ${getLocalized(cl.shortName)}` },
                        { label: L('Godina / Aanaa', 'Legacy Zone / Aanaa', 'ዞን / ወረዳ'), value: `${trackedIncident.legacy_zone_id} / ${trackedIncident.woreda}` },
                        { label: L('Ganda / Garee', 'Kebele / Gare', 'ቀበሌ / ጋሬ'), value: `${trackedIncident.kebele} / ${trackedIncident.gare || 'Garee 01'}` },
                        { label: L('Sadarkaa Balaa', 'Severity', 'የአደጋ ደረጃ'), value: trackedIncident.severity },
                      ].map((r, i) => (
                        <div key={i} className="bg-slate-50 dark:bg-slate-700/50 rounded-xl px-3 py-2">
                          <div className="text-xs text-slate-500">{r.label}</div>
                          <div className="font-bold text-slate-800 dark:text-white capitalize text-xs sm:text-sm">
                            {r.value}
                          </div>
                        </div>
                      ))}
                    </div>

                    {trackedIncident.photoUrl && (
                      <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
                        <img
                          src={trackedIncident.photoUrl}
                          alt={`Field evidence for ${trackedIncident.ticketNumber}`}
                          className="w-full max-h-56 object-cover"
                        />
                        <div className="px-3 py-1.5 text-[11px] text-slate-500 flex items-center justify-between">
                          <span>{L('Suuraa Ragaa Bakkaa', 'Compressed Field Evidence Photo', 'የመስክ ማስረጃ ፎቶ')}</span>
                          {trackedIncident.coordinates && (
                            <span className="font-mono">
                              GPS: {trackedIncident.coordinates.lat}, {trackedIncident.coordinates.lng}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {trackedIncident.statusNotes && (
                      <div className="bg-gadaa-green/5 dark:bg-gadaa-green/10 border border-gadaa-green/20 rounded-xl p-3 text-sm text-slate-700 dark:text-slate-300">
                        <span className="font-semibold text-gadaa-green">
                          {L('Yaada Deebii:', 'Response Notes:', 'የምላሽ ማስታወሻ:')}{' '}
                        </span>
                        {trackedIncident.statusNotes}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-700">
                      <SocialShareBar
                        title={`Busa Gonofaa Dispatch ${trackedIncident.ticketNumber}`}
                        message={`${trackedIncident.category} (${trackedIncident.status}) in ${trackedIncident.woreda}, ${getLocalized(cl.shortName)}`}
                        compact
                      />
                      <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        <ShieldCheck className="w-4 h-4" />
                        <span>{L('Kaardii Kilaastaraa Mirkanaa’e', 'Verified Cluster Ticket', 'የተረጋገጠ የክላስተር ቲኬት')}</span>
                      </div>
                    </div>
                  </div>
                );
              })()}

            <div className="mt-6">
              <h4 className="font-bold text-sm text-slate-700 dark:text-slate-300 mb-3">
                {L('Gabaasaalee Balaa Kilaastaraa Dhiyoo', 'Recent Cluster Incident Reports', 'የቅርብ ጊዜ የክላስተር አደጋ ሪፖርቶች')}
              </h4>
              <div className="space-y-2">
                {incidents.slice(0, 5).map((inc) => {
                  const cfg = STATUS_CONFIG[inc.status];
                  const cl = getClusterById(inc.clusterId);
                  return (
                    <button
                      key={inc.id}
                      onClick={() => {
                        setTrackCode(inc.ticketNumber);
                        setTrackedIncident(inc);
                      }}
                      className="w-full flex items-center justify-between glass-card rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-3 hover:border-gadaa-purple/40 transition-colors text-left"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-gadaa-green text-sm">{inc.ticketNumber}</span>
                          <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-gadaa-purple/10 text-gadaa-purple dark:text-regPurple-300">
                            {cl.code} · {inc.legacy_zone_id}
                          </span>
                          {inc.syncedFromOffline && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-700">
                              {L('Sarara-Alaa Darbe', 'Offline Synced', 'ከመስመር ውጭ ተመሳስሏል')}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500">
                          {inc.woreda} ({inc.kebele}) · {inc.category.replace('_', ' ')}
                        </div>
                      </div>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>
                        {L(cfg.labelOm, cfg.label, cfg.labelAm)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default CrisisCenterSection;
