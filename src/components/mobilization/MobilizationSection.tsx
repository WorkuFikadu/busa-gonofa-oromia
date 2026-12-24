import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAppState } from '../../context/AppStateContext';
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

const CURRENCY_RATES: Record<
  'ETB' | 'USD' | 'EUR' | 'GBP',
  { symbol: string; rateToETB: number; label: string; labelOm: string; labelAm: string }
> = {
  ETB: { symbol: 'ETB', rateToETB: 1, label: 'Ethiopian Birr (Local)', labelOm: 'Birrii Itoophiyaa (Biyya Keessaa)', labelAm: 'የኢትዮጵያ ብር (ሀገር ውስጥ)' },
  USD: { symbol: '$', rateToETB: 125, label: 'US Dollar (Diaspora)', labelOm: 'Doolaara Ameerikaa (Diyaaspooraa)', labelAm: 'የአሜሪካ ዶላር (ዲያስፖራ)' },
  EUR: { symbol: '€', rateToETB: 135, label: 'Euro (Diaspora)', labelOm: 'Yuuroo (Diyaaspooraa)', labelAm: 'ዩሮ (ዲያስፖራ)' },
  GBP: { symbol: '£', rateToETB: 158, label: 'British Pound (Diaspora)', labelOm: 'Paawundii Biriitish (Diyaaspooraa)', labelAm: 'የብሪታንያ ፓውንድ (ዲያስፖራ)' },
};

interface PaymentGatewayItem {
  id: string;
  label: string;
  labelOm?: string;
  labelAm?: string;
  logo: string;
  desc: string;
  descOm: string;
  descAm: string;
  domestic: boolean;
  accountRef: string;
  ussd: string;
  steps: string[];
  stepsOm: string[];
  stepsAm: string[];
}

