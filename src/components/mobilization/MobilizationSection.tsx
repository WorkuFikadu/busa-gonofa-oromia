import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAppState } from '../../context/AppStateContext';
import { warehouseHubs } from '../../data/warehouseHubs';
import { clustersData, getClusterById } from '../../data/clustersData';
import { zonesData } from '../../data/zonesData';
import { MonetaryDonation, InKindDonationManifest, PropertyType, ClusterId } from '../../types';
import {
  DollarSign,
  Package,
  BarChart3,
  CheckCircle2,
  QrCode,
  Printer,
  Truck,
  Leaf,
  Pill,
  Building2,
  Droplets,
  ArrowRight,
  ChevronRight,
  Info,
  Award,
  Smartphone,
  Copy,
  Check,
  Globe2,
  Phone,
  CreditCard,
  Landmark,
  ShieldCheck,
  Upload,
  FileCheck,
  Clock,
  XCircle,
  Lock,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from 'recharts';
import DonationCertificateModal from './DonationCertificateModal';
import RealQRCode from '../common/RealQRCode';
import SocialShareBar from '../common/SocialShareBar';
import { backendService } from '../../services/backendService';
import { hasPermission, PAYMENT_STATUS_DISPLAY } from '../admin/adminConfig';

const OFFICIAL_ACCOUNTS = {
  cbe: {
    bankName: 'Commercial Bank of Ethiopia (CBE)',
    accountNumber: '1000309599164',
    accountHolder: 'Busa Gonofaa Oromia',
    swift: 'CBETETAA',
    ussd: '*889#',
  },
  telebirr: {
    providerName: 'Telebirr · Mobile Money',
    numberLocal: '0919639519',
    numberIntl: '+251 919 639 519',
    accountHolder: 'Busa Gonofaa Oromia',
    ussd: '*127#',
  },
};

const CURRENCY_RATES: Record<'ETB' | 'USD' | 'EUR' | 'GBP', { symbol: string; rateToETB: number; label: string }> = {
  ETB: { symbol: 'ETB', rateToETB: 1, label: 'Ethiopian Birr (Local)' },
  USD: { symbol: '$', rateToETB: 125, label: 'US Dollar (Diaspora)' },
  EUR: { symbol: '€', rateToETB: 135, label: 'Euro (Diaspora)' },
  GBP: { symbol: '£', rateToETB: 158, label: 'British Pound (Diaspora)' },
};

const PAYMENT_GATEWAYS = [
  {
    id: 'telebirr',
    label: 'Telebirr',
    logo: '📱',
    desc: 'Direct to 0919639519 · *127#',
    domestic: true,
    accountRef: '0919639519',
    ussd: '*127#',
    steps: [
      'Open Telebirr App or dial *127#',
      'Send Gumaata to 0919639519 (+251 919 639 519)',
      'Enter SMS confirmation ref below (optional) & tap Complete',
    ],
  },
  {
    id: 'cbe_birr',
    label: 'CBE / CBE Birr',
    logo: '🏦',
    desc: 'Account 1000309599164 · *889#',
    domestic: true,
    accountRef: '1000309599164',
    ussd: '*889#',
    steps: [
      'Open CBE Mobile App, CBE Birr, or dial *889#',
      'Transfer to CBE Account 1000309599164',
      'Enter FT/Ref code below (optional) & generate instant receipt',
    ],
  },
  {
    id: 'sinqee',
    label: 'Sinqee Bank',
    logo: '🟣',
    desc: 'Oromia Bank · → 1000309599164',
    domestic: true,
    accountRef: '1000309599164',
    ussd: '*871#',
    steps: [
      'Open Sinqee Bank Mobile or EthSwitch transfer',
      'Select Commercial Bank of Ethiopia → Account 1000309599164',
      'Confirm and issue your trilingual Regulation 235 receipt',
    ],
  },
  {
    id: 'cooppay',
    label: 'CoopPay (CBO)',
    logo: '💚',
    desc: 'Coop Bank · → 1000309599164',
    domestic: true,
    accountRef: '1000309599164',
    ussd: '*841#',
    steps: [
      'Open CoopPay E-Birr or dial *841#',
      'Send via EthSwitch to CBE 1000309599164 or Telebirr 0919639519',
      'Tap Complete below for instant Gumaata ledger verification',
    ],
  },
  {
    id: 'awash_birr',
    label: 'Awash Birr',
    logo: '🏧',
    desc: 'Awash Bank · → 1000309599164',
    domestic: true,
    accountRef: '1000309599164',
    ussd: '*901#',
    steps: [
      'Open AwashBirr Pro or dial *901#',
      'Transfer to CBE Account 1000309599164 or Phone 0919639519',
      'Tap Complete below to receive your cryptographic receipt',
    ],
  },
  {
    id: 'chapa',
    label: 'Chapa Instant',
    logo: '⚡',
    desc: 'All Local Banks & Cards',
    domestic: true,
    accountRef: '1000309599164',
    ussd: '',
    steps: [
      'Instant multi-bank checkout supporting Telebirr, CBE, Awash, Coop & Cards',
      'Settles into Busa Gonofaa CBE Account 1000309599164',
      'Click Complete Gumaata below to launch checkout & issue receipt',
    ],
  },
  {
    id: 'card_visa',
    label: 'Visa Global Card',
    logo: '💳',
    desc: 'International / Diaspora USD/EUR',
    domestic: false,
    accountRef: '1000309599164',
    ussd: '',
    steps: [
      'Pay online from anywhere in the world using Visa Debit/Credit',
      'Supports USD, EUR, GBP & automatic ETB conversion',
      'Funds settle directly to CBE 1000309599164 (SWIFT: CBETETAA)',
    ],
  },
  {
    id: 'card_mastercard',
    label: 'Mastercard Global',
    logo: '🌐',
    desc: 'International / Diaspora USD/EUR',
    domestic: false,
    accountRef: '1000309599164',
    ussd: '',
    steps: [
      'Instant global Mastercard checkout for Oromia Diaspora & partners',
      'Supports USD, EUR, GBP with trilingual PDF certificate',
      'Funds route to Official Account 1000309599164',
    ],
  },
  {
    id: 'paypal',
    label: 'PayPal / Apple Pay',
    logo: '🟦',
    desc: 'Diaspora Express Wallet',
    domestic: false,
    accountRef: '0919639519',
    ussd: '',
    steps: [
      'Quick diaspora digital wallet checkout or WorldRemit / Remitly mobile transfer',
      'Receiver Mobile Wallet: +251 919 639 519 (0919639519)',
      'Enter transfer reference below to receive your verified Gumaata PDF',
    ],
  },
  {
    id: 'international_wire',
    label: 'SWIFT / Remittance',
    logo: '🏛️',
    desc: 'SWIFT CBETETAA → 1000309599164',
    domestic: false,
    accountRef: '1000309599164',
    ussd: '',
    steps: [
      'Bank: Commercial Bank of Ethiopia · SWIFT/BIC: CBETETAA',
      'Beneficiary Account: 1000309599164 (or Remitly/Western Union to +251 919 639 519)',
      'Attach your wire/MTCN reference below to log into the Cluster Ledger',
    ],
  },
];

const DONATION_AMOUNTS_ETB = [500, 1000, 2500, 5000, 10000, 25000];
const DONATION_AMOUNTS_INTL = [10, 25, 50, 100, 250, 500];

const PROPERTY_TYPES: { id: PropertyType; label: string; icon: React.ElementType; unit: string }[] = [
  { id: 'grain', label: 'Grain (Teff, Wheat, Maize, Sorghum)', icon: Truck, unit: 'Quintals (Kuntaala)' },
  { id: 'livestock', label: 'Livestock (Cattle / Goats / Camels)', icon: Leaf, unit: 'Head Count' },
  { id: 'building_equipment', label: 'Building Materials / Equipment', icon: Building2, unit: 'Kg / Units' },
  { id: 'medical_nutrition', label: 'Medical & Nutrition Supplies', icon: Pill, unit: 'Units / Boxes' },
  { id: 'water_storage', label: 'Water Storage / Containers', icon: Droplets, unit: 'Liters / Pieces' },
];

const CAMPAIGNS = [
  {
    id: 'camp-borena-drought',
    clusterId: 'south_oromia' as ClusterId,
    title: 'South Oromia Drought & Water Fleet',
    titleOm: 'Birmannaa Hongee Kilaastara Kibbaa (Yaabeelloo/Nageellee)',
    target: 18000000,
    raised: 12400000,
    donors: 2847,
    urgent: true,
  },
  {
    id: 'camp-flood-awash',
    clusterId: 'central_oromia' as ClusterId,
    title: 'Central Oromia Awash Flood Defense',
    titleOm: 'Ittisa Lolaa Awaash (Shaggar & Adaamaa)',
    target: 12000000,
    raised: 7200000,
    donors: 1524,
    urgent: true,
  },
  {
    id: 'camp-agro-reserves',
    clusterId: 'southeast_oromia' as ClusterId,
    title: 'Mechanized Grain Reserves & Integrated Food Industry',
    titleOm: 'Qonna Makaanaayizdii & Warshaa Nyaata Qindaa\'aa',
    target: 24000000,
    raised: 16800000,
    donors: 1920,
    urgent: false,
  },
  {
    id: 'camp-wollega-idp',
    clusterId: 'west_oromia' as ClusterId,
    title: 'West Oromia IDP Resettlement & Seeds',
    titleOm: 'Deebisanii Dhaabuu Kilaastara Dhihaa (Naqamtee/Giimbii)',
    target: 22000000,
    raised: 15100000,
    donors: 3105,
    urgent: false,
  },
];

const generateId = () => Math.random().toString(36).slice(2, 11).toUpperCase();
const generateHash = () => `0x${Math.random().toString(16).slice(2, 18).toUpperCase()}`;

// ======== MONETARY PIPELINE ========
const MonetaryPipeline: React.FC = () => {
  const { language, getLocalized } = useLanguage();
  const { addMonetaryDonation, confirmMonetaryDonation, monetaryDonations, currentUser, setActiveTab } = useAppState();
  const [step, setStep] = useState<1 | 3>(1);
  const [selectedCampaign, setSelectedCampaign] = useState(CAMPAIGNS[0].id);
  const [targetCluster, setTargetCluster] = useState<ClusterId>('south_oromia');
  const [membershipTier, setMembershipTier] = useState<MonetaryDonation['membershipTier']>('citizen');
  const [paymentRegion, setPaymentRegion] = useState<'local' | 'international'>('local');
  const [currency, setCurrency] = useState<'ETB' | 'USD' | 'EUR' | 'GBP'>('ETB');
  const [amount, setAmount] = useState<number>(1000);
  const [customAmount, setCustomAmount] = useState('');
  const [gateway, setGateway] = useState('telebirr');
  const [donorName, setDonorName] = useState('');
  const [donorContact, setDonorContact] = useState('');
  const [externalReference, setExternalReference] = useState('');
  const [slipFileName, setSlipFileName] = useState('');
  const [slipPreviewUrl, setSlipPreviewUrl] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState<'cbe' | 'telebirr' | 'swift' | null>(null);
  const [receipt, setReceipt] = useState<MonetaryDonation | null>(null);
  const [selectedCert, setSelectedCert] = useState<MonetaryDonation | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [ledgerStatusFilter, setLedgerStatusFilter] = useState<'all' | MonetaryDonation['status']>('all');
  const [ledgerGatewayFilter, setLedgerGatewayFilter] = useState<'all' | MonetaryDonation['paymentGateway']>('all');
  const [adminNoteDraft, setAdminNoteDraft] = useState('');

  const canConfirmPayments = hasPermission(currentUser?.role, 'confirm_payments');

  const rawSelectedAmount = amount || Number(customAmount) || 0;
  const currencyInfo = CURRENCY_RATES[currency];
  const finalAmountETB = Math.round(rawSelectedAmount * currencyInfo.rateToETB);
  const finalAmountForeign = currency !== 'ETB' ? rawSelectedAmount : undefined;
  const activeGatewayObj = PAYMENT_GATEWAYS.find((g) => g.id === gateway) || PAYMENT_GATEWAYS[0];
  const presetAmounts = currency === 'ETB' ? DONATION_AMOUNTS_ETB : DONATION_AMOUNTS_INTL;
  const visibleGateways = PAYMENT_GATEWAYS.filter((g) =>
    paymentRegion === 'local' ? g.domestic : !g.domestic
  );

  const handleCopy = (key: 'cbe' | 'telebirr' | 'swift', value: string) => {
    navigator.clipboard?.writeText(value);
    setCopiedAccount(key);
    setTimeout(() => setCopiedAccount(null), 2200);
  };

  const handleRegionSwitch = (region: 'local' | 'international') => {
    setPaymentRegion(region);
    if (region === 'local') {
      setCurrency('ETB');
      setAmount(1000);
      setCustomAmount('');
      setGateway('telebirr');
      if (membershipTier === 'diaspora') setMembershipTier('citizen');
    } else {
      setCurrency('USD');
      setAmount(50);
      setCustomAmount('');
      setGateway('card_visa');
      setMembershipTier('diaspora');
    }
  };

  const handleConfirm = async () => {
    if (!finalAmountETB || finalAmountETB < 10) return;
    setIsProcessing(true);

    const campaign = CAMPAIGNS.find((c) => c.id === selectedCampaign)!;
    const gwResult = await backendService.initiateGatewayPayment({
      amountETB: finalAmountETB,
      amountUSD: finalAmountForeign,
      currency,
      gateway,
      clusterId: targetCluster,
      donorName: isAnonymous ? 'Anonymous' : donorName || 'Gumaata Contributor',
      donorContact,
      campaignTitle: campaign.title,
      externalReference: externalReference.trim() || undefined,
    });

    if (gwResult.mode === 'live' && gwResult.checkoutUrl) {
      window.open(gwResult.checkoutUrl, '_blank', 'noopener,noreferrer');
    }

    const verifyRes = await backendService.verifyGatewayPayment({
      txRef: gwResult.txRef,
      gateway,
      externalReference: externalReference.trim() || undefined,
      targetAccount: gwResult.targetAccount || activeGatewayObj.accountRef,
      amountETB: finalAmountETB,
    });

    const donation: MonetaryDonation = {
      id: `md-${generateId()}`,
      transactionHash: gwResult.txRef || generateHash(),
      donorName: isAnonymous ? 'Anonymous' : donorName || 'Gumaata Contributor',
      donorContact,
      amountETB: finalAmountETB,
      amountUSD: finalAmountForeign,
      currency,
      targetAccount: gwResult.targetAccount || activeGatewayObj.accountRef,
      externalReference: externalReference.trim() || undefined,
      slipFileName: slipFileName || undefined,
      slipPreviewUrl: slipPreviewUrl || undefined,
      verifiedByGateway: verifyRes.verified,
      adminConfirmationStatus: 'pending_confirmation',
      paymentGateway: gateway as MonetaryDonation['paymentGateway'],
      clusterId: targetCluster,
      membershipTier,
      campaignId: selectedCampaign,
      campaignTitle: campaign.title,
      isAnonymous,
      status: 'pending',
      timestamp: new Date().toISOString(),
      cryptographicQRHash: generateHash(),
      smsReceiptCode: `SMS-8181-${Math.floor(1000 + Math.random() * 8999)}`,
    };
    addMonetaryDonation(donation);
    setReceipt(donation);
    setAdminNoteDraft('');
    setStep(3);
    setIsProcessing(false);
  };

  if (isProcessing) {
    return (
      <div className="glass-card rounded-2xl p-10 border border-gadaa-purple/30 shadow-xl text-center max-w-md mx-auto">
        <div className="animate-spin w-12 h-12 border-4 border-gadaa-purple border-t-gadaa-green rounded-full mx-auto mb-6" />
        <h3 className="font-black text-xl text-slate-900 dark:text-white mb-2">Submitting Gumaata Payment...</h3>
        <p className="text-slate-500 text-sm">
          Logging {PAYMENT_GATEWAYS.find((g) => g.id === gateway)?.label} transfer for Admin confirmation & issuing reference receipt...
        </p>
      </div>
    );
  }

  if (step === 3 && receipt) {
    const liveReceipt = monetaryDonations.find((d) => d.id === receipt.id) || receipt;
    const cl = getClusterById(liveReceipt.clusterId);
    const statusInfo = PAYMENT_STATUS_DISPLAY[liveReceipt.status];
    return (
      <div className="glass-card rounded-2xl p-8 border-2 border-gadaa-purple/40 shadow-xl text-center max-w-lg mx-auto">
        <div
          className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
            liveReceipt.status === 'settled'
              ? 'bg-emerald-100 dark:bg-emerald-900/30'
              : liveReceipt.status === 'failed'
              ? 'bg-red-100 dark:bg-red-900/30'
              : 'bg-amber-100 dark:bg-amber-900/30'
          }`}
        >
          {liveReceipt.status === 'settled' ? (
            <CheckCircle2 className="w-8 h-8 text-emerald-600" />
          ) : liveReceipt.status === 'failed' ? (
            <XCircle className="w-8 h-8 text-red-600" />
          ) : (
            <Clock className="w-8 h-8 text-amber-600" />
          )}
        </div>

        <span className={`inline-block text-xs font-black px-3 py-1 rounded-full mb-3 ${statusInfo.badgeClass}`}>
          {statusInfo.label}
        </span>

        <h3 className="font-black text-xl text-slate-900 dark:text-white mb-1">
          {liveReceipt.status === 'settled'
            ? 'Payment Confirmed Paid — Galatoomaa!'
            : liveReceipt.status === 'failed'
            ? 'Payment Marked Not Paid / Unverified'
            : 'Payment Recorded — Awaiting Admin Confirmation'}
        </h3>
        <p className="text-slate-500 text-sm mb-4">
          {liveReceipt.status === 'settled' ? (
            <>
              Your Gumaata contribution has been confirmed paid and reconciled to <strong>{getLocalized(cl.name)}</strong>.
            </>
          ) : liveReceipt.status === 'failed' ? (
            <>
              An administrator could not verify settlement for <strong>{getLocalized(cl.name)}</strong>. Check your bank/Telebirr reference or contact support.
            </>
          ) : (
            <>
              Recorded via <strong>{PAYMENT_GATEWAYS.find((g) => g.id === liveReceipt.paymentGateway)?.label}</strong> for{' '}
              <strong>{getLocalized(cl.name)}</strong>. An Admin will confirm Paid / Not Paid shortly.
            </>
          )}
        </p>

        <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 mb-4 text-left space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Amount</span>
            <span className="font-black text-gadaa-green">
              ETB {liveReceipt.amountETB.toLocaleString()}
              {liveReceipt.amountUSD ? ` (${liveReceipt.currency} ${liveReceipt.amountUSD.toLocaleString()})` : ''}
            </span>
          </div>
          {liveReceipt.targetAccount && (
            <div className="flex justify-between">
              <span className="text-slate-500">Receiving Account</span>
              <span className="font-mono font-black text-slate-900 dark:text-white">{liveReceipt.targetAccount}</span>
            </div>
          )}
          {liveReceipt.externalReference && (
            <div className="flex justify-between">
              <span className="text-slate-500">Bank / Transfer Ref</span>
              <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                {liveReceipt.externalReference}
              </span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-slate-500">Routed Cluster</span>
            <span className="font-bold text-gadaa-purple dark:text-regPurple-300">
              {cl.code} · {cl.primaryHubs.join(' & ')}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Gadaa Tier</span>
            <span className="font-bold capitalize text-slate-800 dark:text-white">
              {liveReceipt.membershipTier?.replace('_', ' ')}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Gateway</span>
            <span className="font-bold text-slate-800 dark:text-white capitalize">
              {liveReceipt.paymentGateway.replace('_', ' ')}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Admin Status</span>
            <span className="font-bold text-slate-800 dark:text-white">{statusInfo.label}</span>
          </div>
          {liveReceipt.confirmedBy && (
            <div className="flex justify-between text-xs pt-1 border-t border-slate-200 dark:border-slate-600">
              <span className="text-slate-500">Reviewed By</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{liveReceipt.confirmedBy}</span>
            </div>
          )}
          {liveReceipt.confirmationNote && (
            <div className="text-xs text-slate-600 dark:text-slate-300 bg-white/70 dark:bg-slate-800/70 rounded-lg p-2">
              <strong>Admin Note:</strong> {liveReceipt.confirmationNote}
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-slate-500">SMS Receipt</span>
            <span className="font-mono text-xs font-bold text-emerald-600 flex items-center gap-1">
              <Smartphone className="w-3.5 h-3.5" /> {liveReceipt.smsReceiptCode}
            </span>
          </div>
        </div>

        {/* Direct Admin Confirmation Box on Receipt */}
        <div className="rounded-xl border border-gadaa-purple/30 bg-purple-50/70 dark:bg-purple-950/25 p-3.5 mb-4 text-left space-y-2.5">
          <div className="flex items-center justify-between text-xs font-black text-gadaa-purple dark:text-regPurple-300">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> Admin Payment Confirmation
            </span>
            {!canConfirmPayments && (
              <button
                type="button"
                onClick={() => setActiveTab('rbac-admin')}
                className="text-[11px] font-bold underline hover:text-gadaa-green"
              >
                Staff / Admin Login →
              </button>
            )}
          </div>
          {canConfirmPayments ? (
            <>
              <input
                type="text"
                value={adminNoteDraft}
                onChange={(e) => setAdminNoteDraft(e.target.value)}
                placeholder="Optional verification note (e.g. CBE FT matched / Telebirr SMS verified)..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    confirmMonetaryDonation(liveReceipt.id, 'paid', adminNoteDraft);
                    setAdminNoteDraft('');
                  }}
                  className="py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Confirm Paid
                </button>
                <button
                  type="button"
                  onClick={() => {
                    confirmMonetaryDonation(liveReceipt.id, 'not_paid', adminNoteDraft);
                    setAdminNoteDraft('');
                  }}
                  className="py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <XCircle className="w-3.5 h-3.5" /> Mark Not Paid
                </button>
              </div>
            </>
          ) : (
            <p className="text-[11px] text-slate-600 dark:text-slate-300">
              Finance/RBAC administrators can sign in to confirm this payment as <strong>Paid</strong> or{' '}
              <strong>Not Paid</strong> across all payment methods.
            </p>
          )}
        </div>

        <div className="border-2 border-dashed border-gadaa-purple/30 rounded-xl p-4 mb-4 flex flex-col items-center">
          <RealQRCode
            value={`BG-GUMAATA|${liveReceipt.id}|${liveReceipt.targetAccount || '1000309599164'}|ETB${liveReceipt.amountETB}|${liveReceipt.status.toUpperCase()}|${liveReceipt.transactionHash.slice(0, 12)}`}
            size={112}
            darkColor="#4c1d95"
          />
          <p className="text-xs text-slate-500 font-mono break-all mt-2">{liveReceipt.cryptographicQRHash}</p>
          <p className="text-xs text-slate-400 mt-1">
            Regulation 235 Multilingual Cryptographic Receipt ·{' '}
            <span
              className={`font-bold ${
                liveReceipt.status === 'settled'
                  ? 'text-emerald-600'
                  : liveReceipt.status === 'failed'
                  ? 'text-red-600'
                  : 'text-amber-600'
              }`}
            >
              {statusInfo.label}
            </span>
          </p>
          <div className="mt-3">
            <SocialShareBar
              title="I supported Busa Gonofaa Oromia Gumaata!"
              message={`Join me in supporting ${liveReceipt.campaignTitle} — CBE: 1000309599164 | Telebirr: 0919639519`}
              compact
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => setSelectedCert(liveReceipt)}
            className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white py-2.5 rounded-xl font-bold text-sm shadow hover:opacity-90"
          >
            <Award className="w-4 h-4 text-gadaa-gold" /> View Multilingual PDF Receipt
          </button>
          <button
            onClick={() => {
              setStep(1);
              setReceipt(null);
            }}
            className="flex-1 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 py-2.5 rounded-xl font-bold text-sm hover:bg-slate-50 dark:hover:bg-slate-700"
          >
            New Contribution
          </button>
        </div>

        {selectedCert && (
          <DonationCertificateModal
            donation={monetaryDonations.find((d) => d.id === selectedCert.id) || selectedCert}
            onClose={() => setSelectedCert(null)}
          />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Official Verified Receiving Accounts (CBE & Telebirr) */}
      <div className="rounded-2xl border-2 border-gadaa-green/35 bg-gradient-to-br from-emerald-50/90 via-white to-purple-50/90 dark:from-emerald-950/30 dark:via-slate-900 dark:to-purple-950/30 p-4 sm:p-5 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-gadaa-green" />
            <h3 className="font-black text-sm sm:text-base text-slate-900 dark:text-white">
              Official Busa Gonofaa Gumaata Receiving Accounts
            </h3>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-gadaa-gold/20 text-amber-800 dark:text-gadaa-gold border border-gadaa-gold/40">
            Local & International Ready
          </span>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          {/* CBE Account Card: 1000309599164 */}
          <div className="rounded-xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 p-3.5 flex flex-col justify-between gap-2.5 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-gadaa-purple dark:text-regPurple-300">
                  <Landmark className="w-3.5 h-3.5" />
                  <span>{OFFICIAL_ACCOUNTS.cbe.bankName}</span>
                </div>
                <div className="font-mono text-lg sm:text-xl font-black tracking-wide text-slate-900 dark:text-white mt-0.5">
                  {OFFICIAL_ACCOUNTS.cbe.accountNumber}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  SWIFT: <span className="font-mono font-bold text-slate-700 dark:text-slate-200">{OFFICIAL_ACCOUNTS.cbe.swift}</span> · USSD{' '}
                  <span className="font-bold">{OFFICIAL_ACCOUNTS.cbe.ussd}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleCopy('cbe', OFFICIAL_ACCOUNTS.cbe.accountNumber)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors"
              >
                {copiedAccount === 'cbe' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedAccount === 'cbe' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <div className="flex items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-700">
              <button
                type="button"
                onClick={() => {
                  handleRegionSwitch('local');
                  setGateway('cbe_birr');
                }}
                className="flex-1 text-[11px] font-bold py-1.5 px-2.5 rounded-lg bg-gadaa-purple/10 hover:bg-gadaa-purple hover:text-white text-gadaa-purple dark:text-regPurple-300 transition-colors"
              >
                Use CBE / CBE Birr
              </button>
              <button
                type="button"
                onClick={() => {
                  handleRegionSwitch('international');
                  setGateway('international_wire');
                }}
                className="flex-1 text-[11px] font-bold py-1.5 px-2.5 rounded-lg bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 transition-colors"
              >
                International SWIFT
              </button>
            </div>
          </div>

          {/* Telebirr / Mobile Money Card: 0919639519 */}
          <div className="rounded-xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 p-3.5 flex flex-col justify-between gap-2.5 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-gadaa-green dark:text-emerald-400">
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>{OFFICIAL_ACCOUNTS.telebirr.providerName}</span>
                </div>
                <div className="font-mono text-lg sm:text-xl font-black tracking-wide text-slate-900 dark:text-white mt-0.5">
                  {OFFICIAL_ACCOUNTS.telebirr.numberLocal}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Intl: <span className="font-mono font-bold text-slate-700 dark:text-slate-200">{OFFICIAL_ACCOUNTS.telebirr.numberIntl}</span> · USSD{' '}
                  <span className="font-bold">{OFFICIAL_ACCOUNTS.telebirr.ussd}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleCopy('telebirr', OFFICIAL_ACCOUNTS.telebirr.numberLocal)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors"
              >
                {copiedAccount === 'telebirr' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedAccount === 'telebirr' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <div className="flex items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-700">
              <button
                type="button"
                onClick={() => {
                  handleRegionSwitch('local');
                  setGateway('telebirr');
                }}
                className="flex-1 text-[11px] font-bold py-1.5 px-2.5 rounded-lg bg-gadaa-green/10 hover:bg-gadaa-green hover:text-white text-gadaa-green dark:text-emerald-300 transition-colors"
              >
                Pay via Telebirr
              </button>
              <a
                href="tel:*127%23"
                className="inline-flex items-center justify-center gap-1 text-[11px] font-bold py-1.5 px-3 rounded-lg bg-amber-50 hover:bg-amber-500 hover:text-white text-amber-800 dark:bg-amber-950/50 dark:text-amber-300 transition-colors"
              >
                <Phone className="w-3 h-3" /> Dial *127#
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Campaign Selection */}
      <div>
        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">
          1. Select Humanitarian / Resilience Campaign
        </label>
        <div className="grid sm:grid-cols-2 gap-3">
          {CAMPAIGNS.map((camp) => {
            const pct = Math.min(100, Math.round((camp.raised / camp.target) * 100));
            return (
              <button
                key={camp.id}
                onClick={() => {
                  setSelectedCampaign(camp.id);
                  setTargetCluster(camp.clusterId);
                }}
                className={`text-left rounded-xl border-2 p-3.5 transition-all glass-card ${
                  selectedCampaign === camp.id
                    ? 'border-gadaa-purple bg-gadaa-purple/5 dark:bg-gadaa-purple/15'
                    : 'border-slate-200 dark:border-slate-700 hover:border-gadaa-green/50'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <span className="font-bold text-sm text-slate-800 dark:text-white leading-tight">
                    {language === 'om' ? camp.titleOm : camp.title}
                  </span>
                  {camp.urgent && (
                    <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full font-bold ml-1 flex-shrink-0">
                      URGENT
                    </span>
                  )}
                </div>
                <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden mb-1">
                  <div className="h-full bg-gradient-to-r from-gadaa-green to-gadaa-purple rounded-full" style={{ width: `${pct}%` }} />
                </div>
                <div className="text-xs text-slate-500">
                  ETB {(camp.raised / 1000000).toFixed(1)}M of {(camp.target / 1000000).toFixed(1)}M ·{' '}
                  {camp.donors.toLocaleString()} contributors
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Cluster Routing & Membership Tier (Gaammee upward) */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
            Target Administrative Cluster (2026 Reconciliation)
          </label>
          <select
            value={targetCluster}
            onChange={(e) => setTargetCluster(e.target.value as ClusterId)}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-sm font-semibold"
          >
            {clustersData.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} · {getLocalized(c.name)} ({c.primaryHubs.join(' & ')})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
            Gumaata Membership Category (Reg. 235)
          </label>
          <select
            value={membershipTier}
            onChange={(e) => setMembershipTier(e.target.value as MonetaryDonation['membershipTier'])}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-sm font-semibold"
          >
            <option value="gaammee_youth">Gaammee Gadaa Age-Grade & Youth</option>
            <option value="citizen">Citizen Member (Oromia Resident)</option>
            <option value="institution">Public / Private Institution</option>
            <option value="diaspora">Oromia Diaspora Community</option>
          </select>
        </div>
      </div>

      {/* Easy Payment Region & Currency Switcher */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/70 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <label className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Globe2 className="w-4 h-4 text-gadaa-purple" />
            2. Easy Contribution Method & Currency
          </label>
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-900 p-1 gap-1">
            <button
              type="button"
              onClick={() => handleRegionSwitch('local')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                paymentRegion === 'local'
                  ? 'bg-gadaa-green text-white shadow'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-800'
              }`}
            >
              🇪🇹 Local Ethiopia (ETB)
            </button>
            <button
              type="button"
              onClick={() => handleRegionSwitch('international')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                paymentRegion === 'international'
                  ? 'bg-gadaa-purple text-white shadow'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-800'
              }`}
            >
              🌍 International / Diaspora
            </button>
          </div>
        </div>

        {/* Foreign Currency Selector when International */}
        {paymentRegion === 'international' && (
          <div className="flex flex-wrap items-center justify-between gap-2 bg-purple-50/80 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/50 rounded-xl px-3.5 py-2.5">
            <span className="text-xs font-bold text-gadaa-purple dark:text-regPurple-300">
              Select Diaspora Currency:
            </span>
            <div className="flex gap-1.5">
              {(['USD', 'EUR', 'GBP'] as const).map((cur) => (
                <button
                  key={cur}
                  type="button"
                  onClick={() => setCurrency(cur)}
                  className={`px-3 py-1 rounded-lg text-xs font-black transition-all ${
                    currency === cur
                      ? 'bg-gadaa-purple text-white shadow'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {CURRENCY_RATES[cur].symbol} {cur}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Preset Amount Buttons */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {presetAmounts.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => {
                setAmount(a);
                setCustomAmount('');
              }}
              className={`py-3 rounded-xl border text-sm font-bold transition-all ${
                amount === a
                  ? 'border-gadaa-green bg-gadaa-green/10 text-gadaa-green ring-1 ring-gadaa-green'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
              }`}
            >
              {currency === 'ETB' ? a.toLocaleString() : `${currencyInfo.symbol}${a}`}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <input
            type="number"
            placeholder={
              currency === 'ETB'
                ? 'Or enter custom ETB amount...'
                : `Or enter custom ${currency} amount...`
            }
            value={customAmount}
            onChange={(e) => {
              setCustomAmount(e.target.value);
              setAmount(0);
            }}
            className="flex-1 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-gadaa-purple/50"
          />
          {currency !== 'ETB' && finalAmountETB > 0 && (
            <div className="px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-800 dark:text-emerald-300 whitespace-nowrap">
              ≈ ETB {finalAmountETB.toLocaleString()} settled
            </div>
          )}
        </div>
      </div>

      {/* Donor Info */}
      <div className="grid sm:grid-cols-2 gap-4">
        <input
          type="text"
          placeholder="Full Name / Organization"
          value={donorName}
          onChange={(e) => setDonorName(e.target.value)}
          disabled={isAnonymous}
          className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white disabled:opacity-50"
        />
        <input
          type="text"
          placeholder="Phone (e.g. 0919639519) or Email (for receipt)"
          value={donorContact}
          onChange={(e) => setDonorContact(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white"
        />
      </div>
      <label className="flex items-center gap-3 text-sm font-medium text-slate-600 dark:text-slate-400 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={isAnonymous}
          onChange={(e) => setIsAnonymous(e.target.checked)}
          className="w-4 h-4 rounded border-slate-300 text-gadaa-purple"
        />
        Keep contribution anonymous in public ledger
      </label>

      {/* Gateway Selection (Filtered by Local vs International, with quick switch) */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-bold text-slate-700 dark:text-slate-300">
            3. Select {paymentRegion === 'local' ? 'Local Ethiopian' : 'International / Diaspora'} Payment Method
          </label>
          <button
            type="button"
            onClick={() => handleRegionSwitch(paymentRegion === 'local' ? 'international' : 'local')}
            className="text-xs font-bold text-gadaa-purple dark:text-regPurple-300 hover:underline"
          >
            Switch to {paymentRegion === 'local' ? 'International Methods →' : '← Local Methods'}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {visibleGateways.map((gw) => (
            <button
              key={gw.id}
              type="button"
              onClick={() => setGateway(gw.id)}
              className={`p-3.5 rounded-2xl border text-center transition-all bg-white dark:bg-slate-800 ${
                gateway === gw.id
                  ? 'border-gadaa-purple ring-2 ring-gadaa-purple/40 bg-gadaa-purple/5 shadow-md'
                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 shadow-sm'
              }`}
            >
              <div className="text-2xl mb-1.5">{gw.logo}</div>
              <div className="font-bold text-sm text-slate-800 dark:text-white">{gw.label}</div>
              <div className="text-[11px] text-slate-500 leading-tight mt-0.5">{gw.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Easy Payment Guide & Optional Reference Input */}
      <div className="rounded-2xl border border-gadaa-purple/30 bg-slate-50/90 dark:bg-slate-800/80 p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-black text-sm text-slate-900 dark:text-white">
            <CreditCard className="w-4 h-4 text-gadaa-purple" />
            <span>Quick Payment Guide — {activeGatewayObj.label}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-black px-2.5 py-1 rounded-lg bg-gadaa-green/10 text-gadaa-green dark:text-emerald-300 border border-gadaa-green/30">
              Account: {activeGatewayObj.accountRef}
            </span>
            <button
              type="button"
              onClick={() =>
                handleCopy(
                  activeGatewayObj.accountRef === OFFICIAL_ACCOUNTS.telebirr.numberLocal ? 'telebirr' : 'cbe',
                  activeGatewayObj.accountRef
                )
              }
              className="text-xs font-bold px-2.5 py-1 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100"
            >
              Copy
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <ol className="flex-1 space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-decimal list-inside">
            {activeGatewayObj.steps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
          <div className="flex-shrink-0 self-center sm:self-auto">
            <RealQRCode
              value={
                activeGatewayObj.accountRef === '0919639519'
                  ? `TELEBIRR|0919639519|ETB${finalAmountETB}|BUSA-GONOFA`
                  : `CBE|1000309599164|SWIFT:CBETETAA|ETB${finalAmountETB}`
              }
              size={88}
              label={`Scan ${activeGatewayObj.accountRef}`}
              darkColor="#08482a"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 pt-1">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
              Transaction / SMS / Bank FT Reference (Optional)
            </label>
            <input
              type="text"
              placeholder={
                activeGatewayObj.id === 'telebirr'
                  ? 'e.g. Telebirr SMS Ref (optional)'
                  : 'e.g. CBE FT2634... / SWIFT Ref (optional)'
              }
              value={externalReference}
              onChange={(e) => setExternalReference(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-white text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
              Attach Payment Slip / Screenshot (Optional)
            </label>
            <label className="w-full px-3.5 py-2.5 rounded-xl border border-dashed border-gadaa-purple/40 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-2 cursor-pointer hover:border-gadaa-green">
              {slipFileName ? (
                <>
                  <FileCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span className="truncate text-emerald-700 dark:text-emerald-300">{slipFileName}</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 text-gadaa-purple flex-shrink-0" />
                  <span>Upload Receipt Image / PDF</span>
                </>
              )}
              <input
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setSlipFileName(file.name);
                    if (file.type.startsWith('image/') && file.size <= 650 * 1024) {
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') setSlipPreviewUrl(reader.result);
                      };
                      reader.readAsDataURL(file);
                    } else {
                      setSlipPreviewUrl('');
                    }
                  }
                }}
              />
            </label>
          </div>
        </div>

        {/* Admin Confirmation Policy Strip across ALL payment methods */}
        <div className="rounded-xl bg-amber-50/90 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800/60 p-3 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
          <ShieldCheck className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-black">Admin Payment Confirmation (All Methods):</span> Payments sent via{' '}
            <strong>{activeGatewayObj.label}</strong> (or any local/international gateway) are recorded as{' '}
            <span className="font-bold underline">Pending Admin Confirmation</span> until an administrator verifies your
            receipt/reference and marks it <strong>Paid</strong> or <strong>Not Paid</strong>.
          </div>
        </div>

        <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-slate-500">Share Gumaata Campaign:</span>
          <SocialShareBar
            title="Support Busa Gonofaa Oromia (Gumaata)"
            message={`Donate via CBE: 1000309599164 (SWIFT: CBETETAA) or Telebirr: 0919639519`}
            compact
          />
        </div>
      </div>

      <button
        onClick={handleConfirm}
        disabled={!finalAmountETB || finalAmountETB < 10}
        className="w-full bg-gradient-to-r from-gadaa-green to-gadaa-purple hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed text-white py-4 rounded-xl font-black text-base transition-all flex items-center justify-center gap-2 shadow-lg"
      >
        <DollarSign className="w-5 h-5" />
        {finalAmountETB > 0
          ? currency === 'ETB'
            ? `Submit Gumaata for Admin Confirmation — ETB ${finalAmountETB.toLocaleString()}`
            : `Submit Gumaata for Admin Confirmation — ${currencyInfo.symbol}${rawSelectedAmount.toLocaleString()} (ETB ${finalAmountETB.toLocaleString()})`
          : 'Select Amount to Continue'}
        <ArrowRight className="w-5 h-5" />
      </button>

      {monetaryDonations.length > 0 && (
        <div className="pt-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/60 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-black text-sm text-slate-800 dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-gadaa-green" />
                Recent Gumaata Ledger & Admin Payment Confirmation
              </h4>
              <p className="text-[11px] text-slate-500">
                Verification status across all payment gateways (Confirmed Paid / Pending / Not Paid)
              </p>
            </div>
            {!canConfirmPayments ? (
              <button
                type="button"
                onClick={() => setActiveTab('rbac-admin')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gadaa-purple hover:bg-purple-800 text-white text-xs font-bold shadow-sm transition-colors"
              >
                <Lock className="w-3.5 h-3.5" /> Admin Confirm Paid / Not Paid
              </button>
            ) : (
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                Admin Active: {currentUser?.fullName}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'pending', label: 'Pending Confirmation' },
                  { id: 'settled', label: 'Paid' },
                  { id: 'failed', label: 'Not Paid' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLedgerStatusFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                    ledgerStatusFilter === tab.id
                      ? 'bg-gadaa-purple text-white'
                      : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <select
              value={ledgerGatewayFilter}
              onChange={(e) => setLedgerGatewayFilter(e.target.value as 'all' | MonetaryDonation['paymentGateway'])}
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-bold"
            >
              <option value="all">All Payment Methods</option>
              {PAYMENT_GATEWAYS.map((gw) => (
                <option key={gw.id} value={gw.id}>
                  {gw.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {monetaryDonations
              .filter(
                (d) =>
                  (ledgerStatusFilter === 'all' || d.status === ledgerStatusFilter) &&
                  (ledgerGatewayFilter === 'all' || d.paymentGateway === ledgerGatewayFilter)
              )
              .slice(0, 8)
              .map((d) => {
                const cl = getClusterById(d.clusterId);
                const statusDisplay = PAYMENT_STATUS_DISPLAY[d.status];
                const gwLabel = PAYMENT_GATEWAYS.find((g) => g.id === d.paymentGateway)?.label || d.paymentGateway;
                return (
                  <div
                    key={d.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-800 dark:text-white">
                          {d.isAnonymous ? '🔒 Anonymous' : d.donorName}
                        </span>
                        <span className="text-[11px] font-bold text-gadaa-purple dark:text-regPurple-300">
                          [{cl.code}]
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                          {gwLabel}
                        </span>
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${statusDisplay.badgeClass}`}>
                          {statusDisplay.label}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 flex flex-wrap gap-x-3 gap-y-0.5">
                        <span>{d.campaignTitle}</span>
                        {d.externalReference && <span className="font-mono">Ref: {d.externalReference}</span>}
                        {d.slipFileName && <span className="text-emerald-600">Slip: {d.slipFileName}</span>}
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2 flex-shrink-0">
                      <span className="font-black text-gadaa-green">ETB {d.amountETB.toLocaleString()}</span>
                      {canConfirmPayments && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={d.status === 'settled'}
                            onClick={() => confirmMonetaryDonation(d.id, 'paid')}
                            className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-35 text-white text-[10px] font-bold"
                          >
                            Paid
                          </button>
                          <button
                            type="button"
                            disabled={d.status === 'failed'}
                            onClick={() => confirmMonetaryDonation(d.id, 'not_paid')}
                            className="px-2 py-1 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-35 text-white text-[10px] font-bold"
                          >
                            Not Paid
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
};

// ======== IN-KIND PIPELINE (MANA KUUSAA MIDHAANII) ========
const InKindPipeline: React.FC = () => {
  const { getLocalized } = useLanguage();
  const { addInKindManifest } = useAppState();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [propertyType, setPropertyType] = useState<PropertyType>('grain');
  const [itemDescription, setItemDescription] = useState('');
  const [quantity, setQuantity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [donorName, setDonorName] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [originCluster, setOriginCluster] = useState<ClusterId>('southeast_oromia');
  const [originZone, setOriginZone] = useState('arsi');
  const [originWoreda, setOriginWoreda] = useState('');
  const [originKebele, setOriginKebele] = useState('');
  const [qaGrade, setQaGrade] = useState<'Grade A' | 'Grade B' | 'Moisture Check'>('Grade A');
  const [cargoToken, setCargoToken] = useState<InKindDonationManifest | null>(null);

  const selectedPropType = PROPERTY_TYPES.find((p) => p.id === propertyType)!;
  const clusterZones = zonesData.filter((z) => z.clusterId === originCluster);
  const allocatedHub = warehouseHubs.find((h) => h.clusterId === originCluster) || warehouseHubs[0];

  const handleClusterChange = (cid: ClusterId) => {
    setOriginCluster(cid);
    const firstZone = zonesData.find((z) => z.clusterId === cid);
    if (firstZone) setOriginZone(firstZone.legacy_zone_id);
  };

  const handleGenerate = () => {
    const manifest: InKindDonationManifest = {
      id: `ik-${generateId()}`,
      trackingCode: `BG-MK-${generateId()}`,
      donorName,
      donorPhone,
      clusterId: originCluster,
      legacy_zone_id: originZone,
      originZone,
      originWoreda: originWoreda || 'Central Aanaa',
      originKebele: originKebele || 'Kebele 01',
      propertyType,
      itemDescription: itemDescription || selectedPropType.label,
      quantityUnits: `${quantity} ${selectedPropType.unit}`,
      estimatedWeightKg: Number(weightKg) || Number(quantity) * 100,
      qaCheckGrade: qaGrade,
      allocatedWarehouseId: allocatedHub.id,
      allocatedWarehouseName: getLocalized(allocatedHub.name),
      status: 'pledged',
      pledgeDate: new Date().toISOString(),
      qrPayload: `BG-MK::${originCluster}::${originZone}::${generateHash()}`,
    };
    addInKindManifest(manifest);
    setCargoToken(manifest);
    setStep(3);
  };

  if (step === 3 && cargoToken) {
    const cl = getClusterById(cargoToken.clusterId);
    return (
      <div className="glass-card rounded-2xl p-6 border-2 border-gadaa-green shadow-xl max-w-lg mx-auto">
        <div className="text-center mb-4">
          <div className="w-14 h-14 bg-gadaa-green/10 rounded-full flex items-center justify-center mx-auto mb-3">
            <Printer className="w-7 h-7 text-gadaa-green" />
          </div>
          <h3 className="font-black text-lg text-slate-900 dark:text-white">
            Mana Kuusaa Midhaanii Cargo Token Generated
          </h3>
          <p className="text-sm text-slate-500">Present at the Cluster Warehouse for weight & QA check</p>
        </div>

        <div className="border-2 border-dashed border-gadaa-purple/40 rounded-xl p-5 space-y-2.5 mb-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-9 h-9 rounded-full overflow-hidden border border-gadaa-purple bg-white flex-shrink-0">
              <img src="/logo.png" alt="BG" className="w-full h-full object-cover" />
            </div>
            <div>
              <div className="font-black text-gadaa-green text-sm">BUUSAA GONOFAA · MANA KUUSAA MIDHAANII</div>
              <div className="text-xs text-gadaa-purple font-bold">
                {cl.code} · {getLocalized(cl.name)}
              </div>
            </div>
          </div>
          {[
            { label: 'Tracking Code', value: cargoToken.trackingCode },
            { label: 'Property Type', value: cargoToken.propertyType.replace('_', ' ') },
            { label: 'Quantity / Weight', value: `${cargoToken.quantityUnits} (~${cargoToken.estimatedWeightKg} kg)` },
            { label: 'QA Grade', value: cargoToken.qaCheckGrade || 'Grade A' },
            { label: 'Donor', value: cargoToken.donorName },
            { label: 'Origin Hierarchy', value: `${cargoToken.originKebele}, ${cargoToken.originWoreda} (${cargoToken.legacy_zone_id})` },
            { label: 'Destination Hub', value: cargoToken.allocatedWarehouseName },
            { label: 'Status', value: '🟡 PLEDGED — Ready for Intake Weight & QA' },
          ].map((row, i) => (
            <div
              key={i}
              className="flex justify-between text-xs sm:text-sm border-b border-slate-100 dark:border-slate-700 pb-2 last:border-0"
            >
              <span className="text-slate-500">{row.label}</span>
              <span className="font-bold text-slate-800 dark:text-white text-right ml-4">{row.value}</span>
            </div>
          ))}
          <div className="text-center pt-2 flex flex-col items-center">
            <RealQRCode
              value={cargoToken.qrPayload}
              size={108}
              label={`Scan ${cargoToken.trackingCode}`}
              darkColor="#4c1d95"
            />
            <p className="text-xs text-slate-400 font-mono break-all mt-1">{cargoToken.qrPayload}</p>
          </div>
        </div>

        <button
          onClick={() => {
            setStep(1);
            setCargoToken(null);
            setDonorName('');
            setQuantity('');
          }}
          className="w-full bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white py-3 rounded-xl font-bold text-sm hover:opacity-90"
        >
          Register Another In-Kind Pledge
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center gap-2 mb-4">
        {[1, 2, 3].map((s) => (
          <React.Fragment key={s}>
            <div className={`flex items-center gap-2 ${s <= step ? 'text-gadaa-green' : 'text-slate-400'}`}>
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm border-2 ${
                  s < step
                    ? 'bg-gadaa-green border-gadaa-green text-white'
                    : s === step
                    ? 'border-gadaa-purple text-gadaa-purple'
                    : 'border-slate-300 dark:border-slate-600 text-slate-400'
                }`}
              >
                {s < step ? '✓' : s}
              </div>
              <span className="text-xs font-semibold hidden sm:block">
                {s === 1 ? 'Pledge & Kebele Origin' : s === 2 ? 'Cluster Warehouse & QA' : 'Cargo Token'}
              </span>
            </div>
            {s < 3 && <div className={`flex-1 h-0.5 ${s < step ? 'bg-gadaa-green' : 'bg-slate-200 dark:bg-slate-700'}`} />}
          </React.Fragment>
        ))}
      </div>

      {step === 1 && (
        <>
          <div>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">
              Property / Commodity Type (Mana Kuusaa Midhaanii)
            </label>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {PROPERTY_TYPES.map((pt) => {
                const Icon = pt.icon;
                return (
                  <button
                    key={pt.id}
                    onClick={() => setPropertyType(pt.id)}
                    className={`flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all ${
                      propertyType === pt.id
                        ? 'border-gadaa-purple bg-gadaa-purple/5 dark:bg-gadaa-purple/15'
                        : 'border-slate-200 dark:border-slate-700 hover:border-gadaa-green/50'
                    }`}
                  >
                    <Icon className={`w-5 h-5 flex-shrink-0 ${propertyType === pt.id ? 'text-gadaa-purple' : 'text-slate-500'}`} />
                    <div>
                      <div className="font-semibold text-xs sm:text-sm text-slate-800 dark:text-white">{pt.label}</div>
                      <div className="text-[11px] text-slate-500">Unit: {pt.unit}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Item Description</label>
              <input
                value={itemDescription}
                onChange={(e) => setItemDescription(e.target.value)}
                placeholder="e.g. Red Teff / Borena Cattle"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                Quantity ({selectedPropType.unit}) *
              </label>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="Quantity"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                Intake Weight (Kg)
              </label>
              <input
                type="number"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                placeholder="Weight in kg"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <input
              value={donorName}
              onChange={(e) => setDonorName(e.target.value)}
              placeholder="Donor / Co-op Full Name *"
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            />
            <input
              value={donorPhone}
              onChange={(e) => setDonorPhone(e.target.value)}
              placeholder="Donor Phone"
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            />
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                2026 Cluster Routing
              </label>
              <select
                value={originCluster}
                onChange={(e) => handleClusterChange(e.target.value as ClusterId)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              >
                {clustersData.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} · {getLocalized(c.shortName)} ({c.primaryHubs.join(' & ')})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                Legacy Zone (<code className="font-mono text-gadaa-purple">legacy_zone_id</code>)
              </label>
              <select
                value={originZone}
                onChange={(e) => setOriginZone(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              >
                {clusterZones.map((z) => (
                  <option key={z.id} value={z.legacy_zone_id}>
                    {getLocalized(z.name)} ({z.legacy_zone_id})
                  </option>
                ))}
              </select>
            </div>
            <input
              value={originWoreda}
              onChange={(e) => setOriginWoreda(e.target.value)}
              placeholder="Origin Aanaa (Woreda) / City Admin"
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            />
            <input
              value={originKebele}
              onChange={(e) => setOriginKebele(e.target.value)}
              placeholder="Origin Kebele"
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            />
          </div>

          <button
            onClick={() => setStep(2)}
            disabled={!quantity || !donorName}
            className="w-full bg-gradient-to-r from-gadaa-green to-gadaa-purple disabled:opacity-40 disabled:cursor-not-allowed text-white py-3.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-md"
          >
            Next: Allocate Cluster Warehouse & QA <ChevronRight className="w-4 h-4" />
          </button>
        </>
      )}

      {step === 2 && (
        <>
          <div className="bg-gadaa-green/5 dark:bg-gadaa-green/10 border-2 border-gadaa-green/30 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-gadaa-green font-bold">
                <Truck className="w-5 h-5" />
                Auto-Allocated Cluster Warehouse Hub
              </div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-gadaa-purple text-white">
                {allocatedHub.qaGrade}
              </span>
            </div>
            <div className="font-black text-lg text-slate-900 dark:text-white">{getLocalized(allocatedHub.name)}</div>
            <div className="text-xs text-slate-600 dark:text-slate-400">{allocatedHub.location}</div>
            <div className="grid grid-cols-3 gap-3 text-center text-sm">
              <div className="bg-white dark:bg-slate-700 rounded-xl p-2">
                <div className="font-bold text-slate-800 dark:text-white">{allocatedHub.capacityTons.toLocaleString()}T</div>
                <div className="text-xs text-slate-500">Capacity</div>
              </div>
              <div className="bg-white dark:bg-slate-700 rounded-xl p-2">
                <div className="font-bold text-gadaa-green">{allocatedHub.grainStockQtl.toLocaleString()}</div>
                <div className="text-xs text-slate-500">Grain Qtl</div>
              </div>
              <div className="bg-white dark:bg-slate-700 rounded-xl p-2">
                <div className="font-bold text-gadaa-purple dark:text-regPurple-300">{allocatedHub.kebeleDistributionCount}</div>
                <div className="text-xs text-slate-500">Kebeles Served</div>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Pre-Intake Quality Check Standard
              </label>
              <select
                value={qaGrade}
                onChange={(e) => setQaGrade(e.target.value as typeof qaGrade)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold"
              >
                <option value="Grade A">Grade A — Sovereign Food Reserve Ready</option>
                <option value="Grade B">Grade B — Rapid Relief Distribution</option>
                <option value="Moisture Check">Pending Moisture & Veterinary Inspection</option>
              </select>
            </div>
          </div>

          <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-xl p-3 flex items-start gap-2 text-xs text-amber-800 dark:text-amber-300">
            <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>
              Present the Cargo Token at the Cluster Hub above. Warehouse officers log final intake weight, QA grade, and Kebele beneficiary dispatch.
            </span>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setStep(1)}
              className="flex-1 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 py-3 rounded-xl font-bold text-sm"
            >
              ← Back
            </button>
            <button
              onClick={handleGenerate}
              className="flex-1 bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white py-3 rounded-xl font-bold text-sm hover:opacity-90 flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4" /> Generate Cargo Token
            </button>
          </div>
        </>
      )}
    </div>
  );
};

// ======== CLUSTER RECONCILIATION LEDGER ========
const LedgerView: React.FC = () => {
  const { getLocalized } = useLanguage();
  const { monetaryDonations, confirmMonetaryDonation, inKindManifests, updateManifestStatus, currentUser } =
    useAppState();
  const canConfirmPayments = hasPermission(currentUser?.role, 'confirm_payments');
  const paidDonations = monetaryDonations.filter((d) => d.status === 'settled');
  const pendingCount = monetaryDonations.filter((d) => d.status === 'pending').length;
  const totalETB = paidDonations.reduce((s, d) => s + d.amountETB, 0);

  const clusterReconciliationData = clustersData.map((c) => {
    const cashSum = paidDonations
      .filter((d) => d.clusterId === c.id)
      .reduce((acc, d) => acc + d.amountETB, 0);
    const inKindCount = inKindManifests.filter((m) => m.clusterId === c.id).length;
    return {
      name: getLocalized(c.shortName).replace(' Oromia', ''),
      cashM: Number((cashSum / 1000).toFixed(1)),
      inKindCount,
    };
  });

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Gumaata Confirmed Paid', value: `ETB ${totalETB.toLocaleString()}`, icon: DollarSign, color: 'text-gadaa-green' },
          {
            label: 'Confirmed Paid / Pending Review',
            value: `${paidDonations.length} Paid · ${pendingCount} Pending`,
            icon: BarChart3,
            color: 'text-gadaa-purple',
          },
          { label: 'Mana Kuusaa Manifests', value: inKindManifests.length.toString(), icon: Package, color: 'text-amber-600' },
        ].map((s, i) => (
          <div key={i} className="glass-card rounded-xl border border-slate-200 dark:border-slate-700 p-4">
            <s.icon className={`w-6 h-6 mb-2 ${s.color}`} />
            <div className="font-black text-xl text-slate-900 dark:text-white">{s.value}</div>
            <div className="text-xs text-slate-500">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Official Settlement Accounts Summary */}
      <div className="glass-card rounded-2xl border border-gadaa-green/30 p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-white">
          <ShieldCheck className="w-4 h-4 text-gadaa-green" />
          <span>Official Settlement Accounts:</span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="px-3 py-1 rounded-lg bg-gadaa-purple/10 text-gadaa-purple dark:text-regPurple-300 font-mono font-bold">
            CBE: {OFFICIAL_ACCOUNTS.cbe.accountNumber} (SWIFT: {OFFICIAL_ACCOUNTS.cbe.swift})
          </span>
          <span className="px-3 py-1 rounded-lg bg-gadaa-green/10 text-gadaa-green dark:text-emerald-300 font-mono font-bold">
            Telebirr: {OFFICIAL_ACCOUNTS.telebirr.numberLocal} ({OFFICIAL_ACCOUNTS.telebirr.numberIntl})
          </span>
        </div>
      </div>

      {/* Cluster-Level Reconciliation Dashboard Chart */}
      <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-black text-sm text-slate-800 dark:text-white">
            6-Cluster Gumaata Reconciliation Dashboard (ETB Thousands)
          </h4>
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-gadaa-purple/10 text-gadaa-purple dark:text-regPurple-300">
            Gaaddisa Audited
          </span>
        </div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={clusterReconciliationData} margin={{ top: 5, right: 12, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.2} />
              <XAxis
                dataKey="name"
                interval={0}
                padding={{ left: 12, right: 12 }}
                tick={{ fontSize: 11, fill: '#64748b' }}
              />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
              <RechartsTooltip />
              <Bar dataKey="cashM" name="ETB (Thousands)" fill="#0d6b3e" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <h4 className="font-bold text-sm text-slate-700 dark:text-slate-300 mb-3">Monetary Transaction Ledger</h4>
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-700/50 text-xs text-slate-600 dark:text-slate-400 uppercase">
              <tr>
                {['Donor', 'Cluster', 'Campaign', 'Amount (ETB)', 'Gateway & Ref', 'Admin Confirmation'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {monetaryDonations.map((d) => {
                const cl = getClusterById(d.clusterId);
                const statusDisplay = PAYMENT_STATUS_DISPLAY[d.status];
                return (
                  <tr key={d.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-800 dark:text-white">
                      {d.isAnonymous ? '🔒 Anonymous' : d.donorName}
                    </td>
                    <td className="px-4 py-3 text-xs font-bold text-gadaa-purple dark:text-regPurple-300">
                      {cl.code} · {getLocalized(cl.shortName)}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400 text-xs">{d.campaignTitle}</td>
                    <td className="px-4 py-3 font-bold text-gadaa-green">{d.amountETB.toLocaleString()}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400 capitalize text-xs">
                      <div>{d.paymentGateway.replace('_', ' ')}</div>
                      {d.targetAccount && <div className="font-mono text-[10px] text-slate-400">{d.targetAccount}</div>}
                      {d.externalReference && <div className="font-mono text-[10px] text-slate-500">Ref: {d.externalReference}</div>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${statusDisplay.badgeClass}`}>
                          {statusDisplay.label}
                        </span>
                        {canConfirmPayments && (
                          <>
                            <button
                              type="button"
                              disabled={d.status === 'settled'}
                              onClick={() => confirmMonetaryDonation(d.id, 'paid')}
                              className="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 disabled:opacity-35 text-white text-[10px] font-bold"
                            >
                              Paid
                            </button>
                            <button
                              type="button"
                              disabled={d.status === 'failed'}
                              onClick={() => confirmMonetaryDonation(d.id, 'not_paid')}
                              className="px-2 py-0.5 rounded bg-red-600 hover:bg-red-700 disabled:opacity-35 text-white text-[10px] font-bold"
                            >
                              Not Paid
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {inKindManifests.length > 0 && (
        <div>
          <h4 className="font-bold text-sm text-slate-700 dark:text-slate-300 mb-3">
            Mana Kuusaa Midhaanii — In-Kind Intake & Kebele Distribution Ledger
          </h4>
          <div className="space-y-3">
            {inKindManifests.map((m) => {
              const cl = getClusterById(m.clusterId);
              return (
                <div
                  key={m.id}
                  className="glass-card rounded-xl border border-slate-200 dark:border-slate-700 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-800 dark:text-white">{m.trackingCode}</span>
                        <span className="text-[10px] font-black px-2 py-0.5 rounded bg-gadaa-purple/10 text-gadaa-purple dark:text-regPurple-300">
                          {cl.code} · {m.legacy_zone_id}
                        </span>
                        {m.qaCheckGrade && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-700">
                            {m.qaCheckGrade}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {m.donorName} · {m.quantityUnits} ({m.estimatedWeightKg.toLocaleString()} kg) · {m.originKebele || m.originWoreda}
                      </div>
                      <div className="text-xs text-slate-500">→ {m.allocatedWarehouseName}</div>
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full uppercase ${
                          m.status === 'distributed'
                            ? 'bg-purple-100 text-purple-700'
                            : m.status === 'verified_ingested'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {m.status.replace('_', ' ')}
                      </span>
                      {m.status === 'pledged' && (
                        <button
                          onClick={() => updateManifestStatus(m.id, 'verified_ingested', 'Cluster QA Officer')}
                          className="text-xs bg-gadaa-green text-white px-2.5 py-1 rounded-lg hover:bg-gadaa-greenDark"
                        >
                          ✓ Verify Weight & Ingest
                        </button>
                      )}
                      {m.status === 'verified_ingested' && (
                        <button
                          onClick={() => updateManifestStatus(m.id, 'distributed', 'Aanaa Kebele Committee')}
                          className="text-xs bg-gadaa-purple text-white px-2.5 py-1 rounded-lg hover:bg-gadaa-purpleDark"
                        >
                          → Dispatch to Kebele Beneficiaries
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

// ======== MAIN COMPONENT ========
const MobilizationSection: React.FC = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'monetary' | 'inkind' | 'ledger'>('monetary');

  const tabs = [
    { id: 'monetary' as const, label: t.mobilization?.tabMonetary, icon: DollarSign },
    { id: 'inkind' as const, label: t.mobilization?.tabInKind, icon: Package },
    { id: 'ledger' as const, label: t.mobilization?.tabLedger, icon: BarChart3 },
  ];

  return (
    <section className="py-12 px-4 sm:px-6 max-w-screen-2xl mx-auto space-y-8">
      {/* Decorated Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-oromia-hero text-white p-6 sm:p-8 shadow-xl border border-white/10 text-center">
        <div className="absolute inset-0 bg-oromo-weave opacity-50 pointer-events-none" />
        <div className="relative max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-3.5 py-1 rounded-full text-xs font-bold text-gadaa-gold mb-3">
            Uummata irraa · Uummataan · Uummataaf · Gumaata Engine
          </div>
          <h2 className="text-2xl sm:text-3xl font-black mb-2">{t.mobilization?.title}</h2>
          <p className="text-green-100/90 text-sm">{t.mobilization?.subtitle}</p>
        </div>
      </div>

      {/* Tab switcher */}
      <div className="flex flex-col sm:flex-row bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl p-1.5 gap-1.5 max-w-3xl mx-auto shadow-sm">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-xs sm:text-sm transition-all ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'monetary' && <MonetaryPipeline />}
      {activeTab === 'inkind' && <InKindPipeline />}
      {activeTab === 'ledger' && <LedgerView />}
    </section>
  );
};

export default MobilizationSection;
