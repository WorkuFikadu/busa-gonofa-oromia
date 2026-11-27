import React, { useState } from 'react';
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
} from 'lucide-react';
import USSDSimulatorModal from './USSDSimulatorModal';

const generateId = () => Math.random().toString(36).slice(2, 11).toUpperCase();
const generateTicket = () => `BG-2026-${Math.floor(1000 + Math.random() * 8999)}`;

const CATEGORY_OPTIONS: { value: DisasterCategory; label: string; labelOm: string; icon: React.ElementType }[] = [
  { value: 'drought', label: 'Drought / Water Shortage', labelOm: 'Hongee / Bishaan Dhabuu', icon: Flame },
  { value: 'flood', label: 'Flood / Flash Flood', labelOm: 'Lola / Lola Hatattamaa', icon: Droplets },
  { value: 'landslide', label: 'Landslide', labelOm: 'Sigiga Lafaa', icon: AlertTriangle },
  { value: 'fire', label: 'Wildfire / Structure Fire', labelOm: 'Ibiddaa', icon: Flame },
  { value: 'displacement', label: 'Displacement / Conflict', labelOm: "Buqqa'insa / Walitti Bu'insa", icon: Users },
  { value: 'crop_pest', label: 'Crop Pest / Locust', labelOm: 'Ilbiisota Midhaanii', icon: Bug },
  { value: 'livestock_disease', label: 'Livestock Disease Outbreak', labelOm: 'Dhukkuba Beeyladaa', icon: AlertTriangle },
  { value: 'other', label: 'Other Emergency', labelOm: 'Balaa Biroo', icon: AlertTriangle },
];

const STATUS_STEPS: IncidentReport['status'][] = ['pending', 'verified', 'dispatched', 'resolved'];

const STATUS_CONFIG = {
  pending: {
    label: 'Pending Verification',
    labelOm: 'Qorannoo Eegaa',
    color: 'text-amber-600',
    bg: 'bg-amber-100 dark:bg-amber-900/20',
    icon: Clock,
  },
  verified: {
    label: 'Verified by Cluster Desk',
    labelOm: "Mirkanaa'eera",
    color: 'text-blue-600',
    bg: 'bg-blue-100 dark:bg-blue-900/20',
    icon: CheckCircle2,
  },
  dispatched: {
    label: 'Cluster Convoy Dispatched',
    labelOm: "Gargaarsi Bobba'eera",
    color: 'text-gadaa-green',
    bg: 'bg-gadaa-green/10',
    icon: ChevronRight,
  },
  resolved: {
    label: 'Resolved & Stabilized',
    labelOm: 'Xumurame',
    color: 'text-emerald-600',
    bg: 'bg-emerald-100 dark:bg-emerald-900/20',
    icon: CheckCircle2,
  },
};