const PAYMENT_GATEWAYS: PaymentGatewayItem[] = [
  {
    id: 'telebirr',
    label: 'Telebirr',
    logo: '📱',
    desc: 'Direct to 0919639519 · *127#',
    descOm: 'Kallattiin gara 0919639519 · *127#',
    descAm: 'በቀጥታ ወደ 0919639519 · *127#',
    domestic: true,
    accountRef: '0919639519',
    ussd: '*127#',
    steps: [
      'Open Telebirr App or dial *127#',
      'Send Gumaata to 0919639519 (+251 919 639 519)',
      'Enter SMS confirmation ref below (optional) & tap Complete',
    ],
    stepsOm: [
      'Appii Telebirr bani ykn *127# bilbili',
      'Gumaata gara 0919639519 (+251 919 639 519) ergi',
      'Koodii SMS armaan gaditti galchi (dirqama miti) & Xumuri cuqaasi',
    ],
    stepsAm: [
      'የቴሌብር መተግበሪያ ይክፈቱ ወይም *127# ይደውሉ',
      'ጉማታን ወደ 0919639519 (+251 919 639 519) ይላኩ',
      'ከታች የSMS ማረጋገጫ ኮድ ያስገቡ (አማራጭ) እና ያጠናቅቁ',
    ],
  },
  {
    id: 'cbe_birr',
    label: 'CBE / CBE Birr',
    logo: '🏦',
    desc: 'Account 1000309599164 · *889#',
    descOm: 'Herrega 1000309599164 · *889#',
    descAm: 'ሂሳብ 1000309599164 · *889#',
    domestic: true,
    accountRef: '1000309599164',
    ussd: '*889#',
    steps: [
      'Open CBE Mobile App, CBE Birr, or dial *889#',
      'Transfer to CBE Account 1000309599164',
      'Enter FT/Ref code below (optional) & generate instant receipt',
    ],
    stepsOm: [
      'CBE Mobile App, CBE Birr bani ykn *889# bilbili',
      'Gara Herrega CBE 1000309599164 dabarsi',
      'Koodii FT/Ref armaan gaditti galchuun nagahee battalaa argadhu',
    ],
    stepsAm: [
      'CBE ሞባይል፣ CBE ብር ይክፈቱ ወይም *889# ይደውሉ',
      'ወደ CBE ሂሳብ 1000309599164 ያስተላልፉ',
      'የFT/Ref ኮድ ከታች በማስገባት ፈጣን ደረሰኝ ያግኙ',
    ],
  },
  {
    id: 'sinqee',
    label: 'Sinqee Bank',
    labelOm: 'Baankii Siinqee',
    labelAm: 'ስንቄ ባንክ',
    logo: '🟣',
    desc: 'Oromia Bank · → 1000309599164',
    descOm: 'Baankii Siinqee · → 1000309599164',
    descAm: 'ስንቄ ባንክ · → 1000309599164',
    domestic: true,
    accountRef: '1000309599164',
    ussd: '*871#',
    steps: [
      'Open Sinqee Bank Mobile or EthSwitch transfer',
      'Select Commercial Bank of Ethiopia → Account 1000309599164',
      'Confirm and issue your trilingual Regulation 235 receipt',
    ],
    stepsOm: [
      'Baankii Siinqee Mobile ykn EthSwitch bani',
      'Baankii Daldalaa Itoophiyaa → Herrega 1000309599164 filadhu',
      'Mirkaneessuun nagahee Dambii 235 Afaan 3n argadhu',
    ],
    stepsAm: [
      'የስንቄ ባንክ ሞባይል ወይም EthSwitch ይክፈቱ',
      'የኢትዮጵያ ንግድ ባንክ → ሂሳብ 1000309599164 ይምረጡ',
      'ያረጋግጡ እና ባለ 3 ቋንቋ ደንብ 235 ደረሰኝ ያግኙ',
    ],
  },
  {
    id: 'cooppay',
    label: 'CoopPay (CBO)',
    logo: '💚',
    desc: 'Coop Bank · → 1000309599164',
    descOm: 'Baankii Hojii Gamtaa · → 1000309599164',
    descAm: 'ኦሮሚያ ህብረት ስራ ባንክ · → 1000309599164',
    domestic: true,
    accountRef: '1000309599164',
    ussd: '*841#',
    steps: [
      'Open CoopPay E-Birr or dial *841#',
      'Send via EthSwitch to CBE 1000309599164 or Telebirr 0919639519',
      'Tap Complete below for instant Gumaata ledger verification',
    ],
    stepsOm: [
      'CoopPay E-Birr bani ykn *841# bilbili',
      'Karaa EthSwitch gara CBE 1000309599164 ykn Telebirr 0919639519 ergi',
      'Mirkaneessa galmee Gumaataaf armaan gadiitti xumuri',
    ],
    stepsAm: [
      'CoopPay E-Birr ይክፈቱ ወይም *841# ይደውሉ',
      'በEthSwitch ወደ CBE 1000309599164 ወይም ቴሌብር 0919639519 ይላኩ',
      'ለፈጣን የጉማታ መዝገብ ማረጋገጫ ከታች ያጠናቅቁ',
    ],
  },
  {
    id: 'awash_birr',
    label: 'Awash Birr',
    logo: '🏧',
    desc: 'Awash Bank · → 1000309599164',
    descOm: 'Baankii Awaash · → 1000309599164',
    descAm: 'አዋሽ ባንክ · → 1000309599164',
    domestic: true,
    accountRef: '1000309599164',
    ussd: '*901#',
    steps: [
      'Open AwashBirr Pro or dial *901#',
      'Transfer to CBE Account 1000309599164 or Phone 0919639519',
      'Tap Complete below to receive your cryptographic receipt',
    ],
    stepsOm: [
      'AwashBirr Pro bani ykn *901# bilbili',
      'Gara Herrega CBE 1000309599164 ykn Bilbila 0919639519 ergi',
      'Nagahee kiriiptoograafii argachuuf armaan gadiitti xumuri',
    ],
    stepsAm: [
      'AwashBirr Pro ይክፈቱ ወይም *901# ይደውሉ',
      'ወደ CBE ሂሳብ 1000309599164 ወይም ስልክ 0919639519 ያስተላልፉ',
      'ዲጂታል ደረሰኝ ለማግኘት ከታች ያጠናቅቁ',
    ],
  },
  {
    id: 'chapa',
    label: 'Chapa Instant',
    labelOm: 'Chapa Ariifataa',
    labelAm: 'ቻፓ ፈጣን ክፍያ',
    logo: '⚡',
    desc: 'All Local Banks & Cards',
    descOm: 'Baankota & Kaardiiwwan Hunda',
    descAm: 'ሁሉም የሀገር ውስጥ ባንኮች እና ካርዶች',
    domestic: true,
    accountRef: '1000309599164',
    ussd: '',
    steps: [
      'Instant multi-bank checkout supporting Telebirr, CBE, Awash, Coop & Cards',
      'Settles into Busa Gonofaa CBE Account 1000309599164',
      'Click Complete Gumaata below to launch checkout & issue receipt',
    ],
    stepsOm: [
      'Kaffaltii battalaa Telebirr, CBE, Awaash, Coop fi Kaardii deeggaru',
      'Gara Herrega CBE Buusaa Gonofaa 1000309599164tti gala',
      'Kaffaltii jalqabsiisuufi nagahee baasuuf armaan gadii cuqaasi',
    ],
    stepsAm: [
      'ቴሌብር፣ CBE፣ አዋሽ፣ ኮኦፕ እና ካርዶችን የሚደግፍ ፈጣን ክፍያ',
      'ወደ ቡሳ ጎኖፋ CBE ሂሳብ 1000309599164 ገቢ ይሆናል',
      'ክፍያውን ለመጀመር እና ደረሰኝ ለማውጣት ከታች ይጫኑ',
    ],
  },
  {
    id: 'card_visa',
    label: 'Visa Global Card',
    labelOm: 'Kaardii Visa Addunyaa',
    labelAm: 'ዓለም አቀፍ የቪዛ ካርድ',
    logo: '💳',
    desc: 'International / Diaspora USD/EUR',
    descOm: 'Idil-Addunyaa / Diyaaspooraa USD/EUR',
    descAm: 'ዓለም አቀፍ / ዲያስፖራ USD/EUR',
    domestic: false,
    accountRef: '1000309599164',
    ussd: '',
    steps: [
      'Pay online from anywhere in the world using Visa Debit/Credit',
      'Supports USD, EUR, GBP & automatic ETB conversion',
      'Funds settle directly to CBE 1000309599164 (SWIFT: CBETETAA)',
    ],
    stepsOm: [
      'Addunyaa kamirraayyuu Visa Debit/Credit dhaan toora interneetiin kaffali',
      'USD, EUR, GBP fi jijjiirraa ETB ofumaan deeggara',
      'Maallaqni kallattiin gara CBE 1000309599164 (SWIFT: CBETETAA) gala',
    ],
    stepsAm: [
      'በዓለም ዙሪያ ከየትኛውም ቦታ በVisa Debit/Credit በመስመር ላይ ይክፈሉ',
      'USD, EUR, GBP እና ቀጥታ ወደ ብር ምንዛሪ ይደግፋል',
      'ገንዘቡ በቀጥታ ወደ CBE 1000309599164 (SWIFT: CBETETAA) ይገባል',
    ],
  },
  {
    id: 'card_mastercard',
    label: 'Mastercard Global',
    labelOm: 'Mastercard Addunyaa',
    labelAm: 'ዓለም አቀፍ ማስተርካርድ',
    logo: '🌐',
    desc: 'International / Diaspora USD/EUR',
    descOm: 'Idil-Addunyaa / Diyaaspooraa USD/EUR',
    descAm: 'ዓለም አቀፍ / ዲያስፖራ USD/EUR',
    domestic: false,
    accountRef: '1000309599164',
    ussd: '',
    steps: [
      'Instant global Mastercard checkout for Oromia Diaspora & partners',
      'Supports USD, EUR, GBP with trilingual PDF certificate',
      'Funds route to Official Account 1000309599164',
    ],
    stepsOm: [
      'Kaffaltii Mastercard ariifataa Diyaaspooraa Oromiyaa fi michootaaf',
      'USD, EUR, GBP fi waraqaa ragaa PDF Afaan 3n deeggara',
      'Maallaqni gara Herrega Idilee 1000309599164tti ergama',
    ],
    stepsAm: [
      'ለኦሮሚያ ዲያስፖራና አጋሮች ፈጣን ዓለም አቀፍ የማስተርካርድ ክፍያ',
      'USD, EUR, GBP ከባለ 3 ቋንቋ PDF ሰርተፊኬት ጋር ይደግፋል',
      'ገንዘቡ ወደ ይፋዊ ሂሳብ 1000309599164 ይላካል',
    ],
  },
  {
    id: 'paypal',
    label: 'PayPal / Apple Pay',
    logo: '🟦',
    desc: 'Diaspora Express Wallet',
    descOm: 'Waletii Ariifataa Diyaaspooraa',
    descAm: 'የዲያስፖራ ፈጣን ዋሌት',
    domestic: false,
    accountRef: '0919639519',
    ussd: '',
    steps: [
      'Quick diaspora digital wallet checkout or WorldRemit / Remitly mobile transfer',
      'Receiver Mobile Wallet: +251 919 639 519 (0919639519)',
      'Enter transfer reference below to receive your verified Gumaata PDF',
    ],
    stepsOm: [
      'Waletii dijitaalaa Diyaaspooraa ykn WorldRemit / Remitly dhaan ergi',
      'Bilbila Fudhatu: +251 919 639 519 (0919639519)',
      'Nagahee PDF Gumaataa argachuuf koodii dabarsaa armaan gaditti galchi',
    ],
    stepsAm: [
      'ፈጣን የዲያስፖራ ዲጂታል ዋሌት ወይም WorldRemit / Remitly የሞባይል ዝውውር',
      'ተቀባይ የሞባይል ዋሌት: +251 919 639 519 (0919639519)',
      'የተረጋገጠ የጉማታ PDF ለማግኘት የዝውውር ማጣቀሻውን ከታች ያስገቡ',
    ],
  },
  {
    id: 'international_wire',
    label: 'SWIFT / Remittance',
    labelOm: 'SWIFT / Ergaa Maallaqaa',
    labelAm: 'SWIFT / የውጭ ገንዘብ ዝውውር',
    logo: '🏛️',
    desc: 'SWIFT CBETETAA → 1000309599164',
    descOm: 'SWIFT CBETETAA → 1000309599164',
    descAm: 'SWIFT CBETETAA → 1000309599164',
    domestic: false,
    accountRef: '1000309599164',
    ussd: '',
    steps: [
      'Bank: Commercial Bank of Ethiopia · SWIFT/BIC: CBETETAA',
      'Beneficiary Account: 1000309599164 (or Remitly/Western Union to +251 919 639 519)',
      'Attach your wire/MTCN reference below to log into the Cluster Ledger',
    ],
    stepsOm: [
      'Baankii: Commercial Bank of Ethiopia · SWIFT/BIC: CBETETAA',
      'Herrega Fudhatu: 1000309599164 (ykn Remitly/Western Union gara +251 919 639 519)',
      'Galmee Kilaastaraatti dabaluuf koodii wire/MTCN armaan gaditti galchi',
    ],
    stepsAm: [
      'ባንክ: የኢትዮጵያ ንግድ ባንክ · SWIFT/BIC: CBETETAA',
      'ተቀባይ ሂሳብ: 1000309599164 (ወይም Remitly/Western Union ወደ +251 919 639 519)',
      'ወደ ክላስተር መዝገብ ለመግባት የwire/MTCN ማጣቀሻዎን ከታች ያያይዙ',
    ],
  },
];

const DONATION_AMOUNTS_ETB = [500, 1000, 2500, 5000, 10000, 25000];
const DONATION_AMOUNTS_INTL = [10, 25, 50, 100, 250, 500];

const PROPERTY_TYPES: {
  id: PropertyType;
  label: string;
  labelOm: string;
  labelAm: string;
  icon: React.ElementType;
  unit: string;
  unitOm: string;
  unitAm: string;
}[] = [
  { id: 'grain', label: 'Grain (Teff, Wheat, Maize, Sorghum)', labelOm: 'Midhaan (Xaafii, Qamadii, Boqqolloo, Bisingaa)', labelAm: 'እህል (ጤፍ፣ ስንዴ፣ በቆሎ፣ ማሽላ)', icon: Truck, unit: 'Quintals (Kuntaala)', unitOm: 'Kuntaala', unitAm: 'ኩንታል' },
  { id: 'livestock', label: 'Livestock (Cattle / Goats / Camels)', labelOm: 'Horii (Loon / Re’ee / Gaala)', labelAm: 'እንስሳት (ከብት / ፍየል / ግመል)', icon: Leaf, unit: 'Head Count', unitOm: 'Lakkoofsa', unitAm: 'ብዛት' },
  { id: 'building_equipment', label: 'Building Materials / Equipment', labelOm: 'Meeshaalee Ijaarsaa / Qonnaa', labelAm: 'የግንባታ እና የስራ መሳሪያዎች', icon: Building2, unit: 'Kg / Units', unitOm: 'Kg / Lakkoofsa', unitAm: 'ኪ.ግ / ብዛት' },
  { id: 'medical_nutrition', label: 'Medical & Nutrition Supplies', labelOm: 'Qoricha fi Nyaata Madaalawaa', labelAm: 'የህክምና እና የስነ-ምግብ ቁሳቁስ', icon: Pill, unit: 'Units / Boxes', unitOm: 'Saanduqa / Lakkoofsa', unitAm: 'ሳጥን / ብዛት' },
  { id: 'water_storage', label: 'Water Storage / Containers', labelOm: 'Kuusaa Bishaanii / Meeshaalee', labelAm: 'የውሃ ማጠራቀሚያ ቁሳቁስ', icon: Droplets, unit: 'Liters / Pieces', unitOm: 'Liitira / Lakkoofsa', unitAm: 'ሊትር / ብዛት' },
];

