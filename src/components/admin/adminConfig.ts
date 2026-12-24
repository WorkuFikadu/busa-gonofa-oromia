import { RBACRole, AlertSeverity, IncidentStatus, InKindDonationManifest } from '../../types';

export type AdminPermission =
  | 'dispatch_incidents'
  | 'confirm_payments'
  | 'manage_warehouses'
  | 'manage_volunteers'
  | 'broadcast_alerts'
  | 'gadisa_signoff'
  | 'export_ledger'
  | 'manage_rbac'
  | 'manage_users'
  | 'reset_system';

export interface RoleMetadata {
  label: string;
  labelOm: string;
  labelAm: string;
  shortLabel: string;
  shortLabelOm: string;
  shortLabelAm: string;
  tier: string;
  tierOm: string;
  tierAm: string;
  color: string;
  bg: string;
  badgeClass: string;
  scope: string;
  scopeOm: string;
  scopeAm: string;
  permissions: AdminPermission[];
}

export const ROLE_CONFIG: Record<RBACRole, RoleMetadata> = {
  super_admin: {
    label: 'System Administrator (Super Admin · Full Control)',
    labelOm: 'Bulchaa Sirnaa Olaanaa (Super Admin · To’annoo Guutuu)',
    labelAm: 'ሲስተም አስተዳዳሪ (ሙሉ ቁጥጥር)',
    shortLabel: 'System Admin',
    shortLabelOm: 'Bulchaa Sirnaa',
    shortLabelAm: 'ሲስተም አስተዳዳሪ',
    tier: 'Tier 1 · Full Control',
    tierOm: 'Sadarkaa 1 · To’annoo Guutuu',
    tierAm: 'ደረጃ 1 · ሙሉ ቁጥጥር',
    color: 'text-gadaa-red dark:text-red-400',
    bg: 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900/50',
    badgeClass: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
    scope: 'Unrestricted Regional System Administrator — controls all 6 Clusters, users, payments, warehouses, alerts & system policies',
    scopeOm: 'Bulchaa Sirnaa Naannoo Daangaa Hin Qabne — Kilaastaroota 6, fayyadamtoota, kaffaltii, mana kuusaa, akeekkachiisaa fi imaammata ni to’ata',
    scopeAm: 'ያልተገደበ የክልል ሲስተም አስተዳዳሪ — 6ቱን ክላስተሮች፣ ተጠቃሚዎችን፣ ክፍያዎችን፣ መጋዘኖችን፣ ማንቂያዎችን እና ፖሊሲዎችን ይቆጣጠራል',
    permissions: [
      'dispatch_incidents',
      'confirm_payments',
      'manage_warehouses',
      'manage_volunteers',
      'broadcast_alerts',
      'gadisa_signoff',
      'export_ledger',
      'manage_rbac',
      'manage_users',
      'reset_system',
    ],
  },
  cluster_vp: {
    label: 'Cluster Chief Administrator (Regional VP)',
    labelOm: 'Bulchaa Kilaastaraa (Itti Aanaa Pireezidaantii)',
    labelAm: 'የክላስተር ዋና አስተዳዳሪ (ምክትል ፕሬዝዳንት)',
    shortLabel: 'Cluster VP',
    shortLabelOm: 'Bulchaa Kilaastaraa',
    shortLabelAm: 'የክላስተር ም/ፕሬዝዳንት',
    tier: 'Tier 2 · Cluster',
    tierOm: 'Sadarkaa 2 · Kilaastara',
    tierAm: 'ደረጃ 2 · ክላስተር',
    color: 'text-gadaa-purple dark:text-regPurple-300',
    bg: 'bg-purple-50 dark:bg-purple-950/30 border-purple-200 dark:border-purple-900/50',
    badgeClass: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
    scope: 'Cluster-scoped — Development & Peace/Justice Deputies + 4 Sector Groupings',
    scopeOm: 'Daangaa Kilaastaraa — Itti Aantota Misoomaa fi Nagaa/Haqaa + Dameewwan 4',
    scopeAm: 'የክላስተር ወሰን — የልማት እና የሰላም/ፍትህ ምክትሎች + 4 የዘርፍ ቡድኖች',
    permissions: [
      'dispatch_incidents',
      'confirm_payments',
      'manage_warehouses',
      'manage_volunteers',
      'broadcast_alerts',
      'export_ledger',
    ],
  },
  gadisa_auditor: {
    label: 'Gaaddisa Oversight Council Auditor',
    labelOm: 'Odiitara Mana Maree Gaaddisaa',
    labelAm: 'የጋዲሳ ቁጥጥር ምክር ቤት ኦዲተር',
    shortLabel: 'Gaaddisa Auditor',
    shortLabelOm: 'Odiitara Gaaddisaa',
    shortLabelAm: 'የጋዲሳ ኦዲተር',
    tier: 'Tier 2 · Oversight',
    tierOm: 'Sadarkaa 2 · To’annoo',
    tierAm: 'ደረጃ 2 · ቁጥጥር',
    color: 'text-emerald-700 dark:text-emerald-300',
    bg: 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/50',
    badgeClass: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
    scope: 'Quarterly Mobilization, Mana Kuusaa, Early Warning & Financial Audit Compliance',
    scopeOm: 'Hojii Qabeenya Walitti Qabuu, Mana Kuusaa, Akeekkachiisa Dursoo fi Odiitii Faayinaansii',
    scopeAm: 'የሩብ ዓመት ንብረት ማሰባሰብ፣ ማና ኩሳ፣ ቅድመ ማስጠንቀቂያ እና የፋይናንስ ኦዲት ቁጥጥር',
    permissions: ['confirm_payments', 'broadcast_alerts', 'gadisa_signoff', 'export_ledger'],
  },
  zonal_manager: {
    label: 'Sub-Center / Legacy Zone Desk',
    labelOm: 'Wiirtuu Xiqqaafi Godina Duraanii',
    labelAm: 'ንዑስ ማዕከል / የቀድሞ ዞን ዴስክ',
    shortLabel: 'Sub-Center Desk',
    shortLabelOm: 'Wiirtuu Xiqqaa',
    shortLabelAm: 'ንዑስ ማዕከል ዴስክ',
    tier: 'Tier 3 · Sub-Center',
    tierOm: 'Sadarkaa 3 · Wiirtuu Xiqqaa',
    tierAm: 'ደረጃ 3 · ንዑስ ማዕከል',
    color: 'text-blue-700 dark:text-blue-300',
    bg: 'bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900/50',
    badgeClass: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    scope: 'Sub-Center scoped — legacy_zone_id GIS, alerts & warehouse intake verification',
    scopeOm: 'Daangaa Wiirtuu Xiqqaa — GIS legacy_zone_id, akeekkachiisaa fi mirkaneessa mana kuusaa',
    scopeAm: 'የንዑስ ማዕከል ወሰን — legacy_zone_id GIS፣ ማንቂያዎች እና የመጋዘን ገቢ ማረጋገጫ',
    permissions: ['dispatch_incidents', 'confirm_payments', 'manage_warehouses', 'manage_volunteers', 'broadcast_alerts'],
  },
  woreda_operator: {
    label: 'Aanaa / Kebele Offline Field Node',
    labelOm: 'Hojjataa Aanaa fi Gandaa (Offline)',
    labelAm: 'የወረዳ እና ቀበሌ የመስክ ኦፕሬተር',
    shortLabel: 'Field Operator',
    shortLabelOm: 'Hojjataa Dirree',
    shortLabelAm: 'የመስክ ኦፕሬተር',
    tier: 'Tier 4 · Aanaa/Kebele',
    tierOm: 'Sadarkaa 4 · Aanaa/Ganda',
    tierAm: 'ደረጃ 4 · ወረዳ/ቀበሌ',
    color: 'text-amber-700 dark:text-amber-300',
    bg: 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/50',
    badgeClass: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
    scope: 'IndexedDB Offline-First — Kebele beneficiary & hazard assessment sync',
    scopeOm: 'Sarara-Alaa (IndexedDB) — Fayyadamtoota gandaa fi gabaasa balaa wal-simsiisa',
    scopeAm: 'ከመስመር ውጭ (IndexedDB) — የቀበሌ ተጠቃሚዎችን እና የአደጋ ግምገማን ያመሳስላል',
    permissions: ['manage_volunteers'],
  },
};

