import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAppState } from '../../context/AppStateContext';
import {
  AlertTriangle,
  MapPin,
  Users,
  Truck,
  Package,
  TrendingUp,
  ArrowRight,
  Droplets,
  Wheat,
  Heart,
  Shield,
  Compass,
  Sparkles,
  Building2,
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

const HeroSection: React.FC = () => {
  const { t, language } = useLanguage();
  const { setActiveTab } = useAppState();
  const [hoveredStat, setHoveredStat] = useState<number | null>(null);

  return (
    <section className="relative overflow-hidden bg-oromia-hero min-h-[82vh] flex flex-col">
      {/* Cultural Weave + Geometric Pattern Overlay */}
      <div className="absolute inset-0 bg-oromo-weave opacity-75 pointer-events-none" />

      {/* Animated Ambient Orbs (Regulation 235 Green, Royal Purple & Gadaa Gold) */}
      <div className="absolute -top-24 right-0 w-[620px] h-[620px] bg-gadaa-purple/30 rounded-full blur-3xl pointer-events-none animate-pulse-slow" />
      <div className="absolute bottom-10 -left-24 w-[480px] h-[480px] bg-gadaa-gold/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 left-1/3 w-[340px] h-[340px] bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-screen-2xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-10 flex-1 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Column */}
        <div className="lg:col-span-7 max-w-4xl">
          {/* Statutory Motto & 2026 Badge */}
          <div className="flex flex-wrap items-center gap-2.5 mb-5">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-gadaa-gold/50 rounded-full px-3.5 py-1.5 text-gadaa-gold text-xs sm:text-sm font-bold shadow-lg">
              <Shield className="w-4 h-4" />
              {t.hero?.badge}
            </div>
            <div className="inline-flex items-center gap-1.5 bg-gadaa-purple/60 backdrop-blur-md border border-purple-300/30 rounded-full px-3.5 py-1.5 text-purple-100 text-xs font-bold shadow">
              <Building2 className="w-3.5 h-3.5 text-gadaa-gold" />
              Finfinnee Executive HQ
            </div>
          </div>

          {/* Title */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl xl:text-6xl font-black text-white leading-[1.1] tracking-tight mb-4">
            {t.hero?.title}
            <span className="block mt-1 bg-gradient-to-r from-gadaa-gold via-amber-200 to-emerald-300 bg-clip-text text-transparent">
              {t.hero?.highlight}
            </span>
          </h1>

          {/* Indigenous Motto Callout */}
          <div className="inline-flex items-center gap-2 bg-black/30 backdrop-blur-sm border-l-4 border-gadaa-gold rounded-r-xl px-4 py-2 mb-5 text-xs sm:text-sm text-amber-100 font-bold">
            <Sparkles className="w-4 h-4 text-gadaa-gold flex-shrink-0" />
            <span>"{t.motto}"</span>
          </div>

          <p className="text-green-50/90 text-base sm:text-lg leading-relaxed max-w-2xl mb-8">
            {t.hero?.desc}
          </p>

          {/* Primary CTA Buttons */}
          <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 mb-8">
            <button
              onClick={() => setActiveTab('crisis-center')}
              className="w-full sm:w-auto flex items-center justify-center gap-2.5 bg-gadaa-red hover:bg-red-700 text-white px-6 py-3.5 rounded-xl font-bold text-sm shadow-lg shadow-red-950/40 transition-all hover:scale-[1.03] active:scale-95"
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
          </div>

          {/* Quick action links */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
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

        {/* Right Column: Decorated Official Field Photo Collage & Reg 235 Emblem */}
        <div className="hidden lg:block lg:col-span-5 relative">
          <div className="grid grid-cols-2 gap-4 relative">
            <div className="space-y-4">
              <div className="relative rounded-3xl overflow-hidden border-2 border-white/20 shadow-2xl group">
                <img
                  src="/Images/photo_2026-08-22_22-16-42.jpg"
                  alt="Yaa'ii Waliigalaa General Assembly"
                  className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/80 to-transparent p-3">
                  <span className="text-[11px] font-bold text-gadaa-gold block">Yaa'ii Waliigalaa & Gaaddisa</span>
                </div>
              </div>
              <div className="relative rounded-3xl overflow-hidden border-2 border-gadaa-purpleLight/40 shadow-2xl group">
                <img
                  src="/Images/photo_2026-08-22_22-17-14.jpg"
                  alt="Water Tanker Fleet"
                  className="w-full h-60 object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-3 pr-10">
                  <span className="text-[11px] font-bold text-emerald-300 block">Rapid Drought Water Fleet</span>
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-10">
              <div className="relative rounded-3xl overflow-hidden border-2 border-emerald-400/30 shadow-2xl group">
                <img
                  src="/Images/photo_2026-08-22_22-17-41.jpg"
                  alt="Mechanized Agriculture"
                  className="w-full h-60 object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/80 to-transparent p-3 text-right">
                  <span className="text-[11px] font-bold text-gadaa-gold block">Mechanized Wheat & Reserves</span>
                </div>
              </div>
              <div className="relative rounded-3xl overflow-hidden border-2 border-white/20 shadow-2xl group">
                <img
                  src="/Images/photo_2026-08-22_22-16-50.jpg"
                  alt="From Aid Dependence to Productivity"
                  className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-3 pl-8 text-right">
                  <span className="text-[11px] font-bold text-purple-200 block">Aid Dependency → Productivity</span>
                </div>
              </div>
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
        </div>
      </div>

      {/* Key Stats Bar */}
      <div className="relative bg-black/45 backdrop-blur-md border-t border-white/15">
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
