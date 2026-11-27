import React from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { Shield, Heart, Wheat, BarChart2, Users, Home, Factory } from 'lucide-react';

const PROGRAMS = [
  {
    icon: Factory,
    color: 'from-gadaa-purple to-purple-700',
    bg: 'bg-purple-50/80 dark:bg-purple-950/20',
    titleEn: 'Mechanized Agriculture & Integrated Food Industry',
    titleOm: 'Qonna Makaanaayizdii & Warshaa Nyaata Qindaa\'aa',
    titleAm: 'ሜካናይዝድ ግብርና እና የተቀናጀ የምግብ ኢንዱስትሪ',
    descEn: 'Large-scale mechanized wheat farming and agro-processing complexes maintaining sovereign regional food reserves to eliminate aid dependency.',
    descOm: 'Qonna makaanaayizdii fi warshaa nyaata qindaa\'aan midhaan wabii nyaataa naannoo kuusuun gargaaramtummaa irraa gara oomishtummaatti ce\'uu.',
    descAm: 'ከውጭ እርዳታ ጥገኝነት ለመላቀቅ ሰፋፊ ሜካናይዝድ እርሻዎችንና የምግብ ማቀነባበሪያ ኢንዱስትሪዎችን በማስፋፋት የክልሉን የእህል ክምችት ማጠናከር።',
    beneficiaries: '1.8M+',
    zones: '6 Clusters',
    pillarsEn: ['Mechanized Wheat', 'Integrated Food Industry', 'Sovereign Grain Bank', 'Zero Aid Dependency'],
    image: '/Images/photo_2026-08-22_22-17-41.jpg',
  },
  {
    icon: Wheat,
    color: 'from-amber-500 to-amber-600',
    bg: 'bg-amber-50/80 dark:bg-amber-900/10',
    titleEn: 'Mana Kuusaa Midhaanii & Productive Safety Net',
    titleOm: 'Mana Kuusaa Midhaanii fi Wabii Nyaataa (PSNP)',
    titleAm: 'የእህል ማከማቻ መጋዘን (ማና ኩሳ) እና ሴፍቲኔት',
    descEn: 'Cluster & Kebele community grain reserves combined with conditional food/cash transfers across rural and urban Kebeles.',
    descOm: 'Gombisaa fi Mana Kuusaa Midhaanii Kilaastaroota 6 keessatti qonnaan bultootaa fi horsiise bultootaaf wabii nyaataa mirkaneessu.',
    descAm: 'በ6ቱ ክላስተሮች እና ቀበሌዎች በሚገኙ የእህል መጋዘኖች አማካይነት ለተጋላጭ ቤተሰቦች የምግብና የገንዘብ ድጋፍ ማቅረብ።',
    beneficiaries: '2.4M+',
    zones: '6 Clusters (16 Legacy)',
    pillarsEn: ['Cash/Food Transfers', 'Mana Kuusaa Intake', 'Public Works', 'Seed Bank Reserves'],
    image: '/Images/photo_2026-08-22_22-18-03.jpg',
  },
  {
    icon: Heart,
    color: 'from-gadaa-red to-rose-600',
    bg: 'bg-red-50/80 dark:bg-red-900/10',
    titleEn: 'Elderly, Disabled & Gaammee Solidarity Protection',
    titleOm: 'Eegumsa Hawaasummaa Maanguddootaa fi Qaama Miidhamtootaa',
    titleAm: 'ለአረጋውያን እና አካለ-ጎደሎ ዜጎች ማህበራዊ ድጋፍ',
    descEn: 'Unconditional monthly solidarity grants and NFI kits funded by Gumaata contributions across all 6 Clusters and City Administrations.',
    descOm: 'Gumaata hawaasaa Gaammee irraa kaasee sassaabamuun maanguddoota fi qaama miidhamtootaaf deeggarsi ji\'aa fi meeshaaleen kennama.',
    descAm: 'ከጉማታ መዋጮ ለአረጋውያን እና አካል ጉዳተኞች የሚሰጥ ወርሃዊ የገንዘብና የቁሳቁስ ማህበራዊ ጥበቃ።',
    beneficiaries: '420,000+',
    zones: '6 Clusters (21 Legacy)',
    pillarsEn: ['Monthly Cash Grants', 'NFI Household Kits', 'Mobile Health Clinics', 'Gaaddisa Care Audits'],
    image: '/Images/photo_2026-08-22_22-16-42.jpg',
  },
  {
    icon: Home,
    color: 'from-blue-600 to-indigo-600',
    bg: 'bg-blue-50/80 dark:bg-blue-900/10',
    titleEn: 'Cluster IDP Resettlement & Durable Solutions',
    titleOm: 'Deebisanii Dhaabuu Buqqaatota Kilaastarootaa',
    titleAm: 'የተፈናቃዮች ቋሚ መልሶ ማቋቋም እና መፍትሄ',
    descEn: 'West & Central Oromia cluster-coordinated return villages covering resilient housing, land restoration, seeds & tools.',
    descOm: 'Kilaastaroota Dhihaa fi Giddugaleessaa keessatti manneen jireenyaa, sanyii filatamaa fi gargaarsa deebisanii dhaabuu qindeessuu.',
    descAm: 'በምዕራብና ማዕከላዊ ክላስተሮች ለተፈናቃዮች ቋሚ መኖሪያ ቤት፣ የእርሻ ዘር እና የህይወት መልሶ ግንባታ ድጋፍ።',
    beneficiaries: '340,000+',
    zones: 'West & Central Clusters',
    pillarsEn: ['Permanent Housing', 'Land Rights', 'Seed & Tool Kits', 'Kebele Reintegration'],
    image: '/Images/photo_2026-08-22_22-18-09.jpg',
  },
  {
    icon: Users,
    color: 'from-gadaa-green to-emerald-600',
    bg: 'bg-emerald-50/80 dark:bg-emerald-900/10',
    titleEn: 'Child Nutrition & Anticipatory Health Action',
    titleOm: 'Nyaata Daa\'immanii fi Ittisa Balaa Fayyaa',
    titleAm: 'የህጻናት የተመጣጠነ ምግብ እና የጤና ድጋፍ',
    descEn: 'CMAM acute malnutrition centers, fortified therapeutic food from Busa Gonofaa Integrated Food Industry, and school feeding.',
    descOm: 'Nyaata madaalawaa Warshaa Nyaata Qindaa\'aa irraa argamuun daa\'imman, haadholii fi barattootaaf tajaajila kennuu.',
    descAm: 'ከቡሳ ጎኖፋ የምግብ ኢንዱስትሪ በሚመረት አልሚ ምግብ የህጻናትና የት/ቤት ምገባን ማጠናከር።',
    beneficiaries: '860,000+',
    zones: 'All 6 Clusters',
    pillarsEn: ['CMAM Centers', 'Fortified RUTF', 'School Feeding', 'Maternal Nutrition'],
    image: '/Images/photo_2026-08-22_22-16-35.jpg',
  },
  {
    icon: Shield,
    color: 'from-gadaa-gold to-amber-600',
    bg: 'bg-amber-50/80 dark:bg-amber-900/10',
    titleEn: 'Pastoralist Drought & Water Tanker Package',
    titleOm: 'Birmannaa Horsiise Bultootaa fi Boote Bishaanii',
    titleAm: 'የአርብቶ አደር ድርቅ መቋቋሚያ እና የውሃ ቦቴ ፓኬጅ',
    descEn: 'Anticipatory drought water trucking fleets, mass livestock vaccination, and hydroponic fodder reserves across South & Southeast Clusters.',
    descOm: 'Kilaastara Kibbaa fi Kibba-Bahaa keessatti boote bishaanii, talaallii beeyladaa fi kuusaa nyaata loonii raabsuu.',
    descAm: 'በደቡብና ደቡብ ምስራቅ ክላስተሮች የውሃ ቦቴ ስምሪት፣ የእንስሳት ክትባት እና የመኖ ክምችት።',
    beneficiaries: '620,000 HHs',
    zones: 'South & Southeast Clusters',
    pillarsEn: ['Water Trucking Fleets', 'Solar Boreholes', 'Fodder Banks', 'Herd Restocking'],
    image: '/Images/photo_2026-08-22_22-17-19.jpg',
  },
];

