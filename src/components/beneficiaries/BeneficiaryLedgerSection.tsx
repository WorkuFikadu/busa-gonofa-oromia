import React, { useMemo, useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { clustersData, getClusterById } from '../../data/clustersData';
import { zonesData } from '../../data/zonesData';
import {
  AidDistributionRecord,
  AidDistributionType,
  BeneficiaryHousehold,
  ClusterId,
  VulnerabilityFlag,
} from '../../types';
import RealQRCode from '../common/RealQRCode';
import {
  Users,
  UserPlus,
  PackageCheck,
  Search,
  ShieldCheck,
  AlertTriangle,
  QrCode,
  FileSpreadsheet,
  WifiOff,
  CheckCircle2,
  Printer,
  HeartHandshake,
} from 'lucide-react';

const VULNERABILITY_OPTIONS: { id: VulnerabilityFlag; om: string; label: string; am: string }[] = [
  { id: 'pregnant_lactating', om: 'Dubartii Ulfaa / Hoosisaa', label: 'Pregnant / Lactating', am: 'ነፍሰ ጡር / የሚያጠቡ' },
  { id: 'elderly', om: 'Maanguddoota (65+)', label: 'Elderly (65+)', am: 'አረጋውያን (65+)' },
  { id: 'child_headed', om: 'Maatii Daa’imaan Hoogganamu', label: 'Child-Headed', am: 'በህጻናት የሚመራ ቤተሰብ' },
  { id: 'idp_displaced', om: 'Buqqaatota (IDP)', label: 'IDP / Displaced', am: 'ተፈናቃይ' },
  { id: 'pastoralist_loss', om: 'Miidhaa Horsiise Bulaa', label: 'Pastoralist Herd Loss', am: 'የአርብቶ አደር ከብት ኪሳራ' },
  { id: 'disability', om: 'Qaama Miidhamtoota', label: 'Disability Support', am: 'የአካል ጉዳት ድጋፍ' },
];

const AID_TYPE_LABELS: Record<AidDistributionType, { om: string; en: string; am: string }> = {
  grain: { om: 'Midhaan Mana Kuusaa (Kg)', en: 'Mana Kuusaa Grain Ration (Kg)', am: 'የማና ኩሳ እህል ድጋፍ (ኪ.ግ)' },
  water: { om: 'Bishaan Hatattamaa (Liitira)', en: 'Emergency Water Ration (Liters)', am: 'አስቸኳይ የውሃ አቅርቦት (ሊትር)' },
  cash_gumaata: { om: 'Deeggarsa Maallaqaa Gumaata (ETB)', en: 'Gumaata Cash Support (ETB)', am: 'የጉማታ የገንዘብ ድጋፍ (ብር)' },
  shelter_nfi: { om: 'Dunkaanii fi Meeshaa Manneenii', en: 'Shelter / NFI Kit', am: 'መጠለያ / ቁሳቁስ' },
  medical_cmam: { om: 'Qoricha & Nyaata Daa’immanii (CMAM)', en: 'Medical / CMAM Nutrition Kit', am: 'የህክምና እና የአልሚ ምግብ ድጋፍ' },
};

function maskIdentifier(raw: string): string {
  const cleaned = raw.trim();
  if (cleaned.length <= 4) return `ID-****-${cleaned || '0000'}`;
  return `FAYDA-****-${cleaned.slice(-4)}`;
}

function hashIdentifier(raw: string): string {
  const norm = raw.trim().toLowerCase();
  let h = 2166136261;
  for (let i = 0; i < norm.length; i += 1) {
    h ^= norm.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `idhash-${(h >>> 0).toString(16)}`;
}

function maskPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 6) return raw.trim();
  return `${digits.slice(0, 4)}-***-${digits.slice(-3)}`;
}

interface BeneficiaryLedgerSectionProps {
  clusterFilter?: ClusterId | 'all';
  embedded?: boolean;
}

