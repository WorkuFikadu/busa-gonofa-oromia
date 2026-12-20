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
  WarehouseHub,
  BeneficiaryHousehold,
  AidDistributionRecord,
  ClusterRebalanceTransfer,
  StaffAccount,
  ConvoyMission,
  ConvoyCheckpointStatus,
  BudgetAllocation,
  BudgetCategory,
  GadisaCouncilSession,
} from '../types';
import {
  getOfflineIncidentsAsync,
  getOfflineManifestsAsync,
  getOfflineVolunteersAsync,
  getOfflineBeneficiariesAsync,
  getOfflineDistributionsAsync,
  clearOfflineIncidents,
  clearOfflineManifests,
  clearOfflineVolunteers,
  clearOfflineBeneficiaries,
  clearOfflineDistributions,
  saveOfflineIncident,
  saveOfflineManifest,
  saveOfflineBeneficiary,
  saveOfflineDistribution,
} from '../utils/offlineQueue';
import {
  loadPersistedState,
  savePersistedState,
  clearPersistedState,
} from '../utils/statePersistence';
import { backendService, isSupabaseConfigured } from '../services/backendService';
import { warehouseHubs as INITIAL_WAREHOUSE_HUBS } from '../data/warehouseHubs';
import { GADISA_COUNCIL_SESSIONS } from '../data/clustersData';
import { hashPassphraseSync } from '../utils/mediaAndGeo';

export interface DispatchResourcesPlan {
  hubId: string;
  grainQuintals: number;
  waterTankers: number;
  medicalKits: number;
  shelterKits: number;
  vehiclePlate?: string;
  driverName?: string;
  driverPhone?: string;
  assignedVolunteerIds?: string[];
  etaHours?: number;
}

interface AppStateContextType {
  incidents: IncidentReport[];
  addIncident: (incident: IncidentReport) => void;
  updateIncidentStatus: (id: string, status: IncidentReport['status'], notes: string) => void;
  bulkUpdateIncidentStatus: (ids: string[], status: IncidentReport['status'], notes: string) => void;
  dispatchIncidentResources: (id: string, plan: DispatchResourcesPlan, notes: string) => void;

  convoyMissions: ConvoyMission[];
  dispatchConvoyMission: (params: {
    incidentId?: string;
    incidentTicket?: string;
    fromHubId: string;
    clusterId: ClusterId;
    destinationWoreda: string;
    destinationKebele: string;
    vehiclePlate: string;
    driverName: string;
    driverPhone: string;
    waterTankers: number;
    grainQtl: number;
    medicalKits: number;
    shelterKits: number;
    assignedVolunteerIds?: string[];
    etaHours?: number;
  }) => ConvoyMission;
  advanceConvoyCheckpoint: (
    convoyId: string,
    nextStatus: ConvoyCheckpointStatus,
    podNotes?: string,
    resolveIncident?: boolean
  ) => void;

  budgetAllocations: BudgetAllocation[];
  createBudgetAllocation: (params: {
    clusterId: ClusterId;
    incidentTicket?: string;
    category: BudgetCategory;
    amountETB: number;
    purpose: string;
  }) => { ok: boolean; error?: string; allocation?: BudgetAllocation };
  approveBudgetAllocation: (id: string, nextStatus: 'approved' | 'released') => { ok: boolean; error?: string };

  gadisaSessions: GadisaCouncilSession[];
  certifyGadisaSession: (sessionId: string, auditNotes?: string) => void;
  scheduleGadisaSession: (params: {
    clusterId: ClusterId;
    level: GadisaCouncilSession['level'];
    titleEn: string;
    quarter: string;
    scheduledDate: string;
    chairperson: string;
    agendaFocus: string[];
    mobilizedETB: number;
  }) => void;

  warehouseHubs: WarehouseHub[];
  rebalanceTransfers: ClusterRebalanceTransfer[];
  executeClusterRebalance: (params: {
    fromHubId: string;
    toHubId: string;
    grainQtl: number;
    medicalKits: number;
    shelterKits: number;
    reason: string;
  }) => { ok: boolean; error?: string };

  beneficiaries: BeneficiaryHousehold[];
  distributions: AidDistributionRecord[];
  registerBeneficiary: (household: BeneficiaryHousehold) => { ok: boolean; error?: string };
  recordAidDistribution: (
    record: AidDistributionRecord,
    allowOverride?: boolean
  ) => { ok: boolean; error?: string };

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
  assignVolunteerToIncident: (volunteerId: string, ticketNumber: string) => void;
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
  staffAccounts: StaffAccount[];
  addStaffUser: (input: {
    username: string;
    fullName: string;
    role: RBACRole;
    assignedClusterId: ClusterId;
    assignedWoreda?: string;
    badgeId?: string;
    passphrase: string;
  }) => { ok: boolean; error?: string; user?: StaffAccount };
  updateStaffUser: (
    id: string,
    updates: {
      fullName?: string;
      role?: RBACRole;
      assignedClusterId?: ClusterId;
      assignedWoreda?: string;
      isActive?: boolean;
      passphrase?: string;
    }
  ) => { ok: boolean; error?: string };
  removeStaffUser: (id: string) => { ok: boolean; error?: string };
  login: (username: string, role?: RBACRole, clusterId?: ClusterId, customFullName?: string) => void;
  logout: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;

  verifyModalOpen: boolean;
  verifyInitialCode: string;
  openVerifyPortal: (code?: string) => void;
  closeVerifyPortal: () => void;
  deepLinkTicket: string;
  setDeepLinkTicket: (code: string) => void;