const ProgramsSection: React.FC = () => {
  const { language } = useLanguage();
  const { setActiveTab } = useAppState();

  return (
    <section className="py-16 px-4 sm:px-6 max-w-screen-2xl mx-auto">
      <div className="text-center mb-10">
        <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gadaa-green/10 text-gadaa-green dark:text-emerald-300 border border-gadaa-green/20 text-xs font-extrabold uppercase tracking-wider mb-3">
          <BarChart2 className="w-3.5 h-3.5" />
          {language === 'om' ? 'Sagantaalee Buusaa Gonofaa' : 'Mandate & Operational Programs'}
        </span>
        <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-3">
          {language === 'om'
            ? 'Sagantaalee Wabii Nyaataa, Qonnaa fi Eegumsa Hawaasummaa'
            : language === 'am'
            ? 'የማህበራዊ ዋስትና፣ የምግብ ዋስትና እና የግብርና ፕሮግራሞች'
            : 'Social Security, Food Reserves & Mechanized Resilience Programs'}
        </h2>
        <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
          {language === 'om'
            ? 'Balaa ittisuu irraa hanga oomishtummaa of-danda\'aatti — sagantaalee Kilaastaroota 6 keessatti hojiirra oolan.'
            : language === 'am'
            ? 'አደጋን አስቀድሞ ከመከላከል እስከ ራስን በራስ የመቻል ምርታማነት — በ6ቱ ክላስተሮች የሚተገበሩ ፕሮግራሞች።'
            : 'Comprehensive statutory framework spanning anticipatory DRM, mechanized grain sovereignty, and community protection across all 6 Clusters.'}
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {PROGRAMS.map((prog, i) => {
          const Icon = prog.icon;
          const title = language === 'om' ? prog.titleOm : language === 'am' ? prog.titleAm : prog.titleEn;
          const desc = language === 'om' ? prog.descOm : language === 'am' ? prog.descAm : prog.descEn;
          return (
            <div
              key={i}
              className={`${prog.bg} glass-card rounded-2xl border border-slate-200/80 dark:border-slate-700/80 overflow-hidden flex flex-col hover:shadow-2xl transition-all duration-300 hover:-translate-y-1`}
            >
              <div className="h-48 w-full relative">
                <img src={prog.image} alt={prog.titleEn} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <div
                  className={`absolute bottom-4 left-4 w-12 h-12 rounded-xl bg-gradient-to-br ${prog.color} flex items-center justify-center shadow-lg border border-white/20`}
                >
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-sm text-white text-[11px] font-bold">
                  {prog.zones}
                </span>
              </div>
              <div className="p-5 flex flex-col flex-1 gap-4">
                <h3 className="font-black text-slate-900 dark:text-white text-lg leading-tight">{title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed flex-1">{desc}</p>

                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="bg-white/80 dark:bg-white/10 rounded-xl py-2 border border-slate-100 dark:border-slate-700">
                    <div className="font-black text-gadaa-green dark:text-emerald-400">{prog.beneficiaries}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Beneficiaries</div>
                  </div>
                  <div className="bg-white/80 dark:bg-white/10 rounded-xl py-2 border border-slate-100 dark:border-slate-700">
                    <div className="font-black text-gadaa-purple dark:text-regPurple-300 text-xs sm:text-sm">
                      {prog.zones}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">2026 Scope</div>
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-bold text-slate-500 mb-2 uppercase tracking-wide">Core Pillars</div>
                  <div className="flex flex-wrap gap-1.5">
                    {prog.pillarsEn.map((p, j) => (
                      <span
                        key={j}
                        className="text-xs bg-white/80 dark:bg-white/10 text-slate-700 dark:text-slate-300 px-2.5 py-0.5 rounded-full border border-slate-200 dark:border-slate-600 font-medium"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Regulation 235 Decorated Callout Banner */}
      <div className="mt-12 relative overflow-hidden bg-gradient-to-r from-gadaa-greenDark via-gadaa-green to-gadaa-purpleDark rounded-3xl p-8 sm:p-10 text-center shadow-2xl border border-white/15">
        <div className="absolute inset-0 bg-oromo-weave opacity-50 pointer-events-none" />
        <div className="relative">
          <div className="inline-flex items-center gap-2 bg-white/15 text-gadaa-gold px-4 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider mb-3">
            Uummata irraa · Uummataan · Uummataaf
          </div>
          <h3 className="font-black text-white text-2xl md:text-3xl mb-3">
            {language === 'om'
              ? '"Gargaaramtummaa irraa gara Oomishtummaatti — Buusaa Gonofaan Of-Danda\'aa!"'
              : '"Rooted in Gadaa. Structured in 6 Clusters. Zero Aid Dependency."'}
          </h3>
          <p className="text-green-100 max-w-2xl mx-auto text-sm mb-6">
            {language === 'om'
              ? 'Gaammee irraa kaasee dhaabbilee fi diyaaspooraan Gumaata maallaqaa, midhaanii fi tajaajilaa gumaachuun birmannaa of-danda\'aa utubaa jiru.'
              : 'Citizens from the Gaammee age-grade upward, institutions, and diaspora communities contribute in cash, grain, livestock, or technical service under regional audit transparency.'}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={() => setActiveTab('mobilization')}
              className="bg-gadaa-gold hover:bg-amber-400 text-gadaa-black px-8 py-3.5 rounded-xl font-black text-sm transition-all hover:scale-105 active:scale-95 shadow-xl"
            >
              {language === 'om' ? 'Gumaata Godhi (Cash / Mana Kuusaa)' : 'Contribute via Gumaata Engine'}
            </button>
            <button
              onClick={() => setActiveTab('governance')}
              className="bg-white/15 hover:bg-white/25 text-white border border-white/30 px-6 py-3.5 rounded-xl font-bold text-sm transition-all"
            >
              {language === 'om' ? 'Caasaa Kilaastaraa 6 Ilaali' : 'Inspect 2026 Governance'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProgramsSection;
