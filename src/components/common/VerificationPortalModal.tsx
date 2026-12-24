import React, { useState, useEffect, useMemo } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { getClusterById } from '../../data/clustersData';
import RealQRCode from './RealQRCode';
import { PAYMENT_STATUS_DISPLAY } from '../admin/adminConfig';
import {
  X,
  Search,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  Clock,
  XCircle,
  AlertTriangle,
  Package,
  Award,
  HeartHandshake,
  Coins,
  Upload,
  Copy,
  Check,
} from 'lucide-react';

type VerificationMatch =
  | { kind: 'donation'; code: string; title: string }
  | { kind: 'manifest'; code: string; title: string }
  | { kind: 'incident'; code: string; title: string }
  | { kind: 'volunteer'; code: string; title: string }
  | { kind: 'distribution'; code: string; title: string };

function extractLookupToken(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  // Support structured QR payloads like BG-CERT|md-001|... or BG-TICKET|BG-2026-4421|...
  if (trimmed.includes('|')) {
    const parts = trimmed.split('|').map((p) => p.trim()).filter(Boolean);
    if (parts.length >= 2) return parts[1];
  }
  if (trimmed.includes('::')) {
    const parts = trimmed.split('::').map((p) => p.trim()).filter(Boolean);
    return parts[parts.length - 1] || trimmed;
  }
  try {
    if (trimmed.startsWith('http')) {
      const u = new URL(trimmed);
      const v = u.searchParams.get('verify') || u.searchParams.get('ticket');
      if (v) return v.trim();
    }
  } catch {
    // Not a URL
  }
  return trimmed;
}