  aiAssistantOpen: boolean;
  aiInitialPrompt: string;
  openAIAssistant: (initialPrompt?: string) => void;
  closeAIAssistant: () => void;
  clearAiInitialPrompt: () => void;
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

const SEED_BENEFICIARIES: BeneficiaryHousehold[] = [
  {
    id: 'hh-001',
    householdCode: 'BG-HH-BOR-1042',
    headOfHousehold: 'Galma Guyo Sora',
    idNumberMasked: 'FAYDA-****-8821',
    idHash: 'idhash-8821-bor',
    clusterId: 'south_oromia',
    legacy_zone_id: 'borena',
    woreda: 'Dillo',
    kebele: 'Toma Gayo',
    gare: 'Garee 02',
    familySize: 7,
    vulnerabilityFlags: ['pastoralist_loss', 'pregnant_lactating'],
    phoneMasked: '0911-***-567',
    registeredAt: '2026-11-18T08:00:00Z',
    lastAidReceivedAt: '2026-11-24T10:30:00Z',
    status: 'priority',
  },
  {
    id: 'hh-002',
    householdCode: 'BG-HH-ESH-2091',
    headOfHousehold: 'Ayantu Taddesse',
    idNumberMasked: 'KEB-****-4410',
    idHash: 'idhash-4410-esh',
    clusterId: 'central_oromia',
    legacy_zone_id: 'east_shewa',
    woreda: 'Bora',
    kebele: 'Araya Metta',
    gare: 'Garee 04',
    familySize: 5,
    vulnerabilityFlags: ['idp_displaced', 'elderly'],
    phoneMasked: '0922-***-678',
    registeredAt: '2026-11-22T09:15:00Z',
    lastAidReceivedAt: '2026-11-25T14:15:00Z',
    status: 'verified',
  },
  {
    id: 'hh-003',
    householdCode: 'BG-HH-EWL-3318',
    headOfHousehold: 'Chala Bekele Wirtu',
    idNumberMasked: 'FAYDA-****-1920',
    idHash: 'idhash-1920-ewl',
    clusterId: 'west_oromia',
    legacy_zone_id: 'east_wollega',
    woreda: 'Sibu Sire',
    kebele: 'Holomo Guda',
    gare: 'Garee 01',
    familySize: 6,
    vulnerabilityFlags: ['idp_displaced', 'child_headed'],
    phoneMasked: '0933-***-789',
    registeredAt: '2026-11-24T06:40:00Z',
    status: 'priority',
  },
];

const SEED_DISTRIBUTIONS: AidDistributionRecord[] = [
  {
    id: 'dist-001',
    receiptCode: 'BG-DIST-2026-7104',
    householdId: 'hh-001',
    householdCode: 'BG-HH-BOR-1042',
    headOfHousehold: 'Galma Guyo Sora',
    clusterId: 'south_oromia',
    legacy_zone_id: 'borena',
    woreda: 'Dillo',
    kebele: 'Toma Gayo',
    hubId: 'hub-yabelo',
    aidType: 'grain',
    quantityDisplay: '150 Kg Fortified Wheat & Beans',
    grainKg: 150,
    distributedBy: 'Dillo Kebele Gadisa Committee',
    incidentTicket: 'BG-2026-4421',
    distributedAt: '2026-11-24T10:30:00Z',
    qrPayload: 'BG-DIST|BG-DIST-2026-7104|BG-HH-BOR-1042|150KG',
  },
  {
    id: 'dist-002',
    receiptCode: 'BG-DIST-2026-7189',
    householdId: 'hh-002',
    householdCode: 'BG-HH-ESH-2091',
    headOfHousehold: 'Ayantu Taddesse',
    clusterId: 'central_oromia',
    legacy_zone_id: 'east_shewa',
    woreda: 'Bora',
    kebele: 'Araya Metta',
    hubId: 'hub-adama',
    aidType: 'cash_gumaata',
    quantityDisplay: 'ETB 4,500 Flood Displacement Cash Grant',
    cashETB: 4500,
    distributedBy: 'Central Cluster Finance & Kebele Officer',
    incidentTicket: 'BG-2026-7734',
    distributedAt: '2026-11-25T14:15:00Z',
    qrPayload: 'BG-DIST|BG-DIST-2026-7189|BG-HH-ESH-2091|ETB4500',
  },
];

const SEED_REBALANCES: ClusterRebalanceTransfer[] = [
  {
    id: 'reb-001',
    transferCode: 'BG-REB-2026-091',
    fromHubId: 'hub-robe',
    toHubId: 'hub-yabelo',
    fromClusterId: 'southeast_oromia',
    toClusterId: 'south_oromia',
    grainQtl: 12000,
    medicalKits: 400,
    shelterKits: 250,
    initiatedBy: 'Finfinnee Executive HQ (Inter-Cluster Logistics)',
    reason: 'Surplus Bale harvest transfer to bolster Borana drought water & nutrition corridor',
    status: 'dispatched',
    timestamp: '2026-11-26T13:15:00Z',
  },
];

const SEED_STAFF_ACCOUNTS: StaffAccount[] = [
  {
    id: 'usr-seed-admin',
    username: 'admin',
    fullName: 'Caaltuu Gammachiis (System Administrator)',
    role: 'super_admin',
    assignedClusterId: 'central_oromia',
    badgeId: 'BG-2026-SYS',
    passphraseHash: hashPassphraseSync('admin123'),
    isActive: true,
    isProtectedRoot: true,
    createdAt: '2026-09-15T08:00:00Z',
    createdBy: 'Proclamation 244/2014 Charter',
  },
  {
    id: 'usr-seed-vp-south',
    username: 'vp.south',
    fullName: 'Obbo Boru Guyo',
    role: 'cluster_vp',
    assignedClusterId: 'south_oromia',
    badgeId: 'BG-2026-CLU',
    passphraseHash: hashPassphraseSync('cluster2026'),
    isActive: true,
    createdAt: '2026-09-20T08:00:00Z',
    createdBy: 'admin',
  },
  {
    id: 'usr-seed-gadisa',
    username: 'gadisa.audit',
    fullName: 'Dr. Jemal Hussein',
    role: 'gadisa_auditor',
    assignedClusterId: 'southeast_oromia',
    badgeId: 'BG-2026-GAD',
    passphraseHash: hashPassphraseSync('gadisa2026'),
    isActive: true,
    createdAt: '2026-09-22T08:00:00Z',
    createdBy: 'admin',
  },
  {
    id: 'usr-seed-zone',
    username: 'zone.adama',
    fullName: 'Adama Sub-Center Desk',
    role: 'zonal_manager',
    assignedClusterId: 'central_oromia',
    badgeId: 'BG-2026-ZON',
    passphraseHash: hashPassphraseSync('zone2026'),
    isActive: true,
    createdAt: '2026-10-01T08:00:00Z',
    createdBy: 'admin',
  },
  {
    id: 'usr-seed-woreda',
    username: 'aanaa.dillo',
    fullName: 'Dillo Kebele Field Operator',
    role: 'woreda_operator',
    assignedClusterId: 'south_oromia',
    assignedWoreda: 'Dillo',
    badgeId: 'BG-2026-WOR',
    passphraseHash: hashPassphraseSync('field2026'),
    isActive: true,
    createdAt: '2026-10-05T08:00:00Z',
    createdBy: 'admin',
  },
];

const SEED_CONVOYS: ConvoyMission[] = [
  {
    id: 'cnv-001',
    convoyCode: 'BG-CNV-2026-401',
    incidentId: 'inc-001',
    incidentTicket: 'BG-2026-4421',
    fromHubId: 'hub-yabelo',
    clusterId: 'south_oromia',
    destinationWoreda: 'Dillo',
    destinationKebele: 'Toma Gayo',
    vehiclePlate: 'OR-3-81814',
    driverName: 'Obbo Wako Guyo',
    driverPhone: '0916442211',
    waterTankers: 2,
    grainQtl: 320,
    medicalKits: 40,
    shelterKits: 30,
    cargoSummary: '2 Water Tankers · 320 Qtl Grain · 40 CMAM Kits',
    assignedVolunteerIds: ['vol-2026-001'],
    checkpointStatus: 'kebele_checkpoint',
    etaHours: 6,
    dispatchedBy: 'Obbo Boru Guyo (CL-06 VP)',
    dispatchedAt: '2026-11-20T14:00:00Z',
  },
  {
    id: 'cnv-002',
    convoyCode: 'BG-CNV-2026-419',
    fromHubId: 'hub-adama',
    clusterId: 'central_oromia',
    destinationWoreda: 'Bora',
    destinationKebele: 'Araya Metta',
    vehiclePlate: 'OR-3-55209',
    driverName: 'Obbo Lemma Bikila',
    driverPhone: '0911773344',
    waterTankers: 1,
    grainQtl: 180,
    medicalKits: 25,
    shelterKits: 85,
    cargoSummary: '180 Qtl Grain · 85 Rescue & Shelter Kits · 1 Tanker',
    assignedVolunteerIds: ['vol-2026-002'],
    checkpointStatus: 'in_transit',
    etaHours: 4,
    dispatchedBy: 'Caaltuu Gammachiis (System Admin)',
    dispatchedAt: '2026-11-22T10:00:00Z',
  },
];

const SEED_BUDGET_ALLOCATIONS: BudgetAllocation[] = [
  {
    id: 'bdg-001',
    allocationCode: 'BG-BDG-2026-101',
    clusterId: 'south_oromia',
    incidentTicket: 'BG-2026-4421',
    category: 'water_trucking',
    amountETB: 620000,
    purpose: 'Borana & Dillo emergency borehole rehabilitation & 28-tanker fuel dispatch',
    requestedBy: 'Obbo Boru Guyo (South Cluster VP)',
    gadisaCountersignedBy: 'Dr. Jemal Hussein (Gaaddisa Oversight)',
    status: 'released',
    createdAt: '2026-11-20T11:00:00Z',
    releasedAt: '2026-11-20T12:30:00Z',
  },
  {
    id: 'bdg-002',
    allocationCode: 'BG-BDG-2026-104',
    clusterId: 'west_oromia',
    incidentTicket: 'BG-2026-5568',
    category: 'shelter_idp',
    amountETB: 540000,
    purpose: 'Sibu Sire IDP tarpaulins, WASH latrines & rapid nutrition kits (1,340 HH)',
    requestedBy: 'West Cluster Operations Desk',
    status: 'pending_gadisa',
    createdAt: '2026-11-24T08:45:00Z',
  },
];

const VALID_TABS = new Set([
  'home',
  'culture',
  'governance',
  'early-warning',
  'asset-map',
  'mobilization',
  'beneficiaries',
  'volunteer',
  'clearinghouse',
  'careers',
  'crisis-center',
  'programs',
  'rbac-admin',
]);

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [incidents, setIncidents] = useState<IncidentReport[]>(SEED_INCIDENTS);
  const [warehouseHubs, setWarehouseHubs] = useState<WarehouseHub[]>(INITIAL_WAREHOUSE_HUBS);
  const [beneficiaries, setBeneficiaries] = useState<BeneficiaryHousehold[]>(SEED_BENEFICIARIES);
  const [distributions, setDistributions] = useState<AidDistributionRecord[]>(SEED_DISTRIBUTIONS);
  const [rebalanceTransfers, setRebalanceTransfers] = useState<ClusterRebalanceTransfer[]>(SEED_REBALANCES);
  const [staffAccounts, setStaffAccounts] = useState<StaffAccount[]>(SEED_STAFF_ACCOUNTS);
  const [convoyMissions, setConvoyMissions] = useState<ConvoyMission[]>(SEED_CONVOYS);
  const [budgetAllocations, setBudgetAllocations] = useState<BudgetAllocation[]>(SEED_BUDGET_ALLOCATIONS);
  const [gadisaSessions, setGadisaSessions] = useState<GadisaCouncilSession[]>(GADISA_COUNCIL_SESSIONS);
  const [monetaryDonations, setMonetaryDonations] = useState<MonetaryDonation[]>(SEED_DONATIONS);
  const [inKindManifests, setInKindManifests] = useState<InKindDonationManifest[]>(SEED_MANIFESTS);
  const [volunteers, setVolunteers] = useState<Volunteer[]>(SEED_VOLUNTEERS);
  const [earlyWarningAlerts, setEarlyWarningAlerts] = useState<EarlyWarningDispatchAlert[]>(SEED_EARLY_WARNINGS);
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>(SEED_AUDIT);
  const [tickerActive, setTickerActive] = useState(true);
  const [tickerMessage, setTickerMessage] = useState('');
  const [activeTab, setActiveTabState] = useState<string>(() => {
    if (typeof window === 'undefined') return 'home';
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam && VALID_TABS.has(tabParam)) return tabParam;
    if (params.get('ticket')) return 'crisis-center';
    return 'home';
  });
  const [verifyModalOpen, setVerifyModalOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return Boolean(new URLSearchParams(window.location.search).get('verify'));
  });
  const [verifyInitialCode, setVerifyInitialCode] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    return new URLSearchParams(window.location.search).get('verify') || '';
  });
  const [deepLinkTicket, setDeepLinkTicket] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    return new URLSearchParams(window.location.search).get('ticket') || '';
  });
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false);
  const [aiInitialPrompt, setAiInitialPrompt] = useState('');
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

  const syncUrlParams = useCallback((nextTab: string, verifyCode?: string | null) => {
    if (typeof window === 'undefined') return;
    try {
      const url = new URL(window.location.href);
      if (nextTab && nextTab !== 'home') {
        url.searchParams.set('tab', nextTab);
      } else {
        url.searchParams.delete('tab');
      }
      if (verifyCode === null) {
        url.searchParams.delete('verify');
      } else if (typeof verifyCode === 'string' && verifyCode.trim()) {
        url.searchParams.set('verify', verifyCode.trim());
      }
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore history API restrictions
    }
  }, []);

  const setActiveTab = useCallback(
    (tab: string) => {
      const normalized = VALID_TABS.has(tab) ? tab : 'home';
      setActiveTabState(normalized);
      syncUrlParams(normalized);
    },
    [syncUrlParams]
  );

  const openVerifyPortal = useCallback(
    (code: string = '') => {
      setVerifyInitialCode(code);
      setVerifyModalOpen(true);
      syncUrlParams(activeTab, code || null);
    },
    [activeTab, syncUrlParams]
  );

  const closeVerifyPortal = useCallback(() => {
    setVerifyModalOpen(false);
    syncUrlParams(activeTab, null);
  }, [activeTab, syncUrlParams]);

  const openAIAssistant = useCallback((initialPrompt: string = '') => {
    setAiInitialPrompt(initialPrompt);
    setAiAssistantOpen(true);
  }, []);

  const closeAIAssistant = useCallback(() => {
    setAiAssistantOpen(false);
    setAiInitialPrompt('');
  }, []);

  const clearAiInitialPrompt = useCallback(() => {
    setAiInitialPrompt('');
  }, []);

  const refreshOfflineCount = useCallback(async () => {
    const [inc, man, vol, ben, dist] = await Promise.all([
      getOfflineIncidentsAsync(),
      getOfflineManifestsAsync(),
      getOfflineVolunteersAsync(),
      getOfflineBeneficiariesAsync(),
      getOfflineDistributionsAsync(),
    ]);
    setOfflinePendingCount(inc.length + man.length + vol.length + ben.length + dist.length);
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
    if (cloud.distributions.length > 0) {
      setDistributions((prev) => {
        const ids = new Set(prev.map((p) => p.id));
        const incoming = cloud.distributions.filter((d) => !ids.has(d.id));
        mergedCount += incoming.length;
        return [...incoming, ...prev];
      });
    }
    if (cloud.rebalanceTransfers.length > 0) {
      setRebalanceTransfers((prev) => {
        const ids = new Set(prev.map((p) => p.id));
        const incoming = cloud.rebalanceTransfers.filter((t) => !ids.has(t.id));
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
        if (Array.isArray(persisted.warehouseHubs) && persisted.warehouseHubs.length > 0) {
          setWarehouseHubs(persisted.warehouseHubs as WarehouseHub[]);
        }
        if (Array.isArray(persisted.beneficiaries) && persisted.beneficiaries.length > 0) {
          setBeneficiaries(persisted.beneficiaries as BeneficiaryHousehold[]);
        }
        if (Array.isArray(persisted.distributions) && persisted.distributions.length > 0) {
          setDistributions(persisted.distributions as AidDistributionRecord[]);
        }
        if (Array.isArray(persisted.rebalanceTransfers) && persisted.rebalanceTransfers.length > 0) {
          setRebalanceTransfers(persisted.rebalanceTransfers as ClusterRebalanceTransfer[]);
        }
        if (Array.isArray(persisted.staffAccounts) && persisted.staffAccounts.length > 0) {
          setStaffAccounts(persisted.staffAccounts as StaffAccount[]);
        }
        if (Array.isArray(persisted.convoyMissions) && persisted.convoyMissions.length > 0) {
          setConvoyMissions(persisted.convoyMissions as ConvoyMission[]);
        }
        if (Array.isArray(persisted.budgetAllocations) && persisted.budgetAllocations.length > 0) {
          setBudgetAllocations(persisted.budgetAllocations as BudgetAllocation[]);
        }
        if (Array.isArray(persisted.gadisaSessions) && persisted.gadisaSessions.length > 0) {
          setGadisaSessions(persisted.gadisaSessions as GadisaCouncilSession[]);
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
      warehouseHubs,
      beneficiaries,
      distributions,
      rebalanceTransfers,
      staffAccounts,
      convoyMissions,
      budgetAllocations,
      gadisaSessions,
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
    warehouseHubs,
    beneficiaries,
    distributions,
    rebalanceTransfers,
    staffAccounts,
    convoyMissions,
    budgetAllocations,
    gadisaSessions,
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

  const bulkUpdateIncidentStatus = useCallback(
    (ids: string[], status: IncidentReport['status'], notes: string) => {
      if (ids.length === 0) return;
      const idSet = new Set(ids);
      const nowIso = new Date().toISOString();
      setIncidents((prev) =>
        prev.map((inc) =>
          idSet.has(inc.id) ? { ...inc, status, statusNotes: notes, updatedAt: nowIso } : inc
        )
      );
      ids.forEach((id) => void backendService.updateIncident(id, status, notes));
      logAction(
        'INCIDENT_BULK_TRIAGE',
        'Incident Management',
        `Batch updated ${ids.length} incident ticket(s) → "${status}"`,
        'SUCCESS'
      );
    },
    [logAction]
  );

  const dispatchConvoyMission = useCallback(
    (params: {
      incidentId?: string;
      incidentTicket?: string;
      fromHubId: string;
      clusterId: ClusterId;
      destinationWoreda: string;
      destinationKebele: string;
      vehiclePlate: string;
      driverName: string;
      driverPhone: string;
      waterTankers: number;
      grainQtl: number;
      medicalKits: number;
      shelterKits: number;
      assignedVolunteerIds?: string[];
      etaHours?: number;
    }): ConvoyMission => {
      const mission: ConvoyMission = {
        id: `cnv-${generateId()}`,
        convoyCode: `BG-CNV-2026-${Math.floor(100 + Math.random() * 899)}`,
        incidentId: params.incidentId,
        incidentTicket: params.incidentTicket,
        fromHubId: params.fromHubId,
        clusterId: params.clusterId,
        destinationWoreda: params.destinationWoreda,
        destinationKebele: params.destinationKebele,
        vehiclePlate: params.vehiclePlate.trim() || 'OR-3-81819',
        driverName: params.driverName.trim() || 'Cluster Relief Driver',
        driverPhone: params.driverPhone.trim() || '0911-818100',
        waterTankers: params.waterTankers,
        grainQtl: params.grainQtl,
        medicalKits: params.medicalKits,
        shelterKits: params.shelterKits,
        cargoSummary: `${params.grainQtl} Qtl Grain · ${params.waterTankers} Tankers · ${params.medicalKits} Med · ${params.shelterKits} Shelter`,
        assignedVolunteerIds: params.assignedVolunteerIds || [],
        checkpointStatus: 'loading_at_hub',
        etaHours: params.etaHours || 6,
        dispatchedBy: currentUser?.fullName || 'Command Center',
        dispatchedAt: new Date().toISOString(),
      };
      setConvoyMissions((prev) => [mission, ...prev]);

      if (params.assignedVolunteerIds && params.assignedVolunteerIds.length > 0 && params.incidentTicket) {
        const volSet = new Set(params.assignedVolunteerIds);
        setVolunteers((prev) =>
          prev.map((v) =>
            volSet.has(v.id) ? { ...v, status: 'deployed', assignedIncidentTicket: params.incidentTicket } : v
          )
        );
      }

      logAction(
        'CONVOY_MISSION_DISPATCHED',
        'Fleet & Convoy Ops',
        `${mission.convoyCode} (${mission.vehiclePlate}) dispatched from ${mission.fromHubId} → ${mission.destinationWoreda}/${mission.destinationKebele}`,
        'SUCCESS',
        mission.clusterId
      );
      return mission;
    },
    [currentUser, logAction]
  );

  const advanceConvoyCheckpoint = useCallback(
    (
      convoyId: string,
      nextStatus: ConvoyCheckpointStatus,
      podNotes?: string,
      resolveIncident?: boolean
    ) => {
      const target = convoyMissions.find((c) => c.id === convoyId);
      const nowIso = new Date().toISOString();
      setConvoyMissions((prev) =>
        prev.map((c) =>
          c.id === convoyId
            ? {
                ...c,
                checkpointStatus: nextStatus,
                podNotes: podNotes?.trim() || c.podNotes,
                deliveredAt: nextStatus === 'delivered' ? nowIso : c.deliveredAt,
              }
            : c
        )
      );

      if (nextStatus === 'delivered' && resolveIncident && target?.incidentTicket) {
        setIncidents((prev) =>
          prev.map((inc) =>
            inc.ticketNumber === target.incidentTicket
              ? {
                  ...inc,
                  status: 'resolved',
                  statusNotes: podNotes?.trim() || `POD confirmed via convoy ${target.convoyCode}`,
                  updatedAt: nowIso,
                }
              : inc
          )
        );
      }

      logAction(
        'CONVOY_CHECKPOINT_UPDATED',
        'Fleet & Convoy Ops',
        `${target?.convoyCode || convoyId} → ${nextStatus.replace('_', ' ')}${podNotes ? ` (${podNotes})` : ''}`,
        nextStatus === 'delivered' ? 'SUCCESS' : 'WARNING',
        target?.clusterId
      );
    },
    [convoyMissions, logAction]
  );

  const createBudgetAllocation = useCallback(
    (params: {
      clusterId: ClusterId;
      incidentTicket?: string;
      category: BudgetCategory;
      amountETB: number;
      purpose: string;
    }): { ok: boolean; error?: string; allocation?: BudgetAllocation } => {
      if (!Number.isFinite(params.amountETB) || params.amountETB < 1000) {
        return { ok: false, error: 'Minimum emergency budget allocation is ETB 1,000.' };
      }
      const paidClusterGumaata = monetaryDonations
        .filter((d) => d.clusterId === params.clusterId && d.status === 'settled')
        .reduce((s, d) => s + d.amountETB, 0);
      const committedCluster = budgetAllocations
        .filter((b) => b.clusterId === params.clusterId)
        .reduce((s, b) => s + b.amountETB, 0);

      // High-value releases (>= ETB 500,000) require Gaaddisa dual sign-off unless created directly by Gaaddisa/System Admin
      const requiresGadisa = params.amountETB >= 500000;
      const isDualAuthorized =
        currentUser?.role === 'super_admin' || currentUser?.role === 'gadisa_auditor';
      const status: BudgetAllocation['status'] =
        requiresGadisa && !isDualAuthorized ? 'pending_gadisa' : 'released';

      const allocation: BudgetAllocation = {
        id: `bdg-${generateId()}`,
        allocationCode: `BG-BDG-2026-${Math.floor(100 + Math.random() * 899)}`,
        clusterId: params.clusterId,
        incidentTicket: params.incidentTicket || undefined,
        category: params.category,
        amountETB: params.amountETB,
        purpose: params.purpose.trim() || 'Cluster emergency relief deployment',
        requestedBy: currentUser?.fullName || 'Cluster Command',
        gadisaCountersignedBy: status === 'released' ? currentUser?.fullName : undefined,
        status,
        createdAt: new Date().toISOString(),
        releasedAt: status === 'released' ? new Date().toISOString() : undefined,
      };
      setBudgetAllocations((prev) => [allocation, ...prev]);

      const remainingAfter = paidClusterGumaata - (committedCluster + params.amountETB);
      logAction(
        'CLUSTER_BUDGET_ALLOCATED',
        'Cluster Budget & Gumaata',
        `${allocation.allocationCode}: ETB ${params.amountETB.toLocaleString()} (${params.category}) in ${params.clusterId} [${status}] (Cluster net balance: ETB ${remainingAfter.toLocaleString()})`,
        status === 'pending_gadisa' ? 'WARNING' : 'SUCCESS',
        params.clusterId
      );
      return { ok: true, allocation };
    },
    [budgetAllocations, currentUser, logAction, monetaryDonations]
  );

  const approveBudgetAllocation = useCallback(
    (id: string, nextStatus: 'approved' | 'released'): { ok: boolean; error?: string } => {
      if (currentUser?.role !== 'super_admin' && currentUser?.role !== 'gadisa_auditor') {
        return { ok: false, error: 'Gaaddisa Auditor or System Administrator clearance required.' };
      }
      const target = budgetAllocations.find((b) => b.id === id);
      const nowIso = new Date().toISOString();
      setBudgetAllocations((prev) =>
        prev.map((b) =>
          b.id === id
            ? {
                ...b,
                status: nextStatus,
                gadisaCountersignedBy: currentUser?.fullName || 'Gaaddisa Auditor',
                releasedAt: nextStatus === 'released' ? nowIso : b.releasedAt,
              }
            : b
        )
      );
      logAction(
        'GADISA_BUDGET_COUNTERSIGNED',
        'Cluster Budget & Gumaata',
        `${target?.allocationCode || id} (ETB ${(target?.amountETB || 0).toLocaleString()}) → ${nextStatus.toUpperCase()}`,
        'SUCCESS',
        target?.clusterId
      );
      return { ok: true };
    },
    [budgetAllocations, currentUser, logAction]
  );

  const certifyGadisaSession = useCallback(
    (sessionId: string, auditNotes?: string) => {
      const target = gadisaSessions.find((s) => s.id === sessionId);
      const nowIso = new Date().toISOString();
      setGadisaSessions((prev) =>
        prev.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                status: 'completed',
                signedBy: currentUser?.fullName || 'Gaaddisa Oversight Council',
                signedAt: nowIso,
                auditNotes: auditNotes?.trim() || s.auditNotes,
              }
            : s
        )
      );
      logAction(
        'GADISA_QUARTERLY_SIGNOFF',
        'Gaaddisa Oversight Council',
        `Certified oversight for "${target?.title.en || sessionId}"`,
        'SUCCESS',
        target?.clusterId
      );
    },
    [currentUser, gadisaSessions, logAction]
  );

  const scheduleGadisaSession = useCallback(
    (params: {
      clusterId: ClusterId;
      level: GadisaCouncilSession['level'];
      titleEn: string;
      quarter: string;
      scheduledDate: string;
      chairperson: string;
      agendaFocus: string[];
      mobilizedETB: number;
    }) => {
      const newSession: GadisaCouncilSession = {
        id: `gad-${generateId()}`,
        level: params.level,
        clusterId: params.clusterId,
        title: {
          en: params.titleEn.trim(),
          om: params.titleEn.trim(),
          am: params.titleEn.trim(),
        },
        quarter: params.quarter,
        scheduledDate: params.scheduledDate,
        chairperson: params.chairperson.trim() || currentUser?.fullName || 'Gaaddisa Council Chair',
        agendaFocus: params.agendaFocus.length > 0 ? params.agendaFocus : ['Gumaata Audit', 'Mana Kuusaa Equity'],
        auditFinding: 'Scheduled via Command & Operations Oversight Console — awaiting quarterly review.',
        mobilizedETB: Math.max(0, params.mobilizedETB),
        status: 'upcoming',
      };
      setGadisaSessions((prev) => [newSession, ...prev]);
      logAction(
        'GADISA_SESSION_SCHEDULED',
        'Gaaddisa Oversight Council',
        `Scheduled ${params.quarter} ${params.level} Gaaddisa session (${params.titleEn})`,
        'SUCCESS',
        params.clusterId
      );
    },
    [currentUser, logAction]
  );

  const dispatchIncidentResources = useCallback(
    (id: string, plan: DispatchResourcesPlan, notes: string) => {
      const inc = incidents.find((i) => i.id === id);
      setIncidents((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                status: 'dispatched',
                statusNotes: notes,
                assignedHubId: plan.hubId,
                dispatchedGrainQtl: plan.grainQuintals,
                dispatchedWaterTankers: plan.waterTankers,
                dispatchedMedicalKits: plan.medicalKits,
                dispatchedShelterKits: plan.shelterKits,
                updatedAt: new Date().toISOString(),
              }
            : item
        )
      );

      setWarehouseHubs((prev) =>
        prev.map((hub) => {
          if (hub.id !== plan.hubId) return hub;
          const nextGrain = Math.max(0, hub.grainStockQtl - plan.grainQuintals);
          const nextMed = Math.max(0, hub.medicalKitsCount - plan.medicalKits);
          const nextShelter = Math.max(0, hub.shelterKitsCount - plan.shelterKits);
          const deductedTons = Math.round(plan.grainQuintals * 0.1 + (plan.medicalKits + plan.shelterKits) * 0.02);
          return {
            ...hub,
            grainStockQtl: nextGrain,
            medicalKitsCount: nextMed,
            shelterKitsCount: nextShelter,
            currentStockTons: Math.max(0, hub.currentStockTons - deductedTons),
            kebeleDistributionCount: hub.kebeleDistributionCount + 1,
          };
        })
      );

      if (inc) {
        dispatchConvoyMission({
          incidentId: inc.id,
          incidentTicket: inc.ticketNumber,
          fromHubId: plan.hubId,
          clusterId: inc.clusterId,
          destinationWoreda: inc.woreda,
          destinationKebele: inc.kebele,
          vehiclePlate: plan.vehiclePlate || `OR-3-${Math.floor(10000 + Math.random() * 89999)}`,
          driverName: plan.driverName || 'Cluster Rapid Convoy Lead',
          driverPhone: plan.driverPhone || '0911-818100',
          waterTankers: plan.waterTankers,
          grainQtl: plan.grainQuintals,
          medicalKits: plan.medicalKits,
          shelterKits: plan.shelterKits,
          assignedVolunteerIds: plan.assignedVolunteerIds,
          etaHours: plan.etaHours || 6,
        });
      }

      void backendService.updateIncident(id, 'dispatched', notes, {
        assignedHubId: plan.hubId,
        dispatchedGrainQtl: plan.grainQuintals,
        dispatchedWaterTankers: plan.waterTankers,
        dispatchedMedicalKits: plan.medicalKits,
        dispatchedShelterKits: plan.shelterKits,
      });

      logAction(
        'INCIDENT_RESOURCES_DISPATCHED',
        'Mana Kuusaa Dispatch',
        `Dispatched ${plan.grainQuintals} Qtl grain, ${plan.waterTankers} water tankers, ${plan.medicalKits} med kits & ${plan.shelterKits} shelter kits from ${plan.hubId} for ${inc?.ticketNumber || id}`,
        'SUCCESS',
        inc?.clusterId
      );
    },
    [dispatchConvoyMission, incidents, logAction]
  );

  const executeClusterRebalance = useCallback(
    (params: {
      fromHubId: string;
      toHubId: string;
      grainQtl: number;
      medicalKits: number;
      shelterKits: number;
      reason: string;
    }): { ok: boolean; error?: string } => {
      if (params.fromHubId === params.toHubId) {
        return { ok: false, error: 'Source and destination hubs must differ.' };
      }
      const fromHub = warehouseHubs.find((h) => h.id === params.fromHubId);
      const toHub = warehouseHubs.find((h) => h.id === params.toHubId);
      if (!fromHub || !toHub) {
        return { ok: false, error: 'Invalid warehouse hub selected.' };
      }
      if (params.grainQtl < 0 || params.medicalKits < 0 || params.shelterKits < 0) {
        return { ok: false, error: 'Transfer quantities must be positive.' };
      }
      if (params.grainQtl === 0 && params.medicalKits === 0 && params.shelterKits === 0) {
        return { ok: false, error: 'Specify at least one commodity to transfer.' };
      }
      if (
        params.grainQtl > fromHub.grainStockQtl ||
        params.medicalKits > fromHub.medicalKitsCount ||
        params.shelterKits > fromHub.shelterKitsCount
      ) {
        return { ok: false, error: `Insufficient reserve in ${fromHub.name.en} for this transfer.` };
      }

      const transferTons = Math.round(params.grainQtl * 0.1 + (params.medicalKits + params.shelterKits) * 0.02);
      setWarehouseHubs((prev) =>
        prev.map((h) => {
          if (h.id === fromHub.id) {
            return {
              ...h,
              grainStockQtl: h.grainStockQtl - params.grainQtl,
              medicalKitsCount: h.medicalKitsCount - params.medicalKits,
              shelterKitsCount: h.shelterKitsCount - params.shelterKits,
              currentStockTons: Math.max(0, h.currentStockTons - transferTons),
            };
          }
          if (h.id === toHub.id) {
            return {
              ...h,
              grainStockQtl: h.grainStockQtl + params.grainQtl,
              medicalKitsCount: h.medicalKitsCount + params.medicalKits,
              shelterKitsCount: h.shelterKitsCount + params.shelterKits,
              currentStockTons: Math.min(h.capacityTons, h.currentStockTons + transferTons),
            };
          }
          return h;
        })
      );

      const transfer: ClusterRebalanceTransfer = {
        id: `reb-${generateId()}`,
        transferCode: `BG-REB-2026-${Math.floor(100 + Math.random() * 899)}`,
        fromHubId: fromHub.id,
        toHubId: toHub.id,
        fromClusterId: fromHub.clusterId,
        toClusterId: toHub.clusterId,
        grainQtl: params.grainQtl,
        medicalKits: params.medicalKits,
        shelterKits: params.shelterKits,
        initiatedBy: currentUser?.fullName || 'Finfinnee Inter-Cluster Desk',
        reason: params.reason.trim() || 'Inter-cluster surplus-to-deficit reserve rebalance',
        status: 'dispatched',
        timestamp: new Date().toISOString(),
      };
      setRebalanceTransfers((prev) => [transfer, ...prev]);
      void backendService.persistRebalanceTransfer(transfer);
      logAction(
        'CLUSTER_STOCK_REBALANCED',
        'Inter-Cluster Logistics',
        `${transfer.transferCode}: Moved ${params.grainQtl.toLocaleString()} Qtl grain, ${params.medicalKits} med & ${params.shelterKits} shelter kits from ${fromHub.clusterId} → ${toHub.clusterId}`,
        'WARNING',
        toHub.clusterId
      );
      return { ok: true };
    },
    [currentUser, logAction, warehouseHubs]
  );

  const registerBeneficiary = useCallback(
    (household: BeneficiaryHousehold): { ok: boolean; error?: string } => {
      const duplicate = beneficiaries.find(
        (b) => b.idHash === household.idHash || b.householdCode === household.householdCode
      );
      if (duplicate) {
        return {
          ok: false,
          error: `Duplicate household ID detected (${duplicate.householdCode} in ${duplicate.woreda}).`,
        };
      }
      const actuallyOffline = isOfflineSimulated || (typeof navigator !== 'undefined' && !navigator.onLine);
      if (actuallyOffline) {
        saveOfflineBeneficiary(household);
        setOfflinePendingCount((c) => c + 1);
        logAction(
          'OFFLINE_BENEFICIARY_QUEUED',
          'Kebele Beneficiary Registry',
          `Queued household ${household.householdCode} (${household.kebele}) in IndexedDB`,
          'WARNING',
          household.clusterId
        );
        return { ok: true };
      }
      setBeneficiaries((prev) => [household, ...prev]);
      void backendService.persistBeneficiary(household);
      logAction(
        'BENEFICIARY_REGISTERED',
        'Kebele Beneficiary Registry',
        `Registered household ${household.householdCode} (size ${household.familySize}) in ${household.woreda} / ${household.kebele}`,
        'SUCCESS',
        household.clusterId
      );
      return { ok: true };
    },
    [beneficiaries, isOfflineSimulated, logAction]
  );

  const recordAidDistribution = useCallback(
    (record: AidDistributionRecord, allowOverride: boolean = false): { ok: boolean; error?: string } => {
      const fourteenDaysMs = 14 * 24 * 60 * 60 * 1000;
      const nowMs = Date.now();
      const recentSameAid = distributions.find(
        (d) =>
          d.householdId === record.householdId &&
          d.aidType === record.aidType &&
          nowMs - new Date(d.distributedAt).getTime() < fourteenDaysMs
      );
      if (recentSameAid && !allowOverride) {
        return {
          ok: false,
          error: `Duplicate-claim guard: ${record.householdCode} already received ${record.aidType.replace('_', ' ')} on ${new Date(
            recentSameAid.distributedAt
          ).toLocaleDateString()} (${recentSameAid.receiptCode}). Enable supervisor override if emergency double-ration is authorized.`,
        };
      }

      const actuallyOffline = isOfflineSimulated || (typeof navigator !== 'undefined' && !navigator.onLine);
      if (actuallyOffline) {
        saveOfflineDistribution(record);
        setOfflinePendingCount((c) => c + 1);
        logAction(
          'OFFLINE_DISTRIBUTION_QUEUED',
          'Last-Mile Aid Ledger',
          `Queued distribution ${record.receiptCode} for ${record.householdCode} in IndexedDB`,
          'WARNING',
          record.clusterId
        );
        return { ok: true };
      }

      setDistributions((prev) => [record, ...prev]);
      setBeneficiaries((prev) =>
        prev.map((b) =>
          b.id === record.householdId
            ? { ...b, lastAidReceivedAt: record.distributedAt, status: 'stabilized' }
            : b
        )
      );

      // Update stateful hub reserves
      setWarehouseHubs((prev) =>
        prev.map((hub) => {
          if (hub.id !== record.hubId) return hub;
          const deductedQtl = record.aidType === 'grain' && record.grainKg ? Math.round(record.grainKg / 100) : 0;
          const deductedMed = record.aidType === 'medical_cmam' ? record.kitsCount || 1 : 0;
          const deductedShelter = record.aidType === 'shelter_nfi' ? record.kitsCount || 1 : 0;
          return {
            ...hub,
            grainStockQtl: Math.max(0, hub.grainStockQtl - deductedQtl),
            medicalKitsCount: Math.max(0, hub.medicalKitsCount - deductedMed),
            shelterKitsCount: Math.max(0, hub.shelterKitsCount - deductedShelter),
            kebeleDistributionCount: hub.kebeleDistributionCount + 1,
          };
        })
      );

      void backendService.persistDistribution(record);
      logAction(
        'AID_DISTRIBUTED_TO_HOUSEHOLD',
        'Last-Mile Aid Ledger',
        `${record.receiptCode}: ${record.quantityDisplay} delivered to ${record.headOfHousehold} (${record.householdCode}, ${record.kebele})`,
        'SUCCESS',
        record.clusterId
      );
      return { ok: true };
    },
    [distributions, isOfflineSimulated, logAction]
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
    const target = inKindManifests.find((m) => m.id === id);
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

    if (target && status === 'verified_ingested' && target.status !== 'verified_ingested') {
      const addedTons = Math.max(1, Math.round(target.estimatedWeightKg / 1000));
      const addedQtl = target.propertyType === 'grain' ? Math.max(1, Math.round(target.estimatedWeightKg / 100)) : 0;
      const addedLivestock = target.propertyType === 'livestock' ? Math.max(1, parseInt(target.quantityUnits, 10) || 10) : 0;
      const addedMed = target.propertyType === 'medical_nutrition' ? Math.max(1, parseInt(target.quantityUnits, 10) || 20) : 0;
      const addedShelter =
        target.propertyType === 'building_equipment' || target.propertyType === 'water_storage'
          ? Math.max(1, parseInt(target.quantityUnits, 10) || 10)
          : 0;

      setWarehouseHubs((prev) =>
        prev.map((hub) =>
          hub.id === target.allocatedWarehouseId
            ? {
                ...hub,
                currentStockTons: Math.min(hub.capacityTons, hub.currentStockTons + addedTons),
                grainStockQtl: hub.grainStockQtl + addedQtl,
                livestockHoldingHead: hub.livestockHoldingHead + addedLivestock,
                medicalKitsCount: hub.medicalKitsCount + addedMed,
                shelterKitsCount: hub.shelterKitsCount + addedShelter,
              }
            : hub
        )
      );
    } else if (target && status === 'distributed' && target.status !== 'distributed') {
      const removedTons = Math.max(1, Math.round(target.estimatedWeightKg / 1000));
      const removedQtl = target.propertyType === 'grain' ? Math.max(1, Math.round(target.estimatedWeightKg / 100)) : 0;
      setWarehouseHubs((prev) =>
        prev.map((hub) =>
          hub.id === target.allocatedWarehouseId
            ? {
                ...hub,
                currentStockTons: Math.max(0, hub.currentStockTons - removedTons),
                grainStockQtl: Math.max(0, hub.grainStockQtl - removedQtl),
                kebeleDistributionCount: hub.kebeleDistributionCount + 1,
              }
            : hub
        )
      );
    }

    logAction(
      'MANIFEST_UPDATE',
      'Mana Kuusaa Pipeline',
      `Manifest ${target?.trackingCode || id} status changed to ${status} by ${officerName}`,
      'SUCCESS',
      target?.clusterId
    );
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

  const assignVolunteerToIncident = (volunteerId: string, ticketNumber: string) => {
    const cleanTicket = ticketNumber.trim();
    const vol = volunteers.find((v) => v.id === volunteerId);
    setVolunteers((prev) =>
      prev.map((v) =>
        v.id === volunteerId
          ? {
              ...v,
              status: cleanTicket ? 'deployed' : v.status,
              assignedIncidentTicket: cleanTicket || undefined,
            }
          : v
      )
    );
    logAction(
      'VOLUNTEER_ASSIGNED_TO_INCIDENT',
      'Volunteer Network',
      cleanTicket
        ? `Assigned ${vol?.fullName || volunteerId} to incident ${cleanTicket}`
        : `Cleared incident assignment for ${vol?.fullName || volunteerId}`,
      'SUCCESS',
      vol?.clusterId
    );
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
    const [queuedIncidents, queuedManifests, queuedVolunteers, queuedBeneficiaries, queuedDistributions] =
      await Promise.all([
        getOfflineIncidentsAsync(),
        getOfflineManifestsAsync(),
        getOfflineVolunteersAsync(),
        getOfflineBeneficiariesAsync(),
        getOfflineDistributionsAsync(),
      ]);
    const total =
      queuedIncidents.length +
      queuedManifests.length +
      queuedVolunteers.length +
      queuedBeneficiaries.length +
      queuedDistributions.length;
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
    if (queuedBeneficiaries.length > 0) {
      const synced = queuedBeneficiaries.map((b) => ({ ...b, syncedFromOffline: true }));
      setBeneficiaries((prev) => [...synced, ...prev]);
      synced.forEach((b) => void backendService.persistBeneficiary(b));
      clearOfflineBeneficiaries();
    }
    if (queuedDistributions.length > 0) {
      const synced = queuedDistributions.map((d) => ({ ...d, syncedFromOffline: true }));
      setDistributions((prev) => [...synced, ...prev]);
      synced.forEach((d) => void backendService.persistDistribution(d));
      clearOfflineDistributions();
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
    clearOfflineBeneficiaries();
    clearOfflineDistributions();
    setIncidents(SEED_INCIDENTS);
    setWarehouseHubs(INITIAL_WAREHOUSE_HUBS);
    setBeneficiaries(SEED_BENEFICIARIES);
    setDistributions(SEED_DISTRIBUTIONS);
    setRebalanceTransfers(SEED_REBALANCES);
    setStaffAccounts(SEED_STAFF_ACCOUNTS);
    setConvoyMissions(SEED_CONVOYS);
    setBudgetAllocations(SEED_BUDGET_ALLOCATIONS);
    setGadisaSessions(GADISA_COUNCIL_SESSIONS);
    setMonetaryDonations(SEED_DONATIONS);
    setInKindManifests(SEED_MANIFESTS);
    setVolunteers(SEED_VOLUNTEERS);
    setEarlyWarningAlerts(SEED_EARLY_WARNINGS);
    setAuditLog(SEED_AUDIT);
    setTickerActive(true);
    setTickerMessage('');
    setOfflinePendingCount(0);
  }, []);

  const addStaffUser = useCallback(
    (input: {
      username: string;
      fullName: string;
      role: RBACRole;
      assignedClusterId: ClusterId;
      assignedWoreda?: string;
      badgeId?: string;
      passphrase: string;
    }): { ok: boolean; error?: string; user?: StaffAccount } => {
      if (currentUser?.role !== 'super_admin') {
        return { ok: false, error: 'Only System Administrator can create staff accounts.' };
      }
      const cleanUsername = input.username.trim().toLowerCase().replace(/\s+/g, '.');
      const cleanName = input.fullName.trim();
      if (!cleanUsername || !cleanName || input.passphrase.length < 4) {
        return { ok: false, error: 'Username, full name, and passphrase (min 4 chars) are required.' };
      }
      if (staffAccounts.some((a) => a.username.toLowerCase() === cleanUsername)) {
        return { ok: false, error: `Username "${cleanUsername}" already exists.` };
      }
      const badge =
        input.badgeId?.trim().toUpperCase() ||
        `BG-2026-${input.role.slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`;
      if (staffAccounts.some((a) => a.badgeId.toUpperCase() === badge)) {
        return { ok: false, error: `Badge ID "${badge}" is already assigned.` };
      }

      const newUser: StaffAccount = {
        id: `usr-${generateId()}`,
        username: cleanUsername,
        fullName: cleanName,
        role: input.role,
        assignedClusterId: input.assignedClusterId,
        assignedWoreda: input.assignedWoreda?.trim() || undefined,
        badgeId: badge,
        passphraseHash: hashPassphraseSync(input.passphrase),
        isActive: true,
        createdAt: new Date().toISOString(),
        createdBy: currentUser.username,
      };
      setStaffAccounts((prev) => [newUser, ...prev]);
      logAction(
        'STAFF_USER_ADDED',
        'System Administration',
        `System Admin created user "${newUser.username}" (${newUser.fullName}) as ${newUser.role} [${newUser.assignedClusterId}]`,
        'SUCCESS',
        newUser.assignedClusterId
      );
      return { ok: true, user: newUser };
    },
    [currentUser, logAction, staffAccounts]
  );

  const updateStaffUser = useCallback(
    (
      id: string,
      updates: {
        fullName?: string;
        role?: RBACRole;
        assignedClusterId?: ClusterId;
        assignedWoreda?: string;
        isActive?: boolean;
        passphrase?: string;
      }
    ): { ok: boolean; error?: string } => {
      if (currentUser?.role !== 'super_admin') {
        return { ok: false, error: 'Only System Administrator can modify staff accounts.' };
      }
      const target = staffAccounts.find((a) => a.id === id);
      if (!target) return { ok: false, error: 'Staff account not found.' };

      const activeAdminsAfter = staffAccounts.filter((a) => {
        const nextRole = a.id === id && updates.role ? updates.role : a.role;
        const nextActive = a.id === id && typeof updates.isActive === 'boolean' ? updates.isActive : a.isActive;
        return nextRole === 'super_admin' && nextActive;
      });
      if (activeAdminsAfter.length === 0) {
        return { ok: false, error: 'Cannot remove or suspend the last active System Administrator.' };
      }

      setStaffAccounts((prev) =>
        prev.map((a) =>
          a.id === id
            ? {
                ...a,
                fullName: updates.fullName?.trim() || a.fullName,
                role: updates.role || a.role,
                assignedClusterId: updates.assignedClusterId || a.assignedClusterId,
                assignedWoreda:
                  updates.assignedWoreda !== undefined ? updates.assignedWoreda.trim() || undefined : a.assignedWoreda,
                isActive: typeof updates.isActive === 'boolean' ? updates.isActive : a.isActive,
                passphraseHash:
                  updates.passphrase && updates.passphrase.length >= 4
                    ? hashPassphraseSync(updates.passphrase)
                    : a.passphraseHash,
              }
            : a
        )
      );

      logAction(
        'STAFF_USER_UPDATED',
        'System Administration',
        `System Admin updated "${target.username}" (${updates.role || target.role}, active=${
          typeof updates.isActive === 'boolean' ? updates.isActive : target.isActive
        }${updates.passphrase ? ', passphrase reset' : ''})`,
        'WARNING',
        updates.assignedClusterId || target.assignedClusterId
      );
      return { ok: true };
    },
    [currentUser, logAction, staffAccounts]
  );

  const removeStaffUser = useCallback(
    (id: string): { ok: boolean; error?: string } => {
      if (currentUser?.role !== 'super_admin') {
        return { ok: false, error: 'Only System Administrator can remove users.' };
      }
      const target = staffAccounts.find((a) => a.id === id);
      if (!target) return { ok: false, error: 'Staff account not found.' };
      if (target.isProtectedRoot || target.username.toLowerCase() === currentUser.username.toLowerCase()) {
        return { ok: false, error: 'Cannot remove the protected root or currently active System Administrator account.' };
      }
      const remainingAdmins = staffAccounts.filter(
        (a) => a.id !== id && a.role === 'super_admin' && a.isActive
      );
      if (target.role === 'super_admin' && remainingAdmins.length === 0) {
        return { ok: false, error: 'At least one active System Administrator must remain.' };
      }

      setStaffAccounts((prev) => prev.filter((a) => a.id !== id));
      logAction(
        'STAFF_USER_REMOVED',
        'System Administration',
        `System Admin removed user "${target.username}" (${target.fullName}, ${target.role})`,
        'CRITICAL',
        target.assignedClusterId
      );
      return { ok: true };
    },
    [currentUser, logAction, staffAccounts]
  );

  const login = (
    username: string,
    role: RBACRole = 'super_admin',
    clusterId?: ClusterId,
    customFullName?: string
  ) => {
    const matched = staffAccounts.find((a) => a.username.toLowerCase() === username.trim().toLowerCase());
    const roleNames: Record<RBACRole, string> = {
      super_admin: 'Caaltuu Gammachiis (System Administrator)',
      cluster_vp: 'Cluster Chief Administrator (Deputy President)',
      gadisa_auditor: 'Gaaddisa Oversight Council Auditor',
      zonal_manager: 'Sub-Center / Legacy Zone Desk',
      woreda_operator: 'Aanaa & Kebele Field Node',
    };
    const user: RBACUser = {
      id: matched?.id || `usr-${Date.now()}`,
      username,
      fullName: customFullName?.trim()
        ? customFullName.trim()
        : matched?.fullName || roleNames[role],
      role,
      assignedClusterId: clusterId || matched?.assignedClusterId || 'central_oromia',
      assignedWoreda: matched?.assignedWoreda,
      badgeId: matched?.badgeId || `BG-2026-${role.slice(0, 3).toUpperCase()}`,
    };
    setCurrentUser(user);
    if (matched) {
      const nowIso = new Date().toISOString();
      setStaffAccounts((prev) => prev.map((a) => (a.id === matched.id ? { ...a, lastLoginAt: nowIso } : a)));
    }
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
        staffAccounts,
        addStaffUser,
        updateStaffUser,
        removeStaffUser,
        login,
        logout,
        incidents,
        addIncident,
        updateIncidentStatus,
        bulkUpdateIncidentStatus,
        dispatchIncidentResources,
        convoyMissions,
        dispatchConvoyMission,
        advanceConvoyCheckpoint,
        budgetAllocations,
        createBudgetAllocation,
        approveBudgetAllocation,
        gadisaSessions,
        certifyGadisaSession,
        scheduleGadisaSession,
        warehouseHubs,
        rebalanceTransfers,
        executeClusterRebalance,
        beneficiaries,
        distributions,
        registerBeneficiary,
        recordAidDistribution,
        monetaryDonations,
        addMonetaryDonation,
        confirmMonetaryDonation,
        inKindManifests,
        addInKindManifest,
        updateManifestStatus,
        volunteers,
        addVolunteer,
        updateVolunteerStatus,
        assignVolunteerToIncident,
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
        verifyModalOpen,
        verifyInitialCode,
        openVerifyPortal,
        closeVerifyPortal,
        deepLinkTicket,
        setDeepLinkTicket,
        aiAssistantOpen,
        aiInitialPrompt,
        openAIAssistant,
        closeAIAssistant,
        clearAiInitialPrompt,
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
