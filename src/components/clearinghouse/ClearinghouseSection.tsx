import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { documentsData } from '../../data/documentsData';
import { vacanciesData } from '../../data/vacanciesData';
import { getClusterById } from '../../data/clustersData';
import { ClearinghouseDocument, Vacancy } from '../../types';
import {
  Search,
  Download,
  FileText,
  Scale,
  BarChart2,
  Newspaper,
  Globe,
  Briefcase,
  MapPin,
  Clock,
  Users,
  ChevronRight,
  X,
  ExternalLink,
  CheckCircle2,
  Send,
  Printer,
} from 'lucide-react';
import SitRepModal from './SitRepModal';

const CATEGORY_LABELS: Record<
  string,
  { om: string; en: string; am: string; icon: React.ElementType; color: string }
> = {
  proclamation: {
    om: 'Labsii',
    en: 'Proclamation',
    am: 'አዋጅ',
    icon: Scale,
    color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30',
  },
  regulation: {
    om: 'Dambii',
    en: 'Regulation',
    am: 'ደንብ',
    icon: FileText,
    color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30',
  },
  sitrep: {
    om: 'Gabaasa Haalaa (SitRep)',
    en: 'Situation Report',
    am: 'የሁኔታዎች ሪፖርት',
    icon: BarChart2,
    color: 'text-amber-600 bg-amber-100 dark:bg-amber-900/30',
  },
  risk_assessment: {
    om: 'Qajeelfama / SOP',
    en: 'Guideline / SOP',
    am: 'መመሪያ / SOP',
    icon: Globe,
    color: 'text-gadaa-green bg-gadaa-green/10',
  },
  press_release: {
    om: 'Ibsa Gaazexaa',
    en: 'Press Release',
    am: 'ጋዜጣዊ መግለጫ',
    icon: Newspaper,
    color: 'text-red-600 bg-red-100 dark:bg-red-900/30',
  },
};

const downloadSummaryFile = (doc: ClearinghouseDocument) => {
  const content = [
    `BUUSAA GONOFAA OROMIYAA — OFFICIAL CLEARINGHOUSE RECORD`,
    `==========================================================`,
    `Document No: ${doc.documentNumber}`,
    `Publish Date: ${doc.publishDate}`,
    `Author: ${doc.author}`,
    ``,
    `Title (EN): ${doc.title.en}`,
    `Title (OM): ${doc.title.om}`,
    `Title (AM): ${doc.title.am}`,
    ``,
    `Summary (EN): ${doc.summary.en}`,
    `Summary (OM): ${doc.summary.om}`,
    `Summary (AM): ${doc.summary.am}`,
    ``,
    `Proclamation 244/2014 · Regulation 235/2015 · Sept 2026 6-Cluster Reform`,
  ].join('\n');
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${doc.documentNumber.replace(/[^a-z0-9]/gi, '_')}.txt`;
  a.click();
  URL.revokeObjectURL(url);
};

const DocumentCard: React.FC<{ doc: ClearinghouseDocument }> = ({ doc }) => {
  const { getLocalized, L } = useLanguage();
  const cat = CATEGORY_LABELS[doc.category];
  const Icon = cat.icon;

  return (
    <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-gadaa-purple/50 hover:shadow-xl transition-all p-5 flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${cat.color}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${cat.color}`}>
              {L(cat.om, cat.en, cat.am)}
            </span>
            {doc.isOfficialGazette && (
              <span className="text-xs bg-gadaa-gold/20 text-gadaa-goldDark px-2 py-0.5 rounded-full font-bold">
                {L('Gaazexaa Ofisiyalaa', 'Official Gazette', 'ኦፊሴላዊ ጋዜጣ')}
              </span>
            )}
          </div>
          <h3 className="font-bold text-slate-800 dark:text-white text-sm leading-tight">{getLocalized(doc.title)}</h3>
        </div>
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed flex-1">{getLocalized(doc.summary)}</p>
      <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-700">
        <span className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          {doc.publishDate}
        </span>
        <span className="font-mono text-[11px]">{doc.documentNumber}</span>
      </div>
      <button
        onClick={() => downloadSummaryFile(doc)}
        className="flex items-center justify-center gap-2 w-full bg-gradient-to-r from-gadaa-green/15 to-gadaa-purple/15 hover:from-gadaa-green/25 hover:to-gadaa-purple/25 text-gadaa-green dark:text-emerald-300 py-2.5 rounded-xl font-bold text-xs transition-colors"
      >
        <Download className="w-4 h-4" /> {L('Gabaasa Buufadhu', 'Download Brief', 'አጭር መግለጫ አውርድ')} ({doc.fileSize})
      </button>
    </div>
  );
};