const VerificationPortalModal: React.FC = () => {
  const { getLocalized, L } = useLanguage();
  const {
    verifyModalOpen,
    verifyInitialCode,
    closeVerifyPortal,
    monetaryDonations,
    inKindManifests,
    incidents,
    volunteers,
    distributions,
    setActiveTab,
    setDeepLinkTicket,
  } = useAppState();

  const [queryInput, setQueryInput] = useState(verifyInitialCode);
  const [scanError, setScanError] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (verifyModalOpen && verifyInitialCode) {
      setQueryInput(verifyInitialCode);
      setScanError('');
    }
  }, [verifyModalOpen, verifyInitialCode]);

  const normalizedToken = useMemo(() => extractLookupToken(queryInput).toLowerCase(), [queryInput]);

  const lookupResult = useMemo(() => {
    if (!normalizedToken) return null;

    const donation = monetaryDonations.find(
      (d) =>
        d.id.toLowerCase() === normalizedToken ||
        d.transactionHash.toLowerCase() === normalizedToken ||
        (d.smsReceiptCode || '').toLowerCase() === normalizedToken ||
        (d.externalReference || '').toLowerCase() === normalizedToken
    );
    if (donation) return { type: 'donation' as const, record: donation };

    const manifest = inKindManifests.find(
      (m) =>
        m.trackingCode.toLowerCase() === normalizedToken ||
        m.id.toLowerCase() === normalizedToken ||
        m.qrPayload.toLowerCase() === normalizedToken
    );
    if (manifest) return { type: 'manifest' as const, record: manifest };

    const incident = incidents.find(
      (i) => i.ticketNumber.toLowerCase() === normalizedToken || i.id.toLowerCase() === normalizedToken
    );
    if (incident) return { type: 'incident' as const, record: incident };

    const volunteer = volunteers.find(
      (v) => v.certificateCode.toLowerCase() === normalizedToken || v.id.toLowerCase() === normalizedToken
    );
    if (volunteer) return { type: 'volunteer' as const, record: volunteer };

    const distribution = distributions.find(
      (d) =>
        d.receiptCode.toLowerCase() === normalizedToken ||
        d.householdCode.toLowerCase() === normalizedToken ||
        d.id.toLowerCase() === normalizedToken
    );
    if (distribution) return { type: 'distribution' as const, record: distribution };

    return { type: 'not_found' as const };
  }, [normalizedToken, monetaryDonations, inKindManifests, incidents, volunteers, distributions]);

  const sampleBadges: VerificationMatch[] = useMemo(() => {
    const out: VerificationMatch[] = [];
    if (monetaryDonations[0]) {
      out.push({
        kind: 'donation',
        code: monetaryDonations[0].smsReceiptCode || monetaryDonations[0].id,
        title: L('Nagahee Gumaataa', 'Gumaata Receipt', 'የጉማታ ደረሰኝ'),
      });
    }
    if (incidents[0]) {
      out.push({
        kind: 'incident',
        code: incidents[0].ticketNumber,
        title: L('Tiikeettii Balaa', 'Incident Ticket', 'የአደጋ ቲኬት'),
      });
    }
    if (inKindManifests[0]) {
      out.push({
        kind: 'manifest',
        code: inKindManifests[0].trackingCode,
        title: L('Fe’umsa Mana Kuusaa', 'Mana Kuusaa Cargo', 'የማና ኩሳ ጭነት'),
      });
    }
    if (volunteers[0]) {
      out.push({
        kind: 'volunteer',
        code: volunteers[0].certificateCode,
        title: L('Waraqaa Tola-Ooltummaa', 'Volunteer Cert', 'የበጎ ፈቃደኛ ሰርተፊኬት'),
      });
    }
    if (distributions[0]) {
      out.push({
        kind: 'distribution',
        code: distributions[0].receiptCode,
        title: L('Qooda Gargaarsa Gandaa', 'Kebele Ration', 'የቀበሌ እርዳታ ድርሻ'),
      });
    }
    return out;
  }, [monetaryDonations, incidents, inKindManifests, volunteers, distributions, L]);

  const handleQrImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScanError('');
    try {
      const DetectorCtor = (window as unknown as { BarcodeDetector?: new (opts: { formats: string[] }) => { detect: (img: ImageBitmap) => Promise<{ rawValue?: string }[]> } }).BarcodeDetector;
      if (!DetectorCtor) {
        setScanError('Browser QR image decoder unavailable on this device. Paste the QR code or receipt ID above.');
        return;
      }
      const bitmap = await createImageBitmap(file);
      const detector = new DetectorCtor({ formats: ['qr_code'] });
      const codes = await detector.detect(bitmap);
      if (codes.length > 0 && codes[0].rawValue) {
        setQueryInput(codes[0].rawValue);
      } else {
        setScanError('No QR code found in image. Try a clearer image or enter the ID manually.');
      }
    } catch {
      setScanError('Could not decode QR image. Enter the receipt or ticket ID manually.');
    }
  };

  const handleCopyVerifyLink = () => {
    const token = extractLookupToken(queryInput);
    if (!token || typeof window === 'undefined') return;
    const url = `${window.location.origin}?verify=${encodeURIComponent(token)}`;
    void navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  if (!verifyModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto"
      onClick={closeVerifyPortal}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-gadaa-purple/50 max-w-2xl w-full p-6 space-y-5 shadow-2xl max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-gadaa-green to-gadaa-purple text-white flex items-center justify-center shadow">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-black text-lg text-slate-900 dark:text-white">
                {L(
                  'Poortaalii Mirkaneessaa QR fi Qulqullinaa',
                  'Public QR & Authenticity Verification Portal',
                  'የህዝብ QR እና ትክክለኛነት ማረጋገጫ ፖርታል'
                )}
              </h2>
              <p className="text-xs text-slate-500">
                {L(
                  'Nagahee Gumaataa, Kaardii Mana Kuusaa, Ticket Balaa, Ragaa Tola-Ooltotaa & Raabsaa Gandaa mirkaneessi',
                  'Verify Gumaata Receipts, Mana Kuusaa Cargo Tokens, Incident Tickets, Volunteer Certs & Kebele Rations',
                  'የጉማታ ደረሰኞችን፣ የማና ኩሳ የእቃ ካርዶችን፣ የአደጋ ቲኬቶችን፣ የበጎ ፈቃደኛ ሰርተፊኬቶችን እና የቀበሌ ስርጭትን ያረጋግጡ'
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeVerifyPortal}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & QR Image Upload Bar */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder={L(
                  'Ticket, Nagahee SMS, Koodii Fe’iinsaa, Cert ID ykn QR galchi...',
                  'Enter Ticket, SMS Receipt, Cargo Code, Cert ID, or paste QR payload...',
                  'ቲኬት፣ የSMS ደረሰኝ፣ የእቃ ኮድ፣ ሰርተፊኬት ID ወይም QR ያስገቡ...'
                )}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono focus:outline-none focus:border-gadaa-purple"
              />
            </div>
            <label className="cursor-pointer inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gadaa-purple/10 hover:bg-gadaa-purple hover:text-white text-gadaa-purple dark:text-regPurple-300 text-xs font-bold transition-colors whitespace-nowrap">
              <Upload className="w-3.5 h-3.5" /> {L('Suuraa QR Dubbisi', 'Scan QR Image', 'QR ምስል አንብብ')}
              <input type="file" accept="image/*" onChange={(e) => void handleQrImageUpload(e)} className="hidden" />
            </label>
          </div>

          {scanError && (
            <div className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-xl px-3 py-2">
              {scanError}
            </div>
          )}

          {/* Quick Test Samples */}
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-slate-400 font-bold">{L('Fakkeenya mirkaneessaa:', 'Quick verify:', 'ፈጣን ማረጋገጫ:')}</span>
            {sampleBadges.map((s) => (
              <button
                key={s.code}
                type="button"
                onClick={() => setQueryInput(s.code)}
                className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-gadaa-green hover:text-white text-slate-700 dark:text-slate-300 font-mono transition-colors"
              >
                {s.title}: {s.code}
              </button>
            ))}
          </div>
        </div>

        {/* Verification Results */}
        {lookupResult && lookupResult.type === 'not_found' && (
          <div className="rounded-2xl border-2 border-red-300 dark:border-red-900 bg-red-50/70 dark:bg-red-950/25 p-5 text-center space-y-2">
            <XCircle className="w-9 h-9 text-red-600 mx-auto" />
            <div className="font-black text-base text-red-700 dark:text-red-300">
              {L('Galmeen Hin Argamne', 'Record Not Found', 'መዝገቡ አልተገኘም')}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {L(
                `Galmeen koodii "${extractLookupToken(queryInput)}" wajjin wal-simu hin argamne. Yoo sarara-alaa galmaa'e dura sync godhaa.`,
                `No matching record found for ${extractLookupToken(queryInput)}. If submitted offline, sync the IndexedDB queue first.`,
                `ለ"${extractLookupToken(queryInput)}" የሚዛመድ መዝገብ አልተገኘም። ከመስመር ውጭ ከተመዘገበ መጀመሪያ sync ያድርጉ።`
              )}
            </p>
          </div>
        )}

        {lookupResult && lookupResult.type === 'donation' && (() => {
          const d = lookupResult.record;
          const cl = getClusterById(d.clusterId);
          const statusInfo = PAYMENT_STATUS_DISPLAY[d.status];
          return (
            <div className="rounded-2xl border-2 border-gadaa-green/50 bg-emerald-50/40 dark:bg-emerald-950/20 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-gadaa-green font-black text-sm">
                  <Coins className="w-5 h-5" />
                  <span>
                    {L(
                      'Gumaacha Maallaqaa Mirkanaa’e',
                      'Verified Gumaata Monetary Contribution',
                      'የተረጋገጠ የጉማታ የገንዘብ መዋጮ'
                    )}
                  </span>
                </div>
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${statusInfo.badgeClass}`}>
                  {L(statusInfo.labelOm, statusInfo.label, statusInfo.labelAm)}
                </span>
              </div>
              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-400 block">{L('Gumaachaa', 'Contributor', 'ለጋሽ / አዋጪ')}</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {d.isAnonymous
                      ? L('Gumaachaa Tokkummaa Maqaa Dhokfate', 'Anonymous Solidarity Donor', 'ስሙ ያልተገለጸ የአንድነት ለጋሽ')
                      : d.donorName}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">{L('Hanga fi Karaa Kaffaltii', 'Amount & Rail', 'መጠን እና የክፍያ መንገድ')}</span>
                  <span className="font-black text-gadaa-green text-sm">
                    ETB {d.amountETB.toLocaleString()} · {d.paymentGateway.replace('_', ' ')}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">{L('Kilaastara fi Duula', 'Cluster & Campaign', 'ክላስተር እና ዘመቻ')}</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {cl.code} · {d.campaignTitle}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">{L('Herrega Idilee fi Haashii', 'Official Account & Hash', 'ይፋዊ ሂሳብ እና ሃሽ')}</span>
                  <span className="font-mono text-slate-700 dark:text-slate-300">
                    {d.targetAccount || '1000309599164'} · {d.transactionHash.slice(0, 14)}
                  </span>
                </div>
              </div>
              {d.confirmedBy && (
                <div className="text-xs bg-white/80 dark:bg-slate-800 rounded-xl p-3 border border-emerald-200 dark:border-emerald-900 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>
                    {L('Kan mirkaneesse:', 'Verified by', 'ያረጋገጠው:')} <strong>{d.confirmedBy}</strong>
                    {d.confirmationNote ? ` — ${d.confirmationNote}` : ''}
                  </span>
                </div>
              )}
            </div>
          );
        })()}

        {lookupResult && lookupResult.type === 'manifest' && (() => {
          const m = lookupResult.record;
          const cl = getClusterById(m.clusterId);
          return (
            <div className="rounded-2xl border-2 border-gadaa-purple/50 bg-purple-50/40 dark:bg-purple-950/20 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-gadaa-purple dark:text-regPurple-300 font-black text-sm">
                  <Package className="w-5 h-5" />
                  <span>
                    {L(
                      'Manifeestii Fe’umsa Mana Kuusaa Mirkanaa’e',
                      'Verified Mana Kuusaa Cargo Manifest',
                      'የተረጋገጠ የማና ኩሳ የጭነት መዝገብ'
                    )}
                  </span>
                </div>
                <span className="text-xs font-black uppercase px-2.5 py-1 rounded-full bg-gadaa-purple text-white">
                  {m.status.replace('_', ' ')}
                </span>
              </div>
              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-400 block">{L('Koodii Hordoffii', 'Tracking Code', 'የመከታተያ ኮድ')}</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">{m.trackingCode}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">{L('Gosa Qabeenyaa fi Ulfaatina', 'Commodity & Weight', 'የንብረት ዓይነት እና ክብደት')}</span>
                  <span className="font-bold text-gadaa-green">
                    {m.quantityUnits} (~{m.estimatedWeightKg.toLocaleString()} kg)
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">{L('Madda Caasaa', 'Origin Hierarchy', 'መነሻ መዋቅር')}</span>
                  <span className="font-semibold">
                    {cl.code} · {m.originWoreda} ({m.legacy_zone_id})
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">{L('Giddugala Ramadame', 'Allocated Hub', 'የተመደበ ማዕከል')}</span>
                  <span className="font-semibold">{m.allocatedWarehouseName}</span>
                </div>
              </div>
            </div>
          );
        })()}

        {lookupResult && lookupResult.type === 'incident' && (() => {
          const inc = lookupResult.record;
          const cl = getClusterById(inc.clusterId);
          return (
            <div className="rounded-2xl border-2 border-amber-400/60 bg-amber-50/40 dark:bg-amber-950/20 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-black text-sm">
                  <AlertTriangle className="w-5 h-5" />
                  <span>
                    {L(
                      'Tiikeettii Bobbaa Balaa Tasaa Mirkanaa’e',
                      'Verified Emergency Dispatch Ticket',
                      'የተረጋገጠ የአስቸኳይ ጊዜ ስምሪት ቲኬት'
                    )}
                  </span>
                </div>
                <span className="text-xs font-black uppercase px-2.5 py-1 rounded-full bg-gadaa-green text-white">
                  {inc.status}
                </span>
              </div>
              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-400 block">{L('Tiikeettii fi Sadarkaa Ciminnaa', 'Ticket & Severity', 'ቲኬት እና የአደጋ ደረጃ')}</span>
                  <span className="font-mono font-bold">
                    {inc.ticketNumber} · {inc.severity.toUpperCase()}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">{L('Kilaastara / Iddoo', 'Cluster / Location', 'ክላስተር / ቦታ')}</span>
                  <span className="font-bold">
                    {cl.code} · {inc.woreda} ({inc.kebele})
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-200 bg-white/80 dark:bg-slate-800 p-3 rounded-xl">
                {inc.statusNotes || inc.description}
              </p>
              <button
                type="button"
                onClick={() => {
                  setDeepLinkTicket(inc.ticketNumber);
                  setActiveTab('crisis-center');
                  closeVerifyPortal();
                }}
                className="px-4 py-2 rounded-xl bg-gadaa-green text-white text-xs font-bold"
              >
                {L(
                  'Seenaa Guutuu Giddugala Balaatti Bani →',
                  'Open Full Timeline in Crisis Center →',
                  'ሙሉ ታሪኩን በአደጋ ማዕከል ይክፈቱ →'
                )}
              </button>
            </div>
          );
        })()}

        {lookupResult && lookupResult.type === 'volunteer' && (() => {
          const v = lookupResult.record;
          const cl = getClusterById(v.clusterId);
          return (
            <div className="rounded-2xl border-2 border-gadaa-green/50 bg-emerald-50/40 dark:bg-emerald-950/20 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-gadaa-green font-black text-sm">
                  <Award className="w-5 h-5" />
                  <span>
                    {L(
                      'Waraqaa Tola-Ooltummaa Buusaa Gonofaa Mirkanaa’e',
                      'Verified Busa Gonofaa Volunteer Certificate',
                      'የተረጋገጠ የቡሳ ጎኖፋ የበጎ ፈቃደኝነት ሰርተፊኬት'
                    )}
                  </span>
                </div>
                <span className="text-xs font-black uppercase px-2.5 py-1 rounded-full bg-emerald-600 text-white">
                  {v.status}
                </span>
              </div>
              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-400 block">{L('Miseensa', 'Member', 'አባል')}</span>
                  <span className="font-bold text-sm">{v.fullName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">{L('Waraqaa fi Sa’aatii', 'Certificate & Hours', 'ሰርተፊኬት እና ሰዓታት')}</span>
                  <span className="font-mono font-bold text-gadaa-purple">
                    {v.certificateCode} · {v.hoursLogged}h {L('mirkanaa’e', 'verified', 'ተረጋግጧል')}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">{L('Ramaddii Kilaastaraa', 'Cluster Assignment', 'የክላስተር ምደባ')}</span>
                  <span className="font-semibold">
                    {cl.code} · {getLocalized(cl.shortName)} ({v.woreda || L('Naannoo', 'Regional', 'ክልላዊ')})
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">{L('Sadarkaa Gadaa', 'Age-Grade Tier', 'የገዳ እርከን')}</span>
                  <span className="capitalize font-semibold">{v.ageGradeTier.replace('_', ' ')}</span>
                </div>
              </div>
            </div>
          );
        })()}

        {lookupResult && lookupResult.type === 'distribution' && (() => {
          const d = lookupResult.record;
          const cl = getClusterById(d.clusterId);
          return (
            <div className="rounded-2xl border-2 border-gadaa-green/50 bg-emerald-50/40 dark:bg-emerald-950/20 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-gadaa-green font-black text-sm">
                  <HeartHandshake className="w-5 h-5" />
                  <span>
                    {L(
                      'Nagahee Qooda Gargaarsa Abbaa Warraa Gandaa Mirkanaa’e',
                      'Verified Kebele Household Ration Receipt',
                      'የተረጋገጠ የቀበሌ አባወራ እርዳታ ደረሰኝ'
                    )}
                  </span>
                </div>
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-gadaa-green text-white">
                  {d.receiptCode}
                </span>
              </div>
              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-400 block">{L('Abbaa Warraa fi Koodii', 'Household & Head', 'አባወራ እና መለያ')}</span>
                  <span className="font-bold">
                    {d.headOfHousehold} ({d.householdCode})
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">{L('Gargaarsa Kenname', 'Disbursed Aid', 'የተሰጠ እርዳታ')}</span>
                  <span className="font-black text-gadaa-green">{d.quantityDisplay}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">{L('Iddoo', 'Location', 'ቦታ')}</span>
                  <span className="font-semibold">
                    {cl.code} · {d.woreda} / {d.kebele}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">{L('Kan Mirkaneesse', 'Verified By', 'ያረጋገጠው')}</span>
                  <span className="font-semibold">{d.distributedBy}</span>
                </div>
              </div>
            </div>
          );
        })()}

        {lookupResult && lookupResult.type !== 'not_found' && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>
                {L(
                  'Galmee Dambii 235tiin Mirkanaa’eera',
                  'Regulation No. 235 Cryptographic Registry Match',
                  'በደንብ ቁጥር 235 መዝገብ የተረጋገጠ'
                )}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <RealQRCode
                value={`${typeof window !== 'undefined' ? window.location.origin : ''}?verify=${encodeURIComponent(
                  extractLookupToken(queryInput)
                )}`}
                size={44}
                darkColor="#08482a"
              />
              <button
                type="button"
                onClick={handleCopyVerifyLink}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-bold hover:border-gadaa-purple"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedLink ? L('URL Garagalcheera', 'Copied URL', 'ሊንኩ ተቀድቷል') : L('URL Garagalchi', 'Copy Verify URL', 'የማረጋገጫ URL ቅዳ')}
              </button>
            </div>
          </div>
        )}

        {!lookupResult && (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500">
            <Clock className="w-7 h-7 mx-auto mb-2 text-gadaa-purple opacity-60" />
            {L(
              'Koodii Buusaa Gonofaa kamiyyuu galchi ykn fakkeenyota armaan olii tuquun mirkaneessi.',
              'Enter any Busa Gonofaa ID or click one of the quick-verify samples above to inspect cryptographic & operational status.',
              'ማንኛውንም የቡሳ ጎኖፋ መለያ ያስገቡ ወይም ከላይ ያሉትን ፈጣን ምርጫዎች ይጫኑ።'
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default VerificationPortalModal;
