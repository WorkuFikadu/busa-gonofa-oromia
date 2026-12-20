export type Language = 'om' | 'en' | 'am';

export type AlertSeverity = 'normal' | 'watch' | 'severe' | 'critical';

export type ClusterId =
  | 'central_oromia'
  | 'southwest_oromia'
  | 'west_oromia'
  | 'east_oromia'
  | 'southeast_oromia'
  | 'south_oromia';

export type DisasterCategory =
  | 'drought'
  | 'flood'
  | 'landslide'
  | 'fire'
  | 'displacement'
  | 'crop_pest'
  | 'livestock_disease'
  | 'other';

export interface LocalizedText {
  om: string;
  en: string;
  am: string;
}

export interface AdminCluster {
  id: ClusterId;
  code: string;
  name: LocalizedText;
  shortName: LocalizedText;
  chiefRank: LocalizedText;
  chiefAdministrator: string;
  deputies: {
    development: string;
    peaceAndJustice: string;
  };
  primaryHubs: string[];
  subCenters: string[];
  constituentLegacyZones: string[];
  sectorGroupings: LocalizedText[];
  woredasCount: number;
  cityAdminsCount: number;
  kebelesCount: number;
  riskLevel: AlertSeverity;
  populationAtRisk: number;
  activeDispatches: number;
  grainReserveQtl: number;
  mechanizedHectares: number;
  gadisaNextSession: string;
  coordinates: {
    lat: number;
    lng: number;
    x: number;
    y: number;
  };
  color: string;
  accentBg: string;
  summary: LocalizedText;
}

export interface ZoneData {
  id: string;
  legacy_zone_id: string;
  clusterId: ClusterId;
  name: LocalizedText;
  region: 'Central' | 'Southwest' | 'West' | 'East' | 'Southeast' | 'South' | 'North';
  capital: string;
  riskLevel: AlertSeverity;
  primaryRisk: DisasterCategory;
  populationAtRisk: number;
  activeDispatches: number;
  reliefStockPercent: number;
  lastUpdated: string;
  summary: LocalizedText;
  coordinates: {
    x: number; // percentage (0-100)
    y: number; // percentage (0-100)
  };
  woredasAtRisk: string[];
}

export type AssetCategory =
  | 'water_pipeline'
  | 'storage_grain'
  | 'livestock_clinic'
  | 'idp_shelter'
  | 'food_complex';

export interface InfrastructureProject {
  id: string;
  name: LocalizedText;
  clusterId: ClusterId;
  legacy_zone_id: string;
  zoneId: string;
  zoneName: string;
  category: AssetCategory;
  budgetETB: number;
  completionPercentage: number;
  beneficiariesCount: number;
  contractor: string;
  status: 'planning' | 'under_construction' | 'commissioned' | 'operational';
  coordinates: { x: number; y: number };
  imageUrl: string;
  lastInspectionDate: string;
  description: LocalizedText;
}

export type PropertyType =
  | 'livestock'
  | 'grain'
  | 'building_equipment'
  | 'medical_nutrition'
  | 'water_storage';

export interface InKindDonationManifest {
  id: string;
  trackingCode: string;
  donorName: string;
  donorPhone: string;
  clusterId: ClusterId;
  legacy_zone_id: string;
  originZone: string;
  originWoreda: string;
  originKebele?: string;
  propertyType: PropertyType;
  itemDescription: string;
  quantityUnits: string;
  estimatedWeightKg: number;
  qaCheckGrade?: 'Grade A' | 'Grade B' | 'Moisture Check';
  expiryMetric?: string;
  allocatedWarehouseId: string;
  allocatedWarehouseName: string;
  status: 'pledged' | 'in_transit' | 'verified_ingested' | 'distributed';
  pledgeDate: string;
  ingestionDate?: string;
  verifiedByOfficer?: string;
  qrPayload: string;
  syncedFromOffline?: boolean;
}

export interface MonetaryDonation {
  id: string;
  transactionHash: string;
  donorName: string;
  donorContact: string;
  amountETB: number;
  amountUSD?: number;
  currency?: 'ETB' | 'USD' | 'EUR' | 'GBP';
  targetAccount?: string;
  externalReference?: string;
  slipFileName?: string;
  slipPreviewUrl?: string;
  verifiedByGateway?: boolean;
  adminConfirmationStatus?: 'pending_confirmation' | 'confirmed_paid' | 'not_paid';
  confirmedBy?: string;
  confirmedAt?: string;
  confirmationNote?: string;
  paymentGateway:
    | 'telebirr'
    | 'cbe_birr'
    | 'cooppay'
    | 'awash_birr'
    | 'sinqee'
    | 'chapa'
    | 'card_visa'
    | 'card_mastercard'
    | 'paypal'
    | 'international_wire';
  clusterId: ClusterId;
  membershipTier?: 'gaammee_youth' | 'citizen' | 'institution' | 'diaspora';
  campaignId: string;
  campaignTitle: string;
  isAnonymous: boolean;
  status: 'settled' | 'pending' | 'failed';
  timestamp: string;
  cryptographicQRHash: string;
  smsReceiptCode?: string;
}