const CAMPAIGNS = [
  {
    id: 'camp-borena-drought',
    clusterId: 'south_oromia' as ClusterId,
    title: 'South Oromia Drought & Water Fleet',
    titleOm: 'Birmannaa Hongee Kilaastara Kibbaa (Yaabeelloo/Nageellee)',
    titleAm: 'የደቡብ ኦሮሚያ የድርቅ ምላሽና የውሃ ቦቴ ስምሪት',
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
    titleAm: 'የመካከለኛው ኦሮሚያ አዋሽ ጎርፍ መከላከያ',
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
    titleAm: 'ዘመናዊ እርሻ፣ የእህል ክምችት እና የተቀናጀ የምግብ ኢንዱስትሪ',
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
    titleAm: 'የምዕራብ ኦሮሚያ ተፈናቃዮችን መልሶ ማቋቋምና የምርጥ ዘር ድጋፍ',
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
  const { language, getLocalized, L } = useLanguage();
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
        <h3 className="font-black text-xl text-slate-900 dark:text-white mb-2">
          {L('Kaffaltii Gumaataa Ergaa Jira...', 'Submitting Gumaata Payment...', 'የጉማታ ክፍያ በመላክ ላይ...')}
        </h3>
        <p className="text-slate-500 text-sm">
          {L(
            `Dabarsa ${PAYMENT_GATEWAYS.find((g) => g.id === gateway)?.label} mirkaneessa Adminiif galmeessaa fi nagahee qopheessaa jira...`,
            `Logging ${PAYMENT_GATEWAYS.find((g) => g.id === gateway)?.label} transfer for Admin confirmation & issuing reference receipt...`,
            `የ${PAYMENT_GATEWAYS.find((g) => g.id === gateway)?.label} ዝውውር ለአስተዳደር ማረጋገጫ በመመዝገብ ደረሰኝ በማዘጋጀት ላይ...`
          )}
        </p>
      </div>
    );
  }

  if (step === 3 && receipt) {
    const liveReceipt = monetaryDonations.find((d) => d.id === receipt.id) || receipt;
    const cl = getClusterById(liveReceipt.clusterId);
    const statusInfo = PAYMENT_STATUS_DISPLAY[liveReceipt.status];
    const localizedStatusLabel = L(
      liveReceipt.status === 'settled'
        ? 'Kaffaltiin Mirkanaa’eera'
        : liveReceipt.status === 'failed'
        ? 'Hin Kaffalamne'
        : 'Mirkaneessa Admin Eegaa Jira',
      statusInfo.label,
      liveReceipt.status === 'settled'
        ? 'ክፍያ ተረጋግጧል'
        : liveReceipt.status === 'failed'
        ? 'አልተከፈለም'
        : 'የአስተዳደር ማረጋገጫ በመጠባበቅ ላይ'
    );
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
          {localizedStatusLabel}
        </span>

        <h3 className="font-black text-xl text-slate-900 dark:text-white mb-1">
          {liveReceipt.status === 'settled'
            ? L('Kaffaltiin Mirkanaa’eera — Galatoomaa!', 'Payment Confirmed Paid — Galatoomaa!', 'ክፍያው ተረጋግጧል — እናመሰግናለን!')
            : liveReceipt.status === 'failed'
            ? L('Kaffaltiin Hin Mirkanaa’in / Hin Kaffalamne', 'Payment Marked Not Paid / Unverified', 'ክፍያው አልተከፈለም / አልተረጋገጠም ተብሏል')
            : L('Kaffaltiin Galmaa’eera — Mirkaneessa Admin Eegaa Jira', 'Payment Recorded — Awaiting Admin Confirmation', 'ክፍያ ተመዝግቧል — የአስተዳደር ማረጋገጫ በመጠባበቅ ላይ')}
        </h3>
        <p className="text-slate-500 text-sm mb-4">
          {liveReceipt.status === 'settled' ? (
            <>
              {L('Gumaatni keessan kaffalamuunsaa mirkanaa’ee gara ', 'Your Gumaata contribution has been confirmed paid and reconciled to ', 'የጉማታ መዋጮዎ መከፈሉ ተረጋግጦ ወደ ')}
              <strong>{getLocalized(cl.name)}</strong>
              {L('tti galmaa’eera.', '.', ' ተመዝግቧል።')}
            </>
          ) : liveReceipt.status === 'failed' ? (
            <>
              {L('Bulchaan herrega ', 'An administrator could not verify settlement for ', 'አስተዳዳሪው ለ')}
              <strong>{getLocalized(cl.name)}</strong>
              {L(' mirkaneessuu hin dandeenye. Lakkoofsa baankii/Telebirr keessan mirkaneeffadhaa.', '. Check your bank/Telebirr reference or contact support.', ' የተደረገውን ክፍያ ማረጋገጥ አልቻለም። የባንክ/ቴሌብር ማጣቀሻዎን ያረጋግጡ።')}
            </>
          ) : (
            <>
              {L('Karaa ', 'Recorded via ', 'በ')}
              <strong>{PAYMENT_GATEWAYS.find((g) => g.id === liveReceipt.paymentGateway)?.label}</strong>
              {L(' ', ' for ', ' ለ')}
              <strong>{getLocalized(cl.name)}</strong>
              {L(' galmaa’eera. Admin dhiheenyatti ni mirkaneessa.', '. An Admin will confirm Paid / Not Paid shortly.', ' ተመዝግቧል። አስተዳዳሪ በቅርቡ መከፈሉን ያረጋግጣል።')}
            </>
          )}
        </p>

        <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 mb-4 text-left space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">{L('Hanga Maallaqaa', 'Amount', 'መጠን')}</span>
            <span className="font-black text-gadaa-green">
              ETB {liveReceipt.amountETB.toLocaleString()}
              {liveReceipt.amountUSD ? ` (${liveReceipt.currency} ${liveReceipt.amountUSD.toLocaleString()})` : ''}
            </span>
          </div>
          {liveReceipt.targetAccount && (
            <div className="flex justify-between">
              <span className="text-slate-500">{L('Herrega Fudhatu', 'Receiving Account', 'ተቀባይ ሂሳብ')}</span>
              <span className="font-mono font-black text-slate-900 dark:text-white">{liveReceipt.targetAccount}</span>
            </div>
          )}
          {liveReceipt.externalReference && (
            <div className="flex justify-between">
              <span className="text-slate-500">{L('Wabii Baankii / Dabarsaa', 'Bank / Transfer Ref', 'የባንክ / ዝውውር ማጣቀሻ')}</span>
              <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                {liveReceipt.externalReference}
              </span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-slate-500">{L('Kilaastara Ramadame', 'Routed Cluster', 'የተመደበ ክላስተር')}</span>
            <span className="font-bold text-gadaa-purple dark:text-regPurple-300">
              {cl.code} · {cl.primaryHubs.join(' & ')}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">{L('Sadarkaa Gadaa', 'Gadaa Tier', 'የገዳ እርከን')}</span>
            <span className="font-bold capitalize text-slate-800 dark:text-white">
              {liveReceipt.membershipTier?.replace('_', ' ')}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">{L('Karaa Kaffaltii', 'Gateway', 'የክፍያ መንገድ')}</span>
            <span className="font-bold text-slate-800 dark:text-white capitalize">
              {liveReceipt.paymentGateway.replace('_', ' ')}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">{L('Haala Mirkaneessaa', 'Admin Status', 'የአስተዳደር ሁኔታ')}</span>
            <span className="font-bold text-slate-800 dark:text-white">{localizedStatusLabel}</span>
          </div>
          {liveReceipt.confirmedBy && (
            <div className="flex justify-between text-xs pt-1 border-t border-slate-200 dark:border-slate-600">
              <span className="text-slate-500">{L('Kan Mirkaneesse', 'Reviewed By', 'ያረጋገጠው')}</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{liveReceipt.confirmedBy}</span>
            </div>
          )}
          {liveReceipt.confirmationNote && (
            <div className="text-xs text-slate-600 dark:text-slate-300 bg-white/70 dark:bg-slate-800/70 rounded-lg p-2">
              <strong>{L('Yaada Admin:', 'Admin Note:', 'የአስተዳደር ማስታወሻ:')}</strong> {liveReceipt.confirmationNote}
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-slate-500">{L('Nagahee SMS', 'SMS Receipt', 'የSMS ደረሰኝ')}</span>
            <span className="font-mono text-xs font-bold text-emerald-600 flex items-center gap-1">
              <Smartphone className="w-3.5 h-3.5" /> {liveReceipt.smsReceiptCode}
            </span>
          </div>
        </div>

        {/* Direct Admin Confirmation Box on Receipt */}
        <div className="rounded-xl border border-gadaa-purple/30 bg-purple-50/70 dark:bg-purple-950/25 p-3.5 mb-4 text-left space-y-2.5">
          <div className="flex items-center justify-between text-xs font-black text-gadaa-purple dark:text-regPurple-300">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> {L('Mirkaneessa Kaffaltii Admin', 'Admin Payment Confirmation', 'የአስተዳደር ክፍያ ማረጋገጫ')}
            </span>
            {!canConfirmPayments && (
              <button
                type="button"
                onClick={() => setActiveTab('rbac-admin')}
                className="text-[11px] font-bold underline hover:text-gadaa-green"
              >
                {L('Seensa Hojjetaa / Admin →', 'Staff / Admin Login →', 'የሰራተኛ / አስተዳደር መግቢያ →')}
              </button>
            )}
          </div>
          {canConfirmPayments ? (
            <>
              <input
                type="text"
                value={adminNoteDraft}
                onChange={(e) => setAdminNoteDraft(e.target.value)}
                placeholder={L(
                  'Yaada mirkaneessaa (fkn CBE FT / SMS Telebirr mirkanaa’e)...',
                  'Optional verification note (e.g. CBE FT matched / Telebirr SMS verified)...',
                  'አማራጭ የማረጋገጫ ማስታወሻ (ለምሳሌ CBE FT / Telebirr SMS)...'
                )}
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
                  <CheckCircle2 className="w-3.5 h-3.5" /> {L('Kaffalamuu Mirkaneessi', 'Confirm Paid', 'መከፈሉን አረጋግጥ')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    confirmMonetaryDonation(liveReceipt.id, 'not_paid', adminNoteDraft);
                    setAdminNoteDraft('');
                  }}
                  className="py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <XCircle className="w-3.5 h-3.5" /> {L('Hin Kaffalamne Jedhi', 'Mark Not Paid', 'አልተከፈለም በል')}
                </button>
              </div>
            </>
          ) : (
            <p className="text-[11px] text-slate-600 dark:text-slate-300">
              {L(
                'Bulchitoonni Faayinaansii/RBAC seenuun kaffaltiin kun Kaffalame ykn Hin Kaffalamne jedhanii mirkaneessuu danda’u.',
                'Finance/RBAC administrators can sign in to confirm this payment as Paid or Not Paid across all payment methods.',
                'የፋይናንስ/RBAC አስተዳዳሪዎች በሁሉም የክፍያ ዘዴዎች መከፈሉን ወይም አለመከፈሉን ለማረጋገጥ መግባት ይችላሉ።'
              )}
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
            {L('Nagahee Kiriiptoograafii Dambii 235 · ', 'Regulation 235 Multilingual Cryptographic Receipt · ', 'የደንብ 235 ባለብዙ ቋንቋ ዲጂታል ደረሰኝ · ')}
            <span
              className={`font-bold ${
                liveReceipt.status === 'settled'
                  ? 'text-emerald-600'
                  : liveReceipt.status === 'failed'
                  ? 'text-red-600'
                  : 'text-amber-600'
              }`}
            >
              {localizedStatusLabel}
            </span>
          </p>
          <div className="mt-3">
            <SocialShareBar
              title={L('Gumaata Buusaa Gonofaa Oromiyaa nan deeggare!', 'I supported Busa Gonofaa Oromia Gumaata!', 'የቡሳ ጎኖፋ ኦሮሚያ ጉማታን ደግፌያለሁ!')}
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
            <Award className="w-4 h-4 text-gadaa-gold" /> {L('Nagahee PDF Afaan 3n Ilaali', 'View Multilingual PDF Receipt', 'ባለብዙ ቋንቋ PDF ደረሰኝ ይመልከቱ')}
          </button>
          <button
            onClick={() => {
              setStep(1);
              setReceipt(null);
            }}
            className="flex-1 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 py-2.5 rounded-xl font-bold text-sm hover:bg-slate-50 dark:hover:bg-slate-700"
          >
            {L('Gumaata Haaraa', 'New Contribution', 'አዲስ መዋጮ')}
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
              {L(
                'Herregaalee Idilee Gumaata Buusaa Gonofaa Fudhatan',
                'Official Busa Gonofaa Gumaata Receiving Accounts',
                'የቡሳ ጎኖፋ ጉማታ ይፋዊ ተቀባይ ሂሳቦች'
              )}
            </h3>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-gadaa-gold/20 text-amber-800 dark:text-gadaa-gold border border-gadaa-gold/40">
            {L('Biyya Keessaa & Diyaaspooraa', 'Local & International Ready', 'ለሀገር ውስጥ እና ለዲያስፖራ ዝግጁ')}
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
                {copiedAccount === 'cbe' ? L('Garagalchame', 'Copied', 'ተቀድቷል') : L('Garagalchi', 'Copy', 'ቅዳ')}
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
                {L('CBE / CBE Birr Fayyadami', 'Use CBE / CBE Birr', 'በCBE / CBE Birr ይጠቀሙ')}
              </button>
              <button
                type="button"
                onClick={() => {
                  handleRegionSwitch('international');
                  setGateway('international_wire');
                }}
                className="flex-1 text-[11px] font-bold py-1.5 px-2.5 rounded-lg bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 transition-colors"
              >
                {L('SWIFT Idil-Addunyaa', 'International SWIFT', 'ዓለም አቀፍ SWIFT')}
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
                  {L('Idil:', 'Intl:', 'ዓለም አቀፍ:')}{' '}
                  <span className="font-mono font-bold text-slate-700 dark:text-slate-200">{OFFICIAL_ACCOUNTS.telebirr.numberIntl}</span> · USSD{' '}
                  <span className="font-bold">{OFFICIAL_ACCOUNTS.telebirr.ussd}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleCopy('telebirr', OFFICIAL_ACCOUNTS.telebirr.numberLocal)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors"
              >
                {copiedAccount === 'telebirr' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedAccount === 'telebirr' ? L('Garagalchame', 'Copied', 'ተቀድቷል') : L('Garagalchi', 'Copy', 'ቅዳ')}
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
                {L('Telebirr dhaan Kaffali', 'Pay via Telebirr', 'በቴሌብር ይክፈሉ')}
              </button>
              <a
                href="tel:*127%23"
                className="inline-flex items-center justify-center gap-1 text-[11px] font-bold py-1.5 px-3 rounded-lg bg-amber-50 hover:bg-amber-500 hover:text-white text-amber-800 dark:bg-amber-950/50 dark:text-amber-300 transition-colors"
              >
                <Phone className="w-3 h-3" /> {L('*127# Bilbili', 'Dial *127#', '*127# ይደውሉ')}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Campaign Selection */}
      <div>
        <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">
          {L('1. Duula Birmannaa / Dandamannaa Filadhu', '1. Select Humanitarian / Resilience Campaign', '1. የሰብዓዊ እርዳታ / መልሶ ማቋቋም ዘመቻ ይምረጡ')}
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
                    {L(camp.titleOm, camp.title, camp.titleAm)}
                  </span>
                  {camp.urgent && (
                    <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full font-bold ml-1 flex-shrink-0">
                      {L('ARIITII', 'URGENT', 'አስቸኳይ')}
                    </span>
                  )}
                </div>
                <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden mb-1">
                  <div className="h-full bg-gradient-to-r from-gadaa-green to-gadaa-purple rounded-full" style={{ width: `${pct}%` }} />
                </div>
                <div className="text-xs text-slate-500">
                  ETB {(camp.raised / 1000000).toFixed(1)}M {L('irraa', 'of', 'ከ')} {(camp.target / 1000000).toFixed(1)}M ·{' '}
                  {camp.donors.toLocaleString()} {L('gumaachitoota', 'contributors', 'አዋጪዎች')}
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
            {L('Kilaastara Bulchiinsaa Akeekame (Caasaa 2026)', 'Target Administrative Cluster (2026 Reconciliation)', 'የታለመው የአስተዳደር ክላስተር (የ2026 መዋቅር)')}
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
            {L('Gosa Miseensummaa Gumaataa (Dambii 235)', 'Gumaata Membership Category (Reg. 235)', 'የጉማታ አባልነት ምድብ (ደንብ 235)')}
          </label>
          <select
            value={membershipTier}
            onChange={(e) => setMembershipTier(e.target.value as MonetaryDonation['membershipTier'])}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-sm font-semibold"
          >
            <option value="gaammee_youth">{L('Dargaggoo fi Sadarkaa Gaammee Gadaa', 'Gaammee Gadaa Age-Grade & Youth', 'ጋሜ የገዳ እርከን እና ወጣቶች')}</option>
            <option value="citizen">{L('Miseensa Lammummaa (Jiraataa Oromiyaa)', 'Citizen Member (Oromia Resident)', 'ዜጋ አባል (የኦሮሚያ ነዋሪ)')}</option>
            <option value="institution">{L('Dhaabbata Mootummaa / Dhuunfaa', 'Public / Private Institution', 'የመንግስት / የግል ተቋም')}</option>
            <option value="diaspora">{L('Hawaasa Diyaaspooraa Oromiyaa', 'Oromia Diaspora Community', 'የኦሮሚያ ዲያስፖራ ማህበረሰብ')}</option>
          </select>
        </div>
      </div>

      {/* Easy Payment Region & Currency Switcher */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/70 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <label className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Globe2 className="w-4 h-4 text-gadaa-purple" />
            {L('2. Karaa Gumaataa Salphaa fi Maallaqa Filadhu', '2. Easy Contribution Method & Currency', '2. ቀላል የመዋጮ ዘዴ እና ገንዘብ ይምረጡ')}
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
              🇪🇹 {L('Itoophiyaa Keessaa (ETB)', 'Local Ethiopia (ETB)', 'ሀገር ውስጥ ኢትዮጵያ (ETB)')}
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
              🌍 {L('Idil-Addunyaa / Diyaaspooraa', 'International / Diaspora', 'ዓለም አቀፍ / ዲያስፖራ')}
            </button>
          </div>
        </div>

        {/* Foreign Currency Selector when International */}
        {paymentRegion === 'international' && (
          <div className="flex flex-wrap items-center justify-between gap-2 bg-purple-50/80 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/50 rounded-xl px-3.5 py-2.5">
            <span className="text-xs font-bold text-gadaa-purple dark:text-regPurple-300">
              {L('Maallaqa Diyaaspooraa Filadhu:', 'Select Diaspora Currency:', 'የዲያስፖራ ገንዘብ ይምረጡ:')}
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
                ? L('Ykn hanga birrii barbaaddan galchaa...', 'Or enter custom ETB amount...', 'ወይም የሚፈልጉትን የብር መጠን ያስገቡ...')
                : L(`Ykn hanga ${currency} barbaaddan galchaa...`, `Or enter custom ${currency} amount...`, `ወይም የሚፈልጉትን የ${currency} መጠን ያስገቡ...`)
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
              ≈ ETB {finalAmountETB.toLocaleString()} {L('herregama', 'settled', 'ይሆናል')}
            </div>
          )}
        </div>
      </div>

      {/* Donor Info */}
      <div className="grid sm:grid-cols-2 gap-4">
        <input
          type="text"
          placeholder={L('Maqaa Guutuu / Dhaabbata', 'Full Name / Organization', 'ሙሉ ስም / ተቋም')}
          value={donorName}
          onChange={(e) => setDonorName(e.target.value)}
          disabled={isAnonymous}
          className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white disabled:opacity-50"
        />
        <input
          type="text"
          placeholder={L('Bilbila (fkn 0919639519) ykn Imeelii (nagaheef)', 'Phone (e.g. 0919639519) or Email (for receipt)', 'ስልክ (ለምሳሌ 0919639519) ወይም ኢሜይል (ለደረሰኝ)')}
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
        {L('Galmee uummataa irratti maqaa dhoksi (Anonymous)', 'Keep contribution anonymous in public ledger', 'በህዝብ መዝገብ ላይ ስም እንዳይገለጽ (ስውር)')}
      </label>

      {/* Gateway Selection (Filtered by Local vs International, with quick switch) */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-bold text-slate-700 dark:text-slate-300">
            {paymentRegion === 'local'
              ? L('3. Karaa Kaffaltii Biyya Keessaa Filadhu', '3. Select Local Ethiopian Payment Method', '3. የሀገር ውስጥ የክፍያ ዘዴ ይምረጡ')
              : L('3. Karaa Kaffaltii Idil-Addunyaa / Diyaaspooraa Filadhu', '3. Select International / Diaspora Payment Method', '3. ዓለም አቀፍ / የዲያስፖራ ክፍያ ዘዴ ይምረጡ')}
          </label>
          <button
            type="button"
            onClick={() => handleRegionSwitch(paymentRegion === 'local' ? 'international' : 'local')}
            className="text-xs font-bold text-gadaa-purple dark:text-regPurple-300 hover:underline"
          >
            {paymentRegion === 'local'
              ? L('Gara Idil-Addunyaatti Jijjiiri →', 'Switch to International Methods →', 'ወደ ዓለም አቀፍ ዘዴዎች ቀይር →')
              : L('← Gara Biyya Keessaatti Deebi’i', '← Switch to Local Methods', '← ወደ ሀገር ውስጥ ዘዴዎች ተመለስ')}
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
              <div className="font-bold text-sm text-slate-800 dark:text-white">
                {L(gw.labelOm || gw.label, gw.label, gw.labelAm || gw.label)}
              </div>
              <div className="text-[11px] text-slate-500 leading-tight mt-0.5">
                {L(gw.descOm, gw.desc, gw.descAm)}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Easy Payment Guide & Optional Reference Input */}
      <div className="rounded-2xl border border-gadaa-purple/30 bg-slate-50/90 dark:bg-slate-800/80 p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-black text-sm text-slate-900 dark:text-white">
            <CreditCard className="w-4 h-4 text-gadaa-purple" />
            <span>
              {L('Qajeelcha Kaffaltii Ariifataa — ', 'Quick Payment Guide — ', 'ፈጣን የክፍያ መመሪያ — ')}
              {L(activeGatewayObj.labelOm || activeGatewayObj.label, activeGatewayObj.label, activeGatewayObj.labelAm || activeGatewayObj.label)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-black px-2.5 py-1 rounded-lg bg-gadaa-green/10 text-gadaa-green dark:text-emerald-300 border border-gadaa-green/30">
              {L('Herrega:', 'Account:', 'ሂሳብ:')} {activeGatewayObj.accountRef}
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
              {L('Garagalchi', 'Copy', 'ቅዳ')}
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <ol className="flex-1 space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-decimal list-inside">
            {(language === 'om' ? activeGatewayObj.stepsOm : language === 'am' ? activeGatewayObj.stepsAm : activeGatewayObj.steps).map((s, i) => (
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
              label={`${L('Iskaan', 'Scan', 'ስካን')} ${activeGatewayObj.accountRef}`}
              darkColor="#08482a"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 pt-1">
          <div>
            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
              {L('Koodii Dabarsaa / SMS / Bank FT (Dirqama Miti)', 'Transaction / SMS / Bank FT Reference (Optional)', 'የግብይት / SMS / የባንክ FT ማጣቀሻ (አማራጭ)')}
            </label>
            <input
              type="text"
              placeholder={
                activeGatewayObj.id === 'telebirr'
                  ? L('fkn Koodii SMS Telebirr (dirqama miti)', 'e.g. Telebirr SMS Ref (optional)', 'ለምሳሌ የቴሌብር SMS ማጣቀሻ (አማራጭ)')
                  : L('fkn CBE FT2634... / SWIFT (dirqama miti)', 'e.g. CBE FT2634... / SWIFT Ref (optional)', 'ለምሳሌ CBE FT2634... / SWIFT (አማራጭ)')
              }
              value={externalReference}
              onChange={(e) => setExternalReference(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-white text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
              {L('Suuraa Nagahee / Slip Kaffaltii (Dirqama Miti)', 'Attach Payment Slip / Screenshot (Optional)', 'የክፍያ ደረሰኝ ምስል ያያይዙ (አማራጭ)')}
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
                  <span>{L('Suuraa Nagahee / PDF Olkaa’i', 'Upload Receipt Image / PDF', 'የደረሰኝ ምስል / PDF ይጫኑ')}</span>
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
            <span className="font-black">{L('Mirkaneessa Kaffaltii Admin (Karaalee Hunda):', 'Admin Payment Confirmation (All Methods):', 'የአስተዳደር ክፍያ ማረጋገጫ (ሁሉም ዘዴዎች):')}</span>{' '}
            {L(
              `Kaffaltiiwwan karaa ${activeGatewayObj.label} (ykn karaa kamiyyuu) ergaman hanga bulchaan nagahee mirkaneessutti "Mirkaneessa Admin Eegaa Jira" jedhamanii galmaa’u.`,
              `Payments sent via ${activeGatewayObj.label} (or any local/international gateway) are recorded as Pending Admin Confirmation until an administrator verifies your receipt/reference and marks it Paid or Not Paid.`,
              `በ${activeGatewayObj.label} (ወይም በማንኛውም የክፍያ ዘዴ) የሚላኩ ክፍያዎች አስተዳዳሪ ደረሰኙን አረጋግጦ "ተከፍሏል" ወይም "አልተከፈለም" እስኪል ድረስ "የአስተዳደር ማረጋገጫ በመጠባበቅ ላይ" ተብለው ይመዘገባሉ።`
            )}
          </div>
        </div>

        <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-slate-500">{L('Duula Gumaataa Qoodi:', 'Share Gumaata Campaign:', 'የጉማታ ዘመቻን ያጋሩ:')}</span>
          <SocialShareBar
            title={L('Buusaa Gonofaa Oromiyaa (Gumaata) Deeggaraa', 'Support Busa Gonofaa Oromia (Gumaata)', 'ቡሳ ጎኖፋ ኦሮሚያን (ጉማታ) ይደግፉ')}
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
            ? L(
                `Gumaata Mirkaneessa Adminiif Ergi — ETB ${finalAmountETB.toLocaleString()}`,
                `Submit Gumaata for Admin Confirmation — ETB ${finalAmountETB.toLocaleString()}`,
                `ጉማታውን ለአስተዳደር ማረጋገጫ ይላኩ — ETB ${finalAmountETB.toLocaleString()}`
              )
            : L(
                `Gumaata Mirkaneessa Adminiif Ergi — ${currencyInfo.symbol}${rawSelectedAmount.toLocaleString()} (ETB ${finalAmountETB.toLocaleString()})`,
                `Submit Gumaata for Admin Confirmation — ${currencyInfo.symbol}${rawSelectedAmount.toLocaleString()} (ETB ${finalAmountETB.toLocaleString()})`,
                `ጉማታውን ለአስተዳደር ማረጋገጫ ይላኩ — ${currencyInfo.symbol}${rawSelectedAmount.toLocaleString()} (ETB ${finalAmountETB.toLocaleString()})`
              )
          : L('Itti Fufuuf Hanga Maallaqaa Filadhu', 'Select Amount to Continue', 'ለመቀጠል መጠን ይምረጡ')}
        <ArrowRight className="w-5 h-5" />
      </button>

      {monetaryDonations.length > 0 && (
        <div className="pt-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/60 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-black text-sm text-slate-800 dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-gadaa-green" />
                {L(
                  'Galmee Gumaataa Dhihoo fi Mirkaneessa Kaffaltii Admin',
                  'Recent Gumaata Ledger & Admin Payment Confirmation',
                  'የቅርብ ጊዜ የጉማታ መዝገብ እና የአስተዳደር ክፍያ ማረጋገጫ'
                )}
              </h4>
              <p className="text-[11px] text-slate-500">
                {L(
                  'Haala mirkaneessaa karaalee kaffaltii hundaa (Kaffalame / Eegaa Jira / Hin Kaffalamne)',
                  'Verification status across all payment gateways (Confirmed Paid / Pending / Not Paid)',
                  'በሁሉም የክፍያ መንገዶች የማረጋገጫ ሁኔታ (ተከፍሏል / በመጠባበቅ ላይ / አልተከፈለም)'
                )}
              </p>
            </div>
            {!canConfirmPayments ? (
              <button
                type="button"
                onClick={() => setActiveTab('rbac-admin')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gadaa-purple hover:bg-purple-800 text-white text-xs font-bold shadow-sm transition-colors"
              >
                <Lock className="w-3.5 h-3.5" /> {L('Admin: Kaffalame / Hin Kaffalamne Mirkaneessi', 'Admin Confirm Paid / Not Paid', 'አስተዳደር: ተከፍሏል / አልተከፈለም አረጋግጥ')}
              </button>
            ) : (
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                {L('Admin Si’aawaa:', 'Admin Active:', 'ንቁ አስተዳዳሪ:')} {currentUser?.fullName}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: L('Hunda', 'All', 'ሁሉም') },
                  { id: 'pending', label: L('Mirkaneessa Eegaa', 'Pending Confirmation', 'ማረጋገጫ በመጠባበቅ ላይ') },
                  { id: 'settled', label: L('Kaffalame', 'Paid', 'ተከፍሏል') },
                  { id: 'failed', label: L('Hin Kaffalamne', 'Not Paid', 'አልተከፈለም') },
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
              <option value="all">{L('Karaalee Kaffaltii Hunda', 'All Payment Methods', 'ሁሉም የክፍያ ዘዴዎች')}</option>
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
                          {d.isAnonymous ? `🔒 ${L('Maqaa Dhokfate', 'Anonymous', 'ስውር')}` : d.donorName}
                        </span>
                        <span className="text-[11px] font-bold text-gadaa-purple dark:text-regPurple-300">
                          [{cl.code}]
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                          {gwLabel}
                        </span>
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${statusDisplay.badgeClass}`}>
                          {L(
                            d.status === 'settled' ? 'Kaffalame' : d.status === 'failed' ? 'Hin Kaffalamne' : 'Eegaa Jira',
                            statusDisplay.label,
                            d.status === 'settled' ? 'ተከፍሏል' : d.status === 'failed' ? 'አልተከፈለም' : 'በመጠባበቅ ላይ'
                          )}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 flex flex-wrap gap-x-3 gap-y-0.5">
                        <span>{d.campaignTitle}</span>
                        {d.externalReference && <span className="font-mono">{L('Wabii:', 'Ref:', 'ማጣቀሻ:')} {d.externalReference}</span>}
                        {d.slipFileName && <span className="text-emerald-600">{L('Nagahee:', 'Slip:', 'ደረሰኝ:')} {d.slipFileName}</span>}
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
                            {L('Kaffalame', 'Paid', 'ተከፍሏል')}
                          </button>
                          <button
                            type="button"
                            disabled={d.status === 'failed'}
                            onClick={() => confirmMonetaryDonation(d.id, 'not_paid')}
                            className="px-2 py-1 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-35 text-white text-[10px] font-bold"
                          >
                            {L('Hin Kaffalamne', 'Not Paid', 'አልተከፈለም')}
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
  const { getLocalized, L } = useLanguage();
  const { addInKindManifest, warehouseHubs } = useAppState();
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
      itemDescription: itemDescription || L(selectedPropType.labelOm, selectedPropType.label, selectedPropType.labelAm),
      quantityUnits: `${quantity} ${L(selectedPropType.unitOm, selectedPropType.unit, selectedPropType.unitAm)}`,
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
            {L(
              'Koodiin Fe’umsa Mana Kuusaa Midhaanii Qophaa’eera',
              'Mana Kuusaa Midhaanii Cargo Token Generated',
              'የማና ኩሳ ሚዳኒ የጭነት ቶከን ተዘጋጅቷል'
            )}
          </h3>
          <p className="text-sm text-slate-500">
            {L(
              'Sakatta’iinsa ulfaatinaa fi qulqullinaaf gara Mana Kuusaa Kilaastaraatti dhiyeessaa',
              'Present at the Cluster Warehouse for weight & QA check',
              'ለክብደት እና ለጥራት ፍተሻ በክላስተር መጋዘን ያቅርቡ'
            )}
          </p>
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
            { label: L('Koodii Hordoffii', 'Tracking Code', 'የመከታተያ ኮድ'), value: cargoToken.trackingCode },
            { label: L('Gosa Qabeenyaa', 'Property Type', 'የንብረት ዓይነት'), value: cargoToken.propertyType.replace('_', ' ') },
            { label: L('Baay’ina / Ulfaatina', 'Quantity / Weight', 'መጠን / ክብደት'), value: `${cargoToken.quantityUnits} (~${cargoToken.estimatedWeightKg} kg)` },
            { label: L('Sadarkaa Qulqullinaa', 'QA Grade', 'የጥራት ደረጃ'), value: cargoToken.qaCheckGrade || 'Grade A' },
            { label: L('Gumaachaa', 'Donor', 'ለጋሽ'), value: cargoToken.donorName },
            { label: L('Madda Caasaa', 'Origin Hierarchy', 'መነሻ መዋቅር'), value: `${cargoToken.originKebele}, ${cargoToken.originWoreda} (${cargoToken.legacy_zone_id})` },
            { label: L('Giddugala Geessaa', 'Destination Hub', 'መድረሻ ማዕከል'), value: cargoToken.allocatedWarehouseName },
            { label: L('Haala', 'Status', 'ሁኔታ'), value: L('🟡 WAADAAN GALAME — Madaallii fi QA’f Qophii', '🟡 PLEDGED — Ready for Intake Weight & QA', '🟡 ቃል የተገባ — ለክብደት እና QA ዝግጁ') },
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
              label={`${L('Iskaan', 'Scan', 'ስካን')} ${cargoToken.trackingCode}`}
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
          {L('Waadaa Qabeenyaa Biraa Galmeessi', 'Register Another In-Kind Pledge', 'ሌላ የዓይነት መዋጮ ይመዝግቡ')}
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
                {s === 1
                  ? L('Waadaa & Madda Gandaa', 'Pledge & Kebele Origin', 'ቃል መግባት እና የቀበሌ መነሻ')
                  : s === 2
                  ? L('Mana Kuusaa Kilaastaraa & QA', 'Cluster Warehouse & QA', 'የክላስተር መጋዘን እና QA')
                  : L('Koodii Fe’umsaa', 'Cargo Token', 'የጭነት ቶከን')}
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
              {L('Gosa Qabeenyaa / Oomishaa (Mana Kuusaa Midhaanii)', 'Property / Commodity Type (Mana Kuusaa Midhaanii)', 'የንብረት / ምርት ዓይነት (ማና ኩሳ ሚዳኒ)')}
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
                      <div className="font-semibold text-xs sm:text-sm text-slate-800 dark:text-white">
                        {L(pt.labelOm, pt.label, pt.labelAm)}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {L('Safartuu:', 'Unit:', 'መለኪያ:')} {L(pt.unitOm, pt.unit, pt.unitAm)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                {L('Ibsa Meeshaa', 'Item Description', 'የንብረቱ መግለጫ')}
              </label>
              <input
                value={itemDescription}
                onChange={(e) => setItemDescription(e.target.value)}
                placeholder={L('fkn Xaafii Diimaa / Loon Booranaa', 'e.g. Red Teff / Borena Cattle', 'ለምሳሌ ቀይ ጤፍ / የቦረና ከብት')}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                {L('Baay’ina', 'Quantity', 'ብዛት')} ({L(selectedPropType.unitOm, selectedPropType.unit, selectedPropType.unitAm)}) *
              </label>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder={L('Baay’ina', 'Quantity', 'ብዛት')}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                {L('Ulfaatina Tilmaama (Kg)', 'Intake Weight (Kg)', 'የሚገመት ክብደት (ኪ.ግ)')}
              </label>
              <input
                type="number"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                placeholder={L('Ulfaatina kg dhaan', 'Weight in kg', 'ክብደት በኪ.ግ')}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <input
              value={donorName}
              onChange={(e) => setDonorName(e.target.value)}
              placeholder={L('Maqaa Guutuu Gumaachaa / Waldaa *', 'Donor / Co-op Full Name *', 'የለጋሽ / ህብረት ስራ ማህበር ሙሉ ስም *')}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            />
            <input
              value={donorPhone}
              onChange={(e) => setDonorPhone(e.target.value)}
              placeholder={L('Bilbila Gumaachaa', 'Donor Phone', 'የለጋሽ ስልክ')}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            />
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                {L('Qajeelcha Kilaastara 2026', '2026 Cluster Routing', 'የ2026 ክላስተር ምደባ')}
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
                {L('Godina Duraanii', 'Legacy Zone', 'የቀድሞ ዞን')} (<code className="font-mono text-gadaa-purple">legacy_zone_id</code>)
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
              placeholder={L('Aanaa / Bulchiinsa Magaalaa Madda', 'Origin Aanaa (Woreda) / City Admin', 'መነሻ ወረዳ / ከተማ አስተዳደር')}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            />
            <input
              value={originKebele}
              onChange={(e) => setOriginKebele(e.target.value)}
              placeholder={L('Ganda Madda', 'Origin Kebele', 'መነሻ ቀበሌ')}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
            />
          </div>

          <button
            onClick={() => setStep(2)}
            disabled={!quantity || !donorName}
            className="w-full bg-gradient-to-r from-gadaa-green to-gadaa-purple disabled:opacity-40 disabled:cursor-not-allowed text-white py-3.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-md"
          >
            {L('Itti Aanaa: Mana Kuusaa Kilaastaraa fi QA Ramadi', 'Next: Allocate Cluster Warehouse & QA', 'ቀጣይ: የክላስተር መጋዘን እና QA መድብ')} <ChevronRight className="w-4 h-4" />
          </button>
        </>
      )}

      {step === 2 && (
        <>
          <div className="bg-gadaa-green/5 dark:bg-gadaa-green/10 border-2 border-gadaa-green/30 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-gadaa-green font-bold">
                <Truck className="w-5 h-5" />
                {L('Mana Kuusaa Kilaastaraa Ofumaan Ramadame', 'Auto-Allocated Cluster Warehouse Hub', 'በራስ-ሰር የተመደበ የክላስተር መጋዘን ማዕከል')}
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
                <div className="text-xs text-slate-500">{L('Dandeettii', 'Capacity', 'አቅም')}</div>
              </div>
              <div className="bg-white dark:bg-slate-700 rounded-xl p-2">
                <div className="font-bold text-gadaa-green">{allocatedHub.grainStockQtl.toLocaleString()}</div>
                <div className="text-xs text-slate-500">{L('Midhaan Kuntaala', 'Grain Qtl', 'እህል (ኩንታል)')}</div>
              </div>
              <div className="bg-white dark:bg-slate-700 rounded-xl p-2">
                <div className="font-bold text-gadaa-purple dark:text-regPurple-300">{allocatedHub.kebeleDistributionCount}</div>
                <div className="text-xs text-slate-500">{L('Gandoolee Tajaajilaman', 'Kebeles Served', 'የተደረሱ ቀበሌዎች')}</div>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                {L('Sadarkaa Sakatta’iinsa Qulqullinaa', 'Pre-Intake Quality Check Standard', 'ከመግባቱ በፊት የጥራት ፍተሻ ደረጃ')}
              </label>
              <select
                value={qaGrade}
                onChange={(e) => setQaGrade(e.target.value as typeof qaGrade)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold"
              >
                <option value="Grade A">{L('Sadarkaa A — Kuusaa Nyaataa Mirkanaa’eef Qophii', 'Grade A — Sovereign Food Reserve Ready', 'ደረጃ A — ለክልላዊ የምግብ ክምችት ዝግጁ')}</option>
                <option value="Grade B">{L('Sadarkaa B — Raabsaa Birmannaa Ariifataa', 'Grade B — Rapid Relief Distribution', 'ደረጃ B — ለፈጣን የእርዳታ ስርጭት')}</option>
                <option value="Moisture Check">{L('Sakatta’iinsa Jiidhinaa & Yaala Beeyladaa Eegaa', 'Pending Moisture & Veterinary Inspection', 'የእርጥበት እና የእንስሳት ህክምና ምርመራ በመጠባበቅ ላይ')}</option>
              </select>
            </div>
          </div>

          <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-xl p-3 flex items-start gap-2 text-xs text-amber-800 dark:text-amber-300">
            <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>
              {L(
                'Koodii Fe’umsaa Mana Kuusaa Kilaastaraa armaan oliitti dhiyeessaa. Hojjettoonni mana kuusaa ulfaatina dhugaa, QA fi raabsaa gandaa galmeessu.',
                'Present the Cargo Token at the Cluster Hub above. Warehouse officers log final intake weight, QA grade, and Kebele beneficiary dispatch.',
                'የጭነት ቶከኑን ከላይ በተጠቀሰው የክላስተር መጋዘን ያቅርቡ። የመጋዘን ባለሙያዎች ትክክለኛ ክብደት፣ የጥራት ደረጃ እና የቀበሌ ስርጭትን ይመዘግባሉ።'
              )}
            </span>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setStep(1)}
              className="flex-1 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 py-3 rounded-xl font-bold text-sm"
            >
              {L('← Duubatti', '← Back', '← ተመለስ')}
            </button>
            <button
              onClick={handleGenerate}
              className="flex-1 bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white py-3 rounded-xl font-bold text-sm hover:opacity-90 flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4" /> {L('Koodii Fe’umsaa Baasi', 'Generate Cargo Token', 'የጭነት ቶከን አውጣ')}
            </button>
          </div>
        </>
      )}
    </div>
  );
};

// ======== CLUSTER RECONCILIATION LEDGER ========
const LedgerView: React.FC = () => {
  const { getLocalized, L } = useLanguage();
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
          { label: L('Waliigala Gumaata Kaffalame Mirkanaa’e', 'Total Gumaata Confirmed Paid', 'ጠቅላላ የተረጋገጠ ጉማታ'), value: `ETB ${totalETB.toLocaleString()}`, icon: DollarSign, color: 'text-gadaa-green' },
          {
            label: L('Kaffalame / Sakatta’iinsa Eegaa', 'Confirmed Paid / Pending Review', 'የተረጋገጠ / በመጠባበቅ ላይ'),
            value: `${paidDonations.length} ${L('Kaffalame', 'Paid', 'ተከፍሏል')} · ${pendingCount} ${L('Eegaa', 'Pending', 'በመጠባበቅ')}`,
            icon: BarChart3,
            color: 'text-gadaa-purple',
          },
          { label: L('Manifeestii Mana Kuusaa', 'Mana Kuusaa Manifests', 'የማና ኩሳ መዝገቦች'), value: inKindManifests.length.toString(), icon: Package, color: 'text-amber-600' },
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
          <span>{L('Herregaalee Idilee Gumaata Fudhatan:', 'Official Settlement Accounts:', 'ይፋዊ የክፍያ ማወራረጃ ሂሳቦች:')}</span>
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
            {L(
              'Daashboordii Wal-simsiisa Gumaata Kilaastaroota 6 (ETB Kumaatamaan)',
              '6-Cluster Gumaata Reconciliation Dashboard (ETB Thousands)',
              'ባለ 6 ክላስተር የጉማታ ማጠቃለያ ዳሽቦርድ (ETB በሺህ)'
            )}
          </h4>
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-gadaa-purple/10 text-gadaa-purple dark:text-regPurple-300">
            {L('Gaaddisaan Odiitii Ta’e', 'Gaaddisa Audited', 'በጋዲሳ ኦዲት የተደረገ')}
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
              <Bar dataKey="cashM" name={L('ETB (Kumaatamaan)', 'ETB (Thousands)', 'ብር (በሺህ)')} fill="#0d6b3e" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <h4 className="font-bold text-sm text-slate-700 dark:text-slate-300 mb-3">
          {L('Galmee Dabarsa Maallaqaa', 'Monetary Transaction Ledger', 'የገንዘብ ግብይት መዝገብ')}
        </h4>
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-700/50 text-xs text-slate-600 dark:text-slate-400 uppercase">
              <tr>
                {[
                  L('Gumaachaa', 'Donor', 'ለጋሽ'),
                  L('Kilaastara', 'Cluster', 'ክላስተር'),
                  L('Duula', 'Campaign', 'ዘመቻ'),
                  L('Hanga (ETB)', 'Amount (ETB)', 'መጠን (ብር)'),
                  L('Karaa & Wabii', 'Gateway & Ref', 'መንገድ እና ማጣቀሻ'),
                  L('Mirkaneessa Admin', 'Admin Confirmation', 'የአስተዳደር ማረጋገጫ'),
                ].map((h) => (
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
                      {d.isAnonymous ? `🔒 ${L('Maqaa Dhokfate', 'Anonymous', 'ስውር')}` : d.donorName}
                    </td>
                    <td className="px-4 py-3 text-xs font-bold text-gadaa-purple dark:text-regPurple-300">
                      {cl.code} · {getLocalized(cl.shortName)}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400 text-xs">{d.campaignTitle}</td>
                    <td className="px-4 py-3 font-bold text-gadaa-green">{d.amountETB.toLocaleString()}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400 capitalize text-xs">
                      <div>{d.paymentGateway.replace('_', ' ')}</div>
                      {d.targetAccount && <div className="font-mono text-[10px] text-slate-400">{d.targetAccount}</div>}
                      {d.externalReference && <div className="font-mono text-[10px] text-slate-500">{L('Wabii:', 'Ref:', 'ማጣቀሻ:')} {d.externalReference}</div>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${statusDisplay.badgeClass}`}>
                          {L(
                            d.status === 'settled' ? 'Kaffalame' : d.status === 'failed' ? 'Hin Kaffalamne' : 'Eegaa Jira',
                            statusDisplay.label,
                            d.status === 'settled' ? 'ተከፍሏል' : d.status === 'failed' ? 'አልተከፈለም' : 'በመጠባበቅ ላይ'
                          )}
                        </span>
                        {canConfirmPayments && (
                          <>
                            <button
                              type="button"
                              disabled={d.status === 'settled'}
                              onClick={() => confirmMonetaryDonation(d.id, 'paid')}
                              className="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 disabled:opacity-35 text-white text-[10px] font-bold"
                            >
                              {L('Kaffalame', 'Paid', 'ተከፍሏል')}
                            </button>
                            <button
                              type="button"
                              disabled={d.status === 'failed'}
                              onClick={() => confirmMonetaryDonation(d.id, 'not_paid')}
                              className="px-2 py-0.5 rounded bg-red-600 hover:bg-red-700 disabled:opacity-35 text-white text-[10px] font-bold"
                            >
                              {L('Hin Kaffalamne', 'Not Paid', 'አልተከፈለም')}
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
            {L(
              'Mana Kuusaa Midhaanii — Galmee Fudhannaa Qabeenyaa fi Raabsaa Gandaa',
              'Mana Kuusaa Midhaanii — In-Kind Intake & Kebele Distribution Ledger',
              'ማና ኩሳ ሚዳኒ — የዓይነት መዋጮ መቀበያ እና የቀበሌ ስርጭት መዝገብ'
            )}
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
                        {m.status === 'distributed'
                          ? L('Raabsame', 'Distributed', 'ተሰራጭቷል')
                          : m.status === 'verified_ingested'
                          ? L('Kuusame Mirkanaa’e', 'Verified Ingested', 'ተረጋግጦ ገብቷል')
                          : L('Waadaa Galame', 'Pledged', 'ቃል የተገባ')}
                      </span>
                      {m.status === 'pledged' && (
                        <button
                          onClick={() => updateManifestStatus(m.id, 'verified_ingested', 'Cluster QA Officer')}
                          className="text-xs bg-gadaa-green text-white px-2.5 py-1 rounded-lg hover:bg-gadaa-greenDark"
                        >
                          {L('✓ Ulfaatina Mirkaneessii Galchi', '✓ Verify Weight & Ingest', '✓ ክብደት አረጋግጥና አስገባ')}
                        </button>
                      )}
                      {m.status === 'verified_ingested' && (
                        <button
                          onClick={() => updateManifestStatus(m.id, 'distributed', 'Aanaa Kebele Committee')}
                          className="text-xs bg-gadaa-purple text-white px-2.5 py-1 rounded-lg hover:bg-gadaa-purpleDark"
                        >
                          {L('→ Gara Fayyadamtoota Gandaatti Ergi', '→ Dispatch to Kebele Beneficiaries', '→ ለቀበሌ ተጠቃሚዎች አሰራጭ')}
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
  const { t, L } = useLanguage();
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
            {L(
              'Uummata irraa · Uummataan · Uummataaf · Sirna Gumaataa',
              'From the People · By the People · For the People · Gumaata Engine',
              'ከህዝብ · በህዝብ · ለህዝብ · የጉማታ ሞተር'
            )}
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
