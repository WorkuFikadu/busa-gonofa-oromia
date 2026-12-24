import React, { useState, useEffect } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useLanguage } from '../../context/LanguageContext';
import { clustersData, getClusterById } from '../../data/clustersData';
import { backendService } from '../../services/backendService';
import { hashPassphraseSync } from '../../utils/mediaAndGeo';
import { RBACRole, ClusterId } from '../../types';
import {
  Lock,
  ArrowLeft,
  Shield,
  Eye,
  EyeOff,
  UserCheck,
  Building2,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Cpu,
  Database,
  Globe2,
  Sparkles,
  Fingerprint,
} from 'lucide-react';

interface StaffPreset {
  id: string;
  username: string;
  password: string;
  fullName: string;
  title: string;
  titleOm: string;
  titleAm: string;
  role: RBACRole;
  clusterId: ClusterId;
  badgeColor: string;
}

const STAFF_PRESETS: StaffPreset[] = [
  {
    id: 'hq-super',
    username: 'admin',
    password: 'admin123',
    fullName: 'Caaltuu Gammachiis',
    title: 'Finfinnee Executive HQ · Regional Super-Admin',
    titleOm: 'Waajjira Mummicha Finfinnee · Bulchaa Sirnaa Olaanaa',
    titleAm: 'የፊንፊኔ ዋና መሥሪያ ቤት · የክልል ሲስተም አስተዳዳሪ',
    role: 'super_admin',
    clusterId: 'central_oromia',
    badgeColor: 'bg-red-500/20 text-red-200 border-red-400/40',
  },
  {
    id: 'vp-south',
    username: 'vp.south',
    password: 'cluster2026',
    fullName: 'Obbo Boru Guyo',
    title: 'South Oromia Cluster VP · Yabelo & Nageelle',
    titleOm: 'Itti Aanaa Pireezidaantii Kilaastara Kibbaa · Yaabeelloo & Nageellee',
    titleAm: 'የደቡብ ኦሮሚያ ክላስተር ም/ፕሬዝዳንት · ያቤሎ እና ነገሌ',
    role: 'cluster_vp',
    clusterId: 'south_oromia',
    badgeColor: 'bg-purple-500/20 text-purple-200 border-purple-400/40',
  },
  {
    id: 'gadisa-se',
    username: 'gadisa.audit',
    password: 'gadisa2026',
    fullName: 'Dr. Jemal Hussein',
    title: 'Gaaddisa Oversight Auditor · Quarterly Compliance',
    titleOm: 'Odiitara Mana Maree Gaaddisaa · Odiitii Kurmaanaa',
    titleAm: 'የጋዲሳ ቁጥጥር ኦዲተር · የሩብ ዓመት ተገዢነት ፍተሻ',
    role: 'gadisa_auditor',
    clusterId: 'southeast_oromia',
    badgeColor: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40',
  },
  {
    id: 'zone-central',
    username: 'zone.adama',
    password: 'zone2026',
    fullName: 'Adama Sub-Center Desk',
    title: 'Legacy Zone & Mana Kuusaa Intake Desk',
    titleOm: 'Wiirtuu Xiqqaafi Mana Kuusaa Adaamaa',
    titleAm: 'የቀድሞ ዞን እና የማና ኩሳ መቀበያ ዴስክ (አዳማ)',
    role: 'zonal_manager',
    clusterId: 'central_oromia',
    badgeColor: 'bg-blue-500/20 text-blue-200 border-blue-400/40',
  },
  {
    id: 'aanaa-node',
    username: 'aanaa.dillo',
    password: 'field2026',
    fullName: 'Dillo Kebele Field Operator',
    title: 'Aanaa / Kebele Offline IndexedDB Field Node',
    titleOm: 'Hojjataa Dirree Aanaa / Gandaa Diilloo (Offline)',
    titleAm: 'የዲሎ ወረዳ / ቀበሌ ከመስመር ውጭ መስክ ኦፕሬተር',
    role: 'woreda_operator',
    clusterId: 'south_oromia',
    badgeColor: 'bg-amber-500/20 text-amber-200 border-amber-400/40',
  },
];

