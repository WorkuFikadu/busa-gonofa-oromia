import React from 'react';
import { zonesData } from '../../data/zonesData';
import { clustersData, getClusterById } from '../../data/clustersData';
import { Printer, X, FileText, AlertTriangle, Shield, Truck, Package, Users } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAppState } from '../../context/AppStateContext';

interface SitRepProps {
  onClose: () => void;
}

const SitRepModal: React.FC<SitRepProps> = ({ onClose }) => {
  const { getLocalized, L } = useLanguage();
  const { incidents, monetaryDonations, warehouseHubs, distributions, beneficiaries } = useAppState();
  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const totalAtRisk = zonesData.reduce((acc, z) => acc + z.populationAtRisk, 0);
  const totalConvoys = zonesData.reduce((acc, z) => acc + z.activeDispatches, 0);
  const criticalZones = zonesData.filter((z) => z.riskLevel === 'critical' || z.riskLevel === 'severe');
  const livePaidETB = monetaryDonations
    .filter((d) => d.status === 'settled')
    .reduce((sum, d) => sum + d.amountETB, 0);
  const totalLiveGrainQtl = warehouseHubs.reduce((sum, h) => sum + h.grainStockQtl, 0);
  const activeFieldIncidents = incidents.filter((i) => i.status !== 'resolved').length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto print:p-0 print:bg-white">
      <div className="bg-white text-slate-900 rounded-3xl shadow-2xl border-4 border-gadaa-purple/50 max-w-3xl w-full p-6 sm:p-8 relative print:border-none print:shadow-none print:max-w-none print:w-full">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 print:hidden"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-5">
          <div className="h-2 w-full bg-reg235-ribbon rounded-full" />

          {/* Header */}
          <div className="flex items-start justify-between border-b-2 border-gadaa-green pb-4 gap-3 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-white border-2 border-gadaa-purple p-1 shadow-sm">
                <img src="/logo.png" alt="Logo" className="w-full h-full object-cover rounded-full" />
              </div>
              <div>
                <h2 className="font-black text-lg text-gadaa-green leading-tight">
                  BUUSAA GONOFAA OROMIYAA · ቡሳ ጎኖፋ ኦሮሚያ
                </h2>
                <h3 className="text-xs text-gadaa-purple font-bold uppercase">
                  {L(
                    'Waajjira Muummee Finfinnee · Kilaastaroota Bulchiinsaa 6 (Reform 2026)',
                    'Finfinnee Executive Office · 6 Administrative Clusters (Sept 2026 Reform)',
                    'ፊንፊኔ ዋና ጽ/ቤት · 6 የአስተዳደር ክላስተሮች (የ2026 ማሻሻያ)'
                  )}
                </h3>
                <div className="text-[11px] text-slate-500">
                  {L(
                    'Labsii 244/2014 · Dambii 235/2015 · "Uummata irraa, uummataan, uummataaf"',
                    'Proclamation No. 244/2014 · Regulation No. 235/2015 · "Uummata irraa, uummataan, uummataaf"',
                    'አዋጅ 244/2014 · ደንብ 235/2015 · "ኡመታ ኢራ፣ ኡመታን፣ ኡመታፍ"'
                  )}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="inline-block bg-gradient-to-r from-gadaa-red to-gadaa-purple text-white text-xs font-black px-2.5 py-1 rounded">
                SITREP #2026-48
              </div>
              <div className="text-xs font-bold text-slate-700 mt-1">
                {L('GUYYAA:', 'DATE:', 'ቀን:')} {currentDate}
              </div>
              <div className="text-[10px] text-slate-500">
                {L('GABAASA TORBANII KILAASTAROOTA 6', '6-CLUSTER WEEKLY DIGEST', 'የ6ቱ ክላስተሮች ሳምንታዊ ሪፖርት')}
              </div>
            </div>
          </div>

          {/* Key Executive Metrics (Live Portal State) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <Users className="w-5 h-5 mx-auto text-blue-600 mb-1" />
              <div className="text-xl font-black text-slate-900">{(totalAtRisk / 1000000).toFixed(2)}M</div>
              <div className="text-[11px] text-slate-500 font-medium">
                {L(`Balaaf Saaxilamaa · Maatii ${beneficiaries.length}`, `At Risk · ${beneficiaries.length} HH Verified`, `ተጋላጭ · ${beneficiaries.length} ቤተሰቦች`)}
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <AlertTriangle className="w-5 h-5 mx-auto text-red-600 mb-1" />
              <div className="text-xl font-black text-red-600">
                {activeFieldIncidents} {L('Iyyannoo Live', 'Live Tickets', 'ቀጥታ ቲኬቶች')}
              </div>
              <div className="text-[11px] text-slate-500 font-medium">
                {criticalZones.length} {L('Godinaalee Balaa Olaanaa', 'Critical/Severe Zones', 'አስቸኳይ/ከፍተኛ ዞኖች')}
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <Truck className="w-5 h-5 mx-auto text-gadaa-green mb-1" />
              <div className="text-xl font-black text-slate-900">
                {totalConvoys} {L('Konvooyii', 'Convoys', 'ኮንቮዮች')}
              </div>
              <div className="text-[11px] text-slate-500 font-medium">
                {distributions.length} {L('Nagahee Raabsaa', 'Last-Mile Receipts', 'የስርጭት ደረሰኞች')}
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <Package className="w-5 h-5 mx-auto text-gadaa-purple mb-1" />
              <div className="text-xl font-black text-slate-900">{(totalLiveGrainQtl / 1000000).toFixed(2)}M Qtl</div>
              <div className="text-[11px] text-slate-500 font-medium">
                ETB {(livePaidETB / 1000000).toFixed(2)}M {L('Mirkanaa’e', 'Confirmed', 'የተረጋገጠ')}
              </div>
            </div>
          </div>

          {/* 6-Cluster Summary */}
          <div className="space-y-2">
            <h4 className="font-bold text-xs uppercase tracking-wider text-gadaa-purple flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-gadaa-green" />{' '}
              {L(
                '1. Haala Kilaastaroota 6 & Kuusaa Midhaanii Live',
                '1. 6-Cluster Executive Situation & Live Reserves',
                '1. የ6ቱ ክላስተሮች ወቅታዊ ሁኔታ እና የቀጥታ ክምችት'
              )}
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
              {clustersData.map((c) => {
                const liveHub = warehouseHubs.find((h) => h.clusterId === c.id);
                const liveQtl = liveHub ? liveHub.grainStockQtl : c.grainReserveQtl;
                const liveInc = incidents.filter((i) => i.clusterId === c.id && i.status !== 'resolved').length;
                return (
                  <div key={c.id} className="bg-slate-50 border border-slate-200 rounded-lg p-2">
                    <div className="font-black text-gadaa-green">
                      {c.code} · {getLocalized(c.shortName)}
                    </div>
                    <div className="text-slate-600">{L('Wiirtuu:', 'Hubs:', 'ማዕከላት:')} {c.primaryHubs.join(' & ')}</div>
                    <div className="text-gadaa-purple font-bold">
                      {(liveQtl / 1000).toFixed(0)}K Qtl · {liveInc} {L('banaa', 'open', 'ክፍት')} · {c.activeDispatches} {L('konvooyii', 'convoys', 'ኮንቮይ')}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Critical Legacy Zones Matrix (Dual-Tagged) */}
          <div className="space-y-2">
            <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-red-600" />{' '}
              {L(
                '2. Godinoota Balaa Olaanaa (Kilaastara + legacy_zone_id)',
                '2. High-Priority Hotspots (Dual-Tagged Cluster + legacy_zone_id)',
                '2. ከፍተኛ ትኩረት የሚሹ አካባቢዎች (ክላስተር + legacy_zone_id)'
              )}
            </h4>
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-2">{L('Kilaastara', 'Cluster', 'ክላስተር')}</th>
                    <th className="p-2">{L('Godina Duraanii', 'Legacy Zone', 'ነባር ዞን')} (<code className="font-mono text-gadaa-purple">legacy_zone_id</code>)</th>
                    <th className="p-2">{L('Gosa Balaa', 'Hazard', 'አደጋ')}</th>
                    <th className="p-2">{L('Sadarkaa', 'Severity', 'ደረጃ')}</th>
                    <th className="p-2">{L('Balaaf Saaxilamaa', 'At Risk', 'ተጋላጭ')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {criticalZones.map((z) => {
                    const cl = getClusterById(z.clusterId);
                    return (
                      <tr key={z.id} className="hover:bg-slate-50">
                        <td className="p-2 font-bold text-gadaa-purple">{cl.code}</td>
                        <td className="p-2 font-bold text-slate-800">
                          {getLocalized(z.name)} <code className="text-[10px] text-slate-400">({z.legacy_zone_id})</code>
                        </td>
                        <td className="p-2 capitalize">{z.primaryRisk.replace('_', ' ')}</td>
                        <td className="p-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              z.riskLevel === 'critical' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                            }`}
                          >
                            {z.riskLevel.toUpperCase()}
                          </span>
                        </td>
                        <td className="p-2 font-mono font-bold">{z.populationAtRisk.toLocaleString()}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4 flex items-center justify-between text-xs text-slate-500">
            <div>
              <div>{L('Sanada Ofisiyalaa Buusaa Gonofaa Oromiyaa', 'Official Document of Busa Gonofaa Oromia', 'የቡሳ ጎኖፋ ኦሮሚያ ኦፊሴላዊ ሰነድ')}</div>
              <div className="text-[10px]">{L('Bilbila Bilisaa *8181# · Waajjira Finfinnee', 'Toll-Free *8181# · Finfinnee Executive Office', 'ነጻ መስመር *8181# · ፊንፊኔ ዋና ጽ/ቤት')}</div>
            </div>
            <div className="text-right">
              <div className="font-bold text-slate-800">{L('Mana Maree Gaaddisaa Mirkanaa’e', 'Gaaddisa Council Verified', 'በጋዲሳ ምክር ቤት የተረጋገጠ')}</div>
              <div className="text-[10px]">{L('Labsii 244/2014 & Dambii 235/2015', 'Proclamation 244/2014 & Reg. 235/2015', 'አዋጅ 244/2014 እና ደንብ 235/2015')}</div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 mt-6 print:hidden">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-sm hover:bg-slate-50"
          >
            {L('Cufi', 'Close', 'ዝጋ')}
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-md"
          >
            <Printer className="w-4 h-4" />
            {L('Gabaasa SitRep Maxxansi (PDF)', 'Print / Save SitRep PDF', 'SitRep ሪፖርት አትም / አስቀምጥ (PDF)')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SitRepModal;