const CrisisCenterSection: React.FC = () => {
  const { t, language, getLocalized } = useLanguage();
  const {
    incidents,
    addIncident,
    isOfflineSimulated,
    setIsOfflineSimulated,
    offlinePendingCount,
    syncOfflineQueue,
  } = useAppState();
  const [tab, setTab] = useState<'report' | 'track'>('report');
  const [trackCode, setTrackCode] = useState('');
  const [trackedIncident, setTrackedIncident] = useState<IncidentReport | null>(null);
  const [trackError, setTrackError] = useState(false);
  const [submitted, setSubmitted] = useState<IncidentReport | null>(null);
  const [queuedNotice, setQueuedNotice] = useState(false);
  const [showUSSD, setShowUSSD] = useState(false);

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
  });

  const clusterZones = zonesData.filter((z) => z.clusterId === form.clusterId);
  const isActuallyOffline = isOfflineSimulated || (typeof navigator !== 'undefined' && !navigator.onLine);

  const handleClusterChange = (cid: ClusterId) => {
    const firstZone = zonesData.find((z) => z.clusterId === cid);
    setForm((prev) => ({
      ...prev,
      clusterId: cid,
      zoneId: firstZone ? firstZone.legacy_zone_id : prev.zoneId,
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
      urgentNeeds: form.urgentNeedsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      syncedFromOffline: isActuallyOffline,
    };
    addIncident(incident);
    setQueuedNotice(isActuallyOffline);
    setSubmitted(incident);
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
            Rural Kebele IndexedDB Queue:
          </span>
          <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-black">
            {offlinePendingCount} pending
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
            {isOfflineSimulated ? 'Offline Mode ON' : 'Test Offline Mode'}
          </button>
          {offlinePendingCount > 0 && (
            <button
              type="button"
              onClick={() => void syncOfflineQueue()}
              className="px-3 py-1.5 rounded-lg font-bold bg-gadaa-green text-white flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Sync Now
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
            {language === 'om' ? 'Gabaasa Haaraa' : 'Submit Report'}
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
            {language === 'om' ? 'Gabaasa Hordofi' : 'Track Response'}
          </button>
        </div>

        <button
          onClick={() => setShowUSSD(true)}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl font-bold text-sm shadow transition-all hover:scale-105 active:scale-95"
        >
          <Smartphone className="w-4 h-4" />
          <span>{language === 'om' ? 'USSD *8181# (Offline 2G)' : 'USSD *8181# Simulator'}</span>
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
                          {language === 'om' ? cat.labelOm : cat.label}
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
                  {(['low', 'medium', 'high', 'critical'] as const).map((sev) => (
                    <button
                      type="button"
                      key={sev}
                      onClick={() => setForm({ ...form, severity: sev })}
                      className={`py-2 rounded-xl border-2 text-xs font-bold capitalize transition-all ${
                        form.severity === sev
                          ? sev === 'critical'
                            ? 'border-red-600 bg-red-600 text-white'
                            : sev === 'high'
                            ? 'border-orange-500 bg-orange-500 text-white'
                            : sev === 'medium'
                            ? 'border-amber-500 bg-amber-500 text-white'
                            : 'border-slate-500 bg-slate-500 text-white'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-400'
                      }`}
                    >
                      {sev}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2026 Location Hierarchy: Cluster -> Legacy Zone -> Woreda -> Kebele -> Gare */}
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                    2026 Cluster (Primary Routing)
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
                    Legacy Zone (<code className="font-mono text-gadaa-purple">legacy_zone_id</code>)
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
                  placeholder="Gare (Sub-Kebele Cell)"
                  className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
                <input
                  value={form.specificLocation}
                  onChange={(e) => setForm({ ...form, specificLocation: e.target.value })}
                  placeholder={t.formLocationDetail}
                  className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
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

              <input
                value={form.urgentNeedsInput}
                onChange={(e) => setForm({ ...form, urgentNeedsInput: e.target.value })}
                placeholder={`${t.formUrgentNeeds} (comma-separated: Water, Food, Shelter...)`}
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
                  <option value="citizen">{language === 'om' ? 'Lammii' : 'Citizen'}</option>
                  <option value="local_leader">{language === 'om' ? 'Hoggansa Aanaa' : 'Aanaa / Kebele Leader'}</option>
                  <option value="gadisa_member">{language === 'om' ? 'Miseensa Gaaddisaa' : 'Gadisa Committee Member'}</option>
                  <option value="volunteer">{language === 'om' ? 'Tola Ooltaa' : 'Volunteer'}</option>
                  <option value="ngo_partner">NGO / Partner</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-gadaa-red hover:bg-red-700 text-white py-4 rounded-xl font-black text-base transition-all hover:scale-[1.01] active:scale-95 flex items-center justify-center gap-3 shadow-lg shadow-red-900/30"
              >
                <AlertTriangle className="w-5 h-5" />
                {isActuallyOffline ? 'Save to Offline IndexedDB Queue' : t.btnSubmitReport}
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
                {queuedNotice ? 'Saved Offline in IndexedDB!' : t.reportSuccessTitle}
              </h3>
              <p className="text-slate-500 text-sm mb-6">
                {queuedNotice
                  ? 'Your rural Kebele assessment is stored locally in IndexedDB and will auto-sync when connectivity returns.'
                  : t.reportSuccessMessage}
              </p>
              <div className="bg-gadaa-green/5 dark:bg-gadaa-green/10 border border-gadaa-green/30 rounded-2xl p-5 mb-6">
                <div className="text-xs text-slate-500 mb-1">{t.yourTicketNumber}</div>
                <div className="font-black text-3xl text-gadaa-green tracking-wider">{submitted.ticketNumber}</div>
                <div className="text-xs text-gadaa-purple dark:text-regPurple-300 font-bold mt-2">
                  Cluster: {getClusterById(submitted.clusterId).code} · legacy_zone_id: {submitted.legacy_zone_id}
                </div>
              </div>
              <button
                onClick={() => {
                  setSubmitted(null);
                  setTab('track');
                  setTrackCode(submitted.ticketNumber);
                }}
                className="w-full border-2 border-gadaa-green text-gadaa-green py-3 rounded-xl font-bold text-sm hover:bg-gadaa-green/5 transition-colors"
              >
                Track This Report
              </button>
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
                  Ticket not found. Check the code or sync offline IndexedDB queue first.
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
                        {language === 'om' ? cfg.labelOm : cfg.label}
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
                                {s.replace('_', ' ')}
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
                        { label: '2026 Cluster', value: `${cl.code} · ${cl.shortName.en}` },
                        { label: 'Legacy Zone / Aanaa', value: `${trackedIncident.legacy_zone_id} / ${trackedIncident.woreda}` },
                        { label: 'Kebele / Gare', value: `${trackedIncident.kebele} / ${trackedIncident.gare || 'Garee 01'}` },
                        { label: 'Severity', value: trackedIncident.severity },
                      ].map((r, i) => (
                        <div key={i} className="bg-slate-50 dark:bg-slate-700/50 rounded-xl px-3 py-2">
                          <div className="text-xs text-slate-500">{r.label}</div>
                          <div className="font-bold text-slate-800 dark:text-white capitalize text-xs sm:text-sm">
                            {r.value}
                          </div>
                        </div>
                      ))}
                    </div>

                    {trackedIncident.statusNotes && (
                      <div className="bg-gadaa-green/5 dark:bg-gadaa-green/10 border border-gadaa-green/20 rounded-xl p-3 text-sm text-slate-700 dark:text-slate-300">
                        <span className="font-semibold text-gadaa-green">Response Notes: </span>
                        {trackedIncident.statusNotes}
                      </div>
                    )}
                  </div>
                );
              })()}

            <div className="mt-6">
              <h4 className="font-bold text-sm text-slate-700 dark:text-slate-300 mb-3">Recent Cluster Incident Reports</h4>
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
                              Offline Synced
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500">
                          {inc.woreda} ({inc.kebele}) · {inc.category.replace('_', ' ')}
                        </div>
                      </div>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>
                        {language === 'om' ? cfg.labelOm : cfg.label}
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
