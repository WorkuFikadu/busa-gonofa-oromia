import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAppState } from '../../context/AppStateContext';
import {
  clustersData,
  FOUR_SECTOR_GROUPINGS,
  GADISA_COUNCIL_SESSIONS,
  MECHANIZED_AGRO_HUBS,
} from '../../data/clustersData';
import { zonesData } from '../../data/zonesData';
import { ClusterId } from '../../types';
import {
  Building2,
  Crown,
  GitBranch,
  MapPin,
  Shield,
  Users,
  Wheat,
  CheckCircle2,
  ChevronRight,
  Layers,
  Scale,
  Compass,
  Calendar,
  Factory,
  Sparkles,
  ArrowRight,
  Landmark,
} from 'lucide-react';

export const ClusterOverviewStrip: React.FC = () => {
  const { language, getLocalized } = useLanguage();
  const { setActiveTab, setSelectedClusterFilter } = useAppState();

  const handleOpenCluster = (clusterId: ClusterId) => {
    setSelectedClusterFilter(clusterId);
    setActiveTab('early-warning');
  };

  return (
    <section className="py-16 px-4 sm:px-6 max-w-screen-2xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gadaa-purple/10 dark:bg-gadaa-purple/25 border border-gadaa-purple/30 text-gadaa-purple dark:text-regPurple-300 text-xs font-extrabold uppercase tracking-wider mb-3">
            <Compass className="w-3.5 h-3.5" />
            {language === 'om'
              ? 'Gurmaa\'insa Bulchiinsa Oromiyaa Bara 2026 (Caffee Oromiyaa)'
              : language === 'am'
              ? 'የ2026 የኦሮሚያ አስተዳደር ማሻሻያ (6 ክላስተሮች)'
              : 'September 2026 Oromia Administrative Reform · 6 Mega-Zones'}
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            {language === 'om'
              ? 'Kilaastaroota Bulchiinsaa 6 fi Wiirtuulee Hojii'
              : language === 'am'
              ? '6ቱ አቅጣጫ-ተኮር የኦሮሚያ አስተዳደር ክላስተሮች'
              : 'Six Direction-Based Administrative Clusters'}
          </h2>
          <p className="text-slate-600 dark:text-slate-400 max-w-3xl mt-2 text-sm sm:text-base">
            {language === 'om'
              ? 'Godinoota 21 duraanii gara Kilaastaroota 6tti qindeessuun tajaajila saffisaa, bulchiinsa Itti Aanaa Pireezidaantii fi walitti hidhamiinsa legacy_zone_id mirkaneesse.'
              : language === 'am'
              ? 'ቀደም ሲል የነበሩትን 21 ዞኖች በ6 ክላስተሮች በማዋቀር በምክትል ፕሬዝዳንት ማዕረግ ፈጣን አገልግሎትና የተቀናጀ ድጋፍ ይሰጣል።'
              : 'Consolidating 21 former zonal administrations into 6 clusters led by Regional Vice Presidents (Deputy Presidents), while preserving legacy_zone_id continuity across all Aanaalee and Kebeles.'}
          </p>
        </div>

        <button
          onClick={() => setActiveTab('governance')}
          className="self-start md:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white font-bold text-sm shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all"
        >
          <Layers className="w-4 h-4" />
          {language === 'om'
            ? 'Caasaa Guutuu Ilaali'
            : language === 'am'
            ? 'ሙሉ መዋቅሩን ይመልከቱ'
            : 'Explore Full 2026 Governance'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Location Hierarchy Visual Bar */}
      <div className="mb-8 glass-card rounded-2xl border border-gadaa-green/20 dark:border-gadaa-purple/30 p-4 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs font-bold">
        {[
          { label: 'Region (Oromia · Finfinnee HQ)', badge: 'bg-gadaa-green text-white' },
          { label: 'Cluster (6 Mega-Zones)', badge: 'bg-gadaa-purple text-white' },
          { label: 'Woreda (Aanaa) / City Admin', badge: 'bg-emerald-700 text-white' },
          { label: 'Kebele (2024 Reform)', badge: 'bg-amber-600 text-white' },
          { label: 'Gare / legacy_zone_id', badge: 'bg-slate-800 text-white dark:bg-slate-700' },
        ].map((step, i, arr) => (
          <React.Fragment key={step.label}>
            <span className={`px-3 py-1.5 rounded-full shadow-sm ${step.badge}`}>{step.label}</span>
            {i < arr.length - 1 && <ChevronRight className="w-4 h-4 text-slate-400" />}
          </React.Fragment>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {clustersData.map((cluster) => {
          const constituentZones = zonesData.filter((z) => z.clusterId === cluster.id);
          return (
            <div
              key={cluster.id}
              onClick={() => handleOpenCluster(cluster.id)}
              className="group cursor-pointer glass-card rounded-2xl border border-slate-200/80 dark:border-slate-700/80 hover:border-gadaa-purple/60 dark:hover:border-gadaa-purpleLight/60 overflow-hidden transition-all duration-300 hover:-translate-y-1 flex flex-col"
            >
              <div className={`h-2 w-full bg-gradient-to-r ${cluster.accentBg}`} />
              <div className="p-5 flex-1 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-black uppercase tracking-widest text-gadaa-purple dark:text-regPurple-300">
                      {cluster.code} · {cluster.primaryHubs.join(' & ')}
                    </span>
                    <h3 className="font-black text-lg text-slate-900 dark:text-white leading-snug mt-0.5 group-hover:text-gadaa-green dark:group-hover:text-gadaa-gold transition-colors">
                      {getLocalized(cluster.name)}
                    </h3>
                  </div>
                  <span
                    className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full uppercase ${
                      cluster.riskLevel === 'critical'
                        ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                        : cluster.riskLevel === 'severe'
                        ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300'
                        : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                    }`}
                  >
                    {cluster.riskLevel}
                  </span>
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {getLocalized(cluster.summary)}
                </div>

                <div className="bg-slate-50 dark:bg-slate-900/60 rounded-xl p-3 border border-slate-100 dark:border-slate-800 space-y-1.5 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200 font-semibold">
                    <Crown className="w-3.5 h-3.5 text-gadaa-gold flex-shrink-0" />
                    <span className="truncate">{cluster.chiefAdministrator}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <MapPin className="w-3.5 h-3.5 text-gadaa-green flex-shrink-0" />
                    <span>
                      <strong>Sub-Centers:</strong> {cluster.subCenters.join(', ')}
                    </span>
                  </div>
                </div>

                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Constituent Legacy Zones ({constituentZones.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {constituentZones.map((z) => (
                      <span
                        key={z.id}
                        className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-gadaa-green/10 dark:bg-gadaa-green/20 text-gadaa-green dark:text-emerald-300 border border-gadaa-green/20"
                      >
                        {z.name.en.replace(' Zone', '')}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-2 mt-auto border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">
                    {cluster.woredasCount} Aanaalee · {cluster.kebelesCount} Kebeles
                  </span>
                  <span className="font-bold text-gadaa-purple dark:text-regPurple-300 flex items-center gap-1 group-hover:gap-2 transition-all">
                    Inspect Cluster <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export const MechanizedAgroShowcase: React.FC = () => {
  const { language, getLocalized } = useLanguage();
  const { setActiveTab } = useAppState();

  return (
    <section className="py-14 px-4 sm:px-6 max-w-screen-2xl mx-auto">
      <div className="rounded-3xl overflow-hidden border border-gadaa-purple/30 dark:border-gadaa-purple/40 shadow-2xl bg-gradient-to-br from-[#062d1a] via-[#0d4d2c] to-[#2e1065] text-white relative">
        <div className="absolute inset-0 bg-oromo-weave opacity-50 pointer-events-none" />
        <div className="relative p-6 sm:p-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 bg-gadaa-gold/20 border border-gadaa-gold/40 text-gadaa-gold px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider mb-3">
                <Factory className="w-3.5 h-3.5" />
                {language === 'om'
                  ? 'Gargaaramtummaa Irraa Gara Oomishtummaa (Zero Aid Dependency)'
                  : language === 'am'
                  ? 'ከተረጂነት ወደ አምራችነት (ራስን መቻል)'
                  : 'Self-Reliance · Mechanized Agriculture & Integrated Food Industry'}
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                {language === 'om'
                  ? 'Qonna Makaanaayizdii, Warshaa Nyaata Qindaa\'aa fi Mana Kuusaa Midhaanii'
                  : language === 'am'
                  ? 'ሜካናይዝድ ግብርና፣ የተቀናጀ የምግብ ኢንዱስትሪ እና የእህል ክምችት'
                  : 'Sovereign Grain Reserves & Busa Gonofaa Integrated Food Industry'}
              </h2>
              <p className="text-green-100/90 text-sm max-w-3xl mt-2">
                {language === 'om'
                  ? 'Mootoo "Uummata irraa, uummataan, uummataaf" jedhuun midhaan nyaataa fi qonna makaanaayizdii babal\'isuun wabii nyaataa of-danda\'aa mirkaneessuu.'
                  : 'Investing in large-scale mechanized crop production and agro-processing across Oromia clusters to maintain sovereign regional food reserves and eliminate external food aid dependency.'}
              </p>
            </div>
            <button
              onClick={() => setActiveTab('asset-map')}
              className="self-start lg:self-auto bg-white text-gadaa-greenDark hover:bg-gadaa-gold hover:text-gadaa-black px-5 py-2.5 rounded-xl font-black text-xs sm:text-sm transition-all shadow-lg flex items-center gap-2 flex-shrink-0"
            >
              <Wheat className="w-4 h-4" />
              {language === 'om' ? 'Kaartaa Kuusaa Ilaali' : 'Inspect Silos on GIS Map'}
            </button>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {MECHANIZED_AGRO_HUBS.map((hub) => (
              <div
                key={hub.id}
                className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 overflow-hidden flex flex-col hover:border-gadaa-gold/60 transition-all"
              >
                <div className="h-44 relative">
                  <img
                    src={hub.image}
                    alt={hub.name.en}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-bold bg-gadaa-purple text-white border border-white/20 uppercase">
                    {hub.status.replace('_', ' ')}
                  </span>
                  <div className="absolute bottom-3 left-3 right-3">
                    <div className="text-[11px] text-gadaa-gold font-bold uppercase">
                      {hub.location}
                    </div>
                    <h3 className="font-black text-white text-sm leading-snug">
                      {getLocalized(hub.name)}
                    </h3>
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {getLocalized(hub.description)}
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10 text-center">
                    <div className="bg-black/25 rounded-xl p-2">
                      <div className="font-black text-gadaa-gold text-base">
                        {hub.hectaresCultivated.toLocaleString()} ha
                      </div>
                      <div className="text-[10px] text-slate-300 uppercase">Mechanized Area</div>
                    </div>
                    <div className="bg-black/25 rounded-xl p-2">
                      <div className="font-black text-emerald-300 text-base">
                        {(hub.harvestYieldQtl / 1000).toFixed(0)}K Qtl
                      </div>
                      <div className="text-[10px] text-slate-300 uppercase">Reserve Yield</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

const GovernanceStructureSection: React.FC = () => {
  const { language, getLocalized } = useLanguage();
  const { setActiveTab, setSelectedClusterFilter } = useAppState();
  const [selectedClusterId, setSelectedClusterId] = useState<ClusterId>('central_oromia');

  const activeCluster = clustersData.find((c) => c.id === selectedClusterId) || clustersData[0];
  const clusterZones = zonesData.filter((z) => z.clusterId === activeCluster.id);

  return (
    <section className="py-12 px-4 sm:px-6 max-w-screen-2xl mx-auto space-y-12">
      {/* Decorated Section Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-oromia-hero text-white p-6 sm:p-10 shadow-2xl border border-white/10">
        <div className="absolute inset-0 bg-oromo-weave opacity-60 pointer-events-none" />
        <div className="relative grid lg:grid-cols-3 gap-6 items-center">
          <div className="lg:col-span-2 space-y-3">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-3.5 py-1 rounded-full text-xs font-bold text-gadaa-gold">
              <Scale className="w-3.5 h-3.5" />
              Caffee Oromia Sept 2026 Reform · Proclamation 244/2014 · Regulation No. 235/2015
            </div>
            <h1 className="text-3xl sm:text-4xl font-black leading-tight">
              {language === 'om'
                ? 'Caasaa Bulchiinsa Oromiyaa 2026 & Hoggansa Buusaa Gonofaa'
                : language === 'am'
                ? 'የ2026 የኦሮሚያ አስተዳደር መዋቅር እና የቡሳ ጎኖፋ አመራር'
                : 'Oromia 2026 6-Cluster Governance & Institutional Architecture'}
            </h1>
            <p className="text-green-100 text-sm sm:text-base max-w-2xl leading-relaxed">
              {language === 'om'
                ? 'Yaa\'ii Waliigalaa, Mana Maree Gaaddisaa, Waajjira Muummee Finfinnee fi Kilaastaroota 6n hojii misoomaa, nageenyaa fi birmannaa walitti hidhu.'
                : 'Explore how the September 2026 regional administrative reform consolidates 21 former zones into 6 Mega-Clusters, integrated with Busa Gonofaa\'s General Assembly (Yaa\'ii Waliigalaa), Gadisa Councils, and Finfinnee Executive Office.'}
            </p>
          </div>
          <div className="bg-slate-950/65 backdrop-blur-md rounded-2xl p-4 border border-white/25 flex items-center gap-4 shadow-xl">
            <div className="w-16 h-16 rounded-full bg-white p-1 border-2 border-gadaa-gold flex-shrink-0 overflow-hidden shadow-lg">
              <img src="/logo.png" alt="Busa Gonofaa Emblem" className="w-full h-full object-cover rounded-full" />
            </div>
            <div className="text-xs space-y-1">
              <div className="font-black text-gadaa-gold uppercase">Regulation No. 235 Standard</div>
              <div className="text-white font-semibold">3 Figures Climbing Stairs · Boku Scepter · Green & Purple Pillar Arrow</div>
              <div className="text-emerald-200 font-medium">"Uummata irraa, uummataan, uummataaf"</div>
            </div>
          </div>
        </div>
      </div>

      {/* 4-Tier Busa Gonofaa Governance Hierarchy */}
      <div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-5 flex items-center gap-2">
          <Landmark className="w-6 h-6 text-gadaa-purple" />
          {language === 'om'
            ? 'Caasaa Hoggansa Buusaa Gonofaa (Sadarkaa 4)'
            : 'Busa Gonofaa Governance & Organizational Hierarchy'}
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              step: '01',
              title: 'General Assembly (Yaa\'ii Waliigalaa)',
              titleOm: 'Yaa\'ii Waliigalaa (Ol-aanaa)',
              term: '4-Year Supreme Body',
              desc: 'Supreme governing body convened every four years to ratify regional solidarity mandates, strategic food reserves, and bylaws.',
              color: 'from-gadaa-green to-emerald-700',
              icon: Users,
            },
            {
              step: '02',
              title: 'Gadisa Councils (Gaaddisa)',
              titleOm: 'Mana Maree Gaaddisaa',
              term: 'Quarterly Oversight',
              desc: 'Deliberative oversight councils meeting quarterly across Regional, Cluster/Zonal, City, and Aanaa levels for mobilization, auditing & distribution.',
              color: 'from-gadaa-purple to-purple-900',
              icon: Scale,
            },
            {
              step: '03',
              title: 'Executive Office (Finfinnee HQ)',
              titleOm: 'Waajjira Muummee Finfinnee',
              term: 'Accountable to President',
              desc: 'Headquartered in Finfinnee (Addis Ababa) and directly accountable to the President of Oromia, cascading through 6 Clusters, Cities, Aanaalee & Kebeles.',
              color: 'from-amber-600 to-amber-800',
              icon: Building2,
            },
            {
              step: '04',
              title: 'Membership & Gumaata',
              titleOm: 'Miseensummaa fi Gumaata',
              term: 'Gaammee Age-Grade Upward',
              desc: 'Open to citizens from the Gaammee Gadaa age-grade upward, institutions & diaspora via cash, in-kind (grains/livestock), or labor under regional audit rules.',
              color: 'from-gadaa-red to-rose-800',
              icon: Sparkles,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col"
              >
                <div className={`bg-gradient-to-r ${item.color} p-4 text-white flex items-center justify-between`}>
                  <span className="font-black text-xs tracking-widest opacity-80">TIER {item.step}</span>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="p-4 flex-1 flex flex-col gap-2">
                  <span className="text-[11px] font-bold text-gadaa-purple dark:text-regPurple-300 uppercase">
                    {item.term}
                  </span>
                  <h3 className="font-black text-slate-900 dark:text-white text-base leading-snug">
                    {language === 'om' ? item.titleOm : item.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive 6-Cluster Architecture Inspector */}
      <div className="glass-card rounded-3xl border border-slate-200 dark:border-slate-700 p-5 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <GitBranch className="w-6 h-6 text-gadaa-green" />
              Interactive 6-Cluster Executive Inspector
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Select a Cluster to inspect its Regional Vice President, Development & Peace/Justice Deputies, 4 Functional Sector Groupings, and Legacy Zones.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {clustersData.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedClusterId(c.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all border ${
                  selectedClusterId === c.id
                    ? 'bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white border-transparent shadow-md'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-gadaa-purple/50'
                }`}
              >
                {c.code} · {getLocalized(c.shortName)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Cluster Leadership Card */}
          <div className="lg:col-span-2 space-y-5">
            <div className={`rounded-2xl bg-gradient-to-r ${activeCluster.accentBg} text-white p-6 shadow-lg`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-bold uppercase tracking-widest text-white/80">
                    {activeCluster.code} · {getLocalized(activeCluster.chiefRank)}
                  </div>
                  <h3 className="text-2xl font-black mt-1">{getLocalized(activeCluster.name)}</h3>
                </div>
                <div className="bg-black/25 backdrop-blur-sm px-3.5 py-1.5 rounded-xl text-xs font-bold">
                  Primary Hubs: {activeCluster.primaryHubs.join(' & ')}
                </div>
              </div>
              <p className="text-sm text-white/90 mt-3 leading-relaxed">{getLocalized(activeCluster.summary)}</p>

              <div className="grid sm:grid-cols-3 gap-3 mt-5">
                <div className="bg-black/20 rounded-xl p-3">
                  <div className="text-[10px] uppercase text-white/70 font-bold">Chief Administrator</div>
                  <div className="text-xs font-bold mt-1">{activeCluster.chiefAdministrator}</div>
                </div>
                <div className="bg-black/20 rounded-xl p-3">
                  <div className="text-[10px] uppercase text-white/70 font-bold">Development Deputy</div>
                  <div className="text-xs font-bold mt-1">{activeCluster.deputies.development}</div>
                </div>
                <div className="bg-black/20 rounded-xl p-3">
                  <div className="text-[10px] uppercase text-white/70 font-bold">Peace & Justice Deputy</div>
                  <div className="text-xs font-bold mt-1">{activeCluster.deputies.peaceAndJustice}</div>
                </div>
              </div>
            </div>

            {/* 4 Functional Sector Groupings */}
            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
                Four Functional Regional Sector Groupings
              </h4>
              <div className="grid sm:grid-cols-2 gap-3">
                {FOUR_SECTOR_GROUPINGS.map((sec, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700"
                  >
                    <div className="w-8 h-8 rounded-lg bg-gadaa-purple/10 dark:bg-gadaa-purple/30 text-gadaa-purple dark:text-regPurple-300 font-black text-xs flex items-center justify-center">
                      0{idx + 1}
                    </div>
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      {getLocalized(sec)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Constituent Legacy Zones & Grassroots Metrics */}
          <div className="space-y-4">
            <div className="bg-slate-50 dark:bg-slate-900/60 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-4">
              <h4 className="font-black text-sm text-slate-800 dark:text-white flex items-center gap-2">
                <Shield className="w-4 h-4 text-gadaa-green" />
                Dual-Tagged Legacy Zones (<code className="text-xs font-mono text-gadaa-purple dark:text-regPurple-300">legacy_zone_id</code>)
              </h4>
              <div className="space-y-2">
                {clusterZones.map((z) => (
                  <div
                    key={z.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-800 dark:text-white">{getLocalized(z.name)}</div>
                      <div className="text-[11px] text-slate-500">
                        Hub: {z.capital} · <code className="text-gadaa-purple dark:text-regPurple-300">{z.legacy_zone_id}</code>
                      </div>
                    </div>
                    <span className="font-bold text-gadaa-green">{z.reliefStockPercent}% stock</span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2 text-center pt-2 border-t border-slate-200 dark:border-slate-700">
                <div className="bg-white dark:bg-slate-800 rounded-xl p-2">
                  <div className="font-black text-base text-gadaa-green">{activeCluster.woredasCount}</div>
                  <div className="text-[10px] text-slate-500">Aanaalee</div>
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-xl p-2">
                  <div className="font-black text-base text-gadaa-purple dark:text-regPurple-300">{activeCluster.cityAdminsCount}</div>
                  <div className="text-[10px] text-slate-500">City Admins</div>
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-xl p-2">
                  <div className="font-black text-base text-amber-600">{activeCluster.kebelesCount}</div>
                  <div className="text-[10px] text-slate-500">Kebeles</div>
                </div>
              </div>

              <button
                onClick={() => {
                  setSelectedClusterFilter(activeCluster.id);
                  setActiveTab('early-warning');
                }}
                className="w-full py-2.5 rounded-xl bg-gadaa-green hover:bg-gadaa-greenDark text-white font-bold text-xs transition-colors flex items-center justify-center gap-2"
              >
                Open Early Warning for {getLocalized(activeCluster.shortName)} <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Quarterly Gadisa Council Audits */}
      <div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-5 flex items-center gap-2">
          <Calendar className="w-6 h-6 text-gadaa-green" />
          Quarterly Gadisa Oversight Councils (Gaaddisa)
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {GADISA_COUNCIL_SESSIONS.map((ses) => (
            <div
              key={ses.id}
              className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-gadaa-purple/10 text-gadaa-purple dark:bg-gadaa-purple/30 dark:text-regPurple-300 uppercase">
                    {ses.level} Level · {ses.quarter}
                  </span>
                  <h3 className="font-black text-slate-900 dark:text-white text-base mt-2">
                    {getLocalized(ses.title)}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">{ses.chairperson} · {ses.scheduledDate}</p>
                </div>
                <span
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-full uppercase ${
                    ses.status === 'completed'
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                      : ses.status === 'auditing'
                      ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
                      : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                  }`}
                >
                  {ses.status}
                </span>
              </div>
              <ul className="space-y-1">
                {ses.agendaFocus.map((ag, idx) => (
                  <li key={idx} className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-gadaa-green flex-shrink-0" />
                    {ag}
                  </li>
                ))}
              </ul>
              <div className="bg-slate-50 dark:bg-slate-900/60 rounded-xl p-3 text-xs flex flex-wrap items-center justify-between gap-2 border border-slate-100 dark:border-slate-800">
                <span className="text-slate-700 dark:text-slate-300 font-medium">{ses.auditFinding}</span>
                <span className="font-black text-gadaa-green">ETB {(ses.mobilizedETB / 1000000).toFixed(0)}M Audited</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mechanized Agriculture Section */}
      <MechanizedAgroShowcase />
    </section>
  );
};

export default GovernanceStructureSection;
