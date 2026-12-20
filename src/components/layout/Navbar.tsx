import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAppState } from '../../context/AppStateContext';
import {
  AlertTriangle,
  ChevronRight,
  Phone,
  Menu,
  X,
  Globe2,
  Shield,
  Sun,
  Moon,
  Download,
  Smartphone,
  Share2,
  WifiOff,
  Wifi,
  Radio,
  Database,
  Bell,
  BellRing,
  RefreshCw,
  QrCode,
  Bot,
} from 'lucide-react';
import AudioAlertPlayer from '../common/AudioAlertPlayer';

interface NavbarProps {
  darkMode: boolean;
  toggleDarkMode: () => void;
}

const LANG_OPTIONS = [
  { code: 'om' as const, label: 'Afaan Oromoo', flag: '🟢🔴⬜' },
  { code: 'en' as const, label: 'English', flag: '🇬🇧' },
  { code: 'am' as const, label: 'አማርኛ', flag: '🇪🇹' },
];

const NAV_ITEMS = [
  { key: 'home', label: (t: any) => t.nav?.home || 'Home' },
  { key: 'culture', label: (t: any) => t.nav?.culture || 'Oromo Culture' },
  { key: 'governance', label: (t: any) => t.nav?.governance || '2026 Structure' },
  { key: 'early-warning', label: (t: any) => t.nav?.earlyWarning || 'Early Warning' },
  { key: 'asset-map', label: (t: any) => t.nav?.assetMap || 'Cluster Map' },
  { key: 'mobilization', label: (t: any) => t.nav?.mobilization || 'Gumaata' },
  { key: 'beneficiaries', label: (t: any) => t.nav?.beneficiaries || 'Beneficiaries' },
  { key: 'volunteer', label: (t: any) => t.nav?.volunteer || 'Volunteer' },
  { key: 'clearinghouse', label: (t: any) => t.nav?.clearinghouse || 'Law & SitReps' },
  { key: 'careers', label: (t: any) => t.nav?.careers || 'Careers' },
  { key: 'crisis-center', label: (t: any) => t.nav?.crisisCenter || 'Crisis Center' },
];

