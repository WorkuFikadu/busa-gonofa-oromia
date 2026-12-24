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
          className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-gadaa-green dark:hover:bg-gadaa-gold font-bold text-sm shadow-sm transition-colors"
        >
          <span>
            {language === 'om'
              ? 'Caasaa Guutuu Ilaali'
              : language === 'am'
              ? 'ሙሉ መዋቅሩን ይመልከቱ'
              : 'View 2026 Governance'}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {clustersData.map((cluster) => {
          const constituentZones = zonesData.filter((z) => z.clusterId === cluster.id);
          return (
            <button
              key={cluster.id}
              type="button"
              onClick={() => handleOpenCluster(cluster.id)}
              className="text-left group cursor-pointer glass-card rounded-2xl border border-slate-200/80 dark:border-slate-700/80 hover:border-gadaa-green/50 dark:hover:border-emerald-500/50 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 flex flex-col"
            >
              <div className={`h-1.5 w-full bg-gradient-to-r ${cluster.accentBg}`} />
              <div className="p-5 flex-1 flex flex-col gap-3 w-full">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-gadaa-purple dark:text-regPurple-300">
                      {cluster.code} · {cluster.primaryHubs.join(' & ')}
                    </span>
                    <h3 className="font-black text-lg text-slate-900 dark:text-white leading-snug mt-0.5 group-hover:text-gadaa-green dark:group-hover:text-gadaa-gold transition-colors">
                      {getLocalized(cluster.name)}
                    </h3>
                  </div>
                  <span
                    className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase flex-shrink-0 ${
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

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                  {getLocalized(cluster.summary)}
                </p>

                <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1 pt-1">
                  <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200 font-semibold">
                    <Crown className="w-3.5 h-3.5 text-gadaa-gold flex-shrink-0" />
                    <span className="truncate">{cluster.chiefAdministrator}</span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate">
                    <MapPin className="w-3.5 h-3.5 text-gadaa-green flex-shrink-0" />
                    <span className="truncate">{cluster.subCenters.join(', ')}</span>
                  </div>
                </div>

                <div className="pt-3 mt-auto border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs w-full">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">
                    {constituentZones.length} Zones · {cluster.woredasCount} Aanaalee
                  </span>
                  <span className="font-bold text-gadaa-green dark:text-emerald-400 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    {language === 'om' ? 'Ilaali' : language === 'am' ? 'ተመልከት' : 'Inspect'}
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export const MechanizedAgroShowcase: React.FC = () => {
  const { language, getLocalized, L } = useLanguage();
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
                {L(
                  'Mootoo "Uummata irraa, uummataan, uummataaf" jedhuun midhaan nyaataa fi qonna makaanaayizdii babal\'isuun wabii nyaataa of-danda\'aa mirkaneessuu.',
                  'Investing in large-scale mechanized crop production and agro-processing across Oromia clusters to maintain sovereign regional food reserves and eliminate external food aid dependency.',
                  'በኦሮሚያ ክላስተሮች ሰፊ ሜካናይዝድ የግብርና ምርትና የምግብ ማቀነባበሪያ ኢንዱስትሪ በማስፋፋት የክልሉን የምግብ ዋስትና ማረጋገጥና ከውጭ እርዳታ ጥገኝነት መላቀቅ።'
                )}
              </p>
            </div>
            <button
              onClick={() => setActiveTab('asset-map')}
              className="self-start lg:self-auto bg-white text-gadaa-greenDark hover:bg-gadaa-gold hover:text-gadaa-black px-5 py-2.5 rounded-xl font-black text-xs sm:text-sm transition-all shadow-lg flex items-center gap-2 flex-shrink-0"
            >
              <Wheat className="w-4 h-4" />
              {L('Kaartaa Kuusaa Ilaali', 'Inspect Silos on GIS Map', 'ጎተራዎችን በGIS ካርታ ይመልከቱ')}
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
                      <div className="text-[10px] text-slate-300 uppercase">
                        {L('Lafa Makaanaayizdii', 'Mechanized Area', 'ሜካናይዝድ መሬት')}
                      </div>
                    </div>
                    <div className="bg-black/25 rounded-xl p-2">
                      <div className="font-black text-emerald-300 text-base">
                        {(hub.harvestYieldQtl / 1000).toFixed(0)}K Qtl
                      </div>
                      <div className="text-[10px] text-slate-300 uppercase">
                        {L('Oomisha Kuusaa', 'Reserve Yield', 'የክምችት ምርት')}
                      </div>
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
  const { language, getLocalized, L } = useLanguage();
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
              {L(
                'Gurmaa’insa Caffee Oromiyaa 2026 · Labsii 244/2014 · Dambii 235/2015',
                'Caffee Oromia Sept 2026 Reform · Proclamation 244/2014 · Regulation No. 235/2015',
                'የጨፌ ኦሮሚያ መስከረም 2026 ማሻሻያ · አዋጅ 244/2014 · ደንብ 235/2015'
              )}
            </div>
            <h1 className="text-3xl sm:text-4xl font-black leading-tight">
              {L(
                'Caasaa Bulchiinsa Oromiyaa 2026 & Hoggansa Buusaa Gonofaa',
                'Oromia 2026 6-Cluster Governance & Institutional Architecture',
                'የ2026 የኦሮሚያ አስተዳደር መዋቅር እና የቡሳ ጎኖፋ አመራር'
              )}
            </h1>
            <p className="text-green-100 text-sm sm:text-base max-w-2xl leading-relaxed">
              {L(
                'Yaa\'ii Waliigalaa, Mana Maree Gaaddisaa, Waajjira Muummee Finfinnee fi Kilaastaroota 6n hojii misoomaa, nageenyaa fi birmannaa walitti hidhu.',
                'Explore how the September 2026 regional administrative reform consolidates 21 former zones into 6 Mega-Clusters, integrated with Busa Gonofaa\'s General Assembly (Yaa\'ii Waliigalaa), Gadisa Councils, and Finfinnee Executive Office.',
                'የ2026 የክልል አስተዳደር ማሻሻያ 21 ነባር ዞኖችን በ6 ሜጋ-ክላስተሮች በማዋቀር ከቡሳ ጎኖፋ ጠቅላላ ጉባኤ (ያኢ ወሊጋላ)፣ ጋዲሳ ምክር ቤቶች እና ፊንፊኔ ዋና ጽ/ቤት ጋር እንዴት እንደተሳሰረ ይመልከቱ።'
              )}
            </p>
          </div>
          <div className="bg-slate-950/65 backdrop-blur-md rounded-2xl p-4 border border-white/25 flex items-center gap-4 shadow-xl">
            <div className="w-16 h-16 rounded-full bg-white p-1 border-2 border-gadaa-gold flex-shrink-0 overflow-hidden shadow-lg">
              <img src="/logo.png" alt="Busa Gonofaa Emblem" className="w-full h-full object-cover rounded-full" />
            </div>
            <div className="text-xs space-y-1">
              <div className="font-black text-gadaa-gold uppercase">
                {L('Istaandardii Dambii 235', 'Regulation No. 235 Standard', 'የደንብ 235 መስፈርት')}
              </div>
              <div className="text-white font-semibold">
                {L(
                  'Namoota 3 Kortoo Bahan · Bokkuu · Xiyyaa Magariisa & Piirpilii',
                  '3 Figures Climbing Stairs · Boku Scepter · Green & Purple Pillar Arrow',
                  '3 የተሳሰሩ ሰዎች · ቦኩ · አረንጓዴ እና ወይንጠጅ ቀስት'
                )}
              </div>
              <div className="text-emerald-200 font-medium">"Uummata irraa, uummataan, uummataaf"</div>
            </div>
          </div>
        </div>
      </div>

      {/* 4-Tier Busa Gonofaa Governance Hierarchy */}
      <div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-5 flex items-center gap-2">
          <Landmark className="w-6 h-6 text-gadaa-purple" />
          {L(
            'Caasaa Hoggansa Buusaa Gonofaa (Sadarkaa 4)',
            'Busa Gonofaa Governance & Organizational Hierarchy',
            'የቡሳ ጎኖፋ የአስተዳደር እና የተቋም ተዋረድ (4 እርከኖች)'
          )}
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              step: '01',
              title: L('Yaa\'ii Waliigalaa (Ol-aanaa)', 'General Assembly (Yaa\'ii Waliigalaa)', 'ጠቅላላ ጉባኤ (ያኢ ወሊጋላ)'),
              term: L('Qaama Ol-aanaa Waggaa 4n', '4-Year Supreme Body', 'በ4 ዓመት የሚሰበሰብ ከፍተኛ አካል'),
              desc: L(
                'Qaama ol-aanaa waggaa afur afuriin wal-gahuun tarsiimoo birmannaa, kuusaa midhaanii fi danbiiwwan mirkaneessu.',
                'Supreme governing body convened every four years to ratify regional solidarity mandates, strategic food reserves, and bylaws.',
                'በየአራት ዓመቱ በመሰብሰብ የክልሉን የመረዳዳት መመሪያ፣ የእህል ክምችት እና መተዳደሪያ ደንቦችን የሚያጸድቅ ከፍተኛ አካል።'
              ),
              color: 'from-gadaa-green to-emerald-700',
              icon: Users,
            },
            {
              step: '02',
              title: L('Mana Maree Gaaddisaa', 'Gadisa Councils (Gaaddisa)', 'የጋዲሳ ቁጥጥር ምክር ቤት'),
              term: L('To\'annoo Kurmaanaa', 'Quarterly Oversight', 'የሩብ ዓመት ቁጥጥር'),
              desc: L(
                'Kurmaana kurmaanaan sadarkaa Naannoo, Kilaastaraa, Magaalaa fi Aanaatti Gumaata, odiitii fi raabsaa to\'ata.',
                'Deliberative oversight councils meeting quarterly across Regional, Cluster/Zonal, City, and Aanaa levels for mobilization, auditing & distribution.',
                'በክልል፣ ክላስተር፣ ከተማ እና ወረዳ ደረጃ በየሩብ ዓመቱ እየተሰበሰበ ሀብት ማሰባሰብን፣ ኦዲትን እና ስርጭትን ይቆጣጠራል።'
              ),
              color: 'from-gadaa-purple to-purple-900',
              icon: Scale,
            },
            {
              step: '03',
              title: L('Waajjira Muummee Finfinnee', 'Executive Office (Finfinnee HQ)', 'ዋና አስፈጻሚ ጽ/ቤት (ፊንፊኔ)'),
              term: L('Pireezidaantiif Itti Gaafatama', 'Accountable to President', 'ለክልሉ ፕሬዝዳንት ተጠሪ'),
              desc: L(
                'Finfinnee irraa gara Kilaastaroota 6, Bulchiinsa Magaalaa, Aanaalee fi Gandootaatti hojii birmannaa qindeessa.',
                'Headquartered in Finfinnee (Addis Ababa) and directly accountable to the President of Oromia, cascading through 6 Clusters, Cities, Aanaalee & Kebeles.',
                'ዋና መቀመጫውን ፊንፊኔ አድርጎ በቀጥታ ለኦሮሚያ ፕሬዝዳንት ተጠሪ በመሆን በ6 ክላስተሮች፣ ከተሞች፣ ወረዳዎችና ቀበሌዎች ስራዎችን ያስተባብራል።'
              ),
              color: 'from-amber-600 to-amber-800',
              icon: Building2,
            },
            {
              step: '04',
              title: L('Miseensummaa fi Gumaata', 'Membership & Gumaata', 'አባልነት እና ጉማታ'),
              term: L('Sadarkaa Gaammee Irraa', 'Gaammee Age-Grade Upward', 'ከጋሜ ዕድሜ እርከን ጀምሮ'),
              desc: L(
                'Gaammee irraa kaasee lammiileen, dhaabbileen fi diyaaspooraan maallaqa, midhaan, loon ykn ogummaa gumaachu.',
                'Open to citizens from the Gaammee Gadaa age-grade upward, institutions & diaspora via cash, in-kind (grains/livestock), or labor under regional audit rules.',
                'ከጋሜ ዕድሜ እርከን ጀምሮ ዜጎች፣ ተቋማት እና ዳያስፖራ በገንዘብ፣ በእህል/ከብት ወይም በጉልበት/ሙያ አስተዋጽኦ የሚያደርጉበት።'
              ),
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
                  <span className="font-black text-xs tracking-widest opacity-80">
                    {L('SADARKAA', 'TIER', 'እርከን')} {item.step}
                  </span>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="p-4 flex-1 flex flex-col gap-2">
                  <span className="text-[11px] font-bold text-gadaa-purple dark:text-regPurple-300 uppercase">
                    {item.term}
                  </span>
                  <h3 className="font-black text-slate-900 dark:text-white text-base leading-snug">
                    {item.title}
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
              {L(
                'Sakatta’insa Caasaa Kilaastaroota 6',
                'Interactive 6-Cluster Executive Inspector',
                'የ6ቱ ክላስተሮች አመራር መመልከቻ'
              )}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {L(
                'Kilaastara filachuun Bulchaa Olaanaa, Itti Aantota, Garee Sektaraa 4 fi Godinoota Duraanii ilaalaa.',
                'Select a Cluster to inspect its Regional Vice President, Development & Peace/Justice Deputies, 4 Functional Sector Groupings, and Legacy Zones.',
                'የክልል ምክትል ፕሬዝዳንትን፣ የልማትና የሰላም ምክትሎችን፣ 4 የዘርፍ ስብስቦችን እና ነባር ዞኖችን ለማየት ክላስተር ይምረጡ።'
              )}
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
                  {L('Wiirtuu Muummee:', 'Primary Hubs:', 'ዋና ማዕከላት:')}{' '}
                  {activeCluster.primaryHubs.join(' & ')}
                </div>
              </div>
              <p className="text-sm text-white/90 mt-3 leading-relaxed">{getLocalized(activeCluster.summary)}</p>

              <div className="grid sm:grid-cols-3 gap-3 mt-5">
                <div className="bg-black/20 rounded-xl p-3">
                  <div className="text-[10px] uppercase text-white/70 font-bold">
                    {L('Bulchaa Olaanaa', 'Chief Administrator', 'ዋና አስተዳዳሪ')}
                  </div>
                  <div className="text-xs font-bold mt-1">{activeCluster.chiefAdministrator}</div>
                </div>
                <div className="bg-black/20 rounded-xl p-3">
                  <div className="text-[10px] uppercase text-white/70 font-bold">
                    {L('Itti Aanaa Misoomaa', 'Development Deputy', 'የልማት ምክትል')}
                  </div>
                  <div className="text-xs font-bold mt-1">{activeCluster.deputies.development}</div>
                </div>
                <div className="bg-black/20 rounded-xl p-3">
                  <div className="text-[10px] uppercase text-white/70 font-bold">
                    {L('Itti Aanaa Nagaa fi Haqaa', 'Peace & Justice Deputy', 'የሰላምና ፍትህ ምክትል')}
                  </div>
                  <div className="text-xs font-bold mt-1">{activeCluster.deputies.peaceAndJustice}</div>
                </div>
              </div>
            </div>

            {/* 4 Functional Sector Groupings */}
            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
                {L(
                  'Gareewwan Sektaraa 4 Kilaastaraa',
                  'Four Functional Regional Sector Groupings',
                  'አራቱ የክልል ተግባራዊ የዘርፍ ስብስቦች'
                )}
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
                {L('Godinoota Duraanii', 'Dual-Tagged Legacy Zones', 'ነባር ዞኖች')}{' '}
                (<code className="text-xs font-mono text-gadaa-purple dark:text-regPurple-300">legacy_zone_id</code>)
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
                        {L('Wiirtuu:', 'Hub:', 'ማዕከል:')} {z.capital} ·{' '}
                        <code className="text-gadaa-purple dark:text-regPurple-300">{z.legacy_zone_id}</code>
                      </div>
                    </div>
                    <span className="font-bold text-gadaa-green">
                      {z.reliefStockPercent}% {L('kuusaa', 'stock', 'ክምችት')}
                    </span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2 text-center pt-2 border-t border-slate-200 dark:border-slate-700">
                <div className="bg-white dark:bg-slate-800 rounded-xl p-2">
                  <div className="font-black text-base text-gadaa-green">{activeCluster.woredasCount}</div>
                  <div className="text-[10px] text-slate-500">{L('Aanaalee', 'Aanaalee', 'ወረዳዎች')}</div>
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-xl p-2">
                  <div className="font-black text-base text-gadaa-purple dark:text-regPurple-300">{activeCluster.cityAdminsCount}</div>
                  <div className="text-[10px] text-slate-500">
                    {L('Magaalota', 'City Admins', 'ከተማ አስተዳደሮች')}
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-xl p-2">
                  <div className="font-black text-base text-amber-600">{activeCluster.kebelesCount}</div>
                  <div className="text-[10px] text-slate-500">{L('Gandoota', 'Kebeles', 'ቀበሌዎች')}</div>
                </div>
              </div>

              <button
                onClick={() => {
                  setSelectedClusterFilter(activeCluster.id);
                  setActiveTab('early-warning');
                }}
                className="w-full py-2.5 rounded-xl bg-gadaa-green hover:bg-gadaa-greenDark text-white font-bold text-xs transition-colors flex items-center justify-center gap-2"
              >
                {L('Akeekkachiisa', 'Open Early Warning for', 'ቅድመ ማስጠንቀቂያ ክፈት ለ')}{' '}
                {getLocalized(activeCluster.shortName)} <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Quarterly Gadisa Council Audits */}
      <div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-5 flex items-center gap-2">
          <Calendar className="w-6 h-6 text-gadaa-green" />
          {L(
            'Yaa’ii To’annoo Gaaddisaa Kurmaanaa',
            'Quarterly Gadisa Oversight Councils (Gaaddisa)',
            'የሩብ ዓመት የጋዲሳ ቁጥጥር ምክር ቤቶች'
          )}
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
                    {ses.level} · {ses.quarter}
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
                <span className="font-black text-gadaa-green">
                  ETB {(ses.mobilizedETB / 1000000).toFixed(0)}M {L('Odiitii Ta’e', 'Audited', 'ኦዲት የተደረገ')}
                </span>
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
