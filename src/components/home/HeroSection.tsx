import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAppState } from '../../context/AppStateContext';
import AnimatedCulturalBackdrop from '../common/AnimatedCulturalBackdrop';
import {
  AlertTriangle,
  MapPin,
  Users,
  Truck,
  Package,
  ArrowRight,
  Droplets,
  Wheat,
  Heart,
  Shield,
  Compass,
  Sparkles,
  Building2,
  Pause,
  Play,
  Image as ImageIcon,
  Bot,
} from 'lucide-react';

const COUNTER_DATA = [
  { icon: Users, labelKey: 'beneficiaries', value: '4,820,000', color: 'from-gadaa-green to-emerald-500' },
  { icon: Compass, labelKey: 'activeProjects', value: '6 Clusters', color: 'from-gadaa-purple to-purple-500' },
  { icon: Package, labelKey: 'fundsMobilized', value: 'ETB 2.8B', color: 'from-gadaa-gold to-amber-500' },
  { icon: Wheat, labelKey: 'grainReserves', value: '1.79M Qtl', color: 'from-amber-700 to-amber-500' },
  { icon: Heart, labelKey: 'livestockSaved', value: '610,000', color: 'from-gadaa-red to-rose-500' },
  { icon: Truck, labelKey: 'activeHubs', value: '6 Mega-Hubs', color: 'from-emerald-600 to-teal-500' },
];

const CRISIS_QUICK_LINKS = [
  { icon: AlertTriangle, labelEn: 'Report Emergency', labelOm: 'Balaa Gabaasi', labelAm: 'አደጋ ሪፖርት', tab: 'crisis-center', color: 'bg-red-600/90 hover:bg-red-600 border-red-400/40' },
  { icon: MapPin, labelEn: '6-Cluster Alerts', labelOm: 'Akeekkachiisa 6', labelAm: 'የ6ቱ ክላስተር ማንቂያ', tab: 'early-warning', color: 'bg-emerald-700/90 hover:bg-emerald-700 border-emerald-400/40' },
  { icon: Droplets, labelEn: 'Gumaata Engine', labelOm: 'Gumaata Godhi', labelAm: 'ጉማታ ይለግሱ', tab: 'mobilization', color: 'bg-gadaa-gold hover:bg-amber-400 text-gadaa-black border-amber-300/60' },
  { icon: Compass, labelEn: '2026 Structure', labelOm: 'Caasaa 2026', labelAm: 'የ2026 መዋቅር', tab: 'governance', color: 'bg-gadaa-purple/90 hover:bg-gadaa-purple border-purple-400/40' },
];

const HERO_BACKGROUNDS = [
  {
    id: 'bokku',
    src: '/Images/abba-gadaa-bokku-bg.jpg',
    fallback: '/Images/photo_2026-08-22_22-16-42.jpg',
    labelEn: 'Abbaa Gadaa & Bokkuu',
    labelOm: 'Abbaa Gadaa & Bokkuu',
    labelAm: 'አባ ገዳ እና ቦኩ',
    subtitleEn: 'Abbaa Gadaa holding the sacred Bokkuu scepter beneath the Odaa tree',
    subtitleOm: 'Abbaan Gadaa gaaddisa Odaa jalatti Bokkuu qabatanii nagaa lallaban',
    subtitleAm: 'አባ ገዳ በቅዱሱ የኦዳ ዛፍ ስር ቦኩን ይዘው',
    animClass: 'animate-ken-burns',
    objectPos: 'object-[70%_center] sm:object-right',
  },
  {
    id: 'flag',
    src: '/Images/abba-gadaa-flag-bg.jpg',
    fallback: '/Images/photo_2026-08-22_22-16-50.jpg',
    labelEn: 'Abbaa Gadaa Flag',
    labelOm: 'Faajjii Abbaa Gadaa',
    labelAm: 'የአባ ገዳ ሰንደቅ',
    subtitleEn: 'Gurraacha · Diimaa · Adii & Odaa — Living emblem of Oromo Gadaa heritage',
    subtitleOm: 'Gurraacha · Diimaa · Adii & Odaa — Mallattoo eenyummaa fi nagaa Oromoo',
    subtitleAm: 'ጥቁር · ቀይ · ነጭ እና ኦዳ — የኦሮሞ ገዳ ቅርስ ምልክት',
    animClass: 'animate-ken-burns-alt',
    objectPos: 'object-center',
  },
  {
    id: 'irreechaa',
    src: '/Images/oromo-irreechaa-odaa.jpg',
    fallback: '/Images/abba-gadaa-bokku-bg.jpg',
    labelEn: 'Irreechaa & Odaa',
    labelOm: 'Irreechaa & Odaa',
    labelAm: 'ኢሬቻ እና ኦዳ',
    subtitleEn: 'Irreechaa thanksgiving & Coqorsa peace gathering at sacred Hora waters',
    subtitleOm: 'Ayyaana galataa, Coqorsaa fi nagaa Malkaa/Horaa irratti',
    subtitleAm: 'የኢሬቻ የምስጋና እና የሰላም ስነ-ስርዓት',
    animClass: 'animate-ken-burns',
    objectPos: 'object-center',
  },
  {
    id: 'heritage',
    src: '/Images/oromo-buna-siinqee-culture.jpg',
    fallback: '/Images/abba-gadaa-flag-bg.jpg',
    labelEn: 'Siinqee & Buna Qalaa',
    labelOm: 'Siinqee & Buna Qalaa',
    labelAm: 'ስንቄ እና ቡና ቀላ',
    subtitleEn: 'Buna Qalaa hospitality, Haadha Siinqee peacemaking & carved Bokkuu',
    subtitleOm: 'Buna Qalaa, Siinqee araaraa, hodhaa aadaa fi Bokkuu Oromoo',
    subtitleAm: 'ቡና ቀላ፣ የስንቄ የሰላም በትር እና ባህላዊ ቅርሶች',
    animClass: 'animate-ken-burns-alt',
    objectPos: 'object-center',
  },
];