const Navbar: React.FC<NavbarProps> = ({ darkMode, toggleDarkMode }) => {
  const { language, setLanguage, t } = useLanguage();
  const {
    activeTab,
    setActiveTab,
    tickerActive,
    tickerMessage,
    currentUser,
    isOfflineSimulated,
    setIsOfflineSimulated,
    offlinePendingCount,
    syncOfflineQueue,
    cloudSyncStatus,
    refreshFromCloud,
    notificationsEnabled,
    enablePushAlerts,
    openVerifyPortal,
    openAIAssistant,
  } = useAppState();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showIOSModal, setShowIOSModal] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [browserOnline, setBrowserOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [syncedCount, setSyncedCount] = useState(0);

  const isOnline = browserOnline && !isOfflineSimulated;

  useEffect(() => {
    const handleOnline = async () => {
      setBrowserOnline(true);
      if (!isOfflineSimulated) {
        const count = await syncOfflineQueue();
        if (count > 0) {
          setSyncedCount(count);
          setTimeout(() => setSyncedCount(0), 5000);
        }
      }
    };
    const handleOffline = () => setBrowserOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [isOfflineSimulated, syncOfflineQueue]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleToggleOfflineMode = async () => {
    if (isOfflineSimulated) {
      setIsOfflineSimulated(false);
      const count = await syncOfflineQueue();
      if (count > 0) {
        setSyncedCount(count);
        setTimeout(() => setSyncedCount(0), 5000);
      }
    } else {
      setIsOfflineSimulated(true);
    }
  };

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
      if (isIOS) {
        setShowIOSModal(true);
      } else {
        alert(
          language === 'om'
            ? "App Fe'achuuf menu browser keessanii 'Add to Home Screen' ykn 'Install App' filadhaa."
            : "To install, open your browser menu and select 'Add to Home Screen' or 'Install App'."
        );
      }
    }
  };

  const effectiveTicker = tickerMessage.trim() || t.ticker?.defaultText || '';

  return (
    <>
      {/* Regulation 235 Statutory Ribbon (Green - Gold - Purple) */}
      <div className="h-1.5 w-full bg-reg235-ribbon sticky top-0 z-50" />

      {/* Offline Rural Mode Alert Banner */}
      {!isOnline && (
        <div className="bg-amber-600 text-white text-xs font-bold py-2 px-4 flex flex-wrap items-center justify-between gap-2 shadow-md z-50">
          <div className="flex items-center gap-2">
            <WifiOff className="w-4 h-4 animate-bounce flex-shrink-0" />
            <span>
              {language === 'om'
                ? "Haala Sarara-Albee (IndexedDB Offline Mode) — Gabaasni fi gumaachi Kebele ofumaan kuufamee yeroo intarneetiin deebi'u darba."
                : language === 'am'
                ? 'ከመስመር ውጭ (IndexedDB Offline Mode) — በቀበሌ የተመዘገቡ መረጃዎች ኢንተርኔት ሲመጣ በራስ-ሰር ይመሳሰላሉ።'
                : 'Rural Kebele Offline Mode (IndexedDB) — Incident reports & manifests queued locally for background sync.'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {offlinePendingCount > 0 && (
              <span className="bg-black/30 px-2.5 py-0.5 rounded-full text-[11px] flex items-center gap-1">
                <Database className="w-3 h-3" /> {offlinePendingCount} Queued
              </span>
            )}
            {isOfflineSimulated && (
              <button
                onClick={handleToggleOfflineMode}
                className="bg-white text-amber-800 px-2.5 py-0.5 rounded-full text-[11px] font-black hover:bg-amber-100"
              >
                Reconnect & Sync
              </button>
            )}
          </div>
        </div>
      )}

      {/* Sync Success Alert */}
      {syncedCount > 0 && (
        <div className="bg-emerald-600 text-white text-xs font-bold py-1.5 px-4 flex items-center gap-2 shadow-md z-50">
          <Radio className="w-4 h-4 animate-spin" />
          <span>
            {language === 'om'
              ? `Gabaasni ${syncedCount} IndexedDB irraa milkiin gara giddugala Kilaastaraatti darbeera!`
              : `Successfully synchronized ${syncedCount} IndexedDB offline Kebele records to Cluster Operations!`}
          </span>
        </div>
      )}

      {/* Emergency Ticker */}
      {tickerActive && (
        <div className="bg-gradient-to-r from-red-800 via-gadaa-red to-gadaa-purpleDark text-white py-2 overflow-hidden relative z-40 border-b border-white/10">
          <div className="flex items-center gap-3 px-4 max-w-screen-2xl mx-auto">
            <span className="flex-shrink-0 flex items-center gap-2 font-bold text-xs sm:text-sm z-10 pr-2">
              <AlertTriangle className="w-4 h-4 animate-pulse text-gadaa-gold flex-shrink-0" />
              <span className="hidden sm:inline whitespace-nowrap">{effectiveTicker.split(':')[0]}:</span>
              <AudioAlertPlayer compact text={effectiveTicker} lang={language} />
            </span>
            <div className="overflow-hidden flex-1 min-w-0 relative text-xs sm:text-sm font-medium">
              <div className="ticker-scroll whitespace-nowrap inline-block animate-[marquee_34s_linear_infinite]">
                {effectiveTicker.includes(':') ? effectiveTicker.split(':').slice(1).join(':') : effectiveTicker}
                &nbsp;&nbsp;&nbsp;•&nbsp;&nbsp;&nbsp;
                {effectiveTicker.includes(':') ? effectiveTicker.split(':').slice(1).join(':') : effectiveTicker}
              </div>
            </div>
            <button
              onClick={() => setActiveTab('crisis-center')}
              className="flex-shrink-0 flex items-center gap-1 bg-white text-red-700 px-3 py-1 rounded-full text-xs font-extrabold hover:bg-gadaa-gold hover:text-gadaa-black transition-colors shadow whitespace-nowrap z-10"
            >
              {t.ticker?.actionBtn} <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Main Navbar */}
      <nav
        className={`sticky top-1.5 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-xl border-b border-gadaa-purple/20'
            : 'bg-gradient-to-r from-gadaa-greenDark via-gadaa-green to-gadaa-purpleDark text-white shadow-lg'
        }`}
      >
        {/* Top utility bar */}
        <div
          className={`border-b ${
            scrolled ? 'border-gadaa-green/10 dark:border-slate-800' : 'border-white/15'
          } px-4 py-1.5 hidden lg:block`}
        >
          <div className="max-w-screen-2xl mx-auto flex items-center justify-between gap-4 text-xs">
            <div
              className={`flex items-center gap-2.5 min-w-0 truncate ${
                scrolled ? 'text-slate-600 dark:text-slate-400' : 'text-green-100'
              }`}
            >
              <span className="flex items-center gap-1.5 font-semibold whitespace-nowrap">
                <Shield className="w-3.5 h-3.5 text-gadaa-gold flex-shrink-0" />
                {t.proclamationBadge}
              </span>
              <span className="opacity-50 hidden xl:inline">|</span>
              <span className="italic font-medium text-gadaa-gold truncate hidden xl:inline">"Uummata irraa, uummataan, uummataaf"</span>
            </div>

            <div className="flex items-center gap-2.5 flex-shrink-0">
              {/* Offline Field Mode Toggle */}
              <button
                onClick={handleToggleOfflineMode}
                title="Simulate Rural Kebele Offline IndexedDB Mode"
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all whitespace-nowrap flex-shrink-0 ${
                  !isOnline
                    ? 'bg-amber-500 text-white border-amber-400'
                    : scrolled
                    ? 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-gadaa-green'
                    : 'border-white/25 text-white/90 hover:bg-white/10'
                }`}
              >
                {isOnline ? <Wifi className="w-3 h-3 text-emerald-400 flex-shrink-0" /> : <WifiOff className="w-3 h-3 flex-shrink-0" />}
                <span>{isOnline ? 'Online · PWA' : `Offline (${offlinePendingCount})`}</span>
              </button>

              {/* Two-Way Cloud Sync Pill */}
              <button
                type="button"
                onClick={() => void refreshFromCloud()}
                title="Sync latest incidents & Gumaata ledger from Cloud"
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all whitespace-nowrap flex-shrink-0 ${
                  scrolled
                    ? 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-gadaa-purple'
                    : 'border-white/25 text-white/90 hover:bg-white/10'
                }`}
              >
                <RefreshCw className={`w-3 h-3 ${cloudSyncStatus === 'syncing' ? 'animate-spin text-gadaa-gold' : 'text-emerald-400'}`} />
                <span>{cloudSyncStatus === 'supabase-synced' ? 'Cloud Synced' : 'Local Sync'}</span>
              </button>

              {/* PWA Push Alerts Toggle */}
              <button
                type="button"
                onClick={() => void enablePushAlerts()}
                title="Enable Real-Time Critical Hazard Push Notifications"
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all whitespace-nowrap flex-shrink-0 ${
                  notificationsEnabled
                    ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                    : scrolled
                    ? 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-gadaa-gold'
                    : 'border-white/25 text-white/90 hover:bg-white/10'
                }`}
              >
                {notificationsEnabled ? <BellRing className="w-3 h-3 text-gadaa-gold" /> : <Bell className="w-3 h-3" />}
                <span>{notificationsEnabled ? 'Alerts ON' : 'Alerts'}</span>
              </button>

              {/* Public QR & Authenticity Verifier */}
              <button
                type="button"
                onClick={() => openVerifyPortal('')}
                title="Verify Gumaata Receipt, Ticket, Cargo Token, or Volunteer Certificate"
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all whitespace-nowrap flex-shrink-0 ${
                  scrolled
                    ? 'border-gadaa-green/40 text-gadaa-green hover:bg-gadaa-green hover:text-white'
                    : 'border-white/25 text-white/95 hover:bg-white/15'
                }`}
              >
                <QrCode className="w-3 h-3 text-gadaa-gold" />
                <span>Verify QR</span>
              </button>

              {/* Busa Gonofaa Trained AI Guide */}
              <button
                type="button"
                onClick={() => openAIAssistant()}
                title="Ask Busa AI any question about Busa Gonofaa Oromia"
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all whitespace-nowrap flex-shrink-0 ${
                  scrolled
                    ? 'border-gadaa-purple/40 text-gadaa-purple hover:bg-gadaa-purple hover:text-white'
                    : 'border-purple-300/40 bg-gadaa-purple/40 text-white hover:bg-gadaa-purple'
                }`}
              >
                <Bot className="w-3 h-3 text-gadaa-gold" />
                <span>Busa AI</span>
              </button>

              <a
                href="tel:8181"
                className={`flex items-center gap-1.5 font-bold whitespace-nowrap flex-shrink-0 ${
                  scrolled ? 'text-gadaa-red' : 'text-gadaa-gold'
                } hover:opacity-80 transition-opacity`}
              >
                <Phone className="w-3 h-3 animate-pulse flex-shrink-0" />
                <span>{t.tollFree}</span>
              </a>

              {/* Language Switcher */}
              <div className="relative flex-shrink-0">
                <button
                  onClick={() => setLangOpen(!langOpen)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border transition-all whitespace-nowrap ${
                    scrolled
                      ? 'border-gadaa-purple/30 text-gadaa-purple dark:text-regPurple-300 hover:bg-gadaa-purple/10'
                      : 'border-white/30 text-white hover:bg-white/10'
                  }`}
                >
                  <Globe2 className="w-3.5 h-3.5" />
                  <span className="uppercase font-bold">{language}</span>
                </button>
                {langOpen && (
                  <div className="absolute right-0 top-full mt-1 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 overflow-hidden z-50 min-w-[165px]">
                    {LANG_OPTIONS.map((opt) => (
                      <button
                        key={opt.code}
                        onClick={() => {
                          setLanguage(opt.code);
                          setLangOpen(false);
                        }}
                        className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-gadaa-purple/10 transition-colors ${
                          language === opt.code
                            ? 'bg-gadaa-green/10 text-gadaa-green font-bold'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <span>{opt.flag}</span>
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={toggleDarkMode}
                aria-label="Toggle Dark Mode"
                className={`p-1.5 rounded-full transition-colors flex-shrink-0 ${
                  scrolled ? 'text-slate-600 dark:text-slate-300 hover:text-gadaa-green' : 'text-white hover:text-gadaa-gold'
                }`}
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              {!isInstalled && (
                <button
                  onClick={handleInstallClick}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all border whitespace-nowrap flex-shrink-0 ${
                    scrolled
                      ? 'border-gadaa-gold text-gadaa-goldDark hover:bg-gadaa-gold hover:text-white'
                      : 'border-gadaa-gold text-gadaa-gold hover:bg-gadaa-gold hover:text-gadaa-black'
                  }`}
                  title="Install Offline-First PWA"
                >
                  <Download className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>{language === 'om' ? "App Fe'adhu" : language === 'am' ? 'መተግበሪያ ጫን' : 'Install PWA'}</span>
                </button>
              )}

              <button
                onClick={() => setActiveTab('rbac-admin')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all border whitespace-nowrap flex-shrink-0 ${
                  scrolled
                    ? 'border-gadaa-purple bg-gadaa-purple text-white hover:bg-gadaa-purpleDark'
                    : 'border-white/70 bg-white/15 text-white hover:bg-white hover:text-gadaa-purpleDark'
                }`}
              >
                <Shield className="w-3 h-3 flex-shrink-0" />
                <span>{currentUser ? 'RBAC Command' : 'Staff Login'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main nav row */}
        <div className="max-w-screen-2xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
          {/* Logo */}
          <button onClick={() => setActiveTab('home')} className="flex items-center gap-2.5 group text-left flex-shrink-0">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center overflow-hidden border-2 border-gadaa-gold shadow-md group-hover:scale-105 transition-transform flex-shrink-0">
              <img src="/logo.png" alt="Busa Gonofaa Regulation 235 Emblem" className="w-full h-full object-cover" />
            </div>
            <div>
              <div
                className={`font-black text-sm xl:text-base leading-tight tracking-tight whitespace-nowrap ${
                  scrolled ? 'text-gadaa-green dark:text-gadaa-greenLight' : 'text-white'
                }`}
              >
                {t.siteTitle}
              </div>
              <div
                className={`text-[10px] xl:text-[11px] leading-tight hidden sm:block whitespace-nowrap ${
                  scrolled ? 'text-gadaa-purple dark:text-regPurple-300 font-semibold' : 'text-green-100'
                }`}
              >
                Finfinnee HQ · 6 Clusters · Reg. 235
              </div>
            </div>
          </button>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center gap-0.5 xl:gap-1 flex-nowrap overflow-x-auto no-scrollbar justify-end">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.key}
                onClick={() => setActiveTab(item.key)}
                className={`px-2 xl:px-2.5 py-1.5 rounded-lg text-xs xl:text-[13px] font-semibold transition-all whitespace-nowrap flex-shrink-0 ${
                  activeTab === item.key
                    ? scrolled
                      ? 'bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white shadow-md'
                      : 'bg-white text-gadaa-greenDark font-extrabold shadow-md'
                    : scrolled
                    ? 'text-slate-700 dark:text-slate-300 hover:bg-gadaa-purple/10 hover:text-gadaa-purple dark:hover:text-regPurple-300'
                    : 'text-green-50 hover:bg-white/15 hover:text-white'
                }`}
              >
                {item.label(t)}
              </button>
            ))}
          </div>

          {/* Mobile toggle */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              onClick={() => setActiveTab('rbac-admin')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                activeTab === 'rbac-admin'
                  ? 'bg-gadaa-purple text-white border-gadaa-purple shadow-sm'
                  : scrolled
                  ? 'border-gadaa-green text-gadaa-green hover:bg-gadaa-green/10'
                  : 'border-white/70 text-white hover:bg-white/10'
              }`}
              title={currentUser ? 'Admin Portal' : 'Staff Login'}
            >
              <Shield className="w-3.5 h-3.5 text-gadaa-gold" />
              <span>{currentUser ? 'RBAC' : language === 'om' ? 'Seensa' : language === 'am' ? 'መግቢያ' : 'Login'}</span>
            </button>

            {!isInstalled && (
              <button
                onClick={handleInstallClick}
                className="flex items-center gap-1 bg-gadaa-gold text-gadaa-black px-2.5 py-1.5 rounded-lg text-xs font-bold shadow"
              >
                <Download className="w-3.5 h-3.5" />
                <span>PWA</span>
              </button>
            )}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className={`p-2 rounded-lg ${scrolled ? 'text-gadaa-green dark:text-white' : 'text-white'}`}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="lg:hidden bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 shadow-xl">
            <div className="flex flex-col p-4 gap-1">
              <div className="grid grid-cols-3 gap-1 mb-2">
                {LANG_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    onClick={() => {
                      setLanguage(opt.code);
                    }}
                    className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold border transition-colors ${
                      language === opt.code
                        ? 'bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white border-transparent shadow-sm'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span>{opt.flag}</span> {opt.label.split(' ')[0]}
                  </button>
                ))}
              </div>

              <button
                onClick={() => {
                  setActiveTab('rbac-admin');
                  setMobileOpen(false);
                }}
                className={`w-full flex items-center justify-between p-3.5 rounded-xl text-sm font-bold transition-all my-1 ${
                  activeTab === 'rbac-admin'
                    ? 'bg-gadaa-purple text-white shadow-md'
                    : 'bg-gradient-to-r from-gadaa-green/10 to-gadaa-purple/15 text-slate-800 dark:text-white border-2 border-gadaa-purple/40 shadow-sm'
                }`}
              >
                <span className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-gadaa-purple/20 flex items-center justify-center flex-shrink-0">
                    <Shield className="w-5 h-5 text-gadaa-purple dark:text-regPurple-300" />
                  </div>
                  <span className="text-left">
                    <span className="block font-black text-sm leading-tight">
                      {currentUser ? '6-Cluster RBAC Command' : 'Staff & Cluster VP Login'}
                    </span>
                    <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                      {currentUser ? `Signed in as ${currentUser.username}` : 'Finfinnee HQ · 6 Clusters · Gaaddisa'}
                    </span>
                  </span>
                </span>
                <span className="text-xs bg-gadaa-gold text-gadaa-black font-black px-2.5 py-1 rounded-full flex-shrink-0">
                  {currentUser ? currentUser.role : 'Login →'}
                </span>
              </button>

              {NAV_ITEMS.map((item) => (
                <button
                  key={item.key}
                  onClick={() => {
                    setActiveTab(item.key);
                    setMobileOpen(false);
                  }}
                  className={`px-4 py-2.5 rounded-lg text-sm font-semibold text-left transition-colors ${
                    activeTab === item.key
                      ? 'bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white font-bold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-gadaa-green/10'
                  }`}
                >
                  {item.label(t)}
                </button>
              ))}

              <div className="flex items-center justify-between pt-3 mt-2 border-t border-slate-100 dark:border-slate-800">
                <a href="tel:8181" className="flex items-center gap-2 px-2 py-1 text-gadaa-red font-black text-sm">
                  <Phone className="w-4 h-4" /> 8181 Toll-Free
                </a>
                <button
                  type="button"
                  onClick={() => {
                    openVerifyPortal('');
                    setMobileOpen(false);
                  }}
                  className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg bg-gadaa-green/10 text-gadaa-green"
                >
                  <QrCode className="w-3.5 h-3.5" /> Verify QR
                </button>
                <button
                  onClick={handleToggleOfflineMode}
                  className="text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                >
                  {isOnline ? 'Simulate Offline' : 'Go Online'}
                </button>
                <button
                  onClick={toggleDarkMode}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-slate-400" />}
                  <span>{darkMode ? 'Light' : 'Dark'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* iOS Install Instruction Modal */}
      {showIOSModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setShowIOSModal(false)}
        >
          <div
            className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-sm w-full text-center space-y-4 shadow-2xl border-2 border-gadaa-purple"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-16 h-16 bg-gadaa-purple/10 rounded-full flex items-center justify-center mx-auto">
              <Smartphone className="w-8 h-8 text-gadaa-purple" />
            </div>
            <h3 className="font-black text-lg text-slate-900 dark:text-white">
              {language === 'om' ? "App Fe'achuuf (iOS Safari)" : 'Install Rural Offline PWA'}
            </h3>
            <ol className="text-sm text-slate-600 dark:text-slate-300 text-left space-y-2.5 bg-slate-50 dark:bg-slate-700/50 p-4 rounded-xl">
              <li className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-gadaa-green text-white text-xs font-bold flex items-center justify-center">1</span>
                <span>
                  Tap the <strong>Share</strong> button <Share2 className="w-4 h-4 inline" /> in Safari.
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-gadaa-purple text-white text-xs font-bold flex items-center justify-center">2</span>
                <span>
                  Scroll down & tap <strong>"Add to Home Screen"</strong>.
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-gadaa-green text-white text-xs font-bold flex items-center justify-center">3</span>
                <span>
                  Tap <strong>Add</strong> for offline Kebele IndexedDB sync.
                </span>
              </li>
            </ol>
            <button
              onClick={() => setShowIOSModal(false)}
              className="w-full bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white font-bold py-2.5 rounded-xl text-sm hover:opacity-90 transition-opacity"
            >
              Close
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </>
  );
};

export default Navbar;
