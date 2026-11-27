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
import { backendService } from '../../services/backendService';

const PAYMENT_GATEWAYS = [
  { id: 'telebirr', label: 'Telebirr', logo: '📱', desc: 'Ethio Telecom M-Wallet', domestic: true },
  { id: 'cbe_birr', label: 'CBE Birr', logo: '🏦', desc: 'Commercial Bank of Ethiopia', domestic: true },
  { id: 'sinqee', label: 'Sinqee Bank', logo: '🟣', desc: 'Oromia Social & Micro Bank', domestic: true },
  { id: 'cooppay', label: 'CoopPay', logo: '💚', desc: 'Cooperative Bank of Oromia', domestic: true },
  { id: 'awash_birr', label: 'Awash Birr', logo: '🏧', desc: 'Awash Bank', domestic: true },
  { id: 'chapa', label: 'Chapa', logo: '⚡', desc: 'Ethiopia Gateway', domestic: true },
  { id: 'card_visa', label: 'Visa Card', logo: '💳', desc: 'Diaspora / International', domestic: false },
  { id: 'card_mastercard', label: 'Mastercard', logo: '🌐', desc: 'Diaspora / International', domestic: false },
];

const DONATION_AMOUNTS = [500, 1000, 2500, 5000, 10000, 25000];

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
  const { addMonetaryDonation, monetaryDonations } = useAppState();
  const [step, setStep] = useState<1 | 3>(1);
  const [selectedCampaign, setSelectedCampaign] = useState(CAMPAIGNS[0].id);
  const [targetCluster, setTargetCluster] = useState<ClusterId>('south_oromia');
  const [membershipTier, setMembershipTier] = useState<MonetaryDonation['membershipTier']>('citizen');
  const [amount, setAmount] = useState<number>(1000);
  const [customAmount, setCustomAmount] = useState('');
  const [gateway, setGateway] = useState('telebirr');
  const [donorName, setDonorName] = useState('');
  const [donorContact, setDonorContact] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [receipt, setReceipt] = useState<MonetaryDonation | null>(null);
  const [selectedCert, setSelectedCert] = useState<MonetaryDonation | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const finalAmount = amount || Number(customAmount);

  const handleConfirm = async () => {
    if (!finalAmount || finalAmount < 10) return;
    setIsProcessing(true);

    const campaign = CAMPAIGNS.find((c) => c.id === selectedCampaign)!;
    const gwResult = await backendService.initiateGatewayPayment({
      amountETB: finalAmount,
      gateway,
      clusterId: targetCluster,
      donorName: isAnonymous ? 'Anonymous' : donorName || 'Gumaata Contributor',
      donorContact,
      campaignTitle: campaign.title,
    });

    if (gwResult.mode === 'live' && gwResult.checkoutUrl) {
      window.open(gwResult.checkoutUrl, '_blank', 'noopener,noreferrer');
    }

    const donation: MonetaryDonation = {
      id: `md-${generateId()}`,
      transactionHash: gwResult.txRef || generateHash(),
      donorName: isAnonymous ? 'Anonymous' : donorName || 'Gumaata Contributor',
      donorContact,
      amountETB: finalAmount,
      paymentGateway: gateway as MonetaryDonation['paymentGateway'],
      clusterId: targetCluster,
      membershipTier,
      campaignId: selectedCampaign,
      campaignTitle: campaign.title,
      isAnonymous,
      status: 'settled',
      timestamp: new Date().toISOString(),
      cryptographicQRHash: generateHash(),
      smsReceiptCode: `SMS-8181-${Math.floor(1000 + Math.random() * 8999)}`,
    };
    addMonetaryDonation(donation);
    setReceipt(donation);
    setStep(3);
    setIsProcessing(false);
  };

  if (isProcessing) {
    return (
      <div className="glass-card rounded-2xl p-10 border border-gadaa-purple/30 shadow-xl text-center max-w-md mx-auto">
        <div className="animate-spin w-12 h-12 border-4 border-gadaa-purple border-t-gadaa-green rounded-full mx-auto mb-6" />
        <h3 className="font-black text-xl text-slate-900 dark:text-white mb-2">Processing Gumaata Gateway...</h3>
        <p className="text-slate-500 text-sm">
          Connecting to {PAYMENT_GATEWAYS.find((g) => g.id === gateway)?.label} & generating trilingual PDF/SMS receipt...
        </p>
      </div>
    );
  }

  if (step === 3 && receipt) {
    const cl = getClusterById(receipt.clusterId);
    return (
      <div className="glass-card rounded-2xl p-8 border-2 border-gadaa-green shadow-xl text-center max-w-lg mx-auto">
        <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8 text-emerald-600" />
        </div>
        <h3 className="font-black text-xl text-slate-900 dark:text-white mb-1">
          Galatoomaa! / እናመሰግናለን! / Thank You!
        </h3>
        <p className="text-slate-500 text-sm mb-4">
          Your Gumaata contribution has been reconciled to <strong>{getLocalized(cl.name)}</strong>.
        </p>

        <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 mb-4 text-left space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Amount</span>
            <span className="font-black text-gadaa-green">ETB {receipt.amountETB.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Routed Cluster</span>
            <span className="font-bold text-gadaa-purple dark:text-regPurple-300">
              {cl.code} · {cl.primaryHubs.join(' & ')}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Gadaa Tier</span>
            <span className="font-bold capitalize text-slate-800 dark:text-white">
              {receipt.membershipTier?.replace('_', ' ')}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Gateway</span>
            <span className="font-bold text-slate-800 dark:text-white capitalize">
              {receipt.paymentGateway.replace('_', ' ')}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">SMS Receipt</span>
            <span className="font-mono text-xs font-bold text-emerald-600 flex items-center gap-1">
              <Smartphone className="w-3.5 h-3.5" /> {receipt.smsReceiptCode}
            </span>
          </div>
        </div>

        <div className="border-2 border-dashed border-gadaa-purple/30 rounded-xl p-4 mb-4">
          <QrCode className="w-14 h-14 mx-auto text-gadaa-purple mb-2" />
          <p className="text-xs text-slate-500 font-mono break-all">{receipt.cryptographicQRHash}</p>
          <p className="text-xs text-slate-400 mt-1">Regulation 235 Multilingual Cryptographic Receipt</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => setSelectedCert(receipt)}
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

        {selectedCert && <DonationCertificateModal donation={selectedCert} onClose={() => setSelectedCert(null)} />}
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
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

      {/* Amount */}
      <div>
        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">
          2. Contribution Amount (ETB)
        </label>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 mb-3">
          {DONATION_AMOUNTS.map((a) => (
            <button
              key={a}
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
              {a.toLocaleString()}
            </button>
          ))}
        </div>
        <input
          type="number"
          placeholder="Or enter custom ETB amount..."
          value={customAmount}
          onChange={(e) => {
            setCustomAmount(e.target.value);
            setAmount(0);
          }}
          className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-gadaa-purple/50"
        />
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
          placeholder="Phone (for SMS receipt) / Email"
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

      {/* Gateway Selection */}
      <div>
        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">
          3. Select Payment Rail (Local & Diaspora)
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {PAYMENT_GATEWAYS.map((gw) => (
            <button
              key={gw.id}
              onClick={() => setGateway(gw.id)}
              className={`p-3.5 rounded-2xl border text-center transition-all bg-white dark:bg-slate-800 ${
                gateway === gw.id
                  ? 'border-gadaa-purple ring-2 ring-gadaa-purple/40 bg-gadaa-purple/5'
                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 shadow-sm'
              }`}
            >
              <div className="text-2xl mb-1.5">{gw.logo}</div>
              <div className="font-bold text-sm text-slate-800 dark:text-white">{gw.label}</div>
              <div className="text-[11px] text-slate-500 leading-tight mt-0.5">{gw.desc}</div>
              {!gw.domestic && <div className="text-[10px] font-bold text-blue-500 mt-1">Diaspora</div>}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={handleConfirm}
        disabled={!finalAmount || finalAmount < 10}
        className="w-full bg-gradient-to-r from-gadaa-green to-gadaa-purple hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed text-white py-4 rounded-xl font-black text-base transition-all flex items-center justify-center gap-2 shadow-lg"
      >
        <DollarSign className="w-5 h-5" />
        {finalAmount > 0 ? `Complete Gumaata — ETB ${finalAmount.toLocaleString()}` : 'Select Amount to Continue'}
        <ArrowRight className="w-5 h-5" />
      </button>

      {monetaryDonations.length > 0 && (
        <div className="pt-2">
          <h4 className="font-bold text-sm text-slate-700 dark:text-slate-300 mb-2">Recent Gumaata Ledger</h4>
          <div className="space-y-2 max-h-44 overflow-y-auto">
            {monetaryDonations.slice(0, 5).map((d) => {
              const cl = getClusterById(d.clusterId);
              return (
                <div
                  key={d.id}
                  className="flex items-center justify-between bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm"
                >
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-white">
                      {d.isAnonymous ? '🔒 Anonymous' : d.donorName}
                    </span>
                    <span className="text-[11px] font-bold text-gadaa-purple dark:text-regPurple-300 ml-2">
                      [{cl.code}]
                    </span>
                    <span className="text-slate-500 text-xs ml-2 hidden sm:inline">{d.campaignTitle}</span>
                  </div>
                  <span className="font-black text-gadaa-green">ETB {d.amountETB.toLocaleString()}</span>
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
          <div className="text-center pt-2">
            <QrCode className="w-14 h-14 mx-auto text-gadaa-purple mb-1" />
            <p className="text-xs text-slate-400 font-mono break-all">{cargoToken.qrPayload}</p>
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
  const { monetaryDonations, inKindManifests, updateManifestStatus } = useAppState();
  const totalETB = monetaryDonations.reduce((s, d) => s + d.amountETB, 0);

  const clusterReconciliationData = clustersData.map((c) => {
    const cashSum = monetaryDonations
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
          { label: 'Total Gumaata Settled', value: `ETB ${totalETB.toLocaleString()}`, icon: DollarSign, color: 'text-gadaa-green' },
          { label: 'Verified Transactions', value: monetaryDonations.length.toString(), icon: BarChart3, color: 'text-gadaa-purple' },
          { label: 'Mana Kuusaa Manifests', value: inKindManifests.length.toString(), icon: Package, color: 'text-amber-600' },
        ].map((s, i) => (
          <div key={i} className="glass-card rounded-xl border border-slate-200 dark:border-slate-700 p-4">
            <s.icon className={`w-6 h-6 mb-2 ${s.color}`} />
            <div className="font-black text-xl text-slate-900 dark:text-white">{s.value}</div>
            <div className="text-xs text-slate-500">{s.label}</div>
          </div>
        ))}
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
                {['Donor', 'Cluster', 'Campaign', 'Amount (ETB)', 'Gateway', 'Status'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {monetaryDonations.map((d) => {
                const cl = getClusterById(d.clusterId);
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
                      {d.paymentGateway.replace('_', ' ')}
                    </td>
                    <td className="px-4 py-3">
                      <span className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 text-xs px-2 py-0.5 rounded-full font-bold">
                        {d.status}
                      </span>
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
