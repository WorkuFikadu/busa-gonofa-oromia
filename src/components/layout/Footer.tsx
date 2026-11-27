import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAppState } from '../../context/AppStateContext';
import { clustersData } from '../../data/clustersData';
import { Phone, Mail, MapPin, ExternalLink, Shield, Globe2, Compass } from 'lucide-react';

const Footer: React.FC = () => {
  const { t, getLocalized } = useLanguage();
  const { setActiveTab, setSelectedClusterFilter } = useAppState();

  return (
    <footer className="bg-gradient-to-b from-[#071f13] via-[#0a1322] to-[#190933] text-slate-300 mt-16 relative overflow-hidden">
      {/* Regulation No. 235 Statutory Accent Strip */}
      <div className="h-2 w-full bg-reg235-ribbon" />
      <div className="absolute inset-0 bg-oromo-weave opacity-25 pointer-events-none" />

      <div className="relative max-w-screen-2xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand column */}
        <div className="lg:col-span-2">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-14 h-14 rounded-full bg-white border-2 border-gadaa-gold flex items-center justify-center overflow-hidden shadow-lg">
              <img src="/logo.png" alt="Busa Gonofaa Regulation 235 Emblem" className="w-full h-full object-cover" />
            </div>
            <div>
              <div className="font-black text-white text-xl leading-tight">{t.siteTitle}</div>
              <div className="text-xs text-gadaa-gold font-semibold">{t.siteSubtitle}</div>
            </div>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed mb-3 max-w-md">{t.footerAbout}</p>
          <div className="inline-block bg-white/5 border border-gadaa-purple/40 rounded-xl px-3.5 py-2 text-xs text-purple-200 font-bold mb-4">
            "{t.motto}"
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Shield className="w-3.5 h-3.5 text-gadaa-gold" />
            <span>{t.proclamationBadge}</span>
          </div>
          <a
            href="tel:8181"
            className="mt-4 inline-flex items-center gap-2 bg-gadaa-red hover:bg-red-700 text-white px-5 py-2.5 rounded-full font-bold text-sm transition-colors shadow-lg"
          >
            <Phone className="w-4 h-4 animate-pulse" />
            {t.emergencyHotline}: {t.tollFree}
          </a>
        </div>

        {/* 6 Clusters & Quick Links */}
        <div>
          <h4 className="font-bold text-white mb-4 text-sm uppercase tracking-widest flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-gadaa-gold" /> 6 Clusters & Portal
          </h4>
          <ul className="space-y-2 mb-5">
            {clustersData.map((c) => (
              <li key={c.id}>
                <button
                  onClick={() => {
                    setSelectedClusterFilter(c.id);
                    setActiveTab('early-warning');
                  }}
                  className="flex items-center justify-between w-full text-left text-xs text-slate-300 hover:text-gadaa-gold transition-colors py-0.5"
                >
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-gadaa-greenLight" />
                    <span className="font-semibold">{getLocalized(c.shortName)}</span>
                  </span>
                  <span className="text-slate-500">{c.primaryHubs.join(' · ')}</span>
                </button>
              </li>
            ))}
          </ul>
          <h5 className="font-bold text-white mb-2 text-xs uppercase tracking-widest">{t.footerLinks}</h5>
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'governance', label: t.nav?.governance || '2026 Structure' },
              { key: 'asset-map', label: t.nav?.assetMap },
              { key: 'mobilization', label: t.nav?.mobilization },
              { key: 'clearinghouse', label: t.nav?.clearinghouse },
              { key: 'crisis-center', label: t.nav?.crisisCenter },
            ].map((item) => (
              <button
                key={item.key}
                onClick={() => setActiveTab(item.key)}
                className="text-xs px-2.5 py-1 rounded-lg bg-white/5 hover:bg-gadaa-purple/40 text-slate-300 hover:text-white transition-colors"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Contact */}
        <div>
          <h4 className="font-bold text-white mb-4 text-sm uppercase tracking-widest">{t.footerContact}</h4>
          <ul className="space-y-3 text-sm text-slate-300">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-gadaa-gold mt-0.5 flex-shrink-0" />
              <span>{t.address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-gadaa-gold flex-shrink-0" />
              <span>+251 11 470 9215 · 8181</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-gadaa-gold flex-shrink-0" />
              <span>info@busagonofa.gov.et</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Globe2 className="w-4 h-4 text-gadaa-gold flex-shrink-0" />
              <a href="#" className="hover:text-gadaa-gold transition-colors flex items-center gap-1">
                busagonofa.gov.et <ExternalLink className="w-3 h-3" />
              </a>
            </li>
          </ul>

          {/* Regulation 235 + Gadaa Color Identity */}
          <div className="mt-6 space-y-2">
            <div className="flex gap-1.5 items-center">
              <div className="h-5 w-4 rounded-sm bg-gadaa-green border border-white/20" />
              <div className="h-5 w-4 rounded-sm bg-gadaa-purple border border-white/20" />
              <span className="ml-1 text-xs text-slate-400">Reg. 235 Statutory Identity</span>
            </div>
            <div className="flex gap-1.5 items-center">
              <div className="h-5 w-3 rounded-sm bg-gadaa-black border border-slate-700" />
              <div className="h-5 w-3 rounded-sm bg-gadaa-red" />
              <div className="h-5 w-3 rounded-sm bg-white" />
              <span className="ml-1 text-xs text-slate-500 italic">Gadaa Heritage Colors</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="relative border-t border-white/10 px-6 py-4">
        <div className="max-w-screen-2xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400 mb-5">
          <span>
            © {new Date().getFullYear()} {t.siteTitle}. {t.allRightsReserved}
          </span>
          <span>{t.proclamationRef}</span>
        </div>
        <div className="flex flex-col md:flex-row items-center justify-center gap-2 md:gap-4 text-sm font-black border-t border-white/10 pt-5 pb-2 max-w-screen-2xl mx-auto">
          <span className="text-gadaa-gold uppercase tracking-widest text-xs mb-1 md:mb-0">System Developed By</span>
          <div className="flex flex-wrap items-center justify-center gap-2 md:gap-4 text-white">
            <span className="text-base text-emerald-300 bg-gadaa-green/20 px-3 py-1 rounded-lg border border-gadaa-green/40">
              Worku Fikadu
            </span>
            <span className="hidden md:inline text-slate-600">|</span>
            <a href="tel:+251934953593" className="hover:text-gadaa-gold transition-colors bg-white/5 px-3 py-1 rounded-lg">
              +251934953593
            </a>
            <span className="text-slate-600">/</span>
            <a href="tel:+251919639519" className="hover:text-gadaa-gold transition-colors bg-white/5 px-3 py-1 rounded-lg">
              +251919639519
            </a>
            <span className="hidden md:inline text-slate-600">|</span>
            <a
              href="mailto:workufikadu643@gmail.com"
              className="hover:text-gadaa-gold transition-colors text-gadaa-gold bg-gadaa-gold/10 px-3 py-1 rounded-lg border border-gadaa-gold/25"
            >
              workufikadu643@gmail.com
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
