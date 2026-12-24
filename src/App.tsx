import React, { useState, useEffect, Suspense, lazy } from 'react';
import { LanguageProvider } from './context/LanguageContext';
import { AppStateProvider, useAppState } from './context/AppStateContext';
import { useLanguage } from './context/LanguageContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import HeroSection from './components/home/HeroSection';
import ProgramsSection from './components/programs/ProgramsSection';
import AnimatedCulturalBackdrop from './components/common/AnimatedCulturalBackdrop';
import VerificationPortalModal from './components/common/VerificationPortalModal';
import BusaGonofaAIAssistant from './components/common/BusaGonofaAIAssistant';
import OromoCultureSection, { OromoCultureSpotlight } from './components/culture/OromoCultureSection';
import { ClusterOverviewStrip } from './components/governance/GovernanceStructureSection';
import { Scale, Compass, Wheat, Shield } from 'lucide-react';

const GovernanceStructureSection = lazy(() => import('./components/governance/GovernanceStructureSection'));
const EarlyWarningSection = lazy(() => import('./components/early-warning/EarlyWarningSection'));
const AssetMapSection = lazy(() => import('./components/asset-map/AssetMapSection'));
const MobilizationSection = lazy(() => import('./components/mobilization/MobilizationSection'));
const BeneficiaryLedgerSection = lazy(() => import('./components/beneficiaries/BeneficiaryLedgerSection'));
const ClearinghouseSection = lazy(() => import('./components/clearinghouse/ClearinghouseSection'));
const CrisisCenterSection = lazy(() => import('./components/crisis-center/CrisisCenterSection'));
const RBACSection = lazy(() => import('./components/admin/RBACSection'));
const VolunteerSection = lazy(() => import('./components/volunteer/VolunteerSection'));
const LoginSection = lazy(() => import('./components/admin/LoginSection'));

const TabFallback: React.FC = () => {
  const { L } = useLanguage();
  return (
    <div className="flex-1 flex items-center justify-center py-24">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-full border-4 border-gadaa-purple border-t-gadaa-green animate-spin" />
        <span className="text-xs font-bold text-slate-500">
          {L('Kilaastara 6 Fe’amaa Jira...', 'Loading 6-Cluster Module...', 'የ6ቱ ክላስተር ገጽ በመጫን ላይ...')}
        </span>
      </div>
    </div>
  );
};

const AppInner: React.FC = () => {
  const { activeTab, currentUser } = useAppState();
  const { language, L } = useLanguage();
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
    <div className="min-h-screen flex flex-col bg-gadaa-lattice transition-colors duration-200 relative">
      <AnimatedCulturalBackdrop variant="global" />
      {!isAdminRoute && <Navbar darkMode={darkMode} toggleDarkMode={() => setDarkMode((d) => !d)} />}

      <main className="flex-1 flex flex-col relative z-10">
        {activeTab === 'home' && (
          <>
            <HeroSection />
            {/* Institutional Mandate Overview */}
            <section className="py-12 px-4 sm:px-6 max-w-screen-2xl mx-auto">
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  {
                    title: L("Yaa'ii Waliigalaa & Gaaddisa", 'General Assembly & Gaaddisa', 'ጠቅላላ ጉባኤ እና ጋዲሳ'),
                    body: L(
                      "Yaa'ii Waliigalaa waggaa 4n fi Mana Maree Gaaddisaa kurmaanaan sadarkaa Naannoo, Kilaastaraa fi Aanaatti odiitii gaggeessu.",
                      'Four-year General Assembly & quarterly Gaaddisa oversight councils across Regional, Cluster, City, and Aanaa levels.',
                      'በ4 ዓመት የሚካሄድ ጠቅላላ ጉባኤ እና በየሩብ ዓመቱ በክልል፣ ክላስተርና ወረዳ የሚሰበሰብ የጋዲሳ ቁጥጥር ምክር ቤት።'
                    ),
                    icon: Scale,
                    accent: 'text-gadaa-purple dark:text-purple-400 bg-gadaa-purple/10',
                  },
                  {
                    title: L('Kilaastaroota 6 (Reform 2026)', '2026 6-Cluster Architecture', 'የ2026 ባለ 6 ክላስተር መዋቅር'),
                    body: L(
                      'Godinoota 21 duraanii gara Kilaastaroota 6tti (Giddugaleessa, Kibba-Dhihaa, Dhiha, Baha, Kibba-Baha, Kibba) qindeessuu.',
                      'Unifying 21 former zones into 6 direction-based Mega-Clusters led by Regional Vice Presidents.',
                      '21 ነባር ዞኖችን በ6 አቅጣጫ-ተኮር ክላስተሮች በምክትል ፕሬዝዳንት ማዕረግ ማዋቀር።'
                    ),
                    icon: Compass,
                    accent: 'text-gadaa-green dark:text-emerald-400 bg-gadaa-green/10',
                  },
                  {
                    title: L("Gumaata & Of-Danda'ummaa", 'Zero Aid Dependency', 'ከተረጂነት መውጣት (ጉማታ)'),
                    body: L(
                      'Mootoo "Uummata irraa, uummataan, uummataaf" jedhuun Gumaata fi qonna makaanaayizdiin of-danda\'uu.',
                      'Mobilizing community Gumaata & mechanized grain reserves to replace external aid with self-reliance.',
                      'ከህዝብ፣ በህዝብ፣ ለህዝብ በሚል መርህ በጉማታ እና ሜካናይዝድ ግብርና ራስን መቻል።'
                    ),
                    icon: Wheat,
                    accent: 'text-amber-600 dark:text-amber-400 bg-amber-500/10',
                  },
                  {
                    title: L('Labsii 244 & Dambii 235', 'Statutory Identity', 'አዋጅ 244 እና ደንብ 235'),
                    body: L(
                      'Asxaa Dambii 235 fi tajaajila afaan sadiin (Afaan Oromoo, Amaariffaa fi Ingiliffaa) guutuu Oromiyaatti.',
                      'Proclamation 244/2014 & Regulation 235/2015 governing trilingual digital response across Oromia.',
                      'በአዋጅ 244/2014 እና ደንብ 235/2015 የሶስት ቋንቋዎች አገልግሎት።'
                    ),
                    icon: Shield,
                    accent: 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10',
                  },
                ].map((card, i) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={i}
                      className="glass-card rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 flex flex-col gap-3"
                    >
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.accent}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="font-black text-slate-900 dark:text-white text-base leading-snug">
                        {card.title}
                      </h3>
                      <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">
                        {card.body}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            <ClusterOverviewStrip />
            <ProgramsSection />
            <OromoCultureSpotlight />
          </>
        )}
        <Suspense fallback={<TabFallback />}>
          {activeTab === 'culture' && <OromoCultureSection />}
          {activeTab === 'governance' && <GovernanceStructureSection />}
          {activeTab === 'early-warning' && <EarlyWarningSection />}
          {activeTab === 'asset-map' && <AssetMapSection />}
          {activeTab === 'mobilization' && <MobilizationSection />}
          {activeTab === 'beneficiaries' && <BeneficiaryLedgerSection />}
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
        </Suspense>
      </main>

      {!isAdminRoute && <Footer />}
      <VerificationPortalModal />
      <BusaGonofaAIAssistant />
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