export const PERMISSION_LABELS: {
  key: AdminPermission;
  label: string;
  labelOm: string;
  labelAm: string;
  description: string;
  descriptionOm: string;
  descriptionAm: string;
}[] = [
  {
    key: 'dispatch_incidents',
    label: 'Incident Triage & Dispatch',
    labelOm: 'Adda Baasuu Balaa fi Bobbaa',
    labelAm: 'የአደጋ ልየታ እና ስምሪት',
    description: 'Verify field reports & assign relief',
    descriptionOm: 'Gabaasa dirree mirkaneessuu fi gargaarsa ramaduu',
    descriptionAm: 'የመስክ ሪፖርቶችን ማረጋገጥ እና እርዳታ መመደብ',
  },
  {
    key: 'confirm_payments',
    label: 'Payment Confirmation (Paid / Not Paid)',
    labelOm: 'Mirkaneessa Kaffaltii (Kaffalame / Hin Kaffalamne)',
    labelAm: 'የክፍያ ማረጋገጫ (ተከፍሏል / አልተከፈለም)',
    description: 'Verify Telebirr, CBE, Chapa & SWIFT slips',
    descriptionOm: 'Nagahee Telebirr, CBE, Chapa fi SWIFT mirkaneessuu',
    descriptionAm: 'የቴሌብር፣ CBE፣ ቻፓ እና SWIFT ደረሰኞችን ማረጋገጥ',
  },
  {
    key: 'manage_warehouses',
    label: 'Mana Kuusaa Pipeline',
    labelOm: 'To’annoo Mana Kuusaa',
    labelAm: 'የማና ኩሳ መጋዘን አስተዳደር',
    description: 'Ingest & release in-kind grain/stock',
    descriptionOm: 'Midhaanii fi qabeenya gumaatame galchuu fi baasuu',
    descriptionAm: 'የዓይነት እህልና ክምችት መቀበልና መልቀቅ',
  },
  {
    key: 'manage_volunteers',
    label: 'Volunteer Corps Ops',
    labelOm: 'Hojii Tola-Ooltotaa',
    labelAm: 'የበጎ ፈቃደኞች ስምሪት',
    description: 'Approve, deploy & verify hours',
    descriptionOm: 'Tola-ooltota mirkaneessuu, bobbaasuu fi sa’aatii to’achuu',
    descriptionAm: 'በጎ ፈቃደኞችን ማጽደቅ፣ ማሰማራት እና ሰዓት ማረጋገጥ',
  },
  {
    key: 'broadcast_alerts',
    label: 'Geo-Alert & Ticker',
    labelOm: 'Akeekkachiisa Naannoo fi Tiikarii',
    labelAm: 'የቦታ ማስጠንቀቂያ እና ቲከር',
    description: 'Send cluster SMS/USSD warnings',
    descriptionOm: 'Akeekkachiisa SMS/USSD gara kilaastaraatti erguu',
    descriptionAm: 'የክላስተር SMS/USSD ማስጠንቀቂያዎችን መላክ',
  },
  {
    key: 'gadisa_signoff',
    label: 'Gaaddisa Audit Sign-Off',
    labelOm: 'Mirkaneessa Odiitii Gaaddisaa',
    labelAm: 'የጋዲሳ ኦዲት ማረጋገጫ ፊርማ',
    description: 'Certify quarterly financial audits',
    descriptionOm: 'Odiitii faayinaansii kurmaanaa mirkaneessuu',
    descriptionAm: 'የሩብ ዓመት የፋይናንስ ኦዲቶችን ማጽደቅ',
  },
  {
    key: 'export_ledger',
    label: 'Ledger & Audit Export',
    labelOm: 'Baasii Galmee fi Odiitii',
    labelAm: 'የመዝገብ እና ኦዲት ኤክስፖርት',
    description: 'Download JSON/CSV audit trails',
    descriptionOm: 'Galmee odiitii JSON/CSV buufachuu',
    descriptionAm: 'የJSON/CSV ኦዲት መዝገቦችን ማውረድ',
  },
  {
    key: 'manage_rbac',
    label: 'RBAC & Role Switching',
    labelOm: 'RBAC fi Jijjiirraa Gahee',
    labelAm: 'RBAC እና የስራ ድርሻ መቀየሪያ',
    description: 'Inspect & govern operator clearance',
    descriptionOm: 'Heeyyama hojjettootaa sakatta’uu fi bulchuu',
    descriptionAm: 'የሰራተኞችን ፈቃድ መመርመር እና ማስተዳደር',
  },
  {
    key: 'manage_users',
    label: 'Add, Edit & Remove Users',
    labelOm: 'Fayyadamtoota Dabaluu, Gulaaluu & Haquu',
    labelAm: 'ተጠቃሚዎችን መጨመር፣ ማስተካከል እና ማጥፋት',
    description: 'Full System Administrator user lifecycle control',
    descriptionOm: 'To’annoo fayyadamtootaa guutuu Bulchaa Sirnaa',
    descriptionAm: 'ሙሉ የሲስተም አስተዳዳሪ የተጠቃሚዎች ቁጥጥር',
  },
  {
    key: 'reset_system',
    label: 'System State Reset',
    labelOm: 'Sirna Deebisanii Jalqabsiisuu',
    labelAm: 'ሲስተሙን ወደ መጀመሪያው መመለስ',
    description: 'Reset local sandbox data to defaults',
    descriptionOm: 'Daataa kuusaa keessaa gara duraatti deebisuu',
    descriptionAm: 'የአካባቢውን ውሂብ ወደ መጀመሪያው መመለስ',
  },
];

