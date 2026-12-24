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
  Wheat,
  Heart,
  Shield,
  Compass,
} from 'lucide-react';

const COUNTER_DATA = [
  { icon: Users, labelKey: 'beneficiaries', value: '4,820,000' },
  { icon: Compass, labelKey: 'activeProjects', value: '6 Clusters' },
  { icon: Package, labelKey: 'fundsMobilized', value: 'ETB 2.8B' },
  { icon: Wheat, labelKey: 'grainReserves', value: '1.79M Qtl' },
  { icon: Heart, labelKey: 'livestockSaved', value: '610,000' },
  { icon: Truck, labelKey: 'activeHubs', value: '6 Mega-Hubs' },
];

const HERO_BACKGROUNDS = [
  {
    id: 'bokku',
    src: '/Images/abba-gadaa-bokku-bg.jpg',
    fallback: '/Images/photo_2026-08-22_22-16-42.jpg',
    labelEn: 'Abbaa Gadaa & Bokkuu',
    labelOm: 'Abbaa Gadaa & Bokkuu',
    labelAm: 'አባ ገዳ እና ቦኩ',
    subtitleEn: 'Gadaa governance & peace beneath the sacred Odaa tree',
    subtitleOm: 'Gaaddisa Odaa jalatti Bokkuu qabachuun nagaa fi haqa lallabuu',
    subtitleAm: 'በቅዱሱ የኦዳ ዛፍ ስር በቦኩ ሰላምና ፍትህን ማወጅ',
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
    subtitleEn: 'Gurraacha · Diimaa · Adii & Odaa — Living emblem of solidarity',
    subtitleOm: 'Gurraacha · Diimaa · Adii & Odaa — Mallattoo eenyummaa fi nagaa',
    subtitleAm: 'ጥቁር · ቀይ · ነጭ እና ኦዳ — የአንድነትና የሰላም ምልክት',
    animClass: 'animate-ken-burns-alt',
    objectPos: 'object-center',
  },
  {
    id: 'water',
    src: '/Images/photo_2026-08-22_22-17-14.jpg',
    fallback: '/Images/abba-gadaa-bokku-bg.jpg',
    labelEn: 'Rapid Cluster Dispatch',
    labelOm: 'Bobbaa Boote & Birmannaa',
    labelAm: 'ፈጣን የክላስተር ስምሪት',
    subtitleEn: 'Coordinated water tankers & relief convoys across 6 clusters',
    subtitleOm: 'Tajaajila boote bishaanii fi birmannaa Kilaastaroota 6 keessatti',
    subtitleAm: 'በ6ቱ ክላስተሮች የተቀናጀ የውሃ ቦቴ እና የእርዳታ ስምሪት',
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
    subtitleEn: 'Community hospitality, peacemaking & mutual aid',
    subtitleOm: 'Keessummeessuu, araara Siinqee fi wal-gargaarsa hawaasaa',
    subtitleAm: 'የማህበረሰብ ትብብር፣ እርቅ እና እንግዳ ተቀባይነት',
    animClass: 'animate-ken-burns-alt',
    objectPos: 'object-center',
  },
];

