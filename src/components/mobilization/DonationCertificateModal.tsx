import React from 'react';
import { MonetaryDonation } from '../../types';
import { getClusterById } from '../../data/clustersData';
import { Shield, Printer, X, Award, CheckCircle2, Smartphone, Clock, XCircle, QrCode } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAppState } from '../../context/AppStateContext';
import RealQRCode from '../common/RealQRCode';

interface CertificateProps {
  donation: MonetaryDonation;
  onClose: () => void;
}

const DonationCertificateModal: React.FC<CertificateProps> = ({ donation, onClose }) => {
  const { getLocalized, L } = useLanguage();
  const { openVerifyPortal } = useAppState();
  const cluster = getClusterById(donation.clusterId);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto print:p-0 print:bg-white">
      <div className="bg-white text-slate-900 rounded-3xl shadow-2xl border-4 border-gadaa-purple max-w-2xl w-full p-6 sm:p-8 relative print:border-none print:shadow-none print:max-w-none print:w-full">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 print:hidden transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="border-4 border-dashed border-gadaa-green/50 p-5 sm:p-6 rounded-2xl relative bg-gradient-to-b from-purple-50/40 via-white to-emerald-50/40">
          {/* Regulation 235 Green-Gold-Purple Statutory Strip */}
          <div className="h-2.5 w-full bg-reg235-ribbon rounded-full mb-5" />

          {/* Header (Trilingual per Regulation No. 235) */}
          <div className="text-center space-y-1 mb-5">
            <div className="w-16 h-16 mx-auto rounded-full bg-white border-2 border-gadaa-purple p-1 shadow-md mb-2">
              <img src="/logo.png" alt="Regulation 235 Emblem" className="w-full h-full object-cover rounded-full" />
            </div>
            <h4 className="text-xs font-black uppercase tracking-wider text-gadaa-green">
              BUUSAA GONOFAA OROMIYAA · ቡሳ ጎኖፋ ኦሮሚያ · BUSA GONOFA OROMIA
            </h4>
            <h5 className="text-[11px] font-bold text-gadaa-purple uppercase tracking-wide">
              Executive Office Finfinnee · {cluster.code} {getLocalized(cluster.name)}
            </h5>
            <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white px-4 py-1 rounded-full text-xs font-black mt-2 shadow">
              <Award className="w-3.5 h-3.5 text-gadaa-gold" />
              <span>WARAQAA RAGAA GUMAATAA / የጉማታ ደረሰኝ / OFFICIAL GUMAATA RECEIPT</span>
            </div>
          </div>

          {/* Trilingual Body */}
          <div className="text-center space-y-3 my-6">
            <p className="text-[11px] text-slate-500 uppercase tracking-widest font-bold">
              Uummata irraa · Uummataan · Uummataaf (Reg. No. 235/2015)
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-gadaa-green tracking-tight font-serif border-b-2 border-gadaa-purple/30 pb-2 inline-block px-6">
              {donation.isAnonymous ? 'Generous Anonymous Donor' : donation.donorName}
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 max-w-lg mx-auto leading-relaxed pt-1">
              <span className="block font-semibold text-gadaa-green">
                [OM] Gumaata ETB {donation.amountETB.toLocaleString()} karaa {donation.paymentGateway.replace('_', ' ')} ({cluster.shortName.om}) milkiin galmeeffameera.
              </span>
              <span className="block font-semibold text-gadaa-purple mt-1">
                [AM] ETB {donation.amountETB.toLocaleString()} የጉማታ ድጋፍ በ {donation.paymentGateway.replace('_', ' ')} ለ {cluster.shortName.am} ክላስተር ተመዝግቧል።
              </span>
              <span className="block text-slate-600 mt-1">
                [EN] Contributed <strong className="text-gadaa-green">ETB {donation.amountETB.toLocaleString()}</strong> ({donation.membershipTier?.replace('_', ' ') || 'Citizen'}) for <strong>{donation.campaignTitle}</strong>.
              </span>
            </p>
          </div>

          {/* SMS Digital Confirmation Box */}
          {donation.smsReceiptCode && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 text-xs text-emerald-900 flex items-center justify-center gap-2 mb-4">
              <Smartphone className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>
                <strong>SMS Receipt Sent ({donation.smsReceiptCode}):</strong> "Galatoomaa! Gumaatni keessan ETB {donation.amountETB.toLocaleString()} {cluster.shortName.om}f gaheera."
              </span>
            </div>
          )}

          {/* Metadata & Seals Grid */}
          <div className="grid grid-cols-3 gap-4 items-end border-t border-slate-200 pt-5 mt-5">
            <div className="text-left space-y-1">
              <div className="text-[10px] text-slate-400 font-mono">RECEIPT HASH:</div>
              <div className="font-mono text-xs font-bold text-slate-800">{donation.transactionHash.slice(0, 14)}...</div>
              {donation.targetAccount && (
                <div className="text-[10px] text-slate-600 font-mono font-bold">ACCT: {donation.targetAccount}</div>
              )}
              <div className="text-[10px] text-slate-400">ISSUED: {new Date(donation.timestamp).toLocaleDateString()}</div>
              {donation.status === 'settled' ? (
                <div className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-bold">
                  <CheckCircle2 className="w-3 h-3" /> {L('Kaffaltiin Mirkanaa’eera', 'Admin Confirmed Paid', 'አስተዳዳሪ ክፍያውን አረጋግጧል')}
                </div>
              ) : donation.status === 'failed' ? (
                <div className="inline-flex items-center gap-1 text-[11px] text-red-700 font-bold">
                  <XCircle className="w-3 h-3" /> {L('Hin Kaffalamne', 'Not Paid / Unverified', 'አልተከፈለም / ያልተረጋገጠ')}
                </div>
              ) : (
                <div className="inline-flex items-center gap-1 text-[11px] text-amber-700 font-bold">
                  <Clock className="w-3 h-3" /> {L('Mirkaneessa Admin Eegaa', 'Pending Admin Confirmation', 'የአስተዳዳሪ ማረጋገጫ በመጠባበቅ ላይ')}
                </div>
              )}
              {donation.confirmedBy && (
                <div className="text-[9px] text-slate-500 truncate">By: {donation.confirmedBy}</div>
              )}
            </div>

            <div className="text-center">
              <div className="w-20 h-20 mx-auto rounded-full border-4 border-gadaa-purple/70 flex flex-col items-center justify-center text-gadaa-purple p-1 rotate-[-6deg] mb-2">
                <Shield className="w-5 h-5 mb-0.5 text-gadaa-green" />
                <span className="text-[7px] font-black uppercase leading-tight">BUUSAA GONOFAA</span>
                <span className="text-[6px] uppercase font-bold text-slate-600">{cluster.code} HUB</span>
                <span className="text-[6px] font-mono font-bold text-gadaa-green">★ REG. 235 ★</span>
              </div>
              <RealQRCode
                value={`BG-CERT|${donation.id}|${donation.targetAccount || '1000309599164'}|ETB${donation.amountETB}|${donation.transactionHash.slice(0, 10)}`}
                size={68}
                darkColor="#4c1d95"
              />
            </div>

            <div className="text-right space-y-1">
              <div className="font-serif italic text-base sm:text-lg text-slate-800 border-b border-slate-300 pb-0.5 inline-block">
                Executive Office
              </div>
              <div className="text-[10px] font-bold text-slate-600 uppercase">Finfinnee HQ · {cluster.primaryHubs[0]}</div>
              <div className="text-[9px] text-slate-400">Labsii 244/2014 & Dambii 235</div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 mt-6 print:hidden">
          <button
            type="button"
            onClick={() => {
              onClose();
              openVerifyPortal(donation.smsReceiptCode || donation.transactionHash || donation.id);
            }}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-gadaa-purple text-gadaa-purple font-bold text-sm hover:bg-gadaa-purple/10 transition-colors"
          >
            <QrCode className="w-4 h-4" /> {L('QR Mirkaneessi', 'Verify QR', 'QR አረጋግጥ')}
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-sm hover:bg-slate-50 transition-colors"
          >
            {L('Cufi', 'Close', 'ዝጋ')}
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-md transition-opacity hover:opacity-90"
          >
            <Printer className="w-4 h-4" />
            {L('Waraqaa Ragaa Maxxansi (PDF)', 'Print / Save Multilingual PDF', 'ባለ 3 ቋንቋ ሰርተፊኬት አትም (PDF)')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DonationCertificateModal;