export interface WarehouseHub {
  id: string;
  name: LocalizedText;
  location: string;
  clusterId: ClusterId;
  legacy_zone_id: string;
  zoneId: string;
  subCenters: string[];
  capacityTons: number;
  currentStockTons: number;
  grainStockQtl: number;
  livestockHoldingHead: number;
  medicalKitsCount: number;
  shelterKitsCount: number;
  qaGrade: 'Grade A' | 'Grade B';
  kebeleDistributionCount: number;
  chiefCoordinator: string;
  contactPhone: string;
  coordinates: { x: number; y: number };
}

export interface Vacancy {
  id: string;
  title: LocalizedText;
  department: string;
  clusterId: ClusterId;
  zone: string;
  dutyStation: string;
  employmentType: 'Full-Time' | 'Contract' | 'Emergency Rapid Response';
  positionsOpen: number;
  deadline: string;
  requirements: string[];
  description: LocalizedText;
}

export interface ClearinghouseDocument {
  id: string;
  title: LocalizedText;
  documentNumber: string;
  category: 'proclamation' | 'regulation' | 'sitrep' | 'risk_assessment' | 'press_release';
  publishDate: string;
  author: string;
  fileSize: string;
  summary: LocalizedText;
  downloadUrl: string;
  isOfficialGazette?: boolean;
}

export type RBACRole =
  | 'super_admin'
  | 'cluster_vp'
  | 'gadisa_auditor'
  | 'zonal_manager'
  | 'woreda_operator';

export interface RBACUser {
  id: string;
  username: string;
  fullName: string;
  role: RBACRole;
  assignedClusterId?: ClusterId;
  assignedZoneId?: string;
  assignedWoreda?: string;
  assignedKebele?: string;
  badgeId: string;
}

export interface StaffAccount {
  id: string;
  username: string;
  fullName: string;
  role: RBACRole;
  assignedClusterId: ClusterId;
  assignedWoreda?: string;
  badgeId: string;
  passphraseHash: string;
  isActive: boolean;
  isProtectedRoot?: boolean;
  createdAt: string;
  createdBy: string;
  lastLoginAt?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: RBACRole;
  clusterId?: ClusterId;
  action: string;
  targetModule: string;
  details: string;
  ipAddress: string;
  status: 'SUCCESS' | 'WARNING' | 'CRITICAL';
}

export type IncidentStatus = 'pending' | 'verified' | 'dispatched' | 'resolved';

export interface IncidentReport {
  id: string;
  ticketNumber: string;
  category: DisasterCategory;
  severity: 'low' | 'medium' | 'high' | 'critical';
  clusterId: ClusterId;
  legacy_zone_id: string;
  zoneId: string;
  woreda: string;
  kebele: string;
  gare?: string;
  specificLocation: string;
  affectedPeopleEstimated: number;
  description: string;
  reporterName: string;
  reporterPhone: string;
  reporterRole: 'citizen' | 'local_leader' | 'gadisa_member' | 'volunteer' | 'ngo_partner';
  status: IncidentStatus;
  statusNotes?: string;
  createdAt: string;
  updatedAt: string;
  photoUrl?: string;
  coordinates?: { lat: number; lng: number };
  assignedHubId?: string;
  dispatchedGrainQtl?: number;
  dispatchedWaterTankers?: number;
  dispatchedMedicalKits?: number;
  dispatchedShelterKits?: number;
  urgentNeeds: string[];
  syncedFromOffline?: boolean;
}

export interface VolunteerHourEntry {
  id: string;
  date: string;
  activity: string;
  hours: number;
  clusterId: ClusterId;
  woreda: string;
  verifiedBy: string;
}

export interface Volunteer {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  clusterId: ClusterId;
  legacy_zone_id: string;
  zoneId: string;
  woreda?: string;
  kebele?: string;
  ageGradeTier: 'gaammee_youth' | 'citizen_corps' | 'specialist' | 'diaspora_expert';
  skills: string[];
  availability: 'full_time' | 'part_time' | 'emergency_only';
  status: 'pending' | 'approved' | 'deployed';
  hoursLogged: number;
  certificateCode: string;
  registrationDate: string;
  assignedIncidentTicket?: string;
  hoursHistory?: VolunteerHourEntry[];
}