const ROLE_CLEARANCES: Record<
  RBACRole,
  {
    label: string;
    labelOm: string;
    labelAm: string;
    capabilities: string[];
    capabilitiesOm: string[];
    capabilitiesAm: string[];
    clearanceCode: string;
    clearanceCodeOm: string;
    clearanceCodeAm: string;
  }
> = {
  super_admin: {
    label: 'System Administrator (Super Admin · Full Control)',
    labelOm: 'Bulchaa Sirnaa Olaanaa (Super Admin)',
    labelAm: 'ሲስተም አስተዳዳሪ (ሙሉ ቁጥጥር)',
    clearanceCode: 'TIER-1 SYSTEM ADMIN',
    clearanceCodeOm: 'SADARKAA-1 BULCHAA SIRNAA',
    clearanceCodeAm: 'ደረጃ-1 ሲስተም አስተዳዳሪ',
    capabilities: [
      'Full System Control (All 6 Clusters)',
      'Add, Edit & Remove Staff Users',
      'Payments, Convoys & Hub Rebalance',
      'Global Alerts & Full Ledger Export',
    ],
    capabilitiesOm: [
      'To’annoo Guutuu (Kilaastaroota 6n)',
      'Hojjettoota Dabaluu, Gulaaluu & Haquu',
      'Kaffaltii, Konvoyii & Mana Kuusaa',
      'Akeekkachiisa Idilee & Baasii Galmee',
    ],
    capabilitiesAm: [
      'ሙሉ የሲስተም ቁጥጥር (ሁሉም 6 ክላስተሮች)',
      'ሰራተኞችን መጨመር፣ ማስተካከልና ማጥፋት',
      'ክፍያዎች፣ ኮንቮይ እና የመጋዘን ሚዛን',
      'አጠቃላይ ማንቂያዎች እና ሙሉ መዝገብ ማውጣት',
    ],
  },
  cluster_vp: {
    label: 'Cluster Chief Administrator (Regional VP)',
    labelOm: 'Bulchaa Kilaastaraa (Itti Aanaa Pireezidaantii)',
    labelAm: 'የክላስተር ዋና አስተዳዳሪ (ምክትል ፕሬዝዳንት)',
    clearanceCode: 'TIER-2 CLUSTER EXECUTIVE',
    clearanceCodeOm: 'SADARKAA-2 HOGGANAA KILAASTARAA',
    clearanceCodeAm: 'ደረጃ-2 የክላስተር አመራር',
    capabilities: [
      'Cluster Incident Dispatch',
      'Mana Kuusaa Stock Release',
      'Targeted Cluster SMS/USSD',
      'Volunteer Deployment',
    ],
    capabilitiesOm: [
      'Bobbaa Balaa Kilaastaraa',
      'Baasii Midhaan Mana Kuusaa',
      'Ergaa SMS/USSD Kilaastaraa',
      'Bobbaa Tola-Ooltotaa',
    ],
    capabilitiesAm: [
      'የክላስተር አደጋ ስምሪት',
      'የማና ኩሳ ክምችት መልቀቅ',
      'የክላስተር SMS/USSD ማስጠንቀቂያ',
      'የበጎ ፈቃደኞች ስምሪት',
    ],
  },
  gadisa_auditor: {
    label: 'Gaaddisa Council Auditor (Quarterly Oversight)',
    labelOm: 'Odiitara Mana Maree Gaaddisaa',
    labelAm: 'የጋዲሳ ቁጥጥር ምክር ቤት ኦዲተር',
    clearanceCode: 'TIER-2 STATUTORY AUDIT',
    clearanceCodeOm: 'SADARKAA-2 ODIITII SEERAA',
    clearanceCodeAm: 'ደረጃ-2 ህጋዊ ኦዲት',
    capabilities: [
      'Quarterly Audit Sign-Off',
      'Gumaata & Silo Verification',
      'Immutable Trail Inspection',
      'Compliance Export',
    ],
    capabilitiesOm: [
      'Mirkaneessa Odiitii Kurmaanaa',
      'Sakatta’iinsa Gumaataa & Siiloo',
      'Sakatta’iinsa Galmee Hin Haqamnee',
      'Baasii Seera-Guutumsaa',
    ],
    capabilitiesAm: [
      'የሩብ ዓመት ኦዲት ማጽደቅ',
      'የጉማታና ጎተራ ማረጋገጫ',
      'የማይለወጥ ኦዲት መዝገብ ፍተሻ',
      'የተገዢነት ሪፖርት ማውጣት',
    ],
  },
  zonal_manager: {
    label: 'Sub-Center / Legacy Zone Desk',
    labelOm: 'Wiirtuu Xiqqaafi Godina Duraanii',
    labelAm: 'ንዑስ ማዕከል / የዞን ዴስክ',
    clearanceCode: 'TIER-3 SUB-CENTER DESK',
    clearanceCodeOm: 'SADARKAA-3 WIIRTUU XIQQAA',
    clearanceCodeAm: 'ደረጃ-3 ንዑስ ማዕከል ዴስክ',
    capabilities: [
      'legacy_zone_id Triage',
      'In-Kind QA Ingestion',
      'Volunteer Hour Verification',
    ],
    capabilitiesOm: [
      'Adda Baasuu legacy_zone_id',
      'Fudhannaa & QA Qabeenyaa',
      'Mirkaneessa Sa’aatii Tola-Ooltotaa',
    ],
    capabilitiesAm: [
      'legacy_zone_id ልየታ',
      'የዓይነት መዋጮ QA መቀበያ',
      'የበጎ ፈቃደኛ ሰዓት ማረጋገጫ',
    ],
  },
  woreda_operator: {
    label: 'Aanaa / Kebele Offline Operator',
    labelOm: 'Hojjataa Aanaa fi Gandaa (Offline)',
    labelAm: 'የወረዳ እና ቀበሌ መስክ ኦፕሬተር',
    clearanceCode: 'TIER-4 FIELD NODE',
    clearanceCodeOm: 'SADARKAA-4 WIIRTUU DIRREE',
    clearanceCodeAm: 'ደረጃ-4 የመስክ ኖድ',
    capabilities: [
      'Offline Kebele Sync',
      'Field Hazard Intake',
      'Beneficiary Verification',
    ],
    capabilitiesOm: [
      'Wal-simsiisa Gandaa Sarara-Alaa',
      'Galmee Balaa Dirree',
      'Mirkaneessa Fayyadamtootaa',
    ],
    capabilitiesAm: [
      'ከመስመር ውጭ የቀበሌ ማመሳሰል',
      'የመስክ አደጋ ምዝገባ',
      'የተጠቃሚዎች ማረጋገጫ',
    ],
  },
};

