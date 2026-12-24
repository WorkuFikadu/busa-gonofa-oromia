import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAppState } from '../../context/AppStateContext';
import { clustersData } from '../../data/clustersData';
import {
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  Shield,
  Globe2,
  Compass,
  Building2,
  ArrowUp,
  ChevronRight,
  Briefcase,
} from 'lucide-react';

const Footer: React.FC = () => {
  const { t, getLocalized, L } = useLanguage();
  const { setActiveTab, setSelectedClusterFilter, openVerifyPortal } = useAppState();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-gradient-to-b from-[#051a10] via-[#08101e] to-[#120626] text-slate-300 mt-16 relative overflow-hidden border-t border-white/10">
      {/* Regulation No. 235 Statutory Accent Strip */}
      <div className="h-1.5 w-full bg-reg235-ribbon" />
      <div className="absolute inset-0 bg-oromo-weave opacity-20 pointer-events-none" />
      <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-gadaa-green/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-gadaa-purple/15 blur-3xl pointer-events-none" />

      <div className="relative max-w-screen-2xl mx-auto px-6 pt-14 pb-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
        {/* Brand & Institutional Mandate Column */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3.5 mb-5">
              <div className="w-14 h-14 rounded-full bg-white border-2 border-gadaa-gold flex items-center justify-center overflow-hidden shadow-lg shadow-gadaa-gold/15 flex-shrink-0">
                <img src="/logo.png" alt="Busa Gonofaa Regulation 235 Emblem" className="w-full h-full object-cover" />
              </div>
              <div>
                <div className="font-black text-white text-xl tracking-tight leading-tight">{t.siteTitle}</div>
                <div className="text-xs text-gadaa-gold font-semibold tracking-wide mt-0.5">{t.siteSubtitle}</div>
              </div>
            </div>

            <p className="text-sm text-slate-300/90 leading-relaxed mb-4 max-w-lg">{t.footerAbout}</p>

            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-white/[0.06] to-gadaa-purple/15 border border-gadaa-purple/35 rounded-xl px-4 py-2.5 text-xs text-purple-100 font-semibold italic mb-4 shadow-inner">
              <span className="w-1.5 h-1.5 rounded-full bg-gadaa-gold flex-shrink-0" />
              <span>"{t.motto}"</span>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Shield className="w-4 h-4 text-gadaa-gold flex-shrink-0" />
              <span>{t.proclamationBadge}</span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="tel:8181"
              className="inline-flex items-center gap-2.5 bg-gradient-to-r from-gadaa-red to-red-700 hover:from-red-600 hover:to-red-800 text-white px-5 py-2.5 rounded-full font-bold text-sm transition-all duration-200 shadow-lg shadow-red-950/40 hover:-translate-y-0.5"
            >
              <Phone className="w-4 h-4 animate-pulse" />
              <span>
                {t.emergencyHotline}: {t.tollFree}
              </span>
            </a>
          </div>
        </div>

        {/* 6 Clusters & Quick Links */}
        <div className="lg:col-span-4">
          <h4 className="font-bold text-white mb-4 text-xs uppercase tracking-widest flex items-center gap-2">
            <Compass className="w-4 h-4 text-gadaa-gold" />
            <span>{L('Kilaastaroota 6 & Poortaalii', '6 Clusters & Portal', '6ቱ ክላስተሮች እና ፖርታል')}</span>
          </h4>

          <ul className="space-y-1.5 mb-6">
            {clustersData.map((c) => (
              <li key={c.id}>
                <button
                  onClick={() => {
                    setSelectedClusterFilter(c.id);
                    setActiveTab('early-warning');
                    scrollToTop();
                  }}
                  className="group flex items-center justify-between w-full text-left text-xs text-slate-300 hover:text-white hover:bg-white/[0.06] rounded-lg px-2.5 py-1.5 transition-all duration-150"
                >
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-gadaa-greenLight group-hover:bg-gadaa-gold transition-colors" />
                    <span className="font-semibold">{getLocalized(c.shortName)}</span>
                  </span>
                  <span className="text-[11px] text-slate-400 group-hover:text-slate-300 flex items-center gap-1">
                    {c.primaryHubs.join(' · ')}
                    <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all text-gadaa-gold" />
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <h5 className="font-bold text-white mb-3 text-xs uppercase tracking-widest">{t.footerLinks}</h5>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
            {[
              { key: 'governance', label: t.nav?.governance || '2026 Structure' },
              { key: 'asset-map', label: t.nav?.assetMap },
              { key: 'mobilization', label: t.nav?.mobilization },
              { key: 'beneficiaries', label: t.nav?.beneficiaries || 'Beneficiaries' },
              { key: 'clearinghouse', label: t.nav?.clearinghouse },
              { key: 'crisis-center', label: t.nav?.crisisCenter },
            ].map((item) => (
              <button
                key={item.key}
                onClick={() => {
                  setActiveTab(item.key);
                  scrollToTop();
                }}
                className="text-left text-slate-300 hover:text-gadaa-gold transition-colors py-0.5"
              >
                {item.label}
              </button>
            ))}
            <button
              onClick={() => openVerifyPortal('')}
              className="text-left text-emerald-300 hover:text-gadaa-gold font-semibold transition-colors py-0.5 col-span-2"
            >
              {L('QR / Nagahee Mirkaneessi →', 'Verify QR / Receipt →', 'QR / ደረሰኝ አረጋግጥ →')}
            </button>
          </div>
        </div>

        {/* Executive Contact & Statutory Identity */}
        <div className="lg:col-span-3">
          <div className="h-full rounded-2xl bg-white/[0.03] border border-white/10 p-5 backdrop-blur-sm flex flex-col justify-between">
            <div>
              <h4 className="font-bold text-white mb-4 text-xs uppercase tracking-widest flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gadaa-gold" />
                <span>{t.footerContact}</span>
              </h4>
              <ul className="space-y-3 text-sm text-slate-300">
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-gadaa-gold mt-0.5 flex-shrink-0" />
                  <span className="text-xs leading-relaxed">{t.address}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-gadaa-gold flex-shrink-0" />
                  <a href="tel:+251114709215" className="text-xs hover:text-gadaa-gold transition-colors">
                    +251 11 470 9215 · 8181
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-gadaa-gold flex-shrink-0" />
                  <a href="mailto:info@busagonofa.gov.et" className="text-xs hover:text-gadaa-gold transition-colors">
                    info@busagonofa.gov.et
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Globe2 className="w-4 h-4 text-gadaa-gold flex-shrink-0" />
                  <a
                    href="https://busagonofa.gov.et"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs hover:text-gadaa-gold transition-colors inline-flex items-center gap-1"
                  >
                    busagonofa.gov.et <ExternalLink className="w-3 h-3" />
                  </a>
                </li>
              </ul>
            </div>

            {/* Regulation 235 + Gadaa Color Identity */}
            <div className="mt-6 pt-4 border-t border-white/10 space-y-2">
              <div className="flex gap-1.5 items-center">
                <div className="h-4 w-3.5 rounded-sm bg-gadaa-green border border-white/20" />
                <div className="h-4 w-3.5 rounded-sm bg-gadaa-purple border border-white/20" />
                <span className="ml-1 text-[11px] text-slate-300 font-medium">
                  {L('Eenyummaa Seeraa Dambii 235', 'Reg. 235 Statutory Identity', 'የደንብ 235 ህጋዊ መለያ')}
                </span>
              </div>
              <div className="flex gap-1.5 items-center">
                <div className="h-4 w-2.5 rounded-sm bg-gadaa-black border border-slate-600" />
                <div className="h-4 w-2.5 rounded-sm bg-gadaa-red" />
                <div className="h-4 w-2.5 rounded-sm bg-white" />
                <span className="ml-1 text-[11px] text-slate-400 italic">
                  {L('Halluu Duudhaa Gadaa', 'Gadaa Heritage Colors', 'የገዳ ቅርስ ቀለማት')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar & Developer Attribution */}
      <div className="relative border-t border-white/10 bg-black/25 px-6 py-5">
        <div className="max-w-screen-2xl mx-auto space-y-4">
          {/* Copyright & Proclamation Row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
            <span>
              © {new Date().getFullYear()} {t.siteTitle}. {t.allRightsReserved}.
            </span>
            <div className="flex items-center gap-3">
              <span className="text-center sm:text-right">{t.proclamationRef}</span>
              <button
                onClick={scrollToTop}
                aria-label="Scroll to top"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/5 hover:bg-gadaa-gold/20 border border-white/10 hover:border-gadaa-gold/40 text-slate-300 hover:text-gadaa-gold transition-all"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Goldman Tech Solution PLC Attribution Card */}
          <div className="rounded-2xl bg-gradient-to-r from-emerald-950/60 via-slate-900/80 to-purple-950/60 border border-white/10 px-4 py-3.5 shadow-xl backdrop-blur-md">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-3">
              {/* Company Attribution */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-gadaa-gold">
                  <Building2 className="w-3.5 h-3.5" />
                  {L('Sirna Kan Hojete', 'System Developed By', 'ሲስተሙን የገነባው')}
                </span>
                <span className="text-sm sm:text-base font-extrabold tracking-tight text-emerald-300 bg-gadaa-green/20 px-3.5 py-1 rounded-xl border border-gadaa-green/45 shadow-sm">
                  Goldman Tech Solution PLC
                </span>
              </div>

              {/* Portfolio & Direct Contact Links */}
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-semibold">
                <a
                  href="https://my-portfolio-psi-indol-75.vercel.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  title="https://my-portfolio-psi-indol-75.vercel.app"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-gadaa-purple/40 to-indigo-600/35 hover:from-gadaa-purple/65 hover:to-indigo-600/60 text-white border border-purple-400/35 hover:border-purple-300/60 transition-all duration-200 shadow-sm hover:-translate-y-0.5"
                >
                  <Briefcase className="w-3.5 h-3.5 text-gadaa-gold" />
                  <span>{L('Poortifooliyoo', 'Portfolio', 'ፖርትፎሊዮ')}</span>
                  <span className="hidden xl:inline text-purple-200/80 font-normal">
                    · my-portfolio-psi-indol-75.vercel.app
                  </span>
                  <ExternalLink className="w-3 h-3 text-purple-200" />
                </a>

                <a
                  href="tel:+251934953593"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/15 text-slate-100 hover:text-gadaa-gold border border-white/10 transition-colors"
                >
                  <Phone className="w-3 h-3 text-emerald-400" />
                  <span>+251 934 953 593</span>
                </a>

                <a
                  href="tel:+251919639519"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/15 text-slate-100 hover:text-gadaa-gold border border-white/10 transition-colors"
                >
                  <Phone className="w-3 h-3 text-emerald-400" />
                  <span>+251 919 639 519</span>
                </a>

                <a
                  href="mailto:workufikadu643@gmail.com"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gadaa-gold/10 hover:bg-gadaa-gold/20 text-gadaa-gold border border-gadaa-gold/30 hover:border-gadaa-gold/60 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>workufikadu643@gmail.com</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