const HeroSection: React.FC = () => {
  const { t, language } = useLanguage();
  const { setActiveTab } = useAppState();
  const [activeBgIndex, setActiveBgIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveBgIndex((prev) => (prev + 1) % HERO_BACKGROUNDS.length);
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  const currentBg = HERO_BACKGROUNDS[activeBgIndex];

  return (
    <section className="relative overflow-hidden bg-oromia-hero flex flex-col">
      {/* Subtle Animated Background Layers */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {HERO_BACKGROUNDS.map((bg, idx) => (
          <div
            key={bg.id}
            className={`absolute inset-0 transition-opacity duration-[1500ms] ease-in-out ${
              idx === activeBgIndex ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <img
              src={bg.src}
              alt=""
              onError={(e) => {
                const target = e.currentTarget;
                if (target.dataset.fallbackApplied) return;
                target.dataset.fallbackApplied = '1';
                target.src = bg.fallback;
              }}
              className={`w-full h-full object-cover ${bg.objectPos} ${bg.animClass}`}
            />
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-[#041b10]/95 via-[#062415]/85 to-[#1e0944]/75" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#03120b]/90 via-transparent to-[#041d12]/60" />
      </div>

      <AnimatedCulturalBackdrop variant="hero" />

      {/* Main Hero Content */}
      <div className="relative max-w-screen-2xl mx-auto w-full px-4 sm:px-6 pt-12 sm:pt-16 pb-12 lg:pb-16 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Column: Focused Messaging & 2 Primary CTAs */}
        <div className="lg:col-span-7 max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/15 rounded-full px-3.5 py-1.5 text-gadaa-gold text-xs font-bold mb-6">
            <Shield className="w-3.5 h-3.5" />
            <span>{t.hero?.badge}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl xl:text-[3.5rem] font-black text-white leading-[1.08] tracking-tight mb-4">
            {t.hero?.title}
            <span className="block mt-2 bg-gradient-to-r from-gadaa-gold via-amber-200 to-emerald-300 bg-clip-text text-transparent">
              {t.hero?.highlight}
            </span>
          </h1>

          <p className="text-sm font-semibold italic text-amber-200/90 mb-4">
            “{t.motto}”
          </p>

          <p className="text-slate-200/90 text-base sm:text-lg leading-relaxed mb-8">
            {t.hero?.desc}
          </p>

          {/* Clean Primary Actions (Only 2 main buttons + 1 quiet map link) */}
          <div className="flex flex-wrap items-center gap-3.5">
            <button
              onClick={() => setActiveTab('crisis-center')}
              className="inline-flex items-center justify-center gap-2.5 bg-gadaa-red hover:bg-red-700 text-white px-6 py-3.5 rounded-xl font-bold text-sm shadow-lg shadow-red-950/40 transition-all hover:-translate-y-0.5 active:scale-95"
            >
              <AlertTriangle className="w-4 h-4" />
              <span>{t.hero?.btnEmergency}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setActiveTab('mobilization')}
              className="inline-flex items-center justify-center gap-2.5 bg-gadaa-gold hover:bg-amber-400 text-gadaa-black px-6 py-3.5 rounded-xl font-extrabold text-sm shadow-lg shadow-amber-950/30 transition-all hover:-translate-y-0.5 active:scale-95"
            >
              <Package className="w-4 h-4" />
              <span>{t.hero?.btnMobilize}</span>
            </button>

            <button
              onClick={() => setActiveTab('asset-map')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/90 hover:text-gadaa-gold px-2 py-2 transition-colors group"
            >
              <MapPin className="w-4 h-4 text-gadaa-gold" />
              <span className="underline underline-offset-4 decoration-white/30 group-hover:decoration-gadaa-gold">
                {t.hero?.btnAssetMap}
              </span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

        {/* Right Column: Single Clean Editorial Visual Frame */}
        <div className="lg:col-span-5 hidden lg:block">
          <div className="relative rounded-3xl overflow-hidden border border-white/15 bg-black/30 shadow-2xl aspect-[4/3]">
            {HERO_BACKGROUNDS.map((bg, idx) => (
              <img
                key={bg.id}
                src={bg.src}
                alt={bg.labelEn}
                onError={(e) => {
                  const target = e.currentTarget;
                  if (target.dataset.fallbackApplied) return;
                  target.dataset.fallbackApplied = '1';
                  target.src = bg.fallback;
                }}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${bg.objectPos} ${
                  idx === activeBgIndex ? 'opacity-100' : 'opacity-0'
                }`}
              />
            ))}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/20" />

            {/* Subtle Emblem Stamp */}
            <div className="absolute top-4 left-4 flex items-center gap-2.5 bg-black/45 backdrop-blur-md border border-white/15 rounded-full pl-1.5 pr-3 py-1">
              <img src="/logo.png" alt="Regulation 235 Emblem" className="w-6 h-6 rounded-full bg-white object-cover" />
              <span className="text-[11px] font-bold text-white/90">Finfinnee HQ · Reg. 235</span>
            </div>

            {/* Clean Scene Caption + Minimal Indicator Dots */}
            <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-4">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-gadaa-gold">
                  {language === 'om' ? currentBg.labelOm : language === 'am' ? currentBg.labelAm : currentBg.labelEn}
                </div>
                <p className="text-xs text-slate-200 mt-1 leading-relaxed max-w-xs">
                  {language === 'om'
                    ? currentBg.subtitleOm
                    : language === 'am'
                    ? currentBg.subtitleAm
                    : currentBg.subtitleEn}
                </p>
              </div>
              <div className="flex items-center gap-1.5 pb-1 flex-shrink-0" role="tablist" aria-label="Featured scenes">
                {HERO_BACKGROUNDS.map((bg, idx) => (
                  <button
                    key={bg.id}
                    type="button"
                    aria-label={bg.labelEn}
                    onClick={() => setActiveBgIndex(idx)}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === activeBgIndex ? 'w-6 bg-gadaa-gold' : 'w-1.5 bg-white/40 hover:bg-white/70'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Clean Key Metrics Bar */}
      <div className="relative bg-black/45 backdrop-blur-md border-t border-white/10">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
            {COUNTER_DATA.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <div key={i} className="flex flex-col items-center sm:items-start text-center sm:text-left">
                  <div className="flex items-center gap-2 text-white font-black text-lg sm:text-xl leading-tight">
                    <Icon className="w-4 h-4 text-gadaa-gold flex-shrink-0" />
                    <span>{stat.value}</span>
                  </div>
                  <div className="text-[11px] text-slate-300 leading-snug mt-1">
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