const VacancyModal: React.FC<{ vacancy: Vacancy; onClose: () => void }> = ({ vacancy, onClose }) => {
  const { getLocalized, L } = useLanguage();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', cover: '' });
  const cluster = getClusterById(vacancy.clusterId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto border border-gadaa-purple/30"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-slate-100 dark:border-slate-700 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                  vacancy.employmentType === 'Emergency Rapid Response'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-blue-100 text-blue-700'
                }`}
              >
                {vacancy.employmentType}
              </span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-gadaa-purple/10 text-gadaa-purple">
                {cluster.code} · {getLocalized(cluster.shortName)}
              </span>
            </div>
            <h2 className="font-black text-lg text-slate-900 dark:text-white leading-tight">
              {getLocalized(vacancy.title)}
            </h2>
            <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {vacancy.dutyStation}
              </span>
              <span className="flex items-center gap-1">
                <Users className="w-3.5 h-3.5" />
                {vacancy.positionsOpen} {L('bakka banaa', 'positions', 'ክፍት ቦታዎች')}
              </span>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-xl px-4 py-2.5 flex items-center gap-2 text-sm font-semibold text-red-700 dark:text-red-400">
            <Clock className="w-4 h-4" />
            {L('Guyyaa Xumuraa Iyyannoo:', 'Application Deadline:', 'የማመልከቻ ማብቂያ ቀን:')} {vacancy.deadline}
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {getLocalized(vacancy.description)}
          </p>

          <div>
            <h4 className="font-bold text-sm text-slate-700 dark:text-slate-300 mb-2">
              {L('Ulaagaalee Barbaachisan', 'Requirements', 'መስፈርቶች')}
            </h4>
            <ul className="space-y-1.5">
              {vacancy.requirements.map((req, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <CheckCircle2 className="w-4 h-4 text-gadaa-green mt-0.5 flex-shrink-0" />
                  {req}
                </li>
              ))}
            </ul>
          </div>

          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-3 border-t border-slate-100 dark:border-slate-700 pt-4">
              <h4 className="font-bold text-sm text-slate-700 dark:text-slate-300">
                {L('Iyyannoo Galchi', 'Submit Application', 'ማመልከቻ አስገባ')}
              </h4>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder={L('Maqaa Guutuu *', 'Full Name *', 'ሙሉ ስም *')}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder={L('Teessoo Imeelii *', 'Email Address *', 'ኢሜይል *')}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
                <input
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder={L('Lakk. Bilbilaa *', 'Phone Number *', 'ስልክ ቁጥር *')}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
              </div>
              <textarea
                required
                value={form.cover}
                onChange={(e) => setForm({ ...form, cover: e.target.value })}
                placeholder={L('Xalayaa Iyyannoo...', 'Cover Letter / Motivation Statement...', 'የማመልከቻ ደብዳቤ...')}
                rows={4}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm resize-none"
              />
              <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-50 dark:bg-slate-700/50 rounded-xl px-3 py-2">
                <ExternalLink className="w-3.5 h-3.5" />
                {L('CV kee imeelii kanaan ergi:', 'Attach CV via email to:', 'ሲቪዎን በኢሜይል ይላኩ:')}{' '}
                <span className="font-semibold text-gadaa-green">careers@busagonofa.gov.et</span>
              </div>
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" /> {L('Iyyannoo Ergi', 'Submit Application', 'ማመልከቻ ላክ')}
              </button>
            </form>
          ) : (
            <div className="text-center bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-6">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
              <h3 className="font-black text-lg text-slate-900 dark:text-white mb-1">
                {L('Iyyannoon Ergameera!', 'Application Submitted!', 'ማመልከቻው ተልኳል!')}
              </h3>
              <p className="text-sm text-slate-500">
                {L(
                  `Galatoomi, ${form.name}. Waajjirri Qabeenya Namaa Finfinnee guyyoota hojii 5–7 keessatti si quunnama.`,
                  `Thank you, ${form.name}. The Finfinnee HR & Cluster Directorate will contact you within 5–7 business days.`,
                  `እናመሰግናለን ${form.name}። የፊንፊኔ የሰው ሀብት እና ክላስተር ዳይሬክቶሬት በ5–7 የስራ ቀናት ውስጥ ያገኝዎታል።`
                )}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface ClearinghouseProps {
  initialView?: 'documents' | 'careers';
}

const ClearinghouseSection: React.FC<ClearinghouseProps> = ({ initialView = 'documents' }) => {
  const { t, getLocalized, L } = useLanguage();
  const [view, setView] = useState<'documents' | 'careers'>(initialView);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<string>('all');
  const [selectedVacancy, setSelectedVacancy] = useState<Vacancy | null>(null);
  const [showSitRep, setShowSitRep] = useState(false);

  useEffect(() => {
    setView(initialView);
  }, [initialView]);

  const filteredDocs = documentsData.filter((d) => {
    const title = getLocalized(d.title).toLowerCase();
    const matchSearch =
      title.includes(search.toLowerCase()) || d.documentNumber.toLowerCase().includes(search.toLowerCase());
    const matchCat = catFilter === 'all' || d.category === catFilter;
    return matchSearch && matchCat;
  });

  return (
    <section className="py-12 px-4 sm:px-6 max-w-screen-2xl mx-auto space-y-8">
      {/* Decorated Header Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-oromia-hero text-white p-6 sm:p-8 shadow-xl border border-white/10 text-center">
        <div className="absolute inset-0 bg-oromo-weave opacity-50 pointer-events-none" />
        <div className="relative max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-3.5 py-1 rounded-full text-xs font-bold text-gadaa-gold mb-3">
            {L(
              'Kuusaa Seeraa Caffee Oromiyaa · Gurmaa’insa 2026',
              'Caffee Oromiyaa Legal Repository · Sept 2026 Reform',
              'የጨፌ ኦሮሚያ የህጎች ማከማቻ · የ2026 ማሻሻያ'
            )}
          </div>
          <h2 className="text-2xl sm:text-3xl font-black mb-2">
            {view === 'documents' ? t.clearinghouse?.title : t.careers?.title}
          </h2>
          <p className="text-green-100/90 text-sm">
            {view === 'documents' ? t.clearinghouse?.subtitle : t.careers?.subtitle}
          </p>
        </div>
      </div>

      {/* View toggle & SitRep action */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <div className="flex bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-1 gap-1 shadow-sm">
          <button
            onClick={() => setView('documents')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-bold text-sm transition-all ${
              view === 'documents'
                ? 'bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white shadow'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <FileText className="w-4 h-4" /> {L('Galmee & Seera', 'Documents & Law', 'ሰነዶች እና ህጎች')}
          </button>
          <button
            onClick={() => setView('careers')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-bold text-sm transition-all ${
              view === 'careers'
                ? 'bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white shadow'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <Briefcase className="w-4 h-4" /> {L('Beeksisa Hojii', 'Careers & Vacancies', 'ክፍት የስራ ቦታዎች')}
          </button>
        </div>

        <button
          onClick={() => setShowSitRep(true)}
          className="flex items-center gap-2 bg-gadaa-gold hover:bg-amber-400 text-gadaa-black px-4 py-2.5 rounded-xl font-bold text-sm shadow transition-all hover:scale-105 active:scale-95"
        >
          <Printer className="w-4 h-4" />
          <span>{L('Gabaasa SitRep (PDF)', '6-Cluster SitRep Digest (PDF)', 'የ6ቱ ክላስተሮች SitRep ሪፖርት (PDF)')}</span>
        </button>
      </div>

      {showSitRep && <SitRepModal onClose={() => setShowSitRep(false)} />}

      {view === 'documents' && (
        <>
          <div className="flex flex-col sm:flex-row gap-3 max-w-3xl mx-auto">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder={t.clearinghouse?.searchPlaceholder}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            >
              <option value="all">{t.clearinghouse?.categoryFilter || 'All Categories'}</option>
              {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {L(v.om, v.en, v.am)}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-gradient-to-r from-gadaa-greenDark via-gadaa-green to-gadaa-purpleDark rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-4 max-w-4xl mx-auto shadow-xl text-white">
            <div className="w-14 h-14 bg-white/15 rounded-xl flex items-center justify-center flex-shrink-0">
              <Scale className="w-7 h-7 text-gadaa-gold" />
            </div>
            <div className="flex-1 text-center sm:text-left">
              <div className="text-gadaa-gold font-bold text-xs mb-1">
                {L('LABSIIWWAN BU’UURAA · 2022–2026', 'FOUNDATIONAL LEGAL ACTS · 2022–2026', 'መስራች ህጎች እና አዋጆች · 2022–2026')}
              </div>
              <div className="font-black text-base leading-tight">{t.clearinghouse?.proclamationHighlight}</div>
              <div className="text-green-200 text-xs mt-0.5">
                {L(
                  'Caffee Oromiyaa · Dambii 235/2015 · Gurmaa’insa Kilaastaroota 6 (2026)',
                  'Caffee Oromiyaa · Regulation 235/2015 · September 2026 6-Cluster Restructuring Act',
                  'ጨፌ ኦሮሚያ · ደንብ 235/2015 · የ2026 ባለ 6 ክላስተር አዋጅ'
                )}
              </div>
            </div>
            <button
              onClick={() => downloadSummaryFile(documentsData[0])}
              className="flex items-center gap-2 bg-gadaa-gold hover:bg-amber-400 text-gadaa-black px-4 py-2.5 rounded-xl font-bold text-sm flex-shrink-0"
            >
              <Download className="w-4 h-4" /> {L('Labsii Buufadhu', 'Download Act', 'አዋጁን አውርድ')}
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-6xl mx-auto">
            {filteredDocs.map((doc) => (
              <DocumentCard key={doc.id} doc={doc} />
            ))}
          </div>
        </>
      )}

      {view === 'careers' && (
        <div className="max-w-4xl mx-auto space-y-4">
          {vacanciesData.map((vacancy) => {
            const cl = getClusterById(vacancy.clusterId);
            return (
              <div
                key={vacancy.id}
                className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-gadaa-purple/50 hover:shadow-lg transition-all p-5"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gadaa-purple/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Briefcase className="w-6 h-6 text-gadaa-purple" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap mb-2">
                          <span
                            className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                              vacancy.employmentType === 'Emergency Rapid Response'
                                ? 'bg-red-100 text-red-700'
                                : vacancy.employmentType === 'Contract'
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-blue-100 text-blue-700'
                            }`}
                          >
                            {vacancy.employmentType}
                          </span>
                          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-gadaa-purple/10 text-gadaa-purple dark:text-regPurple-300">
                            {cl.code} · {getLocalized(cl.shortName)}
                          </span>
                        </div>
                        <h3 className="font-black text-slate-800 dark:text-white leading-tight">
                          {getLocalized(vacancy.title)}
                        </h3>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-xs text-slate-500">
                          {L('Bakka Banaa', 'Positions Open', 'ክፍት ቦታዎች')}
                        </div>
                        <div className="font-black text-2xl text-gadaa-green">{vacancy.positionsOpen}</div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-2">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {vacancy.dutyStation}
                      </span>
                      <span className="flex items-center gap-1">
                        <Briefcase className="w-3.5 h-3.5" />
                        {vacancy.department}
                      </span>
                      <span className="flex items-center gap-1 text-red-600 font-semibold">
                        <Clock className="w-3.5 h-3.5" />
                        {L('Xumura:', 'Deadline:', 'ማብቂያ:')} {vacancy.deadline}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-end mt-4">
                  <button
                    onClick={() => setSelectedVacancy(vacancy)}
                    className="flex items-center gap-2 bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:opacity-90"
                  >
                    {t.careers?.applyNow} <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedVacancy && <VacancyModal vacancy={selectedVacancy} onClose={() => setSelectedVacancy(null)} />}
    </section>
  );
};

export default ClearinghouseSection;
