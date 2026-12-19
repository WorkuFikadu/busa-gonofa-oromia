import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import {
  IncidentReport,
  MonetaryDonation,
  InKindDonationManifest,
  AuditLogEntry,
  RBACUser,
  RBACRole,
  Volunteer,
  ClusterId,
  EarlyWarningDispatchAlert,
  VolunteerHourEntry,
} from '../types';
import {
  getOfflineIncidentsAsync,
  getOfflineManifestsAsync,
  getOfflineVolunteersAsync,
  clearOfflineIncidents,
  clearOfflineManifests,
  clearOfflineVolunteers,
  saveOfflineIncident,
  saveOfflineManifest,
} from '../utils/offlineQueue';
import {
  loadPersistedState,
  savePersistedState,
  clearPersistedState,
} from '../utils/statePersistence';
import { backendService, isSupabaseConfigured } from '../services/backendService';

interface AppStateContextType {
  incidents: IncidentReport[];
  addIncident: (incident: IncidentReport) => void;
  updateIncidentStatus: (id: string, status: IncidentReport['status'], notes: string) => void;

  monetaryDonations: MonetaryDonation[];
  addMonetaryDonation: (donation: MonetaryDonation) => void;
  confirmMonetaryDonation: (
    donationId: string,
    decision: 'paid' | 'not_paid' | 'pending',
    note?: string
  ) => void;

  inKindManifests: InKindDonationManifest[];
  addInKindManifest: (manifest: InKindDonationManifest) => void;
  updateManifestStatus: (manifestId: string, status: InKindDonationManifest['status'], actor: string) => void;

  volunteers: Volunteer[];
  addVolunteer: (volunteer: Volunteer) => void;
  updateVolunteerStatus: (volunteerId: string, status: Volunteer['status']) => void;
  logVolunteerHours: (volunteerId: string, entry: Omit<VolunteerHourEntry, 'id'>) => void;

  earlyWarningAlerts: EarlyWarningDispatchAlert[];
  dispatchEarlyWarningAlert: (alert: Omit<EarlyWarningDispatchAlert, 'id' | 'timestamp'>) => void;

  auditLog: AuditLogEntry[];
  logAction: (action: string, targetModule: string, details: string, status?: AuditLogEntry['status'], clusterId?: ClusterId) => void;

  tickerActive: boolean;
  tickerMessage: string;
  setTickerActive: (active: boolean) => void;
  setTickerMessage: (msg: string) => void;

  isOfflineSimulated: boolean;
  setIsOfflineSimulated: (val: boolean) => void;
  offlinePendingCount: number;
  syncOfflineQueue: () => Promise<number>;
  resetDemoState: () => Promise<void>;

  cloudSyncStatus: 'local-indexeddb' | 'supabase-synced' | 'syncing';
  lastCloudSyncAt: string | null;
  refreshFromCloud: () => Promise<number>;
  notificationsEnabled: boolean;
  enablePushAlerts: () => Promise<boolean>;

  selectedClusterFilter: ClusterId | 'all';
  setSelectedClusterFilter: (cluster: ClusterId | 'all') => void;