export interface GadisaCouncilSession {
  id: string;
  level: 'Regional' | 'Cluster' | 'City Admin' | 'Aanaa';
  clusterId: ClusterId;
  title: LocalizedText;
  quarter: string;
  scheduledDate: string;
  chairperson: string;
  agendaFocus: string[];
  auditFinding: string;
  mobilizedETB: number;
  status: 'completed' | 'upcoming' | 'auditing';
  signedBy?: string;
  signedAt?: string;
  auditNotes?: string;
}

export interface MechanizedAgroHub {
  id: string;
  name: LocalizedText;
  clusterId: ClusterId;
  location: string;
  cropOrProduct: LocalizedText;
  hectaresCultivated: number;
  harvestYieldQtl: number;
  status: 'harvesting' | 'processing' | 'reserve_stocked';
  image: string;
  description: LocalizedText;
}

export interface EarlyWarningDispatchAlert {
  id: string;
  clusterId: ClusterId;
  targetAanaalee: string[];
  hazardType: DisasterCategory;
  severity: AlertSeverity;
  channel: 'Push + SMS' | 'USSD *8181# + SMS' | 'Radio + Siren';
  message: LocalizedText;
  timestamp: string;
  recipientsReached: number;
}

export type VulnerabilityFlag =
  | 'pregnant_lactating'
  | 'elderly'
  | 'child_headed'
  | 'idp_displaced'
  | 'pastoralist_loss'
  | 'disability';

export interface BeneficiaryHousehold {
  id: string;
  householdCode: string;
  headOfHousehold: string;
  idNumberMasked: string;
  idHash: string;
  clusterId: ClusterId;
  legacy_zone_id: string;
  woreda: string;
  kebele: string;
  gare: string;
  familySize: number;
  vulnerabilityFlags: VulnerabilityFlag[];
  phoneMasked?: string;
  registeredAt: string;
  lastAidReceivedAt?: string;
  status: 'verified' | 'priority' | 'stabilized';
  syncedFromOffline?: boolean;
}

export type AidDistributionType =
  | 'grain'
  | 'water'
  | 'cash_gumaata'
  | 'shelter_nfi'
  | 'medical_cmam';

export interface AidDistributionRecord {
  id: string;
  receiptCode: string;
  householdId: string;
  householdCode: string;
  headOfHousehold: string;
  clusterId: ClusterId;
  legacy_zone_id: string;
  woreda: string;
  kebele: string;
  hubId: string;
  aidType: AidDistributionType;
  quantityDisplay: string;
  grainKg?: number;
  cashETB?: number;
  kitsCount?: number;
  distributedBy: string;
  incidentTicket?: string;
  distributedAt: string;
  qrPayload: string;
  syncedFromOffline?: boolean;
}

export interface ClusterRebalanceTransfer {
  id: string;
  transferCode: string;
  fromHubId: string;
  toHubId: string;
  fromClusterId: ClusterId;
  toClusterId: ClusterId;
  grainQtl: number;
  medicalKits: number;
  shelterKits: number;
  initiatedBy: string;
  reason: string;
  status: 'dispatched' | 'received';
  timestamp: string;
}

export interface WeatherTelemetrySnapshot {
  clusterId: ClusterId;
  hubName: string;
  lat: number;
  lng: number;
  tempMaxC: number;
  rain24hMm: number;
  rain7dMm: number;
  soilMoisturePct: number;
  windKmh: number;
  floodRisk: 'normal' | 'watch' | 'severe';
  droughtStress: 'normal' | 'watch' | 'severe';
  advisoryEn: string;
  advisoryOm: string;
  fetchedAt: string;
  source: 'open-meteo-live' | 'cached-offline';
}

export type ConvoyCheckpointStatus =
  | 'loading_at_hub'
  | 'in_transit'
  | 'kebele_checkpoint'
  | 'delivered';

export interface ConvoyMission {
  id: string;
  convoyCode: string;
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
  cargoSummary: string;
  assignedVolunteerIds: string[];
  checkpointStatus: ConvoyCheckpointStatus;
  etaHours: number;
  podNotes?: string;
  dispatchedBy: string;
  dispatchedAt: string;
  deliveredAt?: string;
}

export type BudgetCategory =
  | 'water_trucking'
  | 'food_procurement'
  | 'cash_grants'
  | 'medical_cmam'
  | 'shelter_idp'
  | 'fuel_convoy';

export interface BudgetAllocation {
  id: string;
  allocationCode: string;
  clusterId: ClusterId;
  incidentTicket?: string;
  category: BudgetCategory;
  amountETB: number;
  purpose: string;
  requestedBy: string;
  gadisaCountersignedBy?: string;
  status: 'pending_gadisa' | 'approved' | 'released';
  createdAt: string;
  releasedAt?: string;
}
