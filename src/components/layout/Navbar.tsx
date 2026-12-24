import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAppState } from '../../context/AppStateContext';
import {
  AlertTriangle,
  ChevronRight,
  ChevronDown,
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
  Radio,
  Database,
  QrCode,
  MapPin,
  Landmark,
  Users,
  FileText,
  Briefcase,
  HeartHandshake,
  Sparkles,
} from 'lucide-react';

interface NavbarProps {
  darkMode: boolean;
  toggleDarkMode: () => void;
}

interface DropdownItem {
  key: string;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  onSelect?: () => void;
}

const LANG_OPTIONS = [
  { code: 'om' as const, label: 'Afaan Oromoo', short: 'OM' },
  { code: 'en' as const, label: 'English', short: 'EN' },
  { code: 'am' as const, label: 'አማርኛ', short: 'AM' },
];

const Navbar: React.FC<NavbarProps> = ({ darkMode, toggleDarkMode }) => {
  const { language, setLanguage, t, L } = useLanguage();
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
    openVerifyPortal,
  } = useAppState();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [langOpen, setLangOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showIOSModal, setShowIOSModal] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [browserOnline, setBrowserOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [syncedCount, setSyncedCount] = useState(0);

  const navRef = useRef<HTMLDivElement | null>(null);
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

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
        setLangOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleReconnectOffline = async () => {
    setIsOfflineSimulated(false);
    const count = await syncOfflineQueue();
    if (count > 0) {
      setSyncedCount(count);
      setTimeout(() => setSyncedCount(0), 5000);
    }
  };

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') setIsInstalled(true);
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

  const navigateTo = (tab: string) => {
    setActiveTab(tab);
    setOpenDropdown(null);
    setLangOpen(false);
    setMobileOpen(false);
  };

  const effectiveTicker = tickerMessage.trim() || t.ticker?.defaultText || '';

  const crisisItems: DropdownItem[] = [
    {
      key: 'crisis-center',
      label: t.nav?.crisisCenter || 'Crisis Center',
      desc: L('Balaa gabaasi & USSD *8181#', 'Report emergencies & *8181# USSD', 'አደጋ ሪፖርት እና *8181#'),
      icon: AlertTriangle,
    },
    {
      key: 'early-warning',
      label: t.nav?.earlyWarning || 'Early Warning',
      desc: L('Akeekkachiisa Kilaastaraa 6', '6-Cluster live alerts & forecast', 'የ6ቱ ክላስተሮች ማንቂያ'),
      icon: Radio,
    },
    {
      key: 'asset-map',
      label: t.nav?.assetMap || 'Cluster & GIS Map',
      desc: L('Mana Kuusaa & kaartaa qabeenyaa', 'Silos, hubs & GIS infrastructure', 'መጋዘኖች እና GIS ካርታ'),
      icon: MapPin,
    },
  ];

  const governanceItems: DropdownItem[] = [
    {
      key: 'governance',
      label: t.nav?.governance || '2026 Structure',
      desc: L('Kilaastaroota 6 & Gaaddisa', '6 Mega-Clusters & Gaaddisa audit', '6 ክላስተሮች እና ጋዲሳ'),
      icon: Landmark,
    },
    {
      key: 'culture',
      label: t.nav?.culture || 'Oromo Culture',
      desc: L('Sirna Gadaa, Bokkuu & Siinqee', 'Gadaa democracy, Bokkuu & Siinqee', 'የገዳ ስርዓት፣ ቦኩ እና ስንቄ'),
      icon: Sparkles,
    },
    {
      key: 'clearinghouse',
      label: t.nav?.clearinghouse || 'Law & SitReps',
      desc: L('Labsii 244/2014 & Dambii 235', 'Proc. 244/2014, Reg. 235 & SitReps', 'አዋጅ 244 እና ደንብ 235'),
      icon: FileText,
    },
  ];

  const communityItems: DropdownItem[] = [
    {
      key: 'beneficiaries',
      label: t.nav?.beneficiaries || 'Beneficiaries',
      desc: L('Galmee raabsaa fayyadamtootaa', 'Household relief & ledger', 'የተጠቃሚዎች መዝገብ'),
      icon: Users,
    },
    {
      key: 'volunteer',
      label: t.nav?.volunteer || 'Volunteers',
      desc: L('Garee Gaammee & tola ooltummaa', 'Join & log volunteer service', 'የበጎ ፈቃድ አገልግሎት'),
      icon: HeartHandshake,
    },
    {
      key: 'careers',
      label: t.nav?.careers || 'Careers',
      desc: L('Carraa hojii Kilaastarootaa', 'Regional & cluster vacancies', 'ክፍት የስራ ቦታዎች'),
      icon: Briefcase,
    },
    {
      key: 'verify-qr',
      label: L('QR Mirkaneessi', 'Verify QR / Receipt', 'QR / ደረሰኝ አረጋግጥ'),
      desc: L('Nagahee Gumaataa & ticket ilaali', 'Authenticate receipts & tickets', 'ደረሰኝ እና ቲኬት ያረጋግጡ'),
      icon: QrCode,
      onSelect: () => {
        openVerifyPortal('');
        setOpenDropdown(null);
        setMobileOpen(false);
      },
    },
  ];

  const isGroupActive = (items: DropdownItem[]) => items.some((i) => i.key === activeTab);

  return (
    <div ref={navRef} className="sticky top-0 z-40">
      {/* Subtle Regulation 235 Statutory Accent Strip */}
      <div className="h-1 w-full bg-reg235-ribbon" />

      {/* Offline Mode Alert (Only when offline or simulated offline) */}
      {!isOnline && (
        <div className="bg-amber-600 text-white text-xs font-semibold py-1.5 px-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <WifiOff className="w-3.5 h-3.5 flex-shrink-0" />
            <span>
              {L(
                "Haala Sarara-Albee (Offline Mode) — Gabaasni Kebele ofumaan kuufama.",
                'Offline Mode Active — Reports & manifests are queued locally for sync.',
                'ከመስመር ውጭ — ሪፖርቶች ኢንተርኔት ሲመጣ በራስ-ሰር ይመሳሰላሉ።'
              )}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {offlinePendingCount > 0 && (
              <span className="bg-black/25 px-2 py-0.5 rounded-full text-[11px] flex items-center gap-1">
                <Database className="w-3 h-3" /> {offlinePendingCount}
              </span>
            )}
            {isOfflineSimulated && (
              <button
                onClick={handleReconnectOffline}
                className="bg-white text-amber-800 px-2.5 py-0.5 rounded-full text-[11px] font-bold hover:bg-amber-100"
              >
                {L('Deebisi & Sync', 'Reconnect', 'አገናኝ')}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Sync Confirmation */}
      {syncedCount > 0 && (
        <div className="bg-emerald-600 text-white text-xs font-semibold py-1.5 px-4 flex items-center gap-2">
          <Radio className="w-3.5 h-3.5 animate-spin" />
          <span>
            {L(
              `Gabaasni ${syncedCount} milkiin darbeera.`,
              `Synchronized ${syncedCount} offline records to Cluster Operations.`,
              `${syncedCount} መረጃዎች በተሳካ ሁኔታ ተመሳስለዋል።`
            )}
          </span>
        </div>
      )}

      {/* Slim Emergency Advisory Bar */}
      {tickerActive && (
        <div className="bg-gradient-to-r from-[#88131a] via-[#991b1b] to-[#3b0764] text-white py-1.5 border-b border-white/10">
          <div className="max-w-screen-2xl mx-auto px-4 flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300 flex-shrink-0">
              <span className="w-2 h-2 rounded-full bg-amber-300 animate-pulse" />
              <span className="hidden sm:inline">
                {effectiveTicker.includes(':') ? effectiveTicker.split(':')[0] : L('Akeekkachiisa', 'Advisory', 'ማሳሰቢያ')}
              </span>
            </span>
            <div className="overflow-hidden flex-1 min-w-0 text-xs text-white/90">
              <div className="ticker-scroll whitespace-nowrap inline-block animate-[marquee_36s_linear_infinite]">
                {effectiveTicker.includes(':') ? effectiveTicker.split(':').slice(1).join(':') : effectiveTicker}
                &nbsp;&nbsp;&nbsp;•&nbsp;&nbsp;&nbsp;
                {effectiveTicker.includes(':') ? effectiveTicker.split(':').slice(1).join(':') : effectiveTicker}
              </div>
            </div>
            <button
              onClick={() => navigateTo('crisis-center')}
              className="flex-shrink-0 inline-flex items-center gap-1 text-[11px] font-bold text-white/95 hover:text-amber-300 bg-white/10 hover:bg-white/20 px-2.5 py-0.5 rounded-full transition-colors whitespace-nowrap"
            >
              <span>{t.ticker?.actionBtn || 'Crisis Hub'}</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Single Clean Navigation Bar */}
      <nav
        className={`transition-all duration-200 border-b ${
          scrolled
            ? 'bg-white/95 dark:bg-slate-950/95 backdrop-blur-md shadow-md border-slate-200/80 dark:border-slate-800'
            : 'bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-slate-200/70 dark:border-slate-800/80'
        }`}
      >
        <div className="max-w-screen-2xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand */}
          <button
            onClick={() => navigateTo('home')}
            className="flex items-center gap-2 sm:gap-2.5 group text-left min-w-0 flex-1 xl:flex-initial xl:flex-shrink-0"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white flex items-center justify-center overflow-hidden border-2 border-gadaa-gold shadow-sm group-hover:scale-105 transition-transform flex-shrink-0">
              <img src="/logo.png" alt="Busa Gonofaa Emblem" className="w-full h-full object-cover" />
            </div>
            <div className="min-w-0">
              <div className="font-black text-[13px] sm:text-base leading-tight tracking-tight text-slate-900 dark:text-white truncate">
                {t.siteTitle}
              </div>
              <div className="text-[11px] leading-tight text-gadaa-green dark:text-emerald-400 font-semibold hidden sm:block whitespace-nowrap">
                {L('Finfinnee HQ · Kilaastaroota 6', 'Finfinnee HQ · 6 Clusters', 'ፊንፊኔ ዋና ጽ/ቤት · 6 ክላስተሮች')}
              </div>
            </div>
          </button>

          {/* Desktop Primary Navigation (5 focused items) */}
          <div className="hidden xl:flex items-center gap-0.5 2xl:gap-1">
            {/* 1. Home */}
            <button
              onClick={() => navigateTo('home')}
              className={`px-2.5 2xl:px-3.5 py-2 rounded-lg text-[13px] 2xl:text-sm font-semibold whitespace-nowrap ${
                activeTab === 'home'
                  ? 'bg-gadaa-green/10 text-gadaa-green dark:bg-emerald-500/15 dark:text-emerald-300 font-bold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              {t.nav?.home || 'Home'}
            </button>

            {/* 2. Crisis & Map Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openDropdown === 'crisis'}
                onClick={() => {
                  setLangOpen(false);
                  setOpenDropdown((prev) => (prev === 'crisis' ? null : 'crisis'));
                }}
                className={`flex items-center gap-1 px-2.5 2xl:px-3.5 py-2 rounded-lg text-[13px] 2xl:text-sm font-semibold whitespace-nowrap ${
                  isGroupActive(crisisItems)
                    ? 'bg-gadaa-green/10 text-gadaa-green dark:bg-emerald-500/15 dark:text-emerald-300 font-bold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                }`}
              >
                <span>{L('Balaa & Kaartaa', 'Crisis & Map', 'አደጋ እና ካርታ')}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${openDropdown === 'crisis' ? 'rotate-180' : ''}`}
                />
              </button>
              {openDropdown === 'crisis' && (
                <div className="absolute left-0 top-full pt-2 w-72 z-50">
                  <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200/80 dark:border-slate-700 p-2 space-y-1">
                    {crisisItems.map((item) => {
                      const Icon = item.icon;
                      const active = activeTab === item.key;
                      return (
                        <button
                          key={item.key}
                          onClick={() => navigateTo(item.key)}
                          className={`w-full flex items-start gap-3 p-2.5 rounded-xl text-left transition-colors ${
                            active
                              ? 'bg-gadaa-green/10 text-gadaa-green dark:text-emerald-300'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <Icon className="w-4 h-4 text-gadaa-green dark:text-emerald-400" />
                          </div>
                          <div>
                            <div className="text-sm font-bold leading-tight">{item.label}</div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{item.desc}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 3. Gumaata (Direct CTA link) */}
            <button
              onClick={() => navigateTo('mobilization')}
              className={`px-2.5 2xl:px-3.5 py-2 rounded-lg text-[13px] 2xl:text-sm font-semibold whitespace-nowrap ${
                activeTab === 'mobilization'
                  ? 'bg-gadaa-green/10 text-gadaa-green dark:bg-emerald-500/15 dark:text-emerald-300 font-bold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              {L('Gumaata', 'Gumaata', 'ጉማታ')}
            </button>

            {/* 4. Governance & Culture Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openDropdown === 'governance'}
                onClick={() => {
                  setLangOpen(false);
                  setOpenDropdown((prev) => (prev === 'governance' ? null : 'governance'));
                }}
                className={`flex items-center gap-1 px-2.5 2xl:px-3.5 py-2 rounded-lg text-[13px] 2xl:text-sm font-semibold whitespace-nowrap ${
                  isGroupActive(governanceItems)
                    ? 'bg-gadaa-green/10 text-gadaa-green dark:bg-emerald-500/15 dark:text-emerald-300 font-bold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                }`}
              >
                <span>{L('Caasaa & Aadaa', 'Governance', 'መዋቅርና ባህል')}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${openDropdown === 'governance' ? 'rotate-180' : ''}`}
                />
              </button>
              {openDropdown === 'governance' && (
                <div className="absolute left-0 top-full pt-2 w-72 z-50">
                  <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200/80 dark:border-slate-700 p-2 space-y-1">
                    {governanceItems.map((item) => {
                      const Icon = item.icon;
                      const active = activeTab === item.key;
                      return (
                        <button
                          key={item.key}
                          onClick={() => navigateTo(item.key)}
                          className={`w-full flex items-start gap-3 p-2.5 rounded-xl text-left transition-colors ${
                            active
                              ? 'bg-gadaa-green/10 text-gadaa-green dark:text-emerald-300'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <Icon className="w-4 h-4 text-gadaa-purple dark:text-purple-400" />
                          </div>
                          <div>
                            <div className="text-sm font-bold leading-tight">{item.label}</div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{item.desc}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 5. Community & Services Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openDropdown === 'community'}
                onClick={() => {
                  setLangOpen(false);
                  setOpenDropdown((prev) => (prev === 'community' ? null : 'community'));
                }}
                className={`flex items-center gap-1 px-2.5 2xl:px-3.5 py-2 rounded-lg text-[13px] 2xl:text-sm font-semibold whitespace-nowrap ${
                  isGroupActive(communityItems)
                    ? 'bg-gadaa-green/10 text-gadaa-green dark:bg-emerald-500/15 dark:text-emerald-300 font-bold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                }`}
              >
                <span>{L('Hawaasa & Tajaajila', 'Community', 'ማህበረሰብ')}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${openDropdown === 'community' ? 'rotate-180' : ''}`}
                />
              </button>
              {openDropdown === 'community' && (
                <div className="absolute right-0 top-full pt-2 w-72 z-50">
                  <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200/80 dark:border-slate-700 p-2 space-y-1">
                    {communityItems.map((item) => {
                      const Icon = item.icon;
                      const active = activeTab === item.key;
                      return (
                        <button
                          key={item.key}
                          onClick={() => (item.onSelect ? item.onSelect() : navigateTo(item.key))}
                          className={`w-full flex items-start gap-3 p-2.5 rounded-xl text-left transition-colors ${
                            active
                              ? 'bg-gadaa-green/10 text-gadaa-green dark:text-emerald-300'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <Icon className="w-4 h-4 text-gadaa-green dark:text-emerald-400" />
                          </div>
                          <div>
                            <div className="text-sm font-bold leading-tight">{item.label}</div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{item.desc}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Utility Actions (Clean 4 items on Desktop) */}
          <div className="hidden xl:flex items-center gap-1.5 2xl:gap-2 flex-shrink-0">
            <a
              href="tel:8181"
              className="inline-flex items-center gap-1.5 px-2.5 2xl:px-3 py-1.5 rounded-full text-xs font-bold bg-red-50 dark:bg-red-950/50 text-gadaa-red dark:text-red-300 border border-red-200/70 dark:border-red-900/50 hover:bg-red-100 dark:hover:bg-red-950 transition-colors"
              title={t.emergencyHotline}
            >
              <Phone className="w-3.5 h-3.5" />
              <span>8181</span>
            </a>

            {/* Language Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setOpenDropdown(null);
                  setLangOpen((prev) => !prev);
                }}
                className="inline-flex items-center gap-1 px-2 2xl:px-2.5 py-1.5 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label="Select language"
              >
                <Globe2 className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                <span className="uppercase">{language}</span>
              </button>
              {langOpen && (
                <div className="absolute right-0 top-full mt-2 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden z-50 min-w-[150px] p-1">
                  {LANG_OPTIONS.map((opt) => (
                    <button
                      key={opt.code}
                      onClick={() => {
                        setLanguage(opt.code);
                        setLangOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                        language === opt.code
                          ? 'bg-gadaa-green/10 text-gadaa-green dark:text-emerald-300 font-bold'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span className="text-[10px] opacity-60">{opt.short}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Dark / Light Mode Toggle */}
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label="Toggle Dark Mode"
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Staff Login / RBAC */}
            <button
              type="button"
              onClick={() => navigateTo('rbac-admin')}
              className="inline-flex items-center gap-1.5 px-3 2xl:px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 dark:bg-gadaa-purple text-white hover:bg-gadaa-green dark:hover:bg-gadaa-purpleLight transition-colors shadow-sm whitespace-nowrap"
            >
              <Shield className="w-3.5 h-3.5 text-gadaa-gold" />
              <span>
                {currentUser
                  ? L('Hoggansa RBAC', 'RBAC', 'RBAC')
                  : L('Seensa Hojjetaa', 'Staff Login', 'የሰራተኛ መግቢያ')}
              </span>
            </button>
          </div>

          {/* Mobile & Compact Laptop Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 xl:hidden flex-shrink-0">
            <a
              href="tel:8181"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-red-50 dark:bg-red-950/50 text-gadaa-red dark:text-red-300"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>8181</span>
            </a>
            <button
              type="button"
              onClick={() => navigateTo('rbac-admin')}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-900 dark:bg-gadaa-purple text-white"
            >
              <Shield className="w-3.5 h-3.5 text-gadaa-gold" />
              <span>{currentUser ? 'RBAC' : L('Seensa', 'Login', 'መግቢያ')}</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle Menu"
              className="p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile & Compact Drawer */}
        {mobileOpen && (
          <div className="xl:hidden bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 shadow-xl max-h-[82vh] overflow-y-auto">
            <div className="p-4 space-y-4">
              {/* Language Selector */}
              <div className="grid grid-cols-3 gap-1.5">
                {LANG_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    onClick={() => setLanguage(opt.code)}
                    className={`py-2 px-2 rounded-lg text-xs font-bold border transition-colors ${
                      language === opt.code
                        ? 'bg-gadaa-green text-white border-gadaa-green'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {/* Primary Navigation */}
              <div className="space-y-1">
                <button
                  onClick={() => navigateTo('home')}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-bold ${
                    activeTab === 'home'
                      ? 'bg-gadaa-green/10 text-gadaa-green dark:text-emerald-300'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`}
                >
                  {t.nav?.home || 'Home'}
                </button>
                <button
                  onClick={() => navigateTo('mobilization')}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-bold ${
                    activeTab === 'mobilization'
                      ? 'bg-gadaa-green/10 text-gadaa-green dark:text-emerald-300'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`}
                >
                  {t.nav?.mobilization || 'Gumaata & Funds'}
                </button>
              </div>

              {/* Grouped Links */}
              {[
                { title: L('Balaa & Kaartaa', 'Crisis & Map', 'አደጋ እና ካርታ'), items: crisisItems },
                { title: L('Caasaa & Aadaa', 'Governance & Culture', 'መዋቅርና ባህል'), items: governanceItems },
                { title: L('Hawaasa & Tajaajila', 'Community & Services', 'ማህበረሰብ'), items: communityItems },
              ].map((group) => (
                <div key={group.title} className="pt-2 border-t border-slate-100 dark:border-slate-800/80">
                  <div className="px-3 mb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                    {group.title}
                  </div>
                  <div className="space-y-0.5">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.key}
                          onClick={() => (item.onSelect ? item.onSelect() : navigateTo(item.key))}
                          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold text-left ${
                            activeTab === item.key
                              ? 'bg-gadaa-green/10 text-gadaa-green dark:text-emerald-300 font-bold'
                              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                          }`}
                        >
                          <Icon className="w-4 h-4 text-gadaa-green dark:text-emerald-400 flex-shrink-0" />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Bottom Utility Row */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                <button
                  type="button"
                  onClick={() => navigateTo('rbac-admin')}
                  className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-slate-900 dark:bg-gadaa-purple text-white shadow-sm"
                >
                  <Shield className="w-4 h-4 text-gadaa-gold" />
                  <span>
                    {currentUser
                      ? L('Hoggansa RBAC', 'Staff RBAC Console', 'የሰራተኛ RBAC')
                      : L('Seensa Hojjetaa', 'Staff Login', 'የሰራተኛ መግቢያ')}
                  </span>
                </button>
                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={toggleDarkMode}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300"
                  >
                    {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
                    <span>{darkMode ? L('Ifaa', 'Light Mode', 'ብርሃን') : L('Dukkana', 'Dark Mode', 'ጨለማ')}</span>
                  </button>

                  {!isInstalled && (
                    <button
                      onClick={handleInstallClick}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{L("App Fe'adhu", 'Install App', 'መተግበሪያ ጫን')}</span>
                    </button>
                  )}
                </div>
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
            className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-sm w-full text-center space-y-4 shadow-2xl border border-slate-200 dark:border-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-14 h-14 bg-gadaa-purple/10 rounded-full flex items-center justify-center mx-auto">
              <Smartphone className="w-7 h-7 text-gadaa-purple" />
            </div>
            <h3 className="font-black text-lg text-slate-900 dark:text-white">
              {L("App Fe'achuuf (iOS Safari)", 'Install Rural Offline PWA', 'PWA ከመስመር ውጭ ለመጫን')}
            </h3>
            <ol className="text-sm text-slate-600 dark:text-slate-300 text-left space-y-2.5 bg-slate-50 dark:bg-slate-700/50 p-4 rounded-xl">
              <li className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-gadaa-green text-white text-xs font-bold flex items-center justify-center">1</span>
                <span>
                  {L('Mallattoo Qoodiinsaa (Share)', 'Tap the Share button', 'የማጋሪያ ቁልፍን (Share) ይንኩ')} <Share2 className="w-4 h-4 inline" />
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-gadaa-purple text-white text-xs font-bold flex items-center justify-center">2</span>
                <span>
                  {L('Gadi siqiiti "Add to Home Screen" filadhu.', 'Tap "Add to Home Screen".', '"Add to Home Screen" የሚለውን ይንኩ።')}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-gadaa-green text-white text-xs font-bold flex items-center justify-center">3</span>
                <span>
                  {L('Kuusaa offline banuuf "Add" tuqi.', 'Tap Add to save offline.', 'ለማስቀመጥ "Add" ይጫኑ።')}
                </span>
              </li>
            </ol>
            <button
              onClick={() => setShowIOSModal(false)}
              className="w-full bg-gadaa-green text-white font-bold py-2.5 rounded-xl text-sm hover:opacity-90 transition-opacity"
            >
              {L('Cufi', 'Close', 'ዝጋ')}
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
    </div>
  );
};

export default Navbar;
