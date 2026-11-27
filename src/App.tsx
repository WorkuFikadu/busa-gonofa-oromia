import React, { useState, useEffect } from 'react';
import { LanguageProvider } from './context/LanguageContext';
import { AppStateProvider, useAppState } from './context/AppStateContext';
import { useLanguage } from './context/LanguageContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import HeroSection from './components/home/HeroSection';
import EarlyWarningSection from './components/early-warning/EarlyWarningSection';
import AssetMapSection from './components/asset-map/AssetMapSection';
import MobilizationSection from './components/mobilization/MobilizationSection';
import ClearinghouseSection from './components/clearinghouse/ClearinghouseSection';
import CrisisCenterSection from './components/crisis-center/CrisisCenterSection';
import ProgramsSection from './components/programs/ProgramsSection';
import RBACSection from './components/admin/RBACSection';
import VolunteerSection from './components/volunteer/VolunteerSection';
import LoginSection from './components/admin/LoginSection';
import GovernanceStructureSection, {
  ClusterOverviewStrip,
  MechanizedAgroShowcase,
} from './components/governance/GovernanceStructureSection';

const AppInner: React.FC = () => {
  const { activeTab, currentUser } = useAppState();
  const { language } = useLanguage();
  const [darkMode, setDarkMode] = useState(() => {
    return (
      localStorage.getItem('bg_theme') === 'dark' ||
      (!localStorage.getItem('bg_theme') && window.matchMedia('(prefers-color-scheme: dark)').matches)
    );
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('bg_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('bg_theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  const isAdminRoute = activeTab === 'rbac-admin' && currentUser;

  return (
    <div className="min-h-screen flex flex-col bg-gadaa-lattice transition-colors duration-200">
      {!isAdminRoute && <Navbar darkMode={darkMode} toggleDarkMode={() => setDarkMode((d) => !d)} />}

      <main className="flex-1 flex flex-col">
        {activeTab === 'home' && (
          <>
            <HeroSection />
            {/* Regulation 235 & Cultural Institutional Strip */}
            <div className="bg-gradient-to-r from-[#0e0a1a] via-[#121212] to-[#062415] py-12 px-6 border-b border-gadaa-purple/30 relative overflow-hidden">
              <div className="absolute inset-0 bg-oromo-weave opacity-30 pointer-events-none" />
              <div className="relative max-w-screen-xl mx-auto grid md:grid-cols-4 gap-6 text-center">
                {[
                  {
                    title: language === 'om' ? 'Yaa\'ii Waliigalaa & Gaaddisa' : 'General Assembly & Gaaddisa',
                    body:
                      language === 'om'
                        ? 'Yaa\'ii Waliigalaa waggaa 4n fi Mana Maree Gaaddisaa kurmaanaan sadarkaa Naannoo, Kilaastaraa, Magaalaa fi Aanaatti odiitii gaggeessu.'
                        : language === 'am'
                        ? 'በ 4 ዓመት የሚካሄድ ጠቅላላ ጉባኤ እና በየሩብ ዓመቱ የሚሰበሰብ የጋዲሳ ቁጥጥር ምክር ቤት።'
                        : 'Four-year General Assembly (Yaa\'ii Waliigalaa) & quarterly Gaaddisa oversight councils across Regional, Cluster, City, and Aanaa levels.',
                    icon: '⚖️',
                  },
                  {
                    title: language === 'om' ? 'Kilaastaroota 6 (Reform 2026)' : '2026 6-Cluster Architecture',
                    body:
                      language === 'om'
                        ? 'Godinoota 21 duraanii gara Kilaastaroota 6tti (Giddugaleessa, Kibba-Dhihaa, Dhiha, Baha, Kibba-Baha, Kibba) qindeessuu.'
                        : language === 'am'
                        ? 'ቀደም ሲል የነበሩትን 21 ዞኖች በ6 አቅጣጫ-ተኮር ክላስተሮች በምክትል ፕሬዝዳንት ማዕረግ ማዋቀር።'
                        : 'September 2026 Caffee Oromia reform unifying 21 former zones into 6 Mega-Clusters led by Regional Vice Presidents with legacy_zone_id continuity.',
                    icon: '🏛️',
                  },
                  {
                    title: language === 'om' ? 'Gumaata & Of-Danda\'ummaa' : 'Zero Aid Dependency (Gumaata)',
                    body:
                      language === 'om'
                        ? 'Mootoo "Uummata irraa, uummataan, uummataaf" jedhuun Gaammee irraa kaasee maallaqa, midhaan fi qonna makaanaayizdiin of-danda\'uu.'
                        : language === 'am'
                        ? 'ከህዝብ፣ በህዝብ፣ ለህዝብ በሚል መርህ ከጋሜ እርከን ጀምሮ በገንዘብ፣ እህል እና ሜካናይዝድ ግብርና ራስን መቻል።'
                        : 'Guided by "Uummata irraa, uummataan, uummataaf", mobilizing Gaammee-upward Gumaata & mechanized crop reserves to eliminate external aid dependency.',
                    icon: '🌾',
                  },
                  {
                    title: language === 'om' ? 'Labsii 244 & Dambii 235' : 'Reg. 235 Statutory Identity',
                    body:
                      language === 'om'
                        ? 'Asxaa geengoo magariisa fi piirpilii (namoota 3, Bokkuu fi xiyyaa) fi tajaajila Afaan Oromoo, Amaariffaa fi Ingiliffaa.'
                        : language === 'am'
                        ? 'በአዋጅ 244/2014 እና ደንብ 235/2015 አረንጓዴና ወይንጠጅ አርማ እንዲሁም የሶስት ቋንቋዎች አገልግሎት።'
                        : 'Proclamation 244/2014 & Reg. 235/2015: circular Green & Purple emblem (3 unity figures, Boku scepter, arrow) and trilingual OM/AM/EN systems.',
                    icon: '📜',
                  },
                ].map((card, i) => (
                  <div
                    key={i}
                    className="bg-white/5 border border-white/10 rounded-2xl p-5 hover:border-gadaa-gold/50 transition-all"
                  >
                    <div className="text-3xl mb-3">{card.icon}</div>
                    <h3 className="font-black text-white text-base mb-2">{card.title}</h3>
                    <p className="text-slate-300 text-xs leading-relaxed">{card.body}</p>
                  </div>
                ))}
              </div>
            </div>

            <ClusterOverviewStrip />
            <MechanizedAgroShowcase />
            <ProgramsSection />
          </>
        )}
        {activeTab === 'governance' && <GovernanceStructureSection />}
        {activeTab === 'early-warning' && <EarlyWarningSection />}
        {activeTab === 'asset-map' && <AssetMapSection />}
        {activeTab === 'mobilization' && <MobilizationSection />}
        {activeTab === 'volunteer' && <VolunteerSection />}
        {activeTab === 'clearinghouse' && <ClearinghouseSection key="docs" initialView="documents" />}
        {activeTab === 'careers' && <ClearinghouseSection key="careers" initialView="careers" />}
        {activeTab === 'crisis-center' && <CrisisCenterSection />}
        {activeTab === 'programs' && <ProgramsSection />}
        {activeTab === 'rbac-admin' &&
          (currentUser ? (
            <RBACSection darkMode={darkMode} toggleDarkMode={() => setDarkMode((d) => !d)} />
          ) : (
            <LoginSection />
          ))}
      </main>

      {!isAdminRoute && <Footer />}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <LanguageProvider>
      <AppStateProvider>
        <AppInner />
      </AppStateProvider>
    </LanguageProvider>
  );
};

export default App;
