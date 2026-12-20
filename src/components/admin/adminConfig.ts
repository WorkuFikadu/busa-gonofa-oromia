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
  shortLabel: string;
  tier: string;
  color: string;
  bg: string;
  badgeClass: string;
  scope: string;
  permissions: AdminPermission[];
}

export const ROLE_CONFIG: Record<RBACRole, RoleMetadata> = {
  super_admin: {
    label: 'System Administrator (Super Admin · Full Control)',
    labelOm: 'Bulchaa Sirnaa Olaanaa (Super Admin)',
    shortLabel: 'System Admin',
    tier: 'Tier 1 · Full Control',
    color: 'text-gadaa-red dark:text-red-400',
    bg: 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900/50',
    badgeClass: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
    scope: 'Unrestricted Regional System Administrator — controls all 6 Clusters, users, payments, warehouses, alerts & system policies',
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
    shortLabel: 'Cluster VP',
    tier: 'Tier 2 · Cluster',
    color: 'text-gadaa-purple dark:text-regPurple-300',
    bg: 'bg-purple-50 dark:bg-purple-950/30 border-purple-200 dark:border-purple-900/50',
    badgeClass: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
    scope: 'Cluster-scoped — Development & Peace/Justice Deputies + 4 Sector Groupings',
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
    shortLabel: 'Gaaddisa Auditor',
    tier: 'Tier 2 · Oversight',
    color: 'text-emerald-700 dark:text-emerald-300',
    bg: 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/50',
    badgeClass: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
    scope: 'Quarterly Mobilization, Mana Kuusaa, Early Warning & Financial Audit Compliance',
    permissions: ['confirm_payments', 'broadcast_alerts', 'gadisa_signoff', 'export_ledger'],
  },
  zonal_manager: {
    label: 'Sub-Center / Legacy Zone Desk',
    labelOm: 'Wiirtuu Xiqqaafi Godina Duraanii',
    shortLabel: 'Sub-Center Desk',
    tier: 'Tier 3 · Sub-Center',
    color: 'text-blue-700 dark:text-blue-300',
    bg: 'bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900/50',
    badgeClass: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    scope: 'Sub-Center scoped — legacy_zone_id GIS, alerts & warehouse intake verification',
    permissions: ['dispatch_incidents', 'confirm_payments', 'manage_warehouses', 'manage_volunteers', 'broadcast_alerts'],
  },
  woreda_operator: {
    label: 'Aanaa / Kebele Offline Field Node',
    labelOm: 'Hojjataa Aanaa fi Gandaa (Offline)',
    shortLabel: 'Field Operator',
    tier: 'Tier 4 · Aanaa/Kebele',
    color: 'text-amber-700 dark:text-amber-300',
    bg: 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/50',
    badgeClass: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
    scope: 'IndexedDB Offline-First — Kebele beneficiary & hazard assessment sync',
    permissions: ['manage_volunteers'],
  },
};

export const PERMISSION_LABELS: { key: AdminPermission; label: string; description: string }[] = [
  { key: 'dispatch_incidents', label: 'Incident Triage & Dispatch', description: 'Verify field reports & assign relief' },
  { key: 'confirm_payments', label: 'Payment Confirmation (Paid / Not Paid)', description: 'Verify Telebirr, CBE, Chapa & SWIFT slips' },
  { key: 'manage_warehouses', label: 'Mana Kuusaa Pipeline', description: 'Ingest & release in-kind grain/stock' },
  { key: 'manage_volunteers', label: 'Volunteer Corps Ops', description: 'Approve, deploy & verify hours' },
  { key: 'broadcast_alerts', label: 'Geo-Alert & Ticker', description: 'Send cluster SMS/USSD warnings' },
  { key: 'gadisa_signoff', label: 'Gaaddisa Audit Sign-Off', description: 'Certify quarterly financial audits' },
  { key: 'export_ledger', label: 'Ledger & Audit Export', description: 'Download JSON/CSV audit trails' },
  { key: 'manage_rbac', label: 'RBAC & Role Switching', description: 'Inspect & govern operator clearance' },
  { key: 'manage_users', label: 'Add, Edit & Remove Users', description: 'Full System Administrator user lifecycle control' },
  { key: 'reset_system', label: 'System State Reset', description: 'Reset local sandbox data to defaults' },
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
  { label: string; badgeClass: string }
> = {
  settled: {
    label: 'Confirmed Paid',
    badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  },
  pending: {
    label: 'Pending Admin Confirmation',
    badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  },
  failed: {
    label: 'Not Paid / Declined',
    badgeClass: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  },
};