const HeroSection: React.FC = () => {
  const { t, language } = useLanguage();
  const { setActiveTab, openAIAssistant } = useAppState();
  const [hoveredStat, setHoveredStat] = useState<number | null>(null);
  const [activeBgIndex, setActiveBgIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = setInterval(() => {
      setActiveBgIndex((prev) => (prev + 1) % HERO_BACKGROUNDS.length);
    }, 7500);
    return () => clearInterval(timer);
  }, [isAutoPlaying]);

  const currentBg = HERO_BACKGROUNDS[activeBgIndex];

  const scrollToCulture = () => {
    const el = document.getElementById('oromo-culture-heritage');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative overflow-hidden bg-oromia-hero min-h-[84vh] flex flex-col">
      {/* Animated Photographic Cultural Background Layers (Abbaa Gadaa Bokkuu + Abbaa Gadaa Flag + Cultural Scenes) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {HERO_BACKGROUNDS.map((bg, idx) => {
          const isActive = idx === activeBgIndex;
          return (
            <div
              key={bg.id}
              className={`absolute inset-0 transition-opacity duration-[1600ms] ease-in-out ${
                isActive ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <img
                src={bg.src}
                alt={bg.labelEn}
                onError={(e) => {
                  const target = e.currentTarget;
                  if (target.dataset.fallbackApplied) return;
                  target.dataset.fallbackApplied = '1';
                  target.src = bg.fallback;
                }}
                className={`w-full h-full object-cover ${bg.objectPos} ${bg.animClass}`}
              />
            </div>
          );
        })}

        {/* Balanced atmospheric gradient scrim for crisp text legibility while preserving Abbaa Gadaa & Flag visibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#041b10]/92 via-[#062415]/78 to-[#1e0944]/60" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#03120b]/90 via-transparent to-[#041d12]/65" />
      </div>

      {/* Animated Oromo Cultural Weave, Ambient Orbs, Odaa Watermark & Rising Particles */}
      <AnimatedCulturalBackdrop variant="hero" />

      <div className="relative max-w-screen-2xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-8 flex-1 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Column */}
        <div className="lg:col-span-7 max-w-4xl">
          {/* Statutory Motto, 2026 Badge & Animated Gadaa Flag Badge */}
          <div className="flex flex-wrap items-center gap-2.5 mb-5">
            <div className="inline-flex items-center gap-2 bg-black/40 backdrop-blur-md border border-gadaa-gold/55 rounded-full px-3.5 py-1.5 text-gadaa-gold text-xs sm:text-sm font-bold shadow-lg">
              <Shield className="w-4 h-4" />
              {t.hero?.badge}
            </div>
            <div className="inline-flex items-center gap-1.5 bg-gadaa-purple/65 backdrop-blur-md border border-purple-300/30 rounded-full px-3.5 py-1.5 text-purple-100 text-xs font-bold shadow">
              <Building2 className="w-3.5 h-3.5 text-gadaa-gold" />
              Finfinnee Executive HQ
            </div>
            <button
              type="button"
              onClick={scrollToCulture}
              className="inline-flex items-center gap-2 bg-black/45 hover:bg-black/65 backdrop-blur-md border border-white/25 hover:border-gadaa-gold/60 rounded-full px-3 py-1.5 text-xs font-bold text-white transition-all shadow"
              title="Explore Oromo Gadaa Culture & Heritage"
            >
              <span className="inline-flex flex-col w-5 h-3.5 rounded-[2px] overflow-hidden border border-white/30 animate-flag-wave">
                <span className="h-1/3 bg-[#121212]" />
                <span className="h-1/3 bg-[#c91c22]" />
                <span className="h-1/3 bg-white" />
              </span>
              <span>
                {language === 'om' ? 'Aadaa & Bokkuu Gadaa' : language === 'am' ? 'የኦሮሞ ባህልና ገዳ' : 'Oromo Culture & Bokkuu'}
              </span>
            </button>
          </div>

          {/* Title */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl xl:text-6xl font-black text-white leading-[1.1] tracking-tight mb-4 drop-shadow-lg">
            {t.hero?.title}
            <span className="block mt-1 bg-gradient-to-r from-gadaa-gold via-amber-200 to-emerald-300 bg-clip-text text-transparent">
              {t.hero?.highlight}
            </span>
          </h1>

          {/* Indigenous Motto Callout */}
          <div className="inline-flex items-center gap-2 bg-black/45 backdrop-blur-md border-l-4 border-gadaa-gold rounded-r-xl px-4 py-2 mb-5 text-xs sm:text-sm text-amber-100 font-bold shadow-md">
            <Sparkles className="w-4 h-4 text-gadaa-gold flex-shrink-0" />
            <span>"{t.motto}"</span>
          </div>

          <p className="text-green-50/95 text-base sm:text-lg leading-relaxed max-w-2xl mb-8 drop-shadow">
            {t.hero?.desc}
          </p>

          {/* Primary CTA Buttons */}
          <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 mb-8">
            <button
              onClick={() => setActiveTab('crisis-center')}
              className="w-full sm:w-auto flex items-center justify-center gap-2.5 bg-gadaa-red hover:bg-red-700 text-white px-6 py-3.5 rounded-xl font-bold text-sm shadow-lg shadow-red-950/50 transition-all hover:scale-[1.03] active:scale-95"
            >
              <AlertTriangle className="w-5 h-5 animate-pulse" />
              {t.hero?.btnEmergency}
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setActiveTab('mobilization')}
              className="w-full sm:w-auto flex items-center justify-center gap-2.5 bg-gadaa-gold hover:bg-amber-400 text-gadaa-black px-6 py-3.5 rounded-xl font-black text-sm shadow-lg shadow-amber-950/30 transition-all hover:scale-[1.03] active:scale-95"
            >
              <Package className="w-5 h-5" />
              {t.hero?.btnMobilize}
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setActiveTab('asset-map')}
              className="w-full sm:w-auto flex items-center justify-center gap-2.5 bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/30 text-white px-6 py-3.5 rounded-xl font-bold text-sm transition-all hover:scale-[1.03] active:scale-95"
            >
              <MapPin className="w-5 h-5 text-gadaa-gold" />
              {t.hero?.btnAssetMap}
            </button>
            <button
              type="button"
              onClick={() => openAIAssistant()}
              className="w-full sm:w-auto flex items-center justify-center gap-2.5 bg-gradient-to-r from-gadaa-purple to-purple-700 hover:from-purple-700 hover:to-gadaa-purple border border-purple-300/40 text-white px-6 py-3.5 rounded-xl font-bold text-sm shadow-lg transition-all hover:scale-[1.03] active:scale-95"
            >
              <Bot className="w-5 h-5 text-gadaa-gold" />
              {language === 'om' ? 'Busa AI Gaafadhu' : language === 'am' ? 'ቡሳ AI ይጠይቁ' : 'Ask Busa AI'}
            </button>
          </div>

          {/* Quick action links */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6 lg:mb-0">
            {CRISIS_QUICK_LINKS.map((link, i) => {
              const Icon = link.icon;
              return (
                <button
                  key={i}
                  onClick={() => setActiveTab(link.tab)}
                  className={`${link.color} border backdrop-blur-sm text-white rounded-xl px-3.5 py-3 text-center font-bold text-xs sm:text-sm flex flex-col items-center gap-1.5 transition-all hover:-translate-y-0.5 active:scale-95 shadow-lg`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="leading-tight">
                    {language === 'om' ? link.labelOm : language === 'am' ? link.labelAm : link.labelEn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Cultural Photo Collage + Reg 235 Emblem + Animated Backdrop Switcher */}
        <div className="lg:col-span-5 relative">
          <div className="hidden lg:grid grid-cols-2 gap-4 relative">
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => setActiveBgIndex(0)}
                className={`w-full text-left relative rounded-3xl overflow-hidden border-2 shadow-2xl group transition-all ${
                  activeBgIndex === 0 ? 'border-gadaa-gold ring-2 ring-gadaa-gold/50' : 'border-white/25'
                }`}
              >
                <img
                  src="/Images/abba-gadaa-bokku-bg.jpg"
                  alt="Abbaa Gadaa with Bokkuu Scepter"
                  className="w-full h-44 object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/80 to-transparent p-3">
                  <span className="text-[11px] font-bold text-gadaa-gold block">Abbaa Gadaa & Bokkuu</span>
                </div>
              </button>
              <div className="relative rounded-3xl overflow-hidden border-2 border-gadaa-purpleLight/40 shadow-2xl group">
                <img
                  src="/Images/photo_2026-08-22_22-17-14.jpg"
                  alt="Water Tanker Fleet"
                  className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-3 pr-10">
                  <span className="text-[11px] font-bold text-emerald-300 block">Rapid Drought Water Fleet</span>
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-10">
              <button
                type="button"
                onClick={() => setActiveBgIndex(1)}
                className={`w-full text-left relative rounded-3xl overflow-hidden border-2 shadow-2xl group transition-all ${
                  activeBgIndex === 1 ? 'border-gadaa-gold ring-2 ring-gadaa-gold/50' : 'border-emerald-400/35'
                }`}
              >
                <img
                  src="/Images/abba-gadaa-flag-bg.jpg"
                  alt="Abbaa Gadaa Heritage Flag"
                  className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/80 to-transparent p-3 text-right">
                  <span className="text-[11px] font-bold text-gadaa-gold block">Faajjii Abbaa Gadaa</span>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setActiveBgIndex(3)}
                className={`w-full text-left relative rounded-3xl overflow-hidden border-2 shadow-2xl group transition-all ${
                  activeBgIndex === 3 ? 'border-gadaa-gold ring-2 ring-gadaa-gold/50' : 'border-white/25'
                }`}
              >
                <img
                  src="/Images/oromo-buna-siinqee-culture.jpg"
                  alt="Buna Qalaa, Siinqee and Bokkuu Culture"
                  className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-3 pl-8 text-right">
                  <span className="text-[11px] font-bold text-purple-200 block">Buna Qalaa & Siinqee</span>
                </div>
              </button>
            </div>

            {/* Glowing Regulation 235 Circular Emblem Centerpiece */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 animate-float-slow">
              <div className="p-2 rounded-full bg-gradient-to-br from-gadaa-green via-gadaa-gold to-gadaa-purple shadow-2xl">
                <div className="w-24 h-24 rounded-full overflow-hidden bg-white border-2 border-white flex items-center justify-center">
                  <img src="/logo.png" alt="Regulation 235 Statutory Emblem" className="w-full h-full object-cover" />
                </div>
              </div>
            </div>
          </div>

          {/* Animated Backdrop Controls & Live Cultural Scene Caption */}
          <div className="mt-4 bg-black/55 backdrop-blur-md border border-white/15 rounded-2xl p-3 shadow-xl">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2 text-[11px] font-bold text-gadaa-gold">
                <ImageIcon className="w-3.5 h-3.5" />
                <span>
                  {language === 'om' ? currentBg.subtitleOm : language === 'am' ? currentBg.subtitleAm : currentBg.subtitleEn}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsAutoPlaying((p) => !p)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors flex-shrink-0"
                title={isAutoPlaying ? 'Pause animated background' : 'Resume animated background'}
              >
                {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {HERO_BACKGROUNDS.map((bg, idx) => (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => setActiveBgIndex(idx)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                    idx === activeBgIndex
                      ? 'bg-gadaa-gold text-gadaa-black shadow'
                      : 'bg-white/10 text-slate-200 hover:bg-white/20'
                  }`}
                >
                  {language === 'om' ? bg.labelOm : language === 'am' ? bg.labelAm : bg.labelEn}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Key Stats Bar */}
      <div className="relative bg-black/55 backdrop-blur-md border-t border-white/15">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {COUNTER_DATA.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <div
                  key={i}
                  onMouseEnter={() => setHoveredStat(i)}
                  onMouseLeave={() => setHoveredStat(null)}
                  className={`text-center cursor-default transition-transform p-2 rounded-2xl ${
                    hoveredStat === i ? 'scale-105 bg-white/10' : ''
                  }`}
                >
                  <div
                    className={`inline-flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} mb-2 shadow-lg`}
                  >
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="font-black text-white text-lg leading-tight">{stat.value}</div>
                  <div className="text-[11px] text-slate-300 leading-tight mt-0.5 font-medium">
                    {t.stats?.[stat.labelKey as keyof typeof t.stats]}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