const LoginSection: React.FC = () => {
  const { login, setActiveTab, logAction, staffAccounts } = useAppState();
  const { language, setLanguage, getLocalized, L } = useLanguage();

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<RBACRole>('super_admin');
  const [clusterId, setClusterId] = useState<ClusterId>('central_oromia');
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [trustedDevice, setTrustedDevice] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<number>(0);
  const [selectedPresetId, setSelectedPresetId] = useState<string>('hq-super');
  const [healthInfo, setHealthInfo] = useState<{ mode: string; serverReachable: boolean }>({
    mode: 'local-indexeddb',
    serverReachable: false,
  });

  useEffect(() => {
    void backendService.checkHealth().then((res) => {
      setHealthInfo({ mode: res.mode, serverReachable: res.serverReachable });
    });
  }, []);

  const selectedCluster = getClusterById(clusterId);
  const selectedRoleInfo = ROLE_CLEARANCES[role];

  const applyPreset = (preset: StaffPreset) => {
    setSelectedPresetId(preset.id);
    setUsername(preset.username);
    setPassword(preset.password);
    setRole(preset.role);
    setClusterId(preset.clusterId);
    setErrorMsg(null);
  };

  const handleKeyEvent = (e: React.KeyboardEvent<HTMLInputElement>) => {
    setCapsLockOn(e.getModifierState('CapsLock'));
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (Date.now() < lockedUntil) {
      const secs = Math.ceil((lockedUntil - Date.now()) / 1000);
      setErrorMsg(
        L(
          `Yaaliin dogoggoraa baay’ateera. Maaloo sekondii ${secs} eegaa.`,
          `Too many failed attempts. Please wait ${secs}s before trying again.`,
          `በጣም ብዙ የተሳሳቱ ሙከራዎች። እባክዎ ${secs} ሰከንድ ይጠብቁ።`
        )
      );
      return;
    }

    const normalizedUser = username.trim().toLowerCase();
    const matchedAccount = staffAccounts.find((a) => a.username.toLowerCase() === normalizedUser);
    const matchedPreset = STAFF_PRESETS.find(
      (p) => p.username.toLowerCase() === normalizedUser && p.password === password
    );

    const recordFailure = (customMessage?: string) => {
      const next = failedAttempts + 1;
      setFailedAttempts(next);
      if (next >= 5) {
        setLockedUntil(Date.now() + 30_000);
      }
      logAction(
        next >= 5 ? 'AUTH_BRUTE_FORCE_LOCKOUT' : 'AUTH_LOGIN_FAILED',
        'Authentication',
        `Failed login attempt #${next} for username "${username.trim() || 'empty'}" (${role})`,
        next >= 5 ? 'CRITICAL' : 'WARNING',
        clusterId
      );
      setErrorMsg(
        customMessage ||
          (language === 'om'
            ? 'Eenyummeessaan ykn jechi iccitii sirrii miti. Maaloo kaardii staff demo irraa filadhaa.'
            : language === 'am'
            ? 'የተጠቃሚ ስም ወይም የይለፍ ቃል ትክክል አይደለም። እባክዎ ከጎን ያለውን የማሳያ መግቢያ ይጠቀሙ።'
            : 'Invalid staff username or access passphrase.')
      );
    };

    if (matchedAccount && !matchedAccount.isActive) {
      recordFailure(
        L(
          'Akkaawuntiin hojjetaa kun Bulchaa Sirnaatiin yeroof uggurameera.',
          'This staff account has been suspended by the System Administrator.',
          'ይህ የሰራተኛ መለያ በሲስተም አስተዳዳሪው ታግዷል።'
        )
      );
      return;
    }

    const accountPassMatches = matchedAccount
      ? matchedAccount.passphraseHash === hashPassphraseSync(password)
      : false;
    const effectiveRole = matchedAccount
      ? matchedAccount.isProtectedRoot
        ? role
        : matchedAccount.role
      : role;
    const effectiveCluster = matchedAccount
      ? matchedAccount.isProtectedRoot
        ? clusterId
        : matchedAccount.assignedClusterId
      : clusterId;

    setIsAuthenticating(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          password,
          role: effectiveRole,
          clusterId: effectiveCluster,
        }),
      });

      if (res.status !== 404) {
        const data = (await res.json()) as {
          authenticated?: boolean;
          mode?: string;
          token?: string;
          error?: string;
        };

        if (res.ok && data.authenticated) {
          if (matchedAccount && !accountPassMatches && data.mode !== 'production-env') {
            recordFailure();
            setIsAuthenticating(false);
            return;
          }
          if (data.token) {
            try {
              sessionStorage.setItem('bg_auth_token_v1', data.token);
            } catch {
              // Ignore storage error
            }
          }
          const displayFullName =
            matchedAccount?.fullName ||
            (matchedPreset && matchedPreset.role === effectiveRole
              ? matchedPreset.fullName
              : effectiveRole === 'cluster_vp'
              ? getClusterById(effectiveCluster).chiefAdministrator
              : undefined);
          setFailedAttempts(0);
          login(username.trim(), effectiveRole, effectiveCluster, displayFullName);
          setIsAuthenticating(false);
          return;
        }

        // Custom or passphrase-updated staff account managed by System Administrator
        if (matchedAccount && accountPassMatches) {
          setFailedAttempts(0);
          login(matchedAccount.username, effectiveRole, effectiveCluster, matchedAccount.fullName);
          setIsAuthenticating(false);
          return;
        }

        recordFailure(data.error);
        setIsAuthenticating(false);
        return;
      }
    } catch {
      // Offline / local Vite dev server without /api/auth/login: fall back to account hash verification
    }

    if (matchedAccount) {
      if (!accountPassMatches) {
        recordFailure();
        setIsAuthenticating(false);
        return;
      }
      setFailedAttempts(0);
      login(matchedAccount.username, effectiveRole, effectiveCluster, matchedAccount.fullName);
      setIsAuthenticating(false);
      return;
    }

    const isUniversalDemo = normalizedUser === 'admin' && password === 'admin123';
    if (!matchedPreset && !isUniversalDemo) {
      recordFailure();
      setIsAuthenticating(false);
      return;
    }

    const displayFullName =
      matchedPreset && matchedPreset.role === role
        ? matchedPreset.fullName
        : role === 'cluster_vp'
        ? selectedCluster.chiefAdministrator
        : undefined;

    setFailedAttempts(0);
    login(username.trim(), role, clusterId, displayFullName);
    setIsAuthenticating(false);
  };

  return (
    <div className="min-h-[84vh] py-8 px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
      <div className="max-w-6xl mx-auto w-full">
        {/* Top Utility Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <button
            onClick={() => setActiveTab('home')}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-gadaa-green dark:hover:text-emerald-400 bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 px-3.5 py-2 rounded-xl shadow-sm transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            {language === 'om' ? 'Gara Fuula Duraatti' : language === 'am' ? 'ወደ ዋና ገጽ ይመለሱ' : 'Back to Public Portal'}
          </button>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              <Database className="w-3.5 h-3.5" />
              {healthInfo.mode === 'supabase'
                ? L('Wal-simsiisa Duumessaa Si’aawaa', 'Cloud Sync Active', 'የደመና ማመሳሰል ንቁ')
                : L('IndexedDB Of-Eeggannoo', 'IndexedDB Reload-Safe', 'IndexedDB አስተማማኝ')}
            </span>
            <div className="inline-flex rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-0.5 shadow-sm">
              {([
                { code: 'om', label: 'Afaan Oromoo' },
                { code: 'en', label: 'English (USA)' },
                { code: 'am', label: 'አማርኛ' },
              ] as const).map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLanguage(item.code)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                    language === item.code
                      ? 'bg-gradient-to-r from-gadaa-green to-gadaa-purple text-white'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Split Executive Command Card */}
        <div className="grid lg:grid-cols-12 rounded-3xl overflow-hidden shadow-2xl border border-slate-200/80 dark:border-gadaa-purple/30 bg-white dark:bg-slate-900">
          {/* Left Panel: Institutional Briefing & Authorized Role Directory */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#052113] via-[#0c1428] to-[#260b4f] text-white p-6 sm:p-8 relative overflow-hidden flex flex-col justify-between">
            <div className="absolute inset-0 bg-oromo-weave opacity-20 pointer-events-none" />
            <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-gadaa-purple/25 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-gadaa-green/25 blur-3xl pointer-events-none" />

            <div className="relative space-y-5">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-white p-1 border-2 border-gadaa-gold shadow-lg flex-shrink-0 overflow-hidden">
                  <img src="/logo.png" alt="Buusaa Gonofaa" className="w-full h-full object-cover rounded-xl" />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-gadaa-gold bg-gadaa-gold/10 border border-gadaa-gold/30 px-2.5 py-0.5 rounded-full">
                    <Shield className="w-3 h-3" /> {L('Ajaja Dambii 235/2015', 'Reg. 235/2015 Command', 'የደንብ 235/2015 ዕዝ')}
                  </span>
                  <h1 className="text-xl font-black tracking-tight mt-1 leading-snug">
                    {language === 'om'
                      ? 'Giddugala Ajaja Kilaastaroota 6'
                      : language === 'am'
                      ? 'የ6ቱ ክላስተሮች የአመራር መቆጣጠሪያ'
                      : '6-Cluster Executive RBAC'}
                  </h1>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                {language === 'om'
                  ? 'Portalii to’annoo hoggantootaa fi hojjettoota Buusaa Gonofaa Oromiyaa: birmannaa balaa, kuusaa midhaanii Mana Kuusaa, odiitii Gaaddisaa fi akeekkachiisa dursoo to’achuuf.'
                  : language === 'am'
                  ? 'የቡሳ ጎኖፋ ኦሮሚያ አመራሮችና ሰራተኞች የአደጋ ምላሽ፣ የማና ኩሳ እህል ክምችት፣ የጋዲሳ ኦዲት እና ቅድመ ማስጠንቀቂያ መቆጣጠሪያ መግቢያ።'
                  : 'Authorized command gateway for Finfinnee Executive HQ, 6 Regional Vice Presidents, Gaaddisa Oversight Auditors, Sub-Center Desks, and Offline Kebele Field Nodes.'}
              </p>

              {/* Quick-Select Authorized Staff Roles */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[11px] font-black uppercase tracking-widest text-gadaa-gold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> {L('Eenyummeessaa Hojjetaa Ariitiin Filadhu (Demo)', 'Quick-Select Staff Profile (Demo)', 'ፈጣን የሰራተኛ መለያ ይምረጡ (ማሳያ)')}
                  </span>
                  <span className="text-[10px] text-slate-400">{L('Cuqaasii 1n Guuti', '1-Click Fill', 'በ1 ጠቅታ ይሙሉ')}</span>
                </div>
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                  {staffAccounts
                    .filter((a) => a.isActive)
                    .map((acc) => {
                      const presetMatch = STAFF_PRESETS.find(
                        (p) => p.username.toLowerCase() === acc.username.toLowerCase()
                      );
                      const isSelected = username.toLowerCase() === acc.username.toLowerCase();
                      const roleColors: Record<RBACRole, string> = {
                        super_admin: 'bg-red-500/20 text-red-200 border-red-400/40',
                        cluster_vp: 'bg-purple-500/20 text-purple-200 border-purple-400/40',
                        gadisa_auditor: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40',
                        zonal_manager: 'bg-blue-500/20 text-blue-200 border-blue-400/40',
                        woreda_operator: 'bg-amber-500/20 text-amber-200 border-amber-400/40',
                      };
                      const roleBadgeLabel =
                        acc.role === 'super_admin'
                          ? L('BULCHAA SIRNAA', 'SYSTEM ADMIN', 'ሲስተም አስተዳዳሪ')
                          : acc.role.replace('_', ' ').toUpperCase();
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => {
                            const hasDefaultPass =
                              presetMatch && acc.passphraseHash === hashPassphraseSync(presetMatch.password);
                            if (presetMatch && hasDefaultPass) {
                              applyPreset({
                                ...presetMatch,
                                role: acc.role,
                                clusterId: acc.assignedClusterId,
                                fullName: acc.fullName,
                              });
                            } else {
                              setSelectedPresetId(acc.id);
                              setUsername(acc.username);
                              setPassword('');
                              setRole(acc.role);
                              setClusterId(acc.assignedClusterId);
                              setErrorMsg(null);
                            }
                          }}
                          className={`w-full text-left p-2.5 rounded-xl border transition-all duration-150 flex items-center justify-between gap-2 ${
                            isSelected
                              ? 'bg-white/15 border-gadaa-gold shadow-md'
                              : 'bg-white/[0.04] hover:bg-white/10 border-white/10'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-white truncate">{acc.fullName}</span>
                              <span className={`text-[9px] font-black px-1.5 py-0.5 rounded border ${roleColors[acc.role]}`}>
                                {roleBadgeLabel}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-300/80 truncate mt-0.5">
                              {presetMatch
                                ? L(presetMatch.titleOm, presetMatch.title, presetMatch.titleAm)
                                : `${getClusterById(acc.assignedClusterId).code} · ${L('Bulchaa Sirnaatiin kan bulfamu', 'Managed by System Admin', 'በሲስተም አስተዳዳሪ የሚተዳደር')}`}
                            </div>
                          </div>
                          <code className="text-[10px] font-mono bg-black/30 text-emerald-300 px-2 py-0.5 rounded flex-shrink-0">
                            {acc.username}
                          </code>
                        </button>
                      );
                    })}
                </div>
              </div>
            </div>

            {/* Security Footer Metadata */}
            <div className="relative mt-6 pt-4 border-t border-white/10 grid grid-cols-2 gap-3 text-[11px] text-slate-300">
              <div className="flex items-center gap-2">
                <Fingerprint className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>{L('Galmee Odiitii Hin Haqamne Si’aawaa', 'Immutable Audit Trail Active', 'የማይለወጥ ኦዲት መዝገብ ንቁ')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-gadaa-gold flex-shrink-0" />
                <span>
                  {healthInfo.serverReachable
                    ? L('API Vercel Walitti Hidhame', 'Vercel API Connected', 'Vercel API ተገናኝቷል')
                    : L('Kuusaa Edge Sarara-Alaa', 'Local Edge Persistence', 'የአካባቢ Edge ማከማቻ')}
                </span>
              </div>
            </div>
          </div>

          {/* Right Panel: Staff Authentication Form */}
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 relative flex flex-col justify-center">
            <div className="h-1.5 w-full bg-reg235-ribbon absolute top-0 left-0" />

            <div className="mb-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                  {language === 'om'
                    ? 'Seensa Hojjettootaa fi Hoggansaa'
                    : language === 'am'
                    ? 'የሰራተኞች እና አመራሮች መግቢያ'
                    : 'Staff & Administrator Sign In'}
                </h2>
                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-gadaa-purple/10 text-gadaa-purple dark:text-regPurple-300 border border-gadaa-purple/25">
                  {L(selectedRoleInfo.clearanceCodeOm, selectedRoleInfo.clearanceCode, selectedRoleInfo.clearanceCodeAm)}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {L(
                  'Waajjira Mummicha Finfinnee · Kilaastaroota Naannoo 6 · To’annoo Gaaddisaa · Godinaalee 21',
                  'Finfinnee Executive Office · 6 Regional Clusters · Gaaddisa Oversight · 21 Legacy Zones',
                  'የፊንፊኔ ዋና ቢሮ · 6 ክልላዊ ክላስተሮች · የጋዲሳ ቁጥጥር · 21 ዞኖች'
                )}
              </p>
            </div>

            {errorMsg && (
              <div className="bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800 text-xs p-3.5 rounded-xl mb-5 flex items-start gap-2.5 font-semibold">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <div>
                  <div>{errorMsg}</div>
                  {failedAttempts > 1 && (
                    <div className="text-[11px] opacity-80 mt-0.5">
                      {L(
                        `Yaaliiwwan dogoggoraa: ${failedAttempts}. Gorsa: Kaardii hojjetaa bitaa jiru cuqaasaa.`,
                        `Failed attempts: ${failedAttempts}. Tip: Click any staff profile card on the left to auto-fill valid credentials.`,
                        `የተሳሳቱ ሙከራዎች: ${failedAttempts}። ምክር: በግራ ያለውን የሰራተኛ መለያ ካርድ ይጫኑ።`
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    {L('Maqaa Hojjetaa / Koodii Baajii', 'Staff Username / Badge ID', 'የሰራተኛ መለያ ስም / ባጅ ቁጥር')}
                  </label>
                  <div className="relative">
                    <UserCheck className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => {
                        setUsername(e.target.value);
                        setErrorMsg(null);
                      }}
                      placeholder={L('fkn admin ykn vp.south', 'e.g. admin or vp.south', 'ለምሳሌ admin ወይም vp.south')}
                      autoComplete="username"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gadaa-purple/50 focus:border-gadaa-purple transition-all"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    {L('Jecha Iccitii Seensaa', 'Access Passphrase', 'የመግቢያ ይለፍ ቃል')}
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setErrorMsg(null);
                      }}
                      onKeyUp={handleKeyEvent}
                      onKeyDown={handleKeyEvent}
                      autoComplete="current-password"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gadaa-purple/50 focus:border-gadaa-purple transition-all"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? L('Dhoksi', 'Hide password', 'ደብቅ') : L('Agarsiisi', 'Show password', 'አሳይ')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {capsLockOn && (
                    <p className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold mt-1">
                      {L('Qubee Gurguddaa (Caps Lock) banameera', 'Caps Lock is enabled', 'Caps Lock በርቷል')}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    {L('Sadarkaa Gahee Bulchiinsaa 2026', '2026 Governance Role Level', 'የ2026 የአስተዳደር ሚና ደረጃ')}
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as RBACRole)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gadaa-purple/50"
                  >
                    {(Object.keys(ROLE_CLEARANCES) as RBACRole[]).map((roleKey) => (
                      <option key={roleKey} value={roleKey}>
                        {language === 'om'
                          ? ROLE_CLEARANCES[roleKey].labelOm
                          : language === 'am'
                          ? ROLE_CLEARANCES[roleKey].labelAm
                          : ROLE_CLEARANCES[roleKey].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    {L('Daangaa Kilaastaraa Ramadame', 'Assigned Cluster Scope', 'የተመደበ የክላስተር ወሰን')}
                  </label>
                  <select
                    value={clusterId}
                    onChange={(e) => setClusterId(e.target.value as ClusterId)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gadaa-purple/50"
                  >
                    {clustersData.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} · {getLocalized(c.name)} ({c.primaryHubs.join(' & ')})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Selected Scope & Role Clearance Preview */}
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-gadaa-green" />
                    {selectedCluster.code} · {getLocalized(selectedCluster.name)}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {L('Itti Aanaa Pir.:', 'VP:', 'ም/ፕሬዝዳንት:')} {selectedCluster.chiefAdministrator.split(' (')[0]}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(language === 'om'
                    ? selectedRoleInfo.capabilitiesOm
                    : language === 'am'
                    ? selectedRoleInfo.capabilitiesAm
                    : selectedRoleInfo.capabilities
                  ).map((cap) => (
                    <span
                      key={cap}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                    >
                      <CheckCircle2 className="w-3 h-3 text-gadaa-green" />
                      {cap}
                    </span>
                  ))}
                </div>
              </div>

              {/* Session Option & Demo Reference */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={trustedDevice}
                    onChange={(e) => setTrustedDevice(e.target.checked)}
                    className="rounded border-slate-300 text-gadaa-green focus:ring-gadaa-green"
                  />
                  <span>
                    {L(
                      'Seensa kana of-eeggannoo sarara-alaa Aanaa/Gandaaf kuusi',
                      'Persist session locally for offline Kebele reload safety',
                      'ከመስመር ውጭ ለወረዳ/ቀበሌ አጠቃቀም መግቢያውን አስቀምጥ'
                    )}
                  </span>
                </label>

                <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Globe2 className="w-3.5 h-3.5 text-gadaa-purple" />
                  {L('Bulchaa Olaanaa Idilee:', 'Default Super-Admin:', 'ነባሪ ሲስተም አስተዳዳሪ:')}{' '}
                  <code className="font-mono font-bold text-slate-700 dark:text-slate-200">admin / admin123</code>
                </span>
              </div>

              <button
                type="submit"
                disabled={isAuthenticating}
                className="w-full bg-gradient-to-r from-gadaa-green via-emerald-700 to-gadaa-purple hover:opacity-95 disabled:opacity-60 text-white font-black rounded-xl py-3.5 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/20"
              >
                {isAuthenticating ? (
                  <>
                    <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    <span>{L('Heeyyama RBAC Mirkaneessaa Jira...', 'Verifying RBAC Clearance...', 'የRBAC ፈቃድ በማረጋገጥ ላይ...')}</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>{L('Mirkaneessii Giddugala Ajajaatti Seeni', 'Authenticate & Enter Command Center', 'አረጋግጥ እና ወደ ዕዝ ማዕከል ግባ')}</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginSection;