  currentUser: RBACUser | null;
  login: (username: string, role?: RBACRole, clusterId?: ClusterId, customFullName?: string) => void;
  logout: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const AppStateContext = createContext<AppStateContextType | undefined>(undefined);

const SESSION_KEY = 'bg_rbac_user_v1';
const generateId = () => Math.random().toString(36).slice(2, 11).toUpperCase();
const generateHash = () => `0x${Math.random().toString(16).slice(2, 18).toUpperCase()}`;

const SEED_INCIDENTS: IncidentReport[] = [
  {
    id: 'inc-001',
    ticketNumber: 'BG-2026-4421',
    category: 'drought',
    severity: 'critical',
    clusterId: 'south_oromia',
    legacy_zone_id: 'borena',
    zoneId: 'borena',
    woreda: 'Dillo',
    kebele: 'Toma Gayo',
    gare: 'Garee 02',
    specificLocation: '12 km West of Dillo Market along Moyale Road',
    affectedPeopleEstimated: 4800,
    description: 'Complete water source dryout affecting both human and livestock populations. Children showing acute malnutrition signs.',
    reporterName: 'Abdi Guyo',
    reporterPhone: '0911234567',
    reporterRole: 'local_leader',
    status: 'dispatched',
    statusNotes: 'Two water tankers dispatched from Yabelo & Nageelle South Oromia Hub. ETA 6 hours.',
    createdAt: '2026-11-20T08:30:00Z',
    updatedAt: '2026-11-20T14:00:00Z',
    urgentNeeds: ['Water Trucking', 'ORS Oral Rehydration Salts', 'Emergency Fodder'],
  },
  {
    id: 'inc-002',
    ticketNumber: 'BG-2026-7734',
    category: 'flood',
    severity: 'high',
    clusterId: 'central_oromia',
    legacy_zone_id: 'east_shewa',
    zoneId: 'east_shewa',
    woreda: 'Bora',
    kebele: 'Araya Metta',
    gare: 'Garee 04',
    specificLocation: 'Awash River left bank, 3 km from Bora Town',
    affectedPeopleEstimated: 2200,
    description: 'Flash flood submerged 180 households. Families stranded on elevated ground. Livestock lost.',
    reporterName: 'Milkessa Taddesse',
    reporterPhone: '0922345678',
    reporterRole: 'volunteer',
    status: 'verified',
    statusNotes: 'Central Oromia Cluster (Shaggar/Adama) desk confirmed via satellite imagery. Rescue team on standby.',
    createdAt: '2026-11-22T06:15:00Z',
    updatedAt: '2026-11-22T09:45:00Z',
    urgentNeeds: ['Rescue Boats', 'Emergency Food', 'Shelter Tent Kits'],
  },
  {
    id: 'inc-003',
    ticketNumber: 'BG-2026-5568',
    category: 'displacement',
    severity: 'high',
    clusterId: 'west_oromia',
    legacy_zone_id: 'east_wollega',
    zoneId: 'east_wollega',
    woreda: 'Sibu Sire',
    kebele: 'Holomo Guda',
    gare: 'Garee 01',
    specificLocation: 'Sibu Sire IDP site, Eastern entrance',
    affectedPeopleEstimated: 6700,
    description: 'Newly displaced 1,340 households registered offline via Kebele Gadisa tablet. Urgent need for food rations, tarpaulins, and latrines.',
    reporterName: 'Firaol Legesse',
    reporterPhone: '0933456789',
    reporterRole: 'gadisa_member',
    status: 'pending',
    createdAt: '2026-11-24T03:00:00Z',
    updatedAt: '2026-11-24T03:00:00Z',
    urgentNeeds: ['Emergency Food Rations', 'Shelter Kits', 'WASH Latrines', 'NFI Household Kits'],
    syncedFromOffline: true,
  },
  {
    id: 'inc-004',
    ticketNumber: 'BG-2026-8812',
    category: 'drought',
    severity: 'high',
    clusterId: 'southeast_oromia',
    legacy_zone_id: 'east_bale',
    zoneId: 'east_bale',
    woreda: 'Sawena',
    kebele: 'Malka Arbaa',
    gare: 'Garee 03',
    specificLocation: 'Lower Sawena pastoral grazing corridor',
    affectedPeopleEstimated: 3900,
    description: 'Pastoral grazing shortage reported by Kebele council; requesting grain dispatch from Robe & Shashemene Cluster Hub.',
    reporterName: 'Hussein Adem',
    reporterPhone: '0944567890',
    reporterRole: 'local_leader',
    status: 'verified',
    statusNotes: 'Southeast Cluster (Robe Hub) approved 450 Qtl fortified grain release.',
    createdAt: '2026-11-25T10:15:00Z',
    updatedAt: '2026-11-25T13:20:00Z',
    urgentNeeds: ['Fortified Grain', 'Water Tanker', 'Veterinary Care'],
  },
];

const SEED_DONATIONS: MonetaryDonation[] = [
  {
    id: 'md-001',
    transactionHash: generateHash(),
    donorName: 'Oromia Diaspora Solidarity Network — North America',
    donorContact: 'diaspora@oromousa.org',
    amountETB: 1250000,
    amountUSD: 21500,
    paymentGateway: 'card_visa',
    clusterId: 'south_oromia',
    membershipTier: 'diaspora',
    campaignId: 'camp-borena-drought',
    campaignTitle: 'South Oromia Drought & Water Fleet',
    isAnonymous: false,
    status: 'settled',
    adminConfirmationStatus: 'confirmed_paid',
    confirmedBy: 'Caaltuu Gammachiis (Finfinnee HQ)',
    confirmedAt: '2026-11-19T12:05:00Z',
    confirmationNote: 'SWIFT & Visa settlement reconciled on CBE 1000309599164.',
    timestamp: '2026-11-19T11:22:00Z',
    cryptographicQRHash: generateHash(),
    smsReceiptCode: 'SMS-8181-9401',
  },
  {
    id: 'md-002',
    transactionHash: generateHash(),
    donorName: 'Nagaye Dambi',
    donorContact: '0912345678',
    amountETB: 75000,
    targetAccount: '0919639519',
    externalReference: 'TB-2026-44102',
    paymentGateway: 'telebirr',
    clusterId: 'central_oromia',
    membershipTier: 'citizen',
    campaignId: 'camp-flood-awash',
    campaignTitle: 'Central Oromia Awash Flood Defense',
    isAnonymous: false,
    status: 'settled',
    adminConfirmationStatus: 'confirmed_paid',
    confirmedBy: 'Caaltuu Gammachiis (Finfinnee HQ)',
    confirmedAt: '2026-11-21T17:10:00Z',
    confirmationNote: 'Telebirr SMS confirmation verified on 0919639519.',
    timestamp: '2026-11-21T16:40:00Z',
    cryptographicQRHash: generateHash(),
    smsReceiptCode: 'SMS-8181-7712',
  },
  {
    id: 'md-003',
    transactionHash: generateHash(),
    donorName: 'Shaggar Agro-Industrial Cooperative',
    donorContact: 'finance@shaggarcoop.et',
    amountETB: 640000,
    targetAccount: '1000309599164',
    externalReference: 'FT263409112',
    paymentGateway: 'sinqee',
    clusterId: 'southeast_oromia',
    membershipTier: 'institution',
    campaignId: 'camp-agro-reserves',
    campaignTitle: 'Mechanized Grain Reserves & Integrated Food Industry',
    isAnonymous: false,
    status: 'settled',
    adminConfirmationStatus: 'confirmed_paid',
    confirmedBy: 'Dr. Jemal Hussein (Gaaddisa Oversight)',
    confirmedAt: '2026-11-23T10:00:00Z',
    confirmationNote: 'Sinqee Bank EthSwitch transfer matched to CBE 1000309599164.',
    timestamp: '2026-11-23T09:15:00Z',
    cryptographicQRHash: generateHash(),
    smsReceiptCode: 'SMS-8181-5519',
  },
  {
    id: 'md-004',
    transactionHash: generateHash(),
    donorName: 'Jimma University Youth Gaammee Chapter',
    donorContact: 'gaammee@ju.edu.et',
    amountETB: 185000,
    targetAccount: '1000309599164',
    externalReference: 'FT263481209',
    paymentGateway: 'cbe_birr',
    clusterId: 'west_oromia',
    membershipTier: 'gaammee_youth',
    campaignId: 'camp-wollega-idp',
    campaignTitle: 'West Oromia IDP Resettlement & Seeds',
    isAnonymous: false,
    status: 'settled',
    adminConfirmationStatus: 'confirmed_paid',
    confirmedBy: 'Caaltuu Gammachiis (Finfinnee HQ)',
    confirmedAt: '2026-11-25T15:00:00Z',
    confirmationNote: 'CBE Birr deposit slip reconciled.',
    timestamp: '2026-11-25T14:10:00Z',
    cryptographicQRHash: generateHash(),
    smsReceiptCode: 'SMS-8181-3304',
  },
  {
    id: 'md-005',
    transactionHash: 'BG-PENDING-88241',
    donorName: 'Biftu Oromia Trading PLC',
    donorContact: '0911882244',
    amountETB: 50000,
    targetAccount: '0919639519',
    externalReference: 'TB-2026-99412',
    paymentGateway: 'telebirr',
    clusterId: 'south_oromia',
    membershipTier: 'institution',
    campaignId: 'camp-borena-drought',
    campaignTitle: 'South Oromia Drought & Water Fleet',
    isAnonymous: false,
    status: 'pending',
    adminConfirmationStatus: 'pending_confirmation',
    timestamp: '2026-11-27T11:30:00Z',
    cryptographicQRHash: generateHash(),
    smsReceiptCode: 'SMS-8181-8842',
  },
];

const SEED_MANIFESTS: InKindDonationManifest[] = [
  {
    id: 'ik-001',
    trackingCode: 'BG-IK-2026-901',
    donorName: 'Arsi Farmers Union (Hitosa Branch)',
    donorPhone: '0911998877',
    clusterId: 'southeast_oromia',
    legacy_zone_id: 'arsi',
    originZone: 'arsi',
    originWoreda: 'Hitosa',
    originKebele: 'Boruu Jaawwii',
    propertyType: 'grain',
    itemDescription: 'Grade-A Bread Wheat (Qamadii Qonna Arfaasaa)',
    quantityUnits: '250 Quintals (Kuntaala)',
    estimatedWeightKg: 25000,
    qaCheckGrade: 'Grade A',
    allocatedWarehouseId: 'hub-robe',
    allocatedWarehouseName: 'Southeast Oromia Hub — Robe & Shashemene Sovereign Silos',
    status: 'verified_ingested',
    pledgeDate: '2026-11-18T09:00:00Z',
    ingestionDate: '2026-11-19T14:20:00Z',
    verifiedByOfficer: 'Dr. Jemal Hussein (Southeast Cluster QA)',
    qrPayload: 'BG-IK::0x9F2A81::hub-robe',
  },
  {
    id: 'ik-002',
    trackingCode: 'BG-IK-2026-902',
    donorName: 'Borana Pastoralist Elders Guild',
    donorPhone: '0913445566',
    clusterId: 'south_oromia',
    legacy_zone_id: 'borena',
    originZone: 'borena',
    originWoreda: 'Yabelo',
    originKebele: 'Dhadim',
    propertyType: 'livestock',
    itemDescription: 'Healthy Borana Cattle & Goats for Rotational Herd Restocking',
    quantityUnits: '85 Head Count',
    estimatedWeightKg: 21250,
    qaCheckGrade: 'Grade A',
    allocatedWarehouseId: 'hub-yabelo',
    allocatedWarehouseName: 'South Oromia Hub — Yabelo & Nageelle Pastoralist Reserve',
    status: 'pledged',
    pledgeDate: '2026-11-24T11:30:00Z',
    qrPayload: 'BG-IK::0x4E11C0::hub-yabelo',
  },
];

const SEED_VOLUNTEERS: Volunteer[] = [
  {
    id: 'vol-2026-001',
    fullName: 'Dr. Bona Waktole',
    phone: '0911456780',
    email: 'bona.waktole@health.et',
    clusterId: 'south_oromia',
    legacy_zone_id: 'borena',
    zoneId: 'borena',
    woreda: 'Yabelo',
    kebele: 'Dhadim',
    ageGradeTier: 'specialist',
    skills: ['medical', 'distribution'],
    availability: 'emergency_only',
    status: 'deployed',
    hoursLogged: 148,
    certificateCode: 'BG-VOL-CERT-2026-8841',
    registrationDate: '2026-09-25T10:00:00Z',
    hoursHistory: [
      {
        id: 'vh-1',
        date: '2026-11-12',
        activity: 'Mobile Nutrition & ORS Clinic — Dillo & Moyale Kebeles',
        hours: 64,
        clusterId: 'south_oromia',
        woreda: 'Dillo',
        verifiedBy: 'South Cluster Gadisa Desk',
      },
      {
        id: 'vh-2',
        date: '2026-11-22',
        activity: 'Emergency Water Point Chlorination & Hygiene Briefing',
        hours: 84,
        clusterId: 'south_oromia',
        woreda: 'Yabelo',
        verifiedBy: 'Obbo Boru Guyo',
      },
    ],
  },
  {
    id: 'vol-2026-002',
    fullName: 'Chaltu Gemechu (Gaammee Youth Corps)',
    phone: '0922678910',
    email: 'chaltu.g@oromia.org',
    clusterId: 'central_oromia',
    legacy_zone_id: 'east_shewa',
    zoneId: 'east_shewa',
    woreda: 'Bora',
    kebele: 'Araya Metta',
    ageGradeTier: 'gaammee_youth',
    skills: ['logistics', 'admin', 'distribution'],
    availability: 'part_time',
    status: 'approved',
    hoursLogged: 92,
    certificateCode: 'BG-VOL-CERT-2026-9102',
    registrationDate: '2026-10-08T08:30:00Z',
    hoursHistory: [
      {
        id: 'vh-3',
        date: '2026-11-18',
        activity: 'Offline Kebele Beneficiary Registry & Mana Kuusaa Intake Audit',
        hours: 92,
        clusterId: 'central_oromia',
        woreda: 'Bora',
        verifiedBy: 'Adama Hub Logistics Chief',
      },
    ],
  },
];

const SEED_EARLY_WARNINGS: EarlyWarningDispatchAlert[] = [
  {
    id: 'ew-001',
    clusterId: 'south_oromia',
    targetAanaalee: ['Dillo', 'Moyale', 'Dhas', 'Liban'],
    hazardType: 'drought',
    severity: 'critical',
    channel: 'USSD *8181# + SMS',
    message: {
      om: 'Akeekkachiisa Kilaastara Kibbaa: Hongee cimaa Dillo fi Moyaleef boote bishaanii 28 ergameera. Beeylada gara wiirtuu nyaataatti dhiyeessaa.',
      en: 'South Oromia Cluster Alert: Critical moisture deficit in Dillo, Moyale & Liban. 28 water tankers active; move herds to designated fodder corridors.',
      am: 'የደቡብ ኦሮሚያ ክላስተር ማስጠንቀቂያ፡ በዲሎ፣ ሞያሌ እና ሊበን ከፍተኛ የድርቅ ስጋት ስላለ 28 የውሃ ቦቴዎች ተሰማርተዋል።',
    },
    timestamp: '2026-11-26T09:00:00Z',
    recipientsReached: 84200,
  },
  {
    id: 'ew-002',
    clusterId: 'central_oromia',
    targetAanaalee: ['Bora', 'Dugda', 'Fentale', 'Adama Zuria'],
    hazardType: 'flood',
    severity: 'severe',
    channel: 'Push + SMS',
    message: {
      om: 'Akeekkachiisa Laga Awaash (Kilaastara Giddugaleessaa): Sadarkaan bishaanii dabaleera; gandoota qarqara lagaa irraa fagaadhaa.',
      en: 'Central Oromia Cluster Flood Advisory: Upper Awash discharge rising. Riverside Kebeles in Bora, Dugda & Fentale prepare evacuation paths.',
      am: 'የማዕከላዊ ኦሮሚያ ክላስተር የጎርፍ ማስጠንቀቂያ፡ የአዋሽ ወንዝ መጠን እየጨመረ በመሆኑ የዳርቻ ቀበሌዎች ጥንቃቄ ያድርጉ።',
    },
    timestamp: '2026-11-27T07:30:00Z',
    recipientsReached: 61500,
  },
];

const SEED_AUDIT: AuditLogEntry[] = [
  {
    id: 'al-001',
    timestamp: '2026-11-27T07:00:00Z',
    actor: 'superadmin (Caaltuu Gammachiis)',
    role: 'super_admin',
    clusterId: 'central_oromia',
    action: 'CLUSTER_RBAC_MIGRATION',
    targetModule: '2026 Structure Engine',
    details: 'Synchronized 6 Mega-Clusters with 21 legacy_zone_id tags across Finfinnee Executive HQ & Cluster Hubs',
    ipAddress: '10.0.0.1',
    status: 'SUCCESS',
  },
  {
    id: 'al-002',
    timestamp: '2026-11-27T08:45:00Z',
    actor: 'vp.south (Obbo Boru Guyo)',
    role: 'cluster_vp',
    clusterId: 'south_oromia',
    action: 'INCIDENT_STATUS_CHANGED',
    targetModule: 'Incident Management',
    details: 'Ticket BG-2026-4421 (legacy_zone_id: borena) updated from "verified" → "dispatched"',
    ipAddress: '10.2.4.8',
    status: 'SUCCESS',
  },
  {
    id: 'al-003',
    timestamp: '2026-11-27T10:10:00Z',
    actor: 'gadisa.southeast (Dr. Jemal Hussein)',
    role: 'gadisa_auditor',
    clusterId: 'southeast_oromia',
    action: 'GADISA_QUARTERLY_AUDIT',
    targetModule: 'Mana Kuusaa Midhaanii',
    details: 'Verified 380,000 Qtl sovereign wheat reserve at Robe & Shashemene Cluster Hub (Grade A)',
    ipAddress: '10.5.1.22',
    status: 'SUCCESS',
  },
];

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [incidents, setIncidents] = useState<IncidentReport[]>(SEED_INCIDENTS);
  const [monetaryDonations, setMonetaryDonations] = useState<MonetaryDonation[]>(SEED_DONATIONS);
  const [inKindManifests, setInKindManifests] = useState<InKindDonationManifest[]>(SEED_MANIFESTS);
  const [volunteers, setVolunteers] = useState<Volunteer[]>(SEED_VOLUNTEERS);
  const [earlyWarningAlerts, setEarlyWarningAlerts] = useState<EarlyWarningDispatchAlert[]>(SEED_EARLY_WARNINGS);
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>(SEED_AUDIT);
  const [tickerActive, setTickerActive] = useState(true);
  const [tickerMessage, setTickerMessage] = useState('');
  const [activeTab, setActiveTab] = useState('home');
  const [selectedClusterFilter, setSelectedClusterFilter] = useState<ClusterId | 'all'>('all');
  const [isOfflineSimulated, setIsOfflineSimulated] = useState(false);
  const [offlinePendingCount, setOfflinePendingCount] = useState(0);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<'local-indexeddb' | 'supabase-synced' | 'syncing'>(
    isSupabaseConfigured() ? 'syncing' : 'local-indexeddb'
  );
  const [lastCloudSyncAt, setLastCloudSyncAt] = useState<string | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission === 'granted';
    }
    return false;
  });
  const [currentUser, setCurrentUser] = useState<RBACUser | null>(() => {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      return saved ? (JSON.parse(saved) as RBACUser) : null;
    } catch {
      return null;
    }
  });
  const hydratedRef = useRef(false);

  const refreshOfflineCount = useCallback(async () => {
    const [inc, man, vol] = await Promise.all([
      getOfflineIncidentsAsync(),
      getOfflineManifestsAsync(),
      getOfflineVolunteersAsync(),
    ]);
    setOfflinePendingCount(inc.length + man.length + vol.length);
  }, []);

  const refreshFromCloud = useCallback(async (): Promise<number> => {
    if (!isSupabaseConfigured()) {
      setCloudSyncStatus('local-indexeddb');
      return 0;
    }
    setCloudSyncStatus('syncing');
    const cloud = await backendService.fetchCloudState();
    if (!cloud) {
      setCloudSyncStatus('local-indexeddb');
      return 0;
    }
    let mergedCount = 0;
    if (cloud.incidents.length > 0) {
      setIncidents((prev) => {
        const ids = new Set(prev.map((p) => p.id));
        const incoming = cloud.incidents.filter((i) => !ids.has(i.id));
        mergedCount += incoming.length;
        return [...incoming, ...prev];
      });
    }
    if (cloud.donations.length > 0) {
      setMonetaryDonations((prev) => {
        const ids = new Set(prev.map((p) => p.id));
        const incoming = cloud.donations.filter((d) => !ids.has(d.id));
        mergedCount += incoming.length;
        return [...incoming, ...prev];
      });
    }
    if (cloud.manifests.length > 0) {
      setInKindManifests((prev) => {
        const ids = new Set(prev.map((p) => p.id));
        const incoming = cloud.manifests.filter((m) => !ids.has(m.id));
        mergedCount += incoming.length;
        return [...incoming, ...prev];
      });
    }
    if (cloud.alerts.length > 0) {
      setEarlyWarningAlerts((prev) => {
        const ids = new Set(prev.map((p) => p.id));
        const incoming = cloud.alerts.filter((a) => !ids.has(a.id));
        mergedCount += incoming.length;
        return [...incoming, ...prev];
      });
    }
    setCloudSyncStatus('supabase-synced');
    setLastCloudSyncAt(new Date().toISOString());
    return mergedCount;
  }, []);

  const notifyCriticalEvent = useCallback((title: string, body: string) => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;
    try {
      if ('serviceWorker' in navigator) {
        void navigator.serviceWorker.ready.then((reg) => {
          void reg.showNotification(title, {
            body,
            icon: '/icon-192.png',
            badge: '/favicon.png',
          });
        });
      } else {
        new Notification(title, { body, icon: '/icon-192.png' });
      }
    } catch {
      // Ignore notification sandbox restrictions
    }
  }, []);

  const enablePushAlerts = useCallback(async (): Promise<boolean> => {
    if (typeof window === 'undefined' || !('Notification' in window)) return false;
    try {
      const perm = await Notification.requestPermission();
      const granted = perm === 'granted';
      setNotificationsEnabled(granted);
      if (granted) {
        notifyCriticalEvent(
          'Busa Gonofaa Alerts Active',
          'You will receive real-time critical hazard & early-warning alerts across Oromia 6 Clusters.'
        );
      }
      return granted;
    } catch {
      return false;
    }
  }, [notifyCriticalEvent]);

  // Hydrate full persistent state from IndexedDB on boot, then pull Supabase cloud state
  useEffect(() => {
    let mounted = true;
    (async () => {
      const persisted = await loadPersistedState();
      if (mounted && persisted) {
        if (Array.isArray(persisted.incidents) && persisted.incidents.length > 0) {
          setIncidents(persisted.incidents as IncidentReport[]);
        }
        if (Array.isArray(persisted.monetaryDonations) && persisted.monetaryDonations.length > 0) {
          setMonetaryDonations(persisted.monetaryDonations as MonetaryDonation[]);
        }
        if (Array.isArray(persisted.inKindManifests) && persisted.inKindManifests.length > 0) {
          setInKindManifests(persisted.inKindManifests as InKindDonationManifest[]);
        }
        if (Array.isArray(persisted.volunteers) && persisted.volunteers.length > 0) {
          setVolunteers(persisted.volunteers as Volunteer[]);
        }
        if (Array.isArray(persisted.earlyWarningAlerts) && persisted.earlyWarningAlerts.length > 0) {
          setEarlyWarningAlerts(persisted.earlyWarningAlerts as EarlyWarningDispatchAlert[]);
        }
        if (Array.isArray(persisted.auditLog) && persisted.auditLog.length > 0) {
          setAuditLog(persisted.auditLog as AuditLogEntry[]);
        }
        if (typeof persisted.tickerActive === 'boolean') {
          setTickerActive(persisted.tickerActive);
        }
        if (typeof persisted.tickerMessage === 'string') {
          setTickerMessage(persisted.tickerMessage);
        }
      }
      hydratedRef.current = true;
      await refreshOfflineCount();
      if (mounted) {
        await refreshFromCloud();
      }
    })();
    return () => {
      mounted = false;
    };
  }, [refreshOfflineCount, refreshFromCloud]);

  // Persist every state change automatically to IndexedDB + localStorage
  useEffect(() => {
    if (!hydratedRef.current) return;
    void savePersistedState({
      incidents,
      monetaryDonations,
      inKindManifests,
      volunteers,
      earlyWarningAlerts,
      auditLog,
      tickerActive,
      tickerMessage,
    });
  }, [
    incidents,
    monetaryDonations,
    inKindManifests,
    volunteers,
    earlyWarningAlerts,
    auditLog,
    tickerActive,
    tickerMessage,
  ]);

  const logAction = useCallback(
    (
      action: string,
      targetModule: string,
      details: string,
      status: AuditLogEntry['status'] = 'SUCCESS',
      clusterId?: ClusterId
    ) => {
      const entry: AuditLogEntry = {
        id: `al-${generateId()}`,
        timestamp: new Date().toISOString(),
        actor: currentUser ? `${currentUser.username} (${currentUser.fullName})` : 'Public Portal / Field Agent',
        role: currentUser?.role || 'woreda_operator',
        clusterId: clusterId || currentUser?.assignedClusterId,
        action,
        targetModule,
        details,
        ipAddress: '10.0.0.1',
        status,
      };
      setAuditLog((prev) => [entry, ...prev]);
    },
    [currentUser]
  );

  const addIncident = useCallback(
    (incident: IncidentReport) => {
      const actuallyOffline = isOfflineSimulated || (typeof navigator !== 'undefined' && !navigator.onLine);
      if (actuallyOffline) {
        saveOfflineIncident(incident);
        setOfflinePendingCount((c) => c + 1);
        logAction(
          'OFFLINE_INCIDENT_QUEUED',
          'IndexedDB Offline Queue',
          `Queued ${incident.ticketNumber} (${incident.clusterId} / ${incident.legacy_zone_id}) for background sync`,
          'WARNING',
          incident.clusterId
        );
        return;
      }
      setIncidents((prev) => [incident, ...prev]);
      void backendService.persistIncident(incident);
      if (incident.severity === 'critical') {
        notifyCriticalEvent(
          `CRITICAL ${incident.category.toUpperCase()} — ${incident.ticketNumber}`,
          `${incident.woreda} (${incident.kebele}): ${incident.description.slice(0, 110)}`
        );
      }
      logAction(
        'INCIDENT_SUBMITTED',
        'Incident Reports',
        `Ticket ${incident.ticketNumber} filed for ${incident.woreda} (${incident.clusterId} / ${incident.legacy_zone_id})`,
        'SUCCESS',
        incident.clusterId
      );
    },
    [isOfflineSimulated, logAction, notifyCriticalEvent]
  );

  const updateIncidentStatus = useCallback(
    (id: string, status: IncidentReport['status'], notes: string) => {
      setIncidents((prev) =>
        prev.map((inc) =>
          inc.id === id ? { ...inc, status, statusNotes: notes, updatedAt: new Date().toISOString() } : inc
        )
      );
      void backendService.updateIncident(id, status, notes);
      const inc = incidents.find((i) => i.id === id);
      logAction(
        'INCIDENT_STATUS_CHANGED',
        'Incident Management',
        `Ticket ${inc?.ticketNumber} → "${status}"`,
        'SUCCESS',
        inc?.clusterId
      );
    },
    [incidents, logAction]
  );

  const addMonetaryDonation = useCallback(
    (donation: MonetaryDonation) => {
      setMonetaryDonations((prev) => [donation, ...prev]);
      void backendService.persistMonetaryDonation(donation);
      logAction(
        'GUMAATA_PAYMENT_SUBMITTED',
        'Monetary Ledger',
        `ETB ${donation.amountETB.toLocaleString()} submitted via ${donation.paymentGateway} [${donation.clusterId}] — awaiting admin confirmation`,
        'WARNING',
        donation.clusterId
      );
    },
    [logAction]
  );

  const confirmMonetaryDonation = useCallback(
    (donationId: string, decision: 'paid' | 'not_paid' | 'pending', note?: string) => {
      const nextStatus: MonetaryDonation['status'] =
        decision === 'paid' ? 'settled' : decision === 'not_paid' ? 'failed' : 'pending';
      const nextAdminStatus: MonetaryDonation['adminConfirmationStatus'] =
        decision === 'paid'
          ? 'confirmed_paid'
          : decision === 'not_paid'
          ? 'not_paid'
          : 'pending_confirmation';
      const actorName = currentUser ? `${currentUser.fullName} (${currentUser.badgeId})` : 'Finfinnee HQ Finance Admin';
      const confirmedAt = new Date().toISOString();
      const target = monetaryDonations.find((d) => d.id === donationId);
      const finalNote =
        note?.trim() ||
        (decision === 'paid'
          ? `Confirmed paid on ${target?.targetAccount || 'official account'} via ${target?.paymentGateway || 'gateway'}`
          : decision === 'not_paid'
          ? 'Marked as not paid / no matching bank or mobile settlement found'
          : 'Reopened for admin payment verification');

      setMonetaryDonations((prev) =>
        prev.map((d) =>
          d.id === donationId
            ? {
                ...d,
                status: nextStatus,
                adminConfirmationStatus: nextAdminStatus,
                confirmedBy: actorName,
                confirmedAt,
                confirmationNote: finalNote,
                verifiedByGateway: decision === 'paid',
              }
            : d
        )
      );

      void backendService.updateMonetaryDonationStatus(donationId, nextStatus);
      logAction(
        decision === 'paid'
          ? 'GUMAATA_PAYMENT_CONFIRMED_PAID'
          : decision === 'not_paid'
          ? 'GUMAATA_PAYMENT_NOT_PAID'
          : 'GUMAATA_PAYMENT_REOPENED',
        'Payment Confirmation',
        `TX ${target?.transactionHash || donationId} (ETB ${(target?.amountETB || 0).toLocaleString()} via ${
          target?.paymentGateway || 'gateway'
        }) marked ${decision.toUpperCase()} — ${finalNote}`,
        decision === 'paid' ? 'SUCCESS' : decision === 'not_paid' ? 'CRITICAL' : 'WARNING',
        target?.clusterId
      );
    },
    [currentUser, logAction, monetaryDonations]
  );

  const addInKindManifest = useCallback(
    (manifest: InKindDonationManifest) => {
      const actuallyOffline = isOfflineSimulated || (typeof navigator !== 'undefined' && !navigator.onLine);
      if (actuallyOffline) {
        saveOfflineManifest(manifest);
        setOfflinePendingCount((c) => c + 1);
        logAction(
          'OFFLINE_MANIFEST_QUEUED',
          'IndexedDB Offline Queue',
          `Queued in-kind ${manifest.trackingCode} (${manifest.originWoreda}) in local IndexedDB`,
          'WARNING',
          manifest.clusterId
        );
        return;
      }
      setInKindManifests((prev) => [manifest, ...prev]);
      void backendService.persistInKindManifest(manifest);
      logAction(
        'INKIND_PLEDGED',
        'Mana Kuusaa Midhaanii',
        `${manifest.propertyType} — ${manifest.quantityUnits} from ${manifest.originWoreda} → ${manifest.allocatedWarehouseName}`,
        'SUCCESS',
        manifest.clusterId
      );
    },
    [isOfflineSimulated, logAction]
  );

  const updateManifestStatus = (
    id: string,
    status: InKindDonationManifest['status'],
    officerName: string = 'System'
  ) => {
    setInKindManifests((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              status,
              verifiedByOfficer: officerName,
              ingestionDate: status === 'verified_ingested' ? new Date().toISOString() : m.ingestionDate,
            }
          : m
      )
    );
    logAction('MANIFEST_UPDATE', 'Mana Kuusaa Pipeline', `Manifest ${id} status changed to ${status} by ${officerName}`);
  };

  const addVolunteer = (volunteer: Volunteer) => {
    setVolunteers((prev) => [volunteer, ...prev]);
    void backendService.persistVolunteer(volunteer);
    logAction(
      'VOLUNTEER_REGISTERED',
      'Volunteer & Skill Registry',
      `Registered ${volunteer.fullName} (${volunteer.ageGradeTier}) in ${volunteer.clusterId}`,
      'SUCCESS',
      volunteer.clusterId
    );
  };

  const updateVolunteerStatus = (volunteerId: string, status: Volunteer['status']) => {
    setVolunteers((prev) => prev.map((v) => (v.id === volunteerId ? { ...v, status } : v)));
    logAction('VOLUNTEER_UPDATE', 'Volunteer Network', `Volunteer ${volunteerId} status changed to ${status}`);
  };

  const logVolunteerHours = (volunteerId: string, entry: Omit<VolunteerHourEntry, 'id'>) => {
    const newEntry: VolunteerHourEntry = { ...entry, id: `vh-${generateId()}` };
    setVolunteers((prev) =>
      prev.map((v) =>
        v.id === volunteerId
          ? {
              ...v,
              hoursLogged: v.hoursLogged + entry.hours,
              hoursHistory: [newEntry, ...(v.hoursHistory || [])],
            }
          : v
      )
    );
    logAction(
      'VOLUNTEER_HOURS_LOGGED',
      'Volunteer & Skill Registry',
      `Logged ${entry.hours}h for volunteer ${volunteerId} in ${entry.woreda}`,
      'SUCCESS',
      entry.clusterId
    );
  };

  const dispatchEarlyWarningAlert = (alert: Omit<EarlyWarningDispatchAlert, 'id' | 'timestamp'>) => {
    const fullAlert: EarlyWarningDispatchAlert = {
      ...alert,
      id: `ew-${generateId()}`,
      timestamp: new Date().toISOString(),
    };
    setEarlyWarningAlerts((prev) => [fullAlert, ...prev]);
    void backendService.dispatchAlertWebhook(alert);
    if (alert.severity === 'critical' || alert.severity === 'severe') {
      notifyCriticalEvent(
        `${alert.severity.toUpperCase()} Early Warning — ${alert.hazardType.toUpperCase()}`,
        alert.message.en || alert.message.om || alert.message.am
      );
    }
    logAction(
      'GEO_TARGETED_ALERT_SENT',
      'Early Warning Engine',
      `Dispatched ${alert.severity.toUpperCase()} ${alert.hazardType} alert via ${alert.channel} to ${alert.targetAanaalee.join(', ')} (${alert.clusterId})`,
      alert.severity === 'critical' ? 'CRITICAL' : 'WARNING',
      alert.clusterId
    );
  };

  const syncOfflineQueue = useCallback(async (): Promise<number> => {
    const [queuedIncidents, queuedManifests, queuedVolunteers] = await Promise.all([
      getOfflineIncidentsAsync(),
      getOfflineManifestsAsync(),
      getOfflineVolunteersAsync(),
    ]);
    const total = queuedIncidents.length + queuedManifests.length + queuedVolunteers.length;
    if (total === 0) return 0;

    if (queuedIncidents.length > 0) {
      const synced = queuedIncidents.map((i) => ({ ...i, syncedFromOffline: true }));
      setIncidents((prev) => [...synced, ...prev]);
      synced.forEach((i) => void backendService.persistIncident(i));
      clearOfflineIncidents();
    }
    if (queuedManifests.length > 0) {
      const synced = queuedManifests.map((m) => ({ ...m, syncedFromOffline: true }));
      setInKindManifests((prev) => [...synced, ...prev]);
      synced.forEach((m) => void backendService.persistInKindManifest(m));
      clearOfflineManifests();
    }
    if (queuedVolunteers.length > 0) {
      setVolunteers((prev) => [...queuedVolunteers, ...prev]);
      queuedVolunteers.forEach((v) => void backendService.persistVolunteer(v));
      clearOfflineVolunteers();
    }
    setOfflinePendingCount(0);
    setIsOfflineSimulated(false);
    logAction('INDEXEDDB_SYNC_COMPLETE', 'Offline PWA Sync', `Synchronized ${total} rural Kebele records from IndexedDB`);
    return total;
  }, [logAction]);

  const resetDemoState = useCallback(async () => {
    await clearPersistedState();
    clearOfflineIncidents();
    clearOfflineManifests();
    clearOfflineVolunteers();
    setIncidents(SEED_INCIDENTS);
    setMonetaryDonations(SEED_DONATIONS);
    setInKindManifests(SEED_MANIFESTS);
    setVolunteers(SEED_VOLUNTEERS);
    setEarlyWarningAlerts(SEED_EARLY_WARNINGS);
    setAuditLog(SEED_AUDIT);
    setTickerActive(true);
    setTickerMessage('');
    setOfflinePendingCount(0);
  }, []);

  const login = (
    username: string,
    role: RBACRole = 'super_admin',
    clusterId?: ClusterId,
    customFullName?: string
  ) => {
    const roleNames: Record<RBACRole, string> = {
      super_admin: 'Caaltuu Gammachiis (Finfinnee HQ)',
      cluster_vp: 'Cluster Chief Administrator (Deputy President)',
      gadisa_auditor: 'Gaaddisa Oversight Council Auditor',
      zonal_manager: 'Sub-Center / Legacy Zone Desk',
      woreda_operator: 'Aanaa & Kebele Field Node',
    };
    const user: RBACUser = {
      id: `usr-${Date.now()}`,
      username,
      fullName: customFullName?.trim() ? customFullName.trim() : roleNames[role],
      role,
      assignedClusterId: clusterId || 'central_oromia',
      badgeId: `BG-2026-${role.slice(0, 3).toUpperCase()}`,
    };
    setCurrentUser(user);
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    } catch {
      // Ignore storage error
    }
    logAction(
      'USER_LOGIN',
      'Authentication',
      `User ${username} authenticated as ${role} (${user.assignedClusterId})`,
      'SUCCESS',
      user.assignedClusterId
    );
  };

  const logout = useCallback(() => {
    if (currentUser) {
      logAction('USER_LOGOUT', 'Authentication', `User ${currentUser.username} logged out`);
    }
    setCurrentUser(null);
    localStorage.removeItem(SESSION_KEY);
    try {
      sessionStorage.removeItem('bg_auth_token_v1');
    } catch {
      // Ignore storage error
    }
  }, [currentUser]);

  // Automatic idle session timeout (30 minutes) to protect unattended terminals
  useEffect(() => {
    if (!currentUser || typeof window === 'undefined') return;
    const IDLE_MS = 30 * 60 * 1000;
    let timerId = window.setTimeout(() => {
      logAction(
        'SESSION_IDLE_TIMEOUT',
        'Authentication',
        `Session automatically locked after 30 minutes of inactivity for ${currentUser.username}`,
        'WARNING',
        currentUser.assignedClusterId
      );
      setCurrentUser(null);
      localStorage.removeItem(SESSION_KEY);
      try {
        sessionStorage.removeItem('bg_auth_token_v1');
      } catch {
        // Ignore storage error
      }
    }, IDLE_MS);

    const resetTimer = () => {
      window.clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        logAction(
          'SESSION_IDLE_TIMEOUT',
          'Authentication',
          `Session automatically locked after 30 minutes of inactivity for ${currentUser.username}`,
          'WARNING',
          currentUser.assignedClusterId
        );
        setCurrentUser(null);
        localStorage.removeItem(SESSION_KEY);
        try {
          sessionStorage.removeItem('bg_auth_token_v1');
        } catch {
          // Ignore storage error
        }
      }, IDLE_MS);
    };

    const events: Array<keyof WindowEventMap> = ['mousemove', 'keydown', 'click', 'scroll'];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    return () => {
      window.clearTimeout(timerId);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [currentUser]);

  return (
    <AppStateContext.Provider
      value={{
        activeTab,
        setActiveTab,
        currentUser,
        login,
        logout,
        incidents,
        addIncident,
        updateIncidentStatus,
        monetaryDonations,
        addMonetaryDonation,
        confirmMonetaryDonation,
        inKindManifests,
        addInKindManifest,
        updateManifestStatus,
        volunteers,
        addVolunteer,
        updateVolunteerStatus,
        logVolunteerHours,
        earlyWarningAlerts,
        dispatchEarlyWarningAlert,
        auditLog,
        logAction,
        tickerActive,
        tickerMessage,
        setTickerActive,
        setTickerMessage,
        isOfflineSimulated,
        setIsOfflineSimulated,
        offlinePendingCount,
        syncOfflineQueue,
        resetDemoState,
        cloudSyncStatus,
        lastCloudSyncAt,
        refreshFromCloud,
        notificationsEnabled,
        enablePushAlerts,
        selectedClusterFilter,
        setSelectedClusterFilter,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export const useAppState = () => {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider');
  return ctx;
};