export const hasPermission = (role: RBACRole | undefined, perm: AdminPermission): boolean => {
  if (!role) return false;
  return ROLE_CONFIG[role].permissions.includes(perm);
};

export const AUDIT_STATUS_CONFIG = {
  SUCCESS: {
    badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    dot: 'bg-emerald-500',
  },
  WARNING: {
    badge: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    dot: 'bg-amber-500',
  },
  CRITICAL: {
    badge: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
    dot: 'bg-red-600',
  },
};

export const RISK_BADGE_MAP: Record<AlertSeverity, string> = {
  normal: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  watch: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  severe: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  critical: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

export const INCIDENT_STATUS_BADGE_MAP: Record<IncidentStatus, string> = {
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  verified: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  dispatched: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  resolved: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
};

export const MANIFEST_STATUS_BADGE_MAP: Record<InKindDonationManifest['status'], string> = {
  pledged: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  in_transit: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  verified_ingested: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  distributed: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
};

export const PAYMENT_STATUS_DISPLAY: Record<
  'settled' | 'pending' | 'failed',
  { label: string; labelOm: string; labelAm: string; badgeClass: string }
> = {
  settled: {
    label: 'Confirmed Paid',
    labelOm: 'Kaffaltiin Mirkanaa’eera',
    labelAm: 'ክፍያ ተረጋግጧል',
    badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  },
  pending: {
    label: 'Pending Admin Confirmation',
    labelOm: 'Mirkaneessa Admin Eegaa Jira',
    labelAm: 'የአስተዳደር ማረጋገጫ በመጠባበቅ ላይ',
    badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  },
  failed: {
    label: 'Not Paid / Declined',
    labelOm: 'Hin Kaffalamne / Kufeera',
    labelAm: 'አልተከፈለም / ውድቅ ተደርጓል',
    badgeClass: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  },
};