const BeneficiaryLedgerSection: React.FC<BeneficiaryLedgerSectionProps> = ({
  clusterFilter,
  embedded = false,
}) => {
  const { getLocalized, L } = useLanguage();
  const {
    beneficiaries,
    distributions,
    registerBeneficiary,
    recordAidDistribution,
    warehouseHubs,
    incidents,
    selectedClusterFilter,
    isOfflineSimulated,
    openVerifyPortal,
    currentUser,
  } = useAppState();

  const activeCluster = clusterFilter ?? selectedClusterFilter;
  const isOffline = isOfflineSimulated || (typeof navigator !== 'undefined' && !navigator.onLine);

  const [view, setView] = useState<'distribute' | 'register' | 'ledger'>('distribute');
  const [search, setSearch] = useState('');
  const [regError, setRegError] = useState('');
  const [regSuccess, setRegSuccess] = useState<BeneficiaryHousehold | null>(null);

  const [hhForm, setHhForm] = useState({
    headOfHousehold: '',
    rawIdNumber: '',
    clusterId: 'south_oromia' as ClusterId,
    zoneId: 'borena',
    woreda: '',
    kebele: '',
    gare: 'Garee 01',
    familySize: '5',
    phone: '',
    vulnerabilityFlags: [] as VulnerabilityFlag[],
  });

  const [distForm, setDistForm] = useState({
    householdId: beneficiaries[0]?.id || '',
    hubId: warehouseHubs[5]?.id || warehouseHubs[0]?.id || 'hub-yabelo',
    aidType: 'grain' as AidDistributionType,
    amountNum: '100',
    quantityNote: '100 Kg Fortified Wheat & Oil',
    incidentTicket: incidents[0]?.ticketNumber || '',
    distributedBy: currentUser?.fullName || 'Kebele Gadisa Committee',
    allowOverride: false,
  });
  const [distError, setDistError] = useState('');
  const [issuedReceipt, setIssuedReceipt] = useState<AidDistributionRecord | null>(null);

  const scopedBeneficiaries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return beneficiaries.filter((b) => {
      if (activeCluster !== 'all' && b.clusterId !== activeCluster) return false;
      if (!q) return true;
      return (
        b.householdCode.toLowerCase().includes(q) ||
        b.headOfHousehold.toLowerCase().includes(q) ||
        b.woreda.toLowerCase().includes(q) ||
        b.kebele.toLowerCase().includes(q)
      );
    });
  }, [beneficiaries, activeCluster, search]);

  const scopedDistributions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return distributions.filter((d) => {
      if (activeCluster !== 'all' && d.clusterId !== activeCluster) return false;
      if (!q) return true;
      return (
        d.receiptCode.toLowerCase().includes(q) ||
        d.householdCode.toLowerCase().includes(q) ||
        d.headOfHousehold.toLowerCase().includes(q) ||
        d.woreda.toLowerCase().includes(q) ||
        d.kebele.toLowerCase().includes(q)
      );
    });
  }, [distributions, activeCluster, search]);

  const totalMembersProtected = useMemo(
    () => scopedBeneficiaries.reduce((s, b) => s + b.familySize, 0),
    [scopedBeneficiaries]
  );

  const priorityCount = useMemo(
    () => scopedBeneficiaries.filter((b) => b.status === 'priority' || b.vulnerabilityFlags.length > 0).length,
    [scopedBeneficiaries]
  );

  const handleToggleFlag = (flag: VulnerabilityFlag) => {
    setHhForm((prev) => ({
      ...prev,
      vulnerabilityFlags: prev.vulnerabilityFlags.includes(flag)
        ? prev.vulnerabilityFlags.filter((f) => f !== flag)
        : [...prev.vulnerabilityFlags, flag],
    }));
  };

  const handleRegisterHousehold = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    setRegSuccess(null);
    if (!hhForm.headOfHousehold.trim() || !hhForm.rawIdNumber.trim() || !hhForm.woreda.trim()) {
      setRegError('Head of household, Fayda/Kebele ID, and Woreda are required.');
      return;
    }

    const prefix = hhForm.zoneId.slice(0, 3).toUpperCase();
    const household: BeneficiaryHousehold = {
      id: `hh-${Date.now().toString(36)}`,
      householdCode: `BG-HH-${prefix}-${Math.floor(1000 + Math.random() * 8999)}`,
      headOfHousehold: hhForm.headOfHousehold.trim(),
      idNumberMasked: maskIdentifier(hhForm.rawIdNumber),
      idHash: hashIdentifier(hhForm.rawIdNumber),
      clusterId: hhForm.clusterId,
      legacy_zone_id: hhForm.zoneId,
      woreda: hhForm.woreda.trim(),
      kebele: hhForm.kebele.trim() || 'Kebele 01',
      gare: hhForm.gare.trim() || 'Garee 01',
      familySize: Math.max(1, Number(hhForm.familySize) || 1),
      vulnerabilityFlags: hhForm.vulnerabilityFlags,
      phoneMasked: hhForm.phone ? maskPhone(hhForm.phone) : undefined,
      registeredAt: new Date().toISOString(),
      status: hhForm.vulnerabilityFlags.length > 0 ? 'priority' : 'verified',
      syncedFromOffline: isOffline,
    };

    const res = registerBeneficiary(household);
    if (!res.ok) {
      setRegError(res.error || 'Could not register household.');
      return;
    }
    setRegSuccess(household);
    setDistForm((prev) => ({ ...prev, householdId: household.id }));
    setHhForm((prev) => ({
      ...prev,
      headOfHousehold: '',
      rawIdNumber: '',
      phone: '',
      vulnerabilityFlags: [],
    }));
  };

  const handleRecordDistribution = (e: React.FormEvent) => {
    e.preventDefault();
    setDistError('');
    setIssuedReceipt(null);
    const hh = beneficiaries.find((b) => b.id === distForm.householdId);
    if (!hh) {
      setDistError('Please select a verified household.');
      return;
    }
    const amt = Math.max(1, Number(distForm.amountNum) || 0);
    const receiptCode = `BG-DIST-2026-${Math.floor(1000 + Math.random() * 8999)}`;
    const record: AidDistributionRecord = {
      id: `dist-${Date.now().toString(36)}`,
      receiptCode,
      householdId: hh.id,
      householdCode: hh.householdCode,
      headOfHousehold: hh.headOfHousehold,
      clusterId: hh.clusterId,
      legacy_zone_id: hh.legacy_zone_id,
      woreda: hh.woreda,
      kebele: hh.kebele,
      hubId: distForm.hubId,
      aidType: distForm.aidType,
      quantityDisplay: distForm.quantityNote.trim() || `${amt} ${distForm.aidType}`,
      grainKg: distForm.aidType === 'grain' ? amt : 0,
      cashETB: distForm.aidType === 'cash_gumaata' ? amt : 0,
      kitsCount: distForm.aidType === 'medical_cmam' || distForm.aidType === 'shelter_nfi' ? amt : 0,
      distributedBy: distForm.distributedBy.trim() || 'Kebele Gadisa Committee',
      incidentTicket: distForm.incidentTicket || undefined,
      distributedAt: new Date().toISOString(),
      qrPayload: `BG-DIST|${receiptCode}|${hh.householdCode}|${distForm.aidType}`,
      syncedFromOffline: isOffline,
    };

    const res = recordAidDistribution(record, distForm.allowOverride);
    if (!res.ok) {
      setDistError(res.error || 'Distribution blocked.');
      return;
    }
    setIssuedReceipt(record);
    setDistForm((prev) => ({ ...prev, allowOverride: false }));
  };

  const handleExportCsv = () => {
    const header = [
      'Receipt Code',
      'Household Code',
      'Head of Household',
      'Cluster',
      'Legacy Zone',
      'Woreda',
      'Kebele',
      'Hub',
      'Aid Type',
      'Quantity',
      'Distributed By',
      'Incident Ticket',
      'Timestamp',
    ];
    const rows = scopedDistributions.map((d) =>
      [
        d.receiptCode,
        d.householdCode,
        d.headOfHousehold,
        d.clusterId,
        d.legacy_zone_id,
        d.woreda,
        d.kebele,
        d.hubId,
        d.aidType,
        d.quantityDisplay,
        d.distributedBy,
        d.incidentTicket || '',
        d.distributedAt,
      ]
        .map((c) => `"${String(c).replace(/"/g, '""')}"`)
        .join(',')
    );
    const blob = new Blob([[header.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `busa-gonofa-kebele-distributions-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const hhZones = zonesData.filter((z) => z.clusterId === hhForm.clusterId);

  return (
    <section className={embedded ? 'space-y-6' : 'py-12 px-4 sm:px-6 max-w-screen-2xl mx-auto space-y-8'}>
      {!embedded && (
        <div className="relative rounded-3xl overflow-hidden bg-oromia-hero text-white p-6 sm:p-8 shadow-xl border border-white/10">
          <div className="absolute inset-0 bg-oromo-weave opacity-50 pointer-events-none" />
          <div className="relative text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-3.5 py-1 rounded-full text-xs font-bold text-gadaa-gold mb-3">
              <HeartHandshake className="w-3.5 h-3.5" />
              {L(
                'Galmee Fayyadamtoota Gandaa · To’annoo Ganda Hanga Maatii',
                'Last-Mile Kebele Beneficiary & Ration Accountability Ledger',
                'የቀበሌ ተጠቃሚዎችና የእርዳታ ስርጭት ተጠያቂነት መዝገብ'
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-black mb-2">
              {L(
                'Raabsa Gargaarsa Gandaa fi Hordoffii Maatii',
                'Kebele-to-Household Aid Distribution Ledger',
                'የቀበሌ ተጠቃሚዎችና የእርዳታ ስርጭት መዝገብ'
              )}
            </h2>
            <p className="text-green-100/90 text-sm">
              {L(
                'Galmee fayyadamtootaa irra-deebii dhowwu, kuusaa offline IndexedDB fi nagahee QR mirkanaa’u.',
                'Duplicate-claim guarded beneficiary registry, offline IndexedDB Kebele ration intake, and QR-verifiable household receipts.',
                'ድጋሚ ጥያቄን የሚከላከል መዝገብ፣ ከመስመር ውጭ የቀበሌ አሰራር እና በQR የሚረጋገጡ የቤተሰብ ደረሰኞች።'
              )}
            </p>
          </div>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: L('Maatiiwwan Mirkanaa’an', 'Verified Households', 'የተረጋገጡ ቤተሰቦች'), value: scopedBeneficiaries.length, color: 'text-gadaa-purple dark:text-regPurple-300' },
          { label: L('Miseensota Maatii Hunda', 'Family Members Covered', 'የተሸፈኑ የቤተሰብ አባላት'), value: totalMembersProtected.toLocaleString(), color: 'text-gadaa-green' },
          { label: L('Maatii Dursi Kennamuuf', 'Priority Vulnerable HH', 'ቅድሚያ የሚሰጣቸው ቤተሰቦች'), value: priorityCount, color: 'text-amber-600' },
          { label: L('Nagahee Raabsaa QR', 'Verified Ration Receipts', 'የተረጋገጡ የስርጭት ደረሰኞች'), value: scopedDistributions.length, color: 'text-blue-600' },
        ].map((k) => (
          <div key={k.label} className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-4">
            <div className={`text-2xl font-black ${k.color}`}>{k.value}</div>
            <div className="text-xs font-semibold text-slate-500 mt-0.5">{k.label}</div>
          </div>
        ))}
      </div>

      {/* Mode Switcher & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-1.5 p-1 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm">
          {[
            { id: 'distribute' as const, label: L('Gargaarsa / Maallaqa Raabsi', 'Disburse Ration / Cash', 'እርዳታ / ገንዘብ አከፋፍል'), icon: PackageCheck },
            { id: 'register' as const, label: L('Maatii Haaraa Galmeessi', 'Register Household', 'አዲስ ቤተሰብ መዝግብ'), icon: UserPlus },
            { id: 'ledger' as const, label: `${L('Galmee Odiitii', 'Audit Ledger', 'የኦዲት መዝገብ')} (${scopedDistributions.length})`, icon: Users },
          ].map((tabItem) => {
            const Icon = tabItem.icon;
            return (
              <button
                key={tabItem.id}
                type="button"
                onClick={() => setView(tabItem.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  view === tabItem.id
                    ? 'bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white shadow'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {tabItem.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative min-w-[210px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={L('Koodii HH, Ganda, maqaa barbaadi...', 'Search HH code, Kebele, name...', 'የቤተሰብ ኮድ፣ ቀበሌ፣ ስም ፈልግ...')}
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
            />
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-gadaa-green text-xs font-bold"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-gadaa-green" /> CSV
          </button>
        </div>
      </div>

      {/* View 1: Disburse Aid to Household */}
      {view === 'distribute' && (
        <div className="grid lg:grid-cols-5 gap-6">
          <form
            onSubmit={handleRecordDistribution}
            className="lg:col-span-3 glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-black text-base text-slate-900 dark:text-white flex items-center gap-2">
                <PackageCheck className="w-5 h-5 text-gadaa-green" />
                {L(
                  'Raabsa Gargaarsa Gandaa Galmeessi (To’annoo Guyyaa 14)',
                  'Issue Last-Mile Aid Ration (14-Day Duplicate Guard Active)',
                  'የቀበሌ እርዳታ ስርጭት መዝግብ (የ14 ቀን ድጋሚ ጥያቄ መከላከያ)'
                )}
              </h3>
              {isOffline && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                  <WifiOff className="w-3 h-3" /> {L('Haala IndexedDB', 'IndexedDB Mode', 'IndexedDB ሁነታ')}
                </span>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                  {L('Maatii Mirkanaa’e', 'Verified Household', 'የተረጋገጠ ቤተሰብ')}
                </label>
                <select
                  value={distForm.householdId}
                  onChange={(e) => setDistForm((p) => ({ ...p, householdId: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                >
                  {scopedBeneficiaries.map((hh) => (
                    <option key={hh.id} value={hh.id}>
                      {hh.householdCode} · {hh.headOfHousehold} ({hh.woreda}/{hh.kebele}, Fam {hh.familySize})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                  {L('Madda Mana Kuusaa', 'Source Mana Kuusaa Hub', 'የማና ኩሳ መጋዘን')}
                </label>
                <select
                  value={distForm.hubId}
                  onChange={(e) => setDistForm((p) => ({ ...p, hubId: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                >
                  {warehouseHubs.map((hub) => (
                    <option key={hub.id} value={hub.id}>
                      {getLocalized(hub.name).split('—')[0].trim()} ({hub.grainStockQtl.toLocaleString()} Qtl)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                  {L('Gosa Gargaarsaa', 'Aid Commodity', 'የእርዳታ አይነት')}
                </label>
                <select
                  value={distForm.aidType}
                  onChange={(e) => {
                    const nextType = e.target.value as AidDistributionType;
                    setDistForm((p) => ({
                      ...p,
                      aidType: nextType,
                      quantityNote:
                        nextType === 'grain'
                          ? `${p.amountNum} Kg Fortified Grain`
                          : nextType === 'cash_gumaata'
                          ? `ETB ${p.amountNum} Gumaata Relief Grant`
                          : `${p.amountNum} Units (${L(AID_TYPE_LABELS[nextType].om, AID_TYPE_LABELS[nextType].en, AID_TYPE_LABELS[nextType].am)})`,
                    }));
                  }}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                >
                  {(Object.keys(AID_TYPE_LABELS) as AidDistributionType[]).map((k) => (
                    <option key={k} value={k}>
                      {L(AID_TYPE_LABELS[k].om, AID_TYPE_LABELS[k].en, AID_TYPE_LABELS[k].am)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                  {L('Baay’ina (Kg / ETB / Kits)', 'Numeric Quantity (Kg / ETB / Kits)', 'ብዛት (ኪ.ግ / ብር / ኪቶች)')}
                </label>
                <input
                  type="number"
                  min={1}
                  value={distForm.amountNum}
                  onChange={(e) => setDistForm((p) => ({ ...p, amountNum: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                  {L('Ibsa Raabsaa', 'Ration Description', 'የስርጭት መግለጫ')}
                </label>
                <input
                  type="text"
                  value={distForm.quantityNote}
                  onChange={(e) => setDistForm((p) => ({ ...p, quantityNote: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                  {L('Ticket Balaa Walqabatee', 'Linked Incident Ticket (Optional)', 'ተያያዥ የአደጋ ቲኬት')}
                </label>
                <select
                  value={distForm.incidentTicket}
                  onChange={(e) => setDistForm((p) => ({ ...p, incidentTicket: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  <option value="">{L('Raabsa Waliigalaa Gandaa', 'General Kebele Ration', 'አጠቃላይ የቀበሌ ስርጭት')}</option>
                  {incidents.map((i) => (
                    <option key={i.id} value={i.ticketNumber}>
                      {i.ticketNumber} · {i.woreda}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={distForm.allowOverride}
                onChange={(e) => setDistForm((p) => ({ ...p, allowOverride: e.target.checked }))}
                className="rounded border-slate-300"
              />
              <span>
                {L(
                  'Hayyama To’ataa (raabsa irra-deebii guyyaa 14 keessaa hayyamuu)',
                  'Supervisor Override (authorize repeat emergency ration inside 14-day window)',
                  'የተቆጣጣሪ ልዩ ፈቃድ (በ14 ቀናት ውስጥ ድጋሚ አስቸኳይ እርዳታ ለመፍቀድ)'
                )}
              </span>
            </label>

            {distError && (
              <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 p-3 text-xs font-bold text-red-700 dark:text-red-300 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{distError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white font-bold text-sm hover:opacity-95 shadow"
            >
              {L(
                'Raabsa Gargaarsaa Galmeessi & Nagahee QR Uumi',
                'Record Household Aid Disbursement & Generate QR Receipt',
                'የቤተሰብ እርዳታ ስርጭትን መዝግብ እና የQR ደረሰኝ ፍጠር'
              )}
            </button>
          </form>

          {/* Receipt Preview / Priority Household Queue */}
          <div className="lg:col-span-2 space-y-4">
            {issuedReceipt ? (
              <div className="glass-card rounded-2xl border-2 border-gadaa-green p-5 text-center space-y-3 shadow-lg">
                <div className="inline-flex items-center gap-1.5 text-xs font-black text-gadaa-green uppercase">
                  <CheckCircle2 className="w-4 h-4" />{' '}
                  {L('Nagaheen Raabsaa Maatii Baheera', 'Household Ration Receipt Issued', 'የቤተሰብ ስርጭት ደረሰኝ ወጥቷል')}
                </div>
                <div className="font-mono font-black text-xl text-gadaa-purple">{issuedReceipt.receiptCode}</div>
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  <strong>{issuedReceipt.headOfHousehold}</strong> ({issuedReceipt.householdCode}) · {issuedReceipt.quantityDisplay}
                </div>
                <div className="flex justify-center py-2">
                  <RealQRCode value={issuedReceipt.qrPayload} size={112} darkColor="#08482a" />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openVerifyPortal(issuedReceipt.receiptCode)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-gadaa-purple text-white text-xs font-bold"
                  >
                    <QrCode className="w-3.5 h-3.5" /> {L('Mirkaneessi', 'Verify Code', 'ኮድ አረጋግጥ')}
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
                  >
                    <Printer className="w-3.5 h-3.5" /> {L('Maxxansi', 'Print', 'አትም')}
                  </button>
                </div>
              </div>
            ) : (
              <div className="glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-3">
                <h4 className="font-black text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-gadaa-purple" />{' '}
                  {L('Tarree Maatii Mirkanaa’e', 'Verified Household Roster', 'የተረጋገጡ ቤተሰቦች ዝርዝር')} ({scopedBeneficiaries.length})
                </h4>
                <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                  {scopedBeneficiaries.map((b) => {
                    const cl = getClusterById(b.clusterId);
                    return (
                      <div
                        key={b.id}
                        onClick={() => setDistForm((p) => ({ ...p, householdId: b.id }))}
                        className={`cursor-pointer rounded-xl border p-3 text-xs transition-all ${
                          distForm.householdId === b.id
                            ? 'border-gadaa-green bg-emerald-50/50 dark:bg-emerald-950/20'
                            : 'border-slate-200 dark:border-slate-700 hover:border-gadaa-purple/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono font-bold text-gadaa-green">{b.householdCode}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gadaa-purple/10 text-gadaa-purple dark:text-regPurple-300">
                            {cl.code} · {b.familySize} members
                          </span>
                        </div>
                        <div className="font-bold text-slate-900 dark:text-white mt-1">{b.headOfHousehold}</div>
                        <div className="text-slate-500">
                          {b.woreda} · {b.kebele} ({b.gare}) · {b.idNumberMasked}
                        </div>
                        {b.vulnerabilityFlags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {b.vulnerabilityFlags.map((fl) => (
                              <span key={fl} className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold">
                                {fl.replace('_', ' ')}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* View 2: Register New Kebele Household */}
      {view === 'register' && (
        <form
          onSubmit={handleRegisterHousehold}
          className="max-w-2xl mx-auto glass-card rounded-2xl border border-slate-200 dark:border-slate-700 p-6 space-y-4"
        >
          <h3 className="font-black text-base text-slate-900 dark:text-white flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-gadaa-purple" />
            {L(
              'Maatii Haaraa Gandaa Galmeessi (Eenyummaa Dhokataa + To’annoo Irra-Deebii)',
              'Register Kebele Household (Masked Privacy + Duplicate-ID Guard)',
              'የቀበሌ ቤተሰብ መዝግብ (የግል መረጃ ጥበቃ + ድጋሚ መታወቂያ መከላከያ)'
            )}
          </h3>

          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <input
              required
              value={hhForm.headOfHousehold}
              onChange={(e) => setHhForm((p) => ({ ...p, headOfHousehold: e.target.value }))}
              placeholder={L('Maqaa Guutuu Abbaa/Haadha Warraa *', 'Head of Household Full Name *', 'የቤተሰብ ኃላፊ ሙሉ ስም *')}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
            <input
              required
              value={hhForm.rawIdNumber}
              onChange={(e) => setHhForm((p) => ({ ...p, rawIdNumber: e.target.value }))}
              placeholder={L('Lakk. Eenyummaa Fayda / Gandaa *', 'Fayda / Kebele ID Number (hashed & masked) *', 'የፋይዳ / ቀበሌ መታወቂያ ቁጥር *')}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />

            <select
              value={hhForm.clusterId}
              onChange={(e) => {
                const cid = e.target.value as ClusterId;
                const z = zonesData.find((item) => item.clusterId === cid);
                setHhForm((p) => ({ ...p, clusterId: cid, zoneId: z ? z.legacy_zone_id : p.zoneId }));
              }}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
            >
              {clustersData.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} · {getLocalized(c.shortName)}
                </option>
              ))}
            </select>

            <select
              value={hhForm.zoneId}
              onChange={(e) => setHhForm((p) => ({ ...p, zoneId: e.target.value }))}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              {hhZones.map((z) => (
                <option key={z.id} value={z.legacy_zone_id}>
                  {getLocalized(z.name)} ({z.legacy_zone_id})
                </option>
              ))}
            </select>

            <input
              required
              value={hhForm.woreda}
              onChange={(e) => setHhForm((p) => ({ ...p, woreda: e.target.value }))}
              placeholder="Aanaa (Woreda) *"
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
            <input
              value={hhForm.kebele}
              onChange={(e) => setHhForm((p) => ({ ...p, kebele: e.target.value }))}
              placeholder="Kebele (Ganda)"
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
            <input
              value={hhForm.gare}
              onChange={(e) => setHhForm((p) => ({ ...p, gare: e.target.value }))}
              placeholder="Garee (Cell)"
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={1}
                value={hhForm.familySize}
                onChange={(e) => setHhForm((p) => ({ ...p, familySize: e.target.value }))}
                placeholder="Family Size"
                className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
              <input
                value={hhForm.phone}
                onChange={(e) => setHhForm((p) => ({ ...p, phone: e.target.value }))}
                placeholder="Phone (masked)"
                className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>

          <div>
            <div className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">
              {L('Sadarkaa Saaxilamummaa Maatii', 'Vulnerability Assessment Flags', 'የቤተሰብ ተጋላጭነት ሁኔታ')}
            </div>
            <div className="flex flex-wrap gap-2">
              {VULNERABILITY_OPTIONS.map((opt) => {
                const active = hhForm.vulnerabilityFlags.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleToggleFlag(opt.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                      active
                        ? 'bg-gadaa-purple text-white border-gadaa-purple'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {L(opt.om, opt.label, opt.am)}
                  </button>
                );
              })}
            </div>
          </div>

          {regError && (
            <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 p-3 text-xs font-bold text-red-700">
              {regError}
            </div>
          )}

          {regSuccess && (
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 p-3 text-xs font-bold text-emerald-700 flex items-center justify-between gap-2">
              <span>
                {L('Galmaa’eera', 'Registered', 'ተመዝግቧል')} <strong>{regSuccess.householdCode}</strong> ({regSuccess.idNumberMasked})
              </span>
              <button
                type="button"
                onClick={() => setView('distribute')}
                className="px-2.5 py-1 rounded-lg bg-gadaa-green text-white text-[11px]"
              >
                {L('Gargaarsa Raabsi →', 'Disburse Aid →', 'እርዳታ አከፋፍል →')}
              </button>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white font-bold text-sm hover:opacity-95 shadow"
          >
            {isOffline
              ? L('Maatii Kuusaa IndexedDB Sarara-Alaatti Olkaa’i', 'Save Household to Offline IndexedDB Queue', 'ቤተሰቡን ከመስመር ውጭ መዝገብ ላይ አስቀምጥ')
              : L('Maatii Mirkanaa’e Galmeessi', 'Register Verified Household', 'የተረጋገጠ ቤተሰብ መዝግብ')}
          </button>
        </form>
      )}

      {/* View 3: Last-Mile Audit Ledger */}
      {view === 'ledger' && (
        <div className="glass-card overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 uppercase">
              <tr>
                {[
                  L('Koodii Nagahee', 'Receipt Code', 'የደረሰኝ ኮድ'),
                  L('Maatii', 'Household', 'ቤተሰብ'),
                  L('Kilaastara & Ganda', 'Cluster & Kebele', 'ክላስተር እና ቀበሌ'),
                  L('Gargaarsa Kenname', 'Aid Delivered', 'የተሰጠ እርዳታ'),
                  L('Kan Raabse', 'Distributed By', 'ያከፋፈለው'),
                  L('Mirkaneessi', 'Verify', 'አረጋግጥ'),
                ].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-bold whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {scopedDistributions.map((d) => {
                const cl = getClusterById(d.clusterId);
                return (
                  <tr key={d.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-mono font-bold text-gadaa-green whitespace-nowrap">
                      {d.receiptCode}
                      {d.incidentTicket && (
                        <div className="text-[10px] text-slate-400">Ref: {d.incidentTicket}</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900 dark:text-white">{d.headOfHousehold}</div>
                      <div className="font-mono text-[11px] text-slate-500">{d.householdCode}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-gadaa-purple dark:text-regPurple-300">{cl.code}</div>
                      <div className="text-slate-500">
                        {d.woreda} · {d.kebele}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-800 dark:text-slate-200">{d.quantityDisplay}</div>
                      <div className="text-[10px] text-slate-400 capitalize">{d.aidType.replace('_', ' ')}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      <div>{d.distributedBy}</div>
                      <div className="text-[10px] text-slate-400">{new Date(d.distributedAt).toLocaleString()}</div>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => openVerifyPortal(d.receiptCode)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gadaa-purple/10 hover:bg-gadaa-purple hover:text-white text-gadaa-purple dark:text-regPurple-300 font-bold transition-colors"
                      >
                        <QrCode className="w-3.5 h-3.5" /> Verify
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default BeneficiaryLedgerSection;
