import {
  AidDistributionRecord,
  AuditLogEntry,
  BeneficiaryHousehold,
  BudgetAllocation,
  ClusterId,
  ClusterRebalanceTransfer,
  ConvoyMission,
  EarlyWarningDispatchAlert,
  GadisaCouncilSession,
  IncidentReport,
  InKindDonationManifest,
  Language,
  MonetaryDonation,
  Volunteer,
  WarehouseHub,
  ZoneData,
} from '../types';
import {
  clustersData,
  FOUR_SECTOR_GROUPINGS,
  getClusterById,
  MECHANIZED_AGRO_HUBS,
} from '../data/clustersData';
import { zonesData } from '../data/zonesData';
import { infrastructureProjects } from '../data/infrastructureProjects';
import { documentsData } from '../data/documentsData';
import { vacanciesData } from '../data/vacanciesData';

export interface AIGuideAction {
  label: string;
  type: 'navigate' | 'open-verify' | 'track-ticket';
  target: string; // tab id or verification code
}

export interface BusaAIResponse {
  reply: string;
  detectedLanguage: Language;
  source: 'vercel-ai-gateway' | 'busa-trained-kb';
  actions: AIGuideAction[];
  followUps: string[];
}

export interface LivePortalSnapshot {
  incidents: IncidentReport[];
  monetaryDonations: MonetaryDonation[];
  warehouseHubs: WarehouseHub[];
  convoyMissions: ConvoyMission[];
  budgetAllocations: BudgetAllocation[];
  beneficiaries: BeneficiaryHousehold[];
  volunteers: Volunteer[];
  gadisaSessions: GadisaCouncilSession[];
  auditLog: AuditLogEntry[];
  tickerActive: boolean;
  tickerMessage: string;
  inKindManifests?: InKindDonationManifest[];
  distributions?: AidDistributionRecord[];
  earlyWarningAlerts?: EarlyWarningDispatchAlert[];
  rebalanceTransfers?: ClusterRebalanceTransfer[];
}

export interface AIChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

const STRONG_OM_TOKENS = new Set([
  'maali',
  'maaliif',
  'maal',
  'akkamitti',
  'eessa',
  'eessatti',
  'yoom',
  'meeqa',
  'kam',
  'kami',
  'ibsi',
  'himi',
  'naaf',
  'natti',
  'siif',
  'fi',
  'ykn',
  'irraa',
  'keessatti',
  'keessa',
  'irratti',
  'waliin',
  'amma',
  'ammaa',
  'bara',
  'dha',
  'ergina',
  'ergaa',
  'gabaasna',
  'gabaasi',
  'gabaasuu',
  'fayyadamna',
  'argachuu',
  'godhi',
  'ilaali',
  'bani',
  'jedha',
  'jedhu',
  'fakkaata',
  'jiru',
  'jira',
  'qaba',
  'qabu',
  'ta',
  'tae',
  'kaffaltiin',
  'kaffaltii',
  'gargaarsa',
  'gargaarsi',
  'deeggarsa',
  'deeggarsi',
  'birmannaa',
  'kilaastara',
  'kilaastaraa',
  'kilaastaroota',
  'kilaastaroonni',
  'aanaa',
  'aanaalee',
  'ganda',
  'gandoota',
  'gandaa',
  'hongee',
  'hongeen',
  'lolaa',
  'midhaan',
  'midhaanii',
  'bishaan',
  'bishaanii',
  'kuusaa',
  'warshaa',
  'qonna',
  'makaanaayizdii',
  'tola',
  'ooltummaa',
  'ooltota',
  'odiitii',
  'fayyadamtoota',
  'caasaa',
  'seera',
  'dambii',
  'dambiin',
  'labsii',
  'labsiin',
  'mirkaneessi',
  'mirkaneessaa',
  'nagahee',
  'qooda',
  'maatii',
  'galmee',
  'akeekkachiisa',
  'akeekkachiisni',
  'duudhaa',
  'aadaa',
  'faajjii',
  'gurraacha',
  'diimaa',
  'adii',
  'eebba',
  'mammaaksa',
  'qamadii',
  'beeyladaa',
  'loon',
  'loonii',
  'kurmaana',
  'waggaa',
  'maallaqaa',
  'herrega',
  'baankii',
  'hojjii',
  'hojii',
  'carraa',
  'buqqaatota',
  'uummata',
  'uummataan',
  'uummataaf',
  'dhaabuu',
  'gargaaramtummaa',
  'oomishtummaa',
  'qindeessuu',
  'hooggana',
  'boote',
  'bobbaa',
  'konvooyii',
  'konvooyiin',
  'pirojektii',
  'sagantaa',
  'sagantaalee',
  'waajjira',
  'bilbilaa',
  'sarara',
  'dacha',
  'dachaa',
  'sadarkaa',
  'umrii',
  'agarsiisi',
  'ramadamu',
  'hojjeta',
  'hojjetu',
  'gumaachina',
  'gumaachu',
  'gumaachi',
  'hundi',
  'guddaa',
  'kamtu',
  'eegaa',
  'booda',
  'maaltu',
  'jijjiirraa',
  'gidduu',
  'kennama',
  'dhorka',
  'banaa',
  'dhugooma',
  'gitoota',
  'gita',
]);

const STRONG_OM_STEMS = [
  'akkamitti',
  'natti himi',
  'naaf ibsi',
  'naaf himi',
  'kilaastar',
  'aanaalee',
  'gandoota',
  'mirkaneess',
  'akeekkachiis',
  'tola oolt',
  'makaanaayizd',
  'buqqaat',
  'gargaaramtummaa',
  'oomishtummaa',
  'of-danda',
  'wal-jijjiirra',
  'galmaa',
  'gumaach',
];

const EN_WORDS_REGEX =
  /\b(what|how|why|who|where|when|which|whose|explain|describe|tell|show|list|compare|verify|verification|authenticate|check|inspect|look|lookup|track|find|search|donate|send|give|pay|contribute|use|report|happens|happen|after|before|during|does|do|did|work|works|working|are|is|was|were|be|been|have|has|had|can|could|should|will|would|there|here|this|that|these|those|the|and|or|for|with|from|into|onto|about|all|any|some|pending|confirmation|rebalance|rebalancing|hub|hubs|grain|wheat|rice|stock|reserve|reserves|largest|most|highest|biggest|top|rank|ranking|role|roles|rbac|program|programs|project|projects|vacancy|vacancies|career|careers|job|jobs|hiring|apply|contact|contacts|phone|email|address|website|office|offices|headquarters|hq|location|hotline|built|developed|created|made|age|grade|grades|offline|sync|queue|mode|checkpoint|checkpoints|proof|delivery|duplicate|claim|guard|privacy|beneficiary|beneficiaries|household|households|family|volunteer|volunteers|assigned|assign|hours|audit|audited|oversight|dual|sign|signoff|countersign|council|assembly|cluster|clusters|mega|reform|structure|sector|groupings|budget|allocation|convoy|convoys|dispatch|dispatched|commodity|commodities|cattle|livestock|goats|manifest|manifests|transfer|transfers|status|right|now|today|current|active|open|incidents|incident|ticket|tickets|proclamation|regulation|statute|laws|legal|emblem|logo|prevent|aid|dependency|self|reliance|declare|receipt|receipts|certificate|certificates|please|details|information|situation|drought|flood|landslide|wildfire|displacement|crisis|emergency|disaster|early|warning|alerts|weather|forecast|rainfall|account|accounts|bank|commercial|money|currency|currencies|cash|kind|pipeline|borehole|silo|clinic|village|dykes|contractor|completion|cost|deadline|requirements|flag|colors|mean|meaning|history|motto|people|become|want|need|my|our|your|me|we|they|it|of|in|on|at|to|by|as)\b/gi;

export function detectQueryLanguage(query: string, fallback: Language): Language {
  if (/[\u1200-\u137F]/.test(query)) return 'am';

  const lower = query.toLowerCase();
  const tokens = lower.match(/[a-z0-9]+/g) || [];

  let omScore = 0;
  for (const tok of tokens) {
    if (STRONG_OM_TOKENS.has(tok)) {
      omScore += ['maali', 'maaliif', 'maal', 'akkamitti', 'eessa', 'eessatti', 'yoom', 'meeqa', 'naaf', 'natti', 'ibsi', 'himi', 'fi', 'ykn', 'irraa', 'keessatti', 'irratti', 'ergina', 'gabaasna', 'fayyadamna', 'jedha', 'jedhu', 'fakkaata'].includes(tok)
        ? 2
        : 1;
    }
  }
  for (const stem of STRONG_OM_STEMS) {
    if (lower.includes(stem)) omScore += 1;
  }

  const enMatches = lower.match(EN_WORDS_REGEX);
  const enScore = enMatches ? enMatches.length : 0;

  if (omScore > 0 && omScore >= enScore) return 'om';
  if (enScore > 0 && enScore > omScore) return 'en';
  if (omScore > 0) return 'om';
  return fallback;
}

function pick(lang: Language, text: { om: string; en: string; am: string }): string {
  return text[lang] || text.en;
}

function pickList(lang: Language, lists: { om: string[]; en: string[]; am: string[] }): string[] {
  return lists[lang] || lists.en;
}

function normalize(q: string): string {
  return q
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function formatETB(n: number): string {
  return `ETB ${Math.round(n).toLocaleString()}`;
}

function getHubDisplay(hub: WarehouseHub, lang: Language): string {
  return pick(lang, hub.name);
}

const ZONE_TO_CLUSTER_KEYWORDS: { clusterId: ClusterId; keywords: string[] }[] = [
  {
    clusterId: 'central_oromia',
    keywords: [
      'cl-01',
      'cl01',
      'central oromia',
      'giddugaleessa',
      'giddu galeessa',
      'giddugaleessaa',
      'ማዕከላዊ ኦሮሚያ',
      'shaggar',
      'ሸገር',
      'adama',
      'adaamaa',
      'አዳማ',
      'waliso',
      'walisoo',
      'ወሊሶ',
      'fitche',
      'fiichee',
      'ፍቼ',
      'ambo',
      'amboo',
      'አምቦ',
      'shewa',
      'shawaa',
      'ሸዋ',
      'finfinnee',
    ],
  },
  {
    clusterId: 'southwest_oromia',
    keywords: [
      'cl-02',
      'cl02',
      'southwest oromia',
      'kibba-dhihaa',
      'kibba dhihaa',
      'ደቡብ ምዕራብ ኦሮሚያ',
      'jimma',
      'jimmaa',
      'ጅማ',
      'bedele',
      'beddellee',
      'በደሌ',
      'ilu ababor',
      'iluu abbaa',
      'ኢሉ አባ ቦር',
      'buno bedele',
      'buunnoo beddellee',
      'ቡኖ በደሌ',
      'mattu',
      'mattuu',
      'መቱ',
      'agaro',
    ],
  },
  {
    clusterId: 'west_oromia',
    keywords: [
      'cl-03',
      'cl03',
      'west oromia',
      'dhiha oromiyaa',
      'kilaastara dhihaa',
      'ምዕራብ ኦሮሚያ',
      'nekemte',
      'naqamtee',
      'ነቀምቴ',
      'gimbi',
      'giimbii',
      'ግምቢ',
      'wollega',
      'wallagga',
      'wallaggaa',
      'ወለጋ',
      'dambi dolo',
      'shambu',
      'kelam',
      'qellem',
      'ቄለም',
      'horo guduru',
      'horro guduru',
      'ሆሮ ጉዱሩ',
    ],
  },
  {
    clusterId: 'east_oromia',
    keywords: [
      'cl-04',
      'cl04',
      'east oromia',
      'baha oromiyaa',
      'kilaastara bahaa',
      'ምስራቅ ኦሮሚያ',
      'harar',
      'ሐረር',
      'chiro',
      'ciroo',
      'ጭሮ',
      'hararghe',
      'harargee',
      'ሐረርጌ',
      'babile',
      'mieso',
    ],
  },
  {
    clusterId: 'southeast_oromia',
    keywords: [
      'cl-05',
      'cl05',
      'southeast oromia',
      'southeast / bale',
      'kibba-bahaa',
      'kibba bahaa',
      'ደቡብ ምስራቅ',
      'robe',
      'roobee',
      'ሮቤ',
      'shashemene',
      'shaashamannee',
      'ሻሸመኔ',
      'east bale',
      'bale',
      'baalee',
      'ባሌ',
      'arsi',
      'arsii',
      'አርሲ',
      'west arsi',
      'sawena',
      'ginir',
      'asella',
    ],
  },
  {
    clusterId: 'south_oromia',
    keywords: [
      'cl-06',
      'cl06',
      'south oromia',
      'kibba oromiyaa',
      'kilaastara kibbaa',
      'ደቡብ ኦሮሚያ',
      'borana',
      'boorana',
      'booranaa',
      'ቦረና',
      'east borana',
      'guji',
      'gujii',
      'ጉጂ',
      'west guji',
      'yabelo',
      'yaabeelloo',
      'ያቤሎ',
      'nageelle',
      'ነገሌ',
      'dillo',
      'ዲሎ',
      'moyale',
      'ሞያሌ',
      'bule hora',
    ],
  },
];

function buildClusterDetailResponse(clusterId: ClusterId, lang: Language, live: LivePortalSnapshot): BusaAIResponse {
  const c = getClusterById(clusterId);
  const hub = live.warehouseHubs.find((h) => h.clusterId === clusterId);
  const openInc = live.incidents.filter((i) => i.clusterId === clusterId && i.status !== 'resolved');
  const activeConvoys = live.convoyMissions.filter(
    (m) => m.clusterId === clusterId && m.checkpointStatus !== 'delivered'
  );
  const clusterZones = zonesData.filter((z) => z.clusterId === clusterId);
  const clusterProjects = infrastructureProjects.filter((p) => p.clusterId === clusterId);
  const legacyNames = clusterZones.map((z) => pick(lang, z.name)).join(', ');

  const reply = pick(lang, {
    om: `**${c.code} · ${c.name.om}**\n\n• **Bulchaa Olaanaa:** ${c.chiefAdministrator}\n• **Itti Aantota:** ${c.deputies.development} fi ${c.deputies.peaceAndJustice}\n• **Wiirtuulee Muummee (Primary Hubs):** ${c.primaryHubs.join(' & ')} (Itti aantota: ${c.subCenters.join(', ')})\n• **Godinoota Duraanii (${clusterZones.length} Legacy Zones):** ${legacyNames}\n• **Uwwisa Bulchiinsaa:** Aanaalee ${c.woredasCount}, Bulchiinsa Magaalaa ${c.cityAdminsCount}, Gandoota ${c.kebelesCount.toLocaleString()}\n• **Haala Ammaa (Live):** Sadarkaa balaa **${c.riskLevel.toUpperCase()}** · Namoota miidhama irra jiran **${c.populationAtRisk.toLocaleString()}** · Kuusaa Mana Kuusaa **${(hub ? hub.grainStockQtl : c.grainReserveQtl).toLocaleString()} Qtl** · Gabaasaalee balaa banaa **${openInc.length}** · Konvooyii **${activeConvoys.length}**${hub ? `\n• **Hoogganaa Mana Kuusaa (${hub.id}):** ${hub.chiefCoordinator} (\`${hub.contactPhone}\`)` : ''}\n• **Pirojektoota Misoomaa (${clusterProjects.length}):** ${clusterProjects.map((p) => p.name.om).join('; ')}\n\n**Xiyyeeffannoo Kilaastaraa:** ${c.summary.om}`,
    am: `**${c.code} · ${c.name.am}**\n\n• **ዋና አስተዳዳሪ (ም/ፕሬዝዳንት):** ${c.chiefAdministrator}\n• **ምክትሎች:** ${c.deputies.development} እና ${c.deputies.peaceAndJustice}\n• **ዋና ማዕከላት (Hubs):** ${c.primaryHubs.join(' & ')} (ንዑስ ማዕከላት፡ ${c.subCenters.join(', ')})\n• **የቀድሞ ዞኖች (${clusterZones.length}):** ${legacyNames}\n• **ሽፋን:** ${c.woredasCount} ወረዳዎች፣ ${c.cityAdminsCount} ከተሞች፣ ${c.kebelesCount.toLocaleString()} ቀበሌዎች\n• **ቀጥታ ሁኔታ (Live):** የስጋት ደረጃ **${c.riskLevel.toUpperCase()}** · ለአደጋ የተጋለጠ ህዝብ **${c.populationAtRisk.toLocaleString()}** · የመጋዘን እህል **${(hub ? hub.grainStockQtl : c.grainReserveQtl).toLocaleString()} ኩንታል** · ክፍት አደጋዎች **${openInc.length}** · ኮንቮዮች **${activeConvoys.length}**${hub ? `\n• **የመጋዘን ኃላፊ (${hub.id}):** ${hub.chiefCoordinator} (\`${hub.contactPhone}\`)` : ''}\n• **ዋና ፕሮጀክቶች (${clusterProjects.length}):** ${clusterProjects.map((p) => p.name.am).join('; ')}\n\n${c.summary.am}`,
    en: `**${c.code} · ${c.name.en}**\n\n• **Chief Administrator:** ${c.chiefAdministrator}\n• **Deputies:** ${c.deputies.development}; ${c.deputies.peaceAndJustice}\n• **Primary Hubs:** ${c.primaryHubs.join(' & ')} (Sub-Centers: ${c.subCenters.join(', ')})\n• **Constituent Legacy Zones (\`${clusterZones.length} zones\`):** ${legacyNames}\n• **Coverage:** ${c.woredasCount} Aanaalee · ${c.cityAdminsCount} City Admins · ${c.kebelesCount.toLocaleString()} Kebeles\n• **Live Status:** Risk **${c.riskLevel.toUpperCase()}** · Population at risk **${c.populationAtRisk.toLocaleString()}** · Warehouse Grain **${(hub ? hub.grainStockQtl : c.grainReserveQtl).toLocaleString()} Qtl** · Open Incidents **${openInc.length}** · Active Convoys **${activeConvoys.length}**${hub ? `\n• **Warehouse Coordinator (\`${hub.id}\`):** ${hub.chiefCoordinator} (\`${hub.contactPhone}\`)` : ''}\n• **Flagship Projects (${clusterProjects.length}):** ${clusterProjects.map((p) => p.name.en).join('; ')}\n\n**Mandate Summary:** ${c.summary.en}`,
  });

  return {
    reply,
    detectedLanguage: lang,
    source: 'busa-trained-kb',
    actions: [
      {
        label: pick(lang, {
          om: 'Kaartaa GIS Kilaastaraa Bani →',
          am: 'የክላስተር GIS ካርታ ክፈት →',
          en: 'Inspect on 6-Cluster GIS Map →',
        }),
        type: 'navigate',
        target: 'asset-map',
      },
      {
        label: pick(lang, {
          om: 'Akeekkachiisa Dursoo Ilaali →',
          am: 'ቅድመ ማስጠንቀቂያን ይመልከቱ →',
          en: 'View Early Warnings →',
        }),
        type: 'navigate',
        target: 'early-warning',
      },
    ],
    followUps: pickList(lang, {
      om: ['Kilaastaroonni 6 maal fa’a?', 'Wiirtuu kamtu kuusaa midhaanii guddaa qaba?', 'Gumaata akkamitti ergina?'],
      am: ['6ቱ ክላስተሮች ምን ምን ናቸው?', 'ትልቁ የእህል ክምችት የት መጋዘን አለ?', 'ጉማታ እንዴት መለገስ ይቻላል?'],
      en: ['Explain all 6 Administrative Clusters', 'Which hubs have the largest grain stock?', 'How do I send Gumaata via CBE or Telebirr?'],
    }),
  };
}

function buildZoneDetailResponse(zone: ZoneData, lang: Language, live: LivePortalSnapshot): BusaAIResponse {
  const c = getClusterById(zone.clusterId);
  const zoneIncidents = live.incidents.filter(
    (i) => i.legacy_zone_id === zone.legacy_zone_id || i.zoneId === zone.id
  );
  const openCount = zoneIncidents.filter((i) => i.status !== 'resolved').length;
  const zoneProjects = infrastructureProjects.filter(
    (p) => p.legacy_zone_id === zone.legacy_zone_id || p.zoneId === zone.id
  );

  const reply = pick(lang, {
    om: `**${zone.name.om} (\`legacy_zone_id: ${zone.legacy_zone_id}\`)**\n\n• **Kilaastara Bara 2026:** ${c.code} · ${c.name.om} (Magaalaa Godinaa Duraanii: ${zone.capital})\n• **Balaa Ijoo & Sadarkaa:** ${zone.primaryRisk.toUpperCase()} · **${zone.riskLevel.toUpperCase()}** (Hordoffiin dhuma: ${zone.lastUpdated})\n• **Uummata Miidhama Irra Jiru:** **${zone.populationAtRisk.toLocaleString()}** · Bobbaa ammaa: **${zone.activeDispatches}** · Kuusaa gargaarsaa naannichaa: **${zone.reliefStockPercent}%**\n• **Aanaalee Balaaf Saaxilamoo:** ${zone.woredasAtRisk.join(', ')}\n• **Iyyannoo Banaa & Pirojektoota:** Tickets **${openCount}** banaa${zoneProjects.length ? ` · Pirojektii: ${zoneProjects.map((p) => p.name.om).join(', ')}` : ''}\n\n**Ibsa Haalaa:** ${zone.summary.om}`,
    am: `**${zone.name.am} (\`legacy_zone_id: ${zone.legacy_zone_id}\`)**\n\n• **የ2026 ክላስተር:** ${c.code} · ${c.name.am} (ዋና ከተማ፡ ${zone.capital})\n• **ዋና ስጋት እና ደረጃ:** ${zone.primaryRisk.toUpperCase()} · **${zone.riskLevel.toUpperCase()}** (${zone.lastUpdated})\n• **የተጋለጠ ህዝብ:** **${zone.populationAtRisk.toLocaleString()}** · ንቁ ስምሪት፡ **${zone.activeDispatches}** · የእርዳታ ክምችት፡ **${zone.reliefStockPercent}%**\n• **ተጋላጭ ወረዳዎች:** ${zone.woredasAtRisk.join(', ')}\n• **ክፍት ቲኬቶች:** **${openCount}**${zoneProjects.length ? ` · ፕሮጀክቶች፡ ${zoneProjects.map((p) => p.name.am).join(', ')}` : ''}\n\n${zone.summary.am}`,
    en: `**${zone.name.en} (\`legacy_zone_id: ${zone.legacy_zone_id}\`)**\n\n• **2026 Parent Cluster:** ${c.code} · ${c.name.en} (Historical Center: ${zone.capital})\n• **Primary Hazard & Severity:** ${zone.primaryRisk.toUpperCase()} · **${zone.riskLevel.toUpperCase()}** (Updated: ${zone.lastUpdated})\n• **Operational Metrics:** **${zone.populationAtRisk.toLocaleString()}** people at risk · **${zone.activeDispatches}** active dispatches · **${zone.reliefStockPercent}%** zone relief stock · **${openCount}** open incident tickets\n• **Priority Aanaalee (Woredas at Risk):** ${zone.woredasAtRisk.join(', ')}${zoneProjects.length ? `\n• **Zone Infrastructure Assets:** ${zoneProjects.map((p) => `${p.name.en} (${p.completionPercentage}%)`).join('; ')}` : ''}\n\n**Field Situation:** ${zone.summary.en}`,
  });

  return {
    reply,
    detectedLanguage: lang,
    source: 'busa-trained-kb',
    actions: [
      {
        label: pick(lang, {
          om: 'Kaartaa GIS & Aanaalee Ilaali →',
          am: 'GIS ካርታን ይመልከቱ →',
          en: 'Inspect Zone on GIS Map →',
        }),
        type: 'navigate',
        target: 'asset-map',
      },
      {
        label: pick(lang, {
          om: 'Wiirtuu Balaa (*8181#) →',
          am: 'የአደጋ ማዕከል (*8181#) →',
          en: 'Open Crisis Center →',
        }),
        type: 'navigate',
        target: 'crisis-center',
      },
    ],
    followUps: pickList(lang, {
      om: [`Waa'ee ${c.code} naaf ibsi`, 'Bobbaa konvooyii booda maaltu ta’a?', 'Haala balaa fi kuusaa midhaanii ammaa naaf himi'],
      am: [`ስለ ${c.code} ክላስተር አስረዳኝ`, 'ኮንቮይ ከተላከ በኋላ ምን ይሆናል?', 'አሁን ያለውን የአደጋና የእህል ክምችት ሁኔታ አሳየኝ'],
      en: [`Tell me about ${c.code} ${c.shortName.en}`, 'What happens after dispatch?', 'Show live operational status'],
    }),
  };
}

function buildWoredaMatchResponse(
  woredaName: string,
  zones: ZoneData[],
  lang: Language,
  live: LivePortalSnapshot
): BusaAIResponse {
  const z = zones[0];
  const c = getClusterById(z.clusterId);
  const matchingIncidents = live.incidents.filter(
    (i) => i.woreda.toLowerCase() === woredaName.toLowerCase()
  );
  const matchingHH = live.beneficiaries.filter(
    (b) => b.woreda.toLowerCase() === woredaName.toLowerCase()
  );

  const incSummary =
    matchingIncidents.length > 0
      ? matchingIncidents
          .map(
            (i) =>
              `• **\`${i.ticketNumber}\`** (${i.kebele}) — ${i.category.toUpperCase()} · **${i.severity.toUpperCase()}** · Status: **${i.status.toUpperCase()}** (${i.affectedPeopleEstimated.toLocaleString()} affected)`
          )
          .join('\n')
      : pick(lang, {
          om: `• Aanaa ${woredaName} keessatti iyyannoon balaa amma banaa ta'e hin jiru.`,
          am: `• በ${woredaName} ወረዳ አሁን ክፍት የአደጋ ቲኬት የለም።`,
          en: `• No active open incident tickets recorded specifically for ${woredaName} right now.`,
        });

  const reply = pick(lang, {
    om: `**Aanaa ${woredaName} — Hordoffii & Qindoomina Kilaastaraa**\n\n• **Kilaastara & Godina:** ${c.code} (${c.name.om}) · Godina Duraanii: ${zones.map((item) => item.name.om).join(', ')}\n• **Sadarkaa Balaa Godinichaa:** **${z.riskLevel.toUpperCase()}** (${z.primaryRisk.toUpperCase()})\n• **Maatii Galmaa'e (${matchingHH.length}):** ${matchingHH.map((h) => `${h.householdCode} (${h.kebele})`).join(', ') || 'Galmee Kebele keessatti qophaa’aa jira'}\n\n**Gabaasaalee Balaa Aanaa ${woredaName}:**\n${incSummary}`,
    am: `**የ${woredaName} ወረዳ — ቀጥታ የክላስተር ክትትል**\n\n• **ክላስተር እና የቀድሞ ዞን:** ${c.code} (${c.name.am}) · ${zones.map((item) => item.name.am).join(', ')}\n• **የዞኑ የስጋት ደረጃ:** **${z.riskLevel.toUpperCase()}** (${z.primaryRisk.toUpperCase()})\n• **የተመዘገቡ ቤተሰቦች (${matchingHH.length}):** ${matchingHH.map((h) => `${h.householdCode} (${h.kebele})`).join(', ') || 'በቀበሌ መዝገብ'}\n\n**የ${woredaName} ወረዳ ቲኬቶች:**\n${incSummary}`,
    en: `**${woredaName} Aanaa (Woreda) — Live Cluster Intelligence**\n\n• **Cluster & Legacy Zone:** ${c.code} (${c.name.en}) · ${zones.map((item) => item.name.en).join(', ')}\n• **Zone Hazard Profile:** **${z.riskLevel.toUpperCase()}** (${z.primaryRisk.toUpperCase()}) · Relief stock: **${z.reliefStockPercent}%**\n• **Registered Kebele Households (${matchingHH.length}):** ${matchingHH.map((h) => `\`${h.householdCode}\` (${h.kebele})`).join(', ') || 'Managed via Kebele Ledger'}\n\n**Field Incident Tickets in ${woredaName}:**\n${incSummary}`,
  });

  return {
    reply,
    detectedLanguage: lang,
    source: 'busa-trained-kb',
    actions: [
      ...(matchingIncidents[0]
        ? [
            {
              label: pick(lang, {
                om: `Ticket ${matchingIncidents[0].ticketNumber} Hordofi →`,
                am: `ቲኬት ${matchingIncidents[0].ticketNumber} ተከታተል →`,
                en: `Track ${matchingIncidents[0].ticketNumber} →`,
              }),
              type: 'track-ticket' as const,
              target: matchingIncidents[0].ticketNumber,
            },
          ]
        : []),
      {
        label: pick(lang, {
          om: 'Kaartaa GIS Bani →',
          am: 'GIS ካርታ ክፈት →',
          en: 'Inspect on GIS Map →',
        }),
        type: 'navigate',
        target: 'asset-map',
      },
    ],
    followUps: pickList(lang, {
      om: [
        matchingIncidents[0] ? matchingIncidents[0].ticketNumber : `Waa'ee ${c.code} naaf ibsi`,
        'Balaa hatattamaa akkamitti gabaasna ykn *8181# fayyadamna?',
        'Bobbaa konvooyii booda maaltu ta’a?',
      ],
      am: [
        matchingIncidents[0] ? matchingIncidents[0].ticketNumber : `ስለ ${c.code} አስረዳኝ`,
        'አደጋ እንዴት ሪፖርት ይደረጋል ወይም *8181# እንጠቀማለን?',
        'ኮንቮይ ከተላከ በኋላ ምን ይሆናል?',
      ],
      en: [
        matchingIncidents[0] ? `Look up ticket ${matchingIncidents[0].ticketNumber}` : `Tell me about ${c.code}`,
        'How does offline Kebele sync work?',
        'What happens after dispatch?',
      ],
    }),
  };
}

function tryLiveEntityLookup(query: string, lang: Language, live: LivePortalSnapshot): BusaAIResponse | null {
  const qUpper = query.trim().toUpperCase();
  const manifests = live.inKindManifests ?? [];
  const distributions = live.distributions ?? [];
  const rebalances = live.rebalanceTransfers ?? [];

  // 1. Incident ticket lookup: BG-2026-XXXX or BG-USSD-XXXX
  const ticketMatch = qUpper.match(/\bBG-(?:\d{4}|USSD)-\d{3,6}\b/);
  if (ticketMatch) {
    const code = ticketMatch[0];
    const inc = live.incidents.find(
      (i) => i.ticketNumber.toUpperCase() === code || i.id.toUpperCase() === code
    );
    if (inc) {
      const c = getClusterById(inc.clusterId);
      const slaMap = { critical: '4h', high: '12h', medium: '24h', low: '48h' } as const;
      const linkedConvoys = live.convoyMissions.filter(
        (m) => m.incidentTicket?.toUpperCase() === inc.ticketNumber.toUpperCase()
      );
      const dispatchDetails = inc.dispatchedGrainQtl || inc.dispatchedWaterTankers
        ? ` · ${inc.dispatchedGrainQtl || 0} Qtl, ${inc.dispatchedWaterTankers || 0} tankers`
        : '';

      const reply = pick(lang, {
        om: `**Hordoffii Ticket Balaa · \`${inc.ticketNumber}\`**\n\n• **Bakka:** ${inc.woreda} (${inc.kebele}${inc.gare ? `, ${inc.gare}` : ''}) — ${c.code} (${c.name.om}, \`${inc.legacy_zone_id}\`)\n• **Gosa & Sadarkaa:** ${inc.category.toUpperCase()} · **${inc.severity.toUpperCase()}** (Yeroo SLA: ${slaMap[inc.severity]})\n• **Uummata Miidhame:** Tilmaama **${inc.affectedPeopleEstimated.toLocaleString()}**\n• **Haala Ammaa:** **${inc.status.toUpperCase()}**${dispatchDetails}${inc.syncedFromOffline ? ' · Offline Synced' : ''}\n• **Meeshaalee Ariifachiisoo:** ${inc.urgentNeeds.join(', ')}${linkedConvoys.length ? `\n• **Konvooyii Hidhame:** ${linkedConvoys.map((m) => `\`${m.convoyCode}\` (${m.checkpointStatus.replace(/_/g, ' ')})`).join(', ')}` : ''}\n• **Ibsa:** ${inc.statusNotes || inc.description}`,
        am: `**የአደጋ ቲኬት ቀጥታ መረጃ · \`${inc.ticketNumber}\`**\n\n• **ቦታ:** ${inc.woreda} (${inc.kebele}) — ${c.code} (${c.name.am}, \`${inc.legacy_zone_id}\`)\n• **አይነትና ደረጃ:** ${inc.category.toUpperCase()} · **${inc.severity.toUpperCase()}** (SLA ገደብ፡ ${slaMap[inc.severity]})\n• **የተጎዱ ዜጎች (ግምት):** **${inc.affectedPeopleEstimated.toLocaleString()}**\n• **አሁን ያለበት ደረጃ:** **${inc.status.toUpperCase()}**${dispatchDetails}\n• **አስቸኳይ ፍላጎቶች:** ${inc.urgentNeeds.join(', ')}${linkedConvoys.length ? `\n• **የተሳሰረ ኮንቮይ:** ${linkedConvoys.map((m) => `\`${m.convoyCode}\` (${m.checkpointStatus.replace(/_/g, ' ')})`).join(', ')}` : ''}\n• **ማስታወሻ:** ${inc.statusNotes || inc.description}`,
        en: `**Live Incident Ticket · \`${inc.ticketNumber}\`**\n\n• **Location:** ${inc.woreda} (${inc.kebele}${inc.gare ? `, ${inc.gare}` : ''}) — ${c.code} (${c.name.en}, \`${inc.legacy_zone_id}\`)\n• **Category & Severity:** ${inc.category.toUpperCase()} · **${inc.severity.toUpperCase()}** (SLA target: ${slaMap[inc.severity]})\n• **Estimated Affected Citizens:** **${inc.affectedPeopleEstimated.toLocaleString()}**\n• **Current Status:** **${inc.status.toUpperCase()}**${dispatchDetails}${inc.syncedFromOffline ? ' · Offline Synced' : ''}\n• **Urgent Needs:** ${inc.urgentNeeds.join(', ')}${linkedConvoys.length ? `\n• **Linked Fleet Convoys:** ${linkedConvoys.map((m) => `\`${m.convoyCode}\` (${m.checkpointStatus.replace(/_/g, ' ').toUpperCase()})`).join(', ')}` : ''}\n• **Notes:** ${inc.statusNotes || inc.description}`,
      });
      return {
        reply,
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        actions: [
          {
            label: pick(lang, {
              om: 'Wiirtuu Balaa keessatti Hordofi →',
              am: 'በአደጋ ማዕከል ይከታተሉ →',
              en: 'Track in Crisis Center →',
            }),
            type: 'track-ticket',
            target: inc.ticketNumber,
          },
          {
            label: pick(lang, {
              om: 'Wiirtuu Mirkaneessaa QR Bani →',
              am: 'QR ማረጋገጫ ክፈት →',
              en: 'Verify QR Status →',
            }),
            type: 'open-verify',
            target: inc.ticketNumber,
          },
        ],
        followUps: pickList(lang, {
          om: ['Bobbaa konvooyii booda maaltu ta’a?', 'Haala balaa fi kuusaa midhaanii ammaa naaf himi'],
          am: ['ኮንቮይ ከተላከ በኋላ ምን ይሆናል?', 'አሁን ያለውን የአደጋና የእህል ክምችት ሁኔታ አሳየኝ'],
          en: ['What happens after dispatch?', 'Show live operational status'],
        }),
      };
    }

    return {
      reply: pick(lang, {
        om: `Ticket **\`${code}\`** galmee ammaa keessatti hin argamne. Yoo sarara-alaa (Offline) galmaa'e dura sync godhaa.\n\n**Fakkeenya Ticket Live:** ${live.incidents.slice(0, 4).map((i) => `\`${i.ticketNumber}\``).join(', ')}`,
        am: `ቲኬት **\`${code}\`** በአሁኑ መዝገብ ውስጥ አልተገኘም። ከመስመር ውጭ ከተመዘገበ መጀመሪያ sync ያድርጉ።\n\n**ያሉ ቲኬቶች:** ${live.incidents.slice(0, 4).map((i) => `\`${i.ticketNumber}\``).join(', ')}`,
        en: `No incident ticket matching **\`${code}\`** was found in the active portal ledger. If filed offline in a rural Kebele, run **Sync Offline Queue** first.\n\n**Live Active Tickets:** ${live.incidents.slice(0, 4).map((i) => `\`${i.ticketNumber}\` (${i.woreda})`).join(' · ')}`,
      }),
      detectedLanguage: lang,
      source: 'busa-trained-kb',
      actions: [
        {
          label: pick(lang, { om: 'Wiirtuu Balaa Bani →', am: 'የአደጋ ማዕከል ክፈት →', en: 'Open Crisis Center →' }),
          type: 'navigate',
          target: 'crisis-center',
        },
        {
          label: pick(lang, { om: 'Poortaalii Mirkaneessaa QR →', am: 'QR ማረጋገጫ ፖርታል →', en: 'Open QR Verification Portal →' }),
          type: 'open-verify',
          target: code,
        },
      ],
      followUps: pickList(lang, {
        om: ['Haala balaa fi kuusaa midhaanii ammaa naaf himi', 'BG-2026-4421'],
        am: ['አሁን ያለውን የአደጋና የእህል ክምችት ሁኔታ አሳየኝ', 'BG-2026-4421'],
        en: ['Show live operational status', 'Look up ticket BG-2026-4421'],
      }),
    };
  }

  // 2. Monetary donation lookup: BG-PENDING-..., SMS-8181-..., TB-2026-..., FT..., TX-..., 0x..., MD-...
  const txCodeMatch = qUpper.match(
    /\b(?:BG-PENDING-[A-Z0-9-]+|SMS-8181-\d{3,6}|TB-\d{4}-\d{3,6}|FT\d{6,12}|TX-[A-Z0-9]{2,}[A-Z0-9-]*|MD-\d{3,5}|0X[0-9A-F]{6,})\b/
  );
  if (txCodeMatch) {
    const code = txCodeMatch[0];
    const tx = live.monetaryDonations.find(
      (d) =>
        d.transactionHash.toUpperCase() === code ||
        (d.smsReceiptCode || '').toUpperCase() === code ||
        (d.externalReference || '').toUpperCase() === code ||
        d.id.toUpperCase() === code
    );
    if (tx) {
      const c = getClusterById(tx.clusterId);
      const statusText = pick(lang, {
        om: tx.status === 'settled' ? 'Kaffalamee Mirkanaa’e ✓' : tx.status === 'pending' ? 'Mirkaneessa Admin Eegaa (Pending Admin Confirmation)' : 'Hin Kaffalamne / Kufe',
        am: tx.status === 'settled' ? 'ተከፍሎ የተረጋገጠ ✓' : tx.status === 'pending' ? 'የአስተዳዳሪ ማረጋገጫ በመጠባበቅ ላይ' : 'ያልተከፈለ / ውድቅ የተደረገ',
        en: tx.status === 'settled' ? 'Confirmed Paid ✓' : tx.status === 'pending' ? 'Pending Admin Confirmation' : 'Not Paid / Declined',
      });

      return {
        reply: pick(lang, {
          om: `**Hordoffii Gumaata Maallaqaa · \`${tx.transactionHash}\`**\n\n• **Gumaachaa:** ${tx.isAnonymous ? 'Gumaachaa Maqaa Dhokfate' : tx.donorName}\n• **Hanga:** **${formatETB(tx.amountETB)}**${tx.amountUSD ? ` ($${tx.amountUSD.toLocaleString()} USD)` : ''} · Karaa **${tx.paymentGateway.toUpperCase()}**\n• **Herrega & Koodii:** \`${tx.targetAccount || '1000309599164'}\`${tx.smsReceiptCode ? ` · SMS: \`${tx.smsReceiptCode}\`` : ''}${tx.externalReference ? ` · Ref: \`${tx.externalReference}\`` : ''}\n• **Kilaastara & Duula:** ${c.code} (${c.shortName.om}) · ${tx.campaignTitle}\n• **Haala Mirkaneessaa:** **${statusText}**${tx.confirmedBy ? `\n• **Mirkaneessaa:** ${tx.confirmedBy}${tx.confirmationNote ? ` — *${tx.confirmationNote}*` : ''}` : ''}`,
          am: `**የጉማታ የገንዘብ መዋጮ መረጃ · \`${tx.transactionHash}\`**\n\n• **ለጋሽ:** ${tx.isAnonymous ? 'ስሙ ያልተገለጸ ለጋሽ' : tx.donorName}\n• **መጠን:** **${formatETB(tx.amountETB)}**${tx.amountUSD ? ` ($${tx.amountUSD.toLocaleString()} USD)` : ''} · በ**${tx.paymentGateway.toUpperCase()}**\n• **ሂሳብና ኮድ:** \`${tx.targetAccount || '1000309599164'}\`${tx.smsReceiptCode ? ` · SMS: \`${tx.smsReceiptCode}\`` : ''}${tx.externalReference ? ` · Ref: \`${tx.externalReference}\`` : ''}\n• **ክላስተር እና ዘመቻ:** ${c.code} (${c.shortName.am}) · ${tx.campaignTitle}\n• **የማረጋገጫ ሁኔታ:** **${statusText}**${tx.confirmedBy ? `\n• **ያረጋገጠው:** ${tx.confirmedBy}` : ''}`,
          en: `**Live Gumaata Transaction · \`${tx.transactionHash}\`**\n\n• **Donor:** ${tx.isAnonymous ? 'Anonymous Solidarity Donor' : tx.donorName}\n• **Amount:** **${formatETB(tx.amountETB)}**${tx.amountUSD ? ` ($${tx.amountUSD.toLocaleString()} USD)` : ''} via **${tx.paymentGateway.toUpperCase()}**\n• **Account & Refs:** \`${tx.targetAccount || '1000309599164'}\`${tx.smsReceiptCode ? ` · SMS: \`${tx.smsReceiptCode}\`` : ''}${tx.externalReference ? ` · Ext Ref: \`${tx.externalReference}\`` : ''}\n• **Target Cluster & Campaign:** ${c.code} (${c.shortName.en}) · ${tx.campaignTitle}\n• **Confirmation Status:** **${statusText}**${tx.confirmedBy ? `\n• **Verified By:** ${tx.confirmedBy}${tx.confirmationNote ? ` — *${tx.confirmationNote}*` : ''}` : ''}`,
        }),
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        actions: [
          {
            label: pick(lang, {
              om: 'Nagahee QR Mirkaneessi →',
              am: 'የQR ደረሰኝ ያረጋግጡ →',
              en: 'Verify Receipt Certificate →',
            }),
            type: 'open-verify',
            target: tx.smsReceiptCode || tx.transactionHash,
          },
          {
            label: pick(lang, {
              om: 'Fuula Gumaataa Bani →',
              am: 'የጉማታ ገጽ ክፈት →',
              en: 'Open Gumaata Portal →',
            }),
            type: 'navigate',
            target: 'mobilization',
          },
        ],
        followUps: pickList(lang, {
          om: ['Maaliif kaffaltiin Pending Admin Confirmation jedha?', 'Gumaata akkamitti ergina?'],
          am: ['ክፍያ ለምን የአስተዳዳሪ ማረጋገጫ ይጠብቃል?', 'በCBE እና ቴሌብር ጉማታ እንዴት እንልካለን?'],
          en: ['Why does a transfer say Pending Admin Confirmation?', 'Show CBE & Telebirr accounts'],
        }),
      };
    }
  }

  // 3. In-kind Cargo Manifest: BG-IK-... or BG-MK-...
  const ikMatch = qUpper.match(/\b(?:BG-IK-[A-Z0-9-]+|BG-MK-[A-Z0-9-]+)\b/);
  if (ikMatch) {
    const code = ikMatch[0];
    const man = manifests.find(
      (m) => m.trackingCode.toUpperCase() === code || m.id.toUpperCase() === code
    );
    if (man) {
      const c = getClusterById(man.clusterId);
      return {
        reply: pick(lang, {
          om: `**Fe'umsa Gumaata Midhaanii/Loonii · \`${man.trackingCode}\`**\n\n• **Gumaachaa:** ${man.donorName}\n• **Qabeenya & Baay'ina:** ${man.itemDescription} (**${man.quantityUnits}**, ~${man.estimatedWeightKg.toLocaleString()} kg · QA: ${man.qaCheckGrade || 'Grade A'})\n• **Madda:** ${man.originKebele || ''}, ${man.originWoreda} (${c.code}, \`${man.legacy_zone_id}\`)\n• **Mana Kuusaa Ramadame:** ${man.allocatedWarehouseName}\n• **Haala Pipeline:** **${man.status.replace(/_/g, ' ').toUpperCase()}**${man.verifiedByOfficer ? ` (Mirkaneessaa: ${man.verifiedByOfficer})` : ''}`,
          am: `**የዓይነት ድጋፍ ማኒፌስት · \`${man.trackingCode}\`**\n\n• **ለጋሽ:** ${man.donorName}\n• **አይነትና መጠን:** ${man.itemDescription} (**${man.quantityUnits}**, ~${man.estimatedWeightKg.toLocaleString()} ኪ.ግ · ${man.qaCheckGrade || 'Grade A'})\n• **መነሻ:** ${man.originWoreda} (${c.code})\n• **መጋዘን:** ${man.allocatedWarehouseName}\n• **ደረጃ:** **${man.status.replace(/_/g, ' ').toUpperCase()}**`,
          en: `**Live In-Kind Mana Kuusaa Manifest · \`${man.trackingCode}\`**\n\n• **Donor:** ${man.donorName}\n• **Cargo & Weight:** ${man.itemDescription} (**${man.quantityUnits}**, ~${man.estimatedWeightKg.toLocaleString()} kg · ${man.qaCheckGrade || 'Grade A'})\n• **Origin:** ${man.originKebele ? `${man.originKebele}, ` : ''}${man.originWoreda} (${c.code} · \`${man.legacy_zone_id}\`)\n• **Allocated Warehouse:** ${man.allocatedWarehouseName}\n• **Pipeline Stage:** **${man.status.replace(/_/g, ' ').toUpperCase()}**${man.verifiedByOfficer ? ` (Verified by ${man.verifiedByOfficer})` : ''}`,
        }),
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        actions: [
          {
            label: pick(lang, { om: 'QR Fe’umsaa Mirkaneessi →', am: 'የጭነት QR አረጋግጥ →', en: 'Verify Cargo QR →' }),
            type: 'open-verify',
            target: man.trackingCode,
          },
          {
            label: pick(lang, { om: 'Mana Kuusaa Gumaataa →', am: 'የማና ኩሳ ገጽ →', en: 'Open Gumaata Portal →' }),
            type: 'navigate',
            target: 'mobilization',
          },
        ],
        followUps: pickList(lang, {
          om: ['Midhaan ykn loon Mana Kuusaaf akkamitti gumaachina?', 'Wiirtuu kamtu kuusaa midhaanii guddaa qaba?'],
          am: ['እህል ወይም ከብት ለማና ኩሳ እንዴት መለገስ ይቻላል?', 'ትልቁ የእህል ክምችት የት መጋዘን አለ?'],
          en: ['How to donate grain or cattle to Mana Kuusaa?', 'Which hubs have the largest grain stock?'],
        }),
      };
    }
  }

  // 4. Convoy Mission Lookup: BG-CNV-... or CNV-...
  const cnvMatch = qUpper.match(/\b(?:BG-CNV-[A-Z0-9-]+|CNV-[A-Z0-9-]+)\b/);
  if (cnvMatch) {
    const code = cnvMatch[0];
    const convoy = live.convoyMissions.find(
      (m) => m.convoyCode.toUpperCase() === code || m.id.toUpperCase() === code
    );
    if (convoy) {
      const c = getClusterById(convoy.clusterId);
      return {
        reply: pick(lang, {
          om: `**Hordoffii Konvooyii · \`${convoy.convoyCode}\`**\n\n• **Daandii:** \`${convoy.fromHubId}\` → ${convoy.destinationWoreda} (${convoy.destinationKebele}) — ${c.code}${convoy.incidentTicket ? ` · Ticket: \`${convoy.incidentTicket}\`` : ''}\n• **Konkolaataa & Konkolaachisaa:** Plate \`${convoy.vehiclePlate}\` · ${convoy.driverName} (${convoy.driverPhone})\n• **Fe'umsa:** ${convoy.cargoSummary} (ETA: ~${convoy.etaHours}h)\n• **Sadarkaa Checkpoint:** **${convoy.checkpointStatus.replace(/_/g, ' ').toUpperCase()}**${convoy.podNotes ? `\n• **POD:** ${convoy.podNotes}` : ''}`,
          am: `**የኮንቮይ ክትትል · \`${convoy.convoyCode}\`**\n\n• **መስመር:** \`${convoy.fromHubId}\` → ${convoy.destinationWoreda} (${convoy.destinationKebele}) — ${c.code}${convoy.incidentTicket ? ` · ቲኬት: \`${convoy.incidentTicket}\`` : ''}\n• **ተሽከርካሪና ሹፌር:** ታርጋ \`${convoy.vehiclePlate}\` · ${convoy.driverName} (${convoy.driverPhone})\n• **ጭነት:** ${convoy.cargoSummary} (ETA: ~${convoy.etaHours} ሰዓት)\n• **ደረጃ (Checkpoint):** **${convoy.checkpointStatus.replace(/_/g, ' ').toUpperCase()}**`,
          en: `**Live Convoy Mission · \`${convoy.convoyCode}\`**\n\n• **Route:** \`${convoy.fromHubId}\` → ${convoy.destinationWoreda} (${convoy.destinationKebele}) — ${c.code}${convoy.incidentTicket ? ` · Linked Ticket: \`${convoy.incidentTicket}\`` : ''}\n• **Vehicle & Driver:** Plate \`${convoy.vehiclePlate}\` · ${convoy.driverName} (${convoy.driverPhone})\n• **Cargo:** ${convoy.cargoSummary} (ETA: ${convoy.etaHours}h)\n• **Checkpoint Stage:** **${convoy.checkpointStatus.replace(/_/g, ' ').toUpperCase()}**${convoy.podNotes ? `\n• **POD Notes:** ${convoy.podNotes}` : ''}`,
        }),
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        actions: [
          {
            label: pick(lang, { om: 'Wiirtuu Ajajaa Bani →', am: 'የአመራር ማዕከል ክፈት →', en: 'Open Command Console →' }),
            type: 'navigate',
            target: 'rbac-admin',
          },
        ],
        followUps: pickList(lang, {
          om: ['Bobbaa konvooyii booda maaltu ta’a?', 'Haala balaa fi kuusaa midhaanii ammaa naaf himi'],
          am: ['ኮንቮይ ከተላከ በኋላ ምን ይሆናል?', 'አሁን ያለውን የአደጋና የእህል ክምችት ሁኔታ አሳየኝ'],
          en: ['How does Proof-of-Delivery work?', 'What happens after dispatch?'],
        }),
      };
    }
  }

  // 5. Budget Allocation Lookup: BG-BDG-...
  const bdgMatch = qUpper.match(/\bBG-BDG-[A-Z0-9-]+\b/);
  if (bdgMatch) {
    const code = bdgMatch[0];
    const bdg = live.budgetAllocations.find(
      (b) => b.allocationCode.toUpperCase() === code || b.id.toUpperCase() === code
    );
    if (bdg) {
      const c = getClusterById(bdg.clusterId);
      const dualLock = bdg.amountETB >= 500000;
      return {
        reply: pick(lang, {
          om: `**Ramaddii Baajata Kilaastaraa · \`${bdg.allocationCode}\`**\n\n• **Kilaastara & Gosa:** ${c.code} (${c.shortName.om}) · \`${bdg.category}\`\n• **Hanga:** **${formatETB(bdg.amountETB)}**${dualLock ? ' (Mirkaneessa Dachaa Gaaddisaa >= ETB 500,000 barbaada)' : ''}\n• **Haala:** **${bdg.status.replace(/_/g, ' ').toUpperCase()}**\n• **Gaafataa:** ${bdg.requestedBy}${bdg.gadisaCountersignedBy ? ` · **Odiitara Gaaddisaa:** ${bdg.gadisaCountersignedBy}` : ''}\n• **Kaayyoo:** ${bdg.purpose}`,
          am: `**የክላስተር በጀት ምደባ · \`${bdg.allocationCode}\`**\n\n• **ክላስተር:** ${c.code} (${c.shortName.am}) · \`${bdg.category}\`\n• **መጠን:** **${formatETB(bdg.amountETB)}**\n• **ሁኔታ:** **${bdg.status.replace(/_/g, ' ').toUpperCase()}**\n• **ጠያቂ:** ${bdg.requestedBy}${bdg.gadisaCountersignedBy ? ` · **ያረጋገጠው:** ${bdg.gadisaCountersignedBy}` : ''}\n• **አላማ:** ${bdg.purpose}`,
          en: `**Cluster Budget Allocation · \`${bdg.allocationCode}\`**\n\n• **Cluster & Category:** ${c.code} (${c.shortName.en}) · \`${bdg.category}\`\n• **Amount:** **${formatETB(bdg.amountETB)}**${dualLock ? ' *(>= ETB 500,000 Gaaddisa dual sign-off rule applies)*' : ''}\n• **Status:** **${bdg.status.replace(/_/g, ' ').toUpperCase()}**\n• **Requested By:** ${bdg.requestedBy}${bdg.gadisaCountersignedBy ? ` · **Countersigned By:** ${bdg.gadisaCountersignedBy}` : ''}${bdg.incidentTicket ? `\n• **Linked Ticket:** \`${bdg.incidentTicket}\`` : ''}\n• **Purpose:** ${bdg.purpose}`,
        }),
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        actions: [
          {
            label: pick(lang, { om: 'Wiirtuu Ajajaa Bani →', am: 'የአመራር ማዕከል →', en: 'Open Command Console →' }),
            type: 'navigate',
            target: 'rbac-admin',
          },
        ],
        followUps: pickList(lang, {
          om: ['Seera mirkaneessa dachaa Gaaddisaa ibsi', 'Odiitii Gaaddisaa naaf ibsi'],
          am: ['የጋዲሳ ጥምር ፊርማ ደንብን አስረዳ', 'የጋዲሳ ኦዲት እንዴት ይሰራል?'],
          en: ['Explain Gaaddisa dual sign-off rules', 'Explain Gaaddisa Oversight'],
        }),
      };
    }
  }

  // 6. Cross-Cluster Rebalance Lookup: BG-REB-...
  const rebMatch = qUpper.match(/\bBG-REB-[A-Z0-9-]+\b/);
  if (rebMatch) {
    const code = rebMatch[0];
    const reb = rebalances.find(
      (r) => r.transferCode.toUpperCase() === code || r.id.toUpperCase() === code
    );
    if (reb) {
      return {
        reply: pick(lang, {
          om: `**Jijjiirraa Kuusaa Kilaastaroota Gidduu · \`${reb.transferCode}\`**\n\n• **Daandii:** \`${reb.fromHubId}\` (${getClusterById(reb.fromClusterId).code}) → \`${reb.toHubId}\` (${getClusterById(reb.toClusterId).code})\n• **Qabeenya Ergamaa:** Midhaan **${reb.grainQtl.toLocaleString()} Qtl**, Meeshaa Yaalaa **${reb.medicalKits}**, Dunkaana **${reb.shelterKits}**\n• **Haala:** **${reb.status.toUpperCase()}** · Jalqabaa: ${reb.initiatedBy}\n• **Sababa:** ${reb.reason}`,
          am: `**በክላስተሮች መካከል የክምችት ሽግሽግ · \`${reb.transferCode}\`**\n\n• **መስመር:** \`${reb.fromHubId}\` → \`${reb.toHubId}\`\n• **ጭነት:** **${reb.grainQtl.toLocaleString()} ኩንታል** እህል፣ ${reb.medicalKits} ህክምና፣ ${reb.shelterKits} መጠለያ\n• **ሁኔታ:** **${reb.status.toUpperCase()}**\n• **ምክንያት:** ${reb.reason}`,
          en: `**Inter-Cluster Stock Rebalance · \`${reb.transferCode}\`**\n\n• **Route:** \`${reb.fromHubId}\` (${getClusterById(reb.fromClusterId).code}) → \`${reb.toHubId}\` (${getClusterById(reb.toClusterId).code})\n• **Stock Moved:** **${reb.grainQtl.toLocaleString()} Qtl grain**, ${reb.medicalKits} medical kits, ${reb.shelterKits} shelter kits\n• **Status:** **${reb.status.toUpperCase()}** · Initiated by: ${reb.initiatedBy}\n• **Reason:** ${reb.reason}`,
        }),
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        actions: [
          {
            label: pick(lang, { om: 'Kaartaa Mana Kuusaa →', am: 'የመጋዘኖች GIS ካርታ →', en: 'View Hubs on GIS Map →' }),
            type: 'navigate',
            target: 'asset-map',
          },
        ],
        followUps: pickList(lang, {
          om: ['Wal-jijjiirraan kuusaa kilaastaroota gidduu akkamitti hojjeta?', 'Wiirtuu kamtu kuusaa midhaanii guddaa qaba?'],
          am: ['በክላስተሮች መካከል የክምችት ማመጣጠን እንዴት ይሰራል?', 'ትልቁ የእህል ክምችት የት መጋዘን አለ?'],
          en: ['How does cross-cluster rebalancing work?', 'Which hubs have the largest grain stock?'],
        }),
      };
    }
  }

  // 7. Beneficiary Household Lookup: BG-HH-...
  const hhMatch = qUpper.match(/\bBG-HH-[A-Z0-9-]+\b/);
  if (hhMatch) {
    const code = hhMatch[0];
    const hh = live.beneficiaries.find(
      (b) => b.householdCode.toUpperCase() === code || b.id.toUpperCase() === code
    );
    if (hh) {
      const c = getClusterById(hh.clusterId);
      return {
        reply: pick(lang, {
          om: `**Galmee Maatii Deeggaraman · \`${hh.householdCode}\`**\n\n• **Hogganaa Maatii:** ${hh.headOfHousehold} (\`${hh.idNumberMasked}\` · Miseensota: ${hh.familySize})\n• **Bakka:** ${hh.woreda} (${hh.kebele}, ${hh.gare}) — ${c.code}\n• **Haala & Eegumsa:** **${hh.status.toUpperCase()}** · Haala addaa: ${hh.vulnerabilityFlags.join(', ')}\n• **Deeggarsa Dhumaa:** ${hh.lastAidReceivedAt ? new Date(hh.lastAidReceivedAt).toLocaleDateString() : 'Hanga ammaatti hin kennamne'} *(Seerri guyyoota 14 gargaarsa wal-fakkaatu irra deebiin dhorka)*`,
          am: `**የተጠቃሚ ቤተሰብ መዝገብ · \`${hh.householdCode}\`**\n\n• **የቤተሰብ ኃላፊ:** ${hh.headOfHousehold} (\`${hh.idNumberMasked}\` · የቤተሰብ ብዛት: ${hh.familySize})\n• **ቦታ:** ${hh.woreda} (${hh.kebele}, ${hh.gare}) — ${c.code}\n• **ሁኔታ:** **${hh.status.toUpperCase()}** (${hh.vulnerabilityFlags.join(', ')})\n• **የመጨረሻ ድጋፍ:** ${hh.lastAidReceivedAt ? new Date(hh.lastAidReceivedAt).toLocaleDateString() : 'ገና አልተሰጠም'}`,
          en: `**Kebele Beneficiary Household · \`${hh.householdCode}\`** *(Privacy-Masked)*\n\n• **Head of Household:** ${hh.headOfHousehold} (\`${hh.idNumberMasked}\` · Family size: ${hh.familySize})\n• **Location:** ${hh.woreda} (${hh.kebele}, ${hh.gare}) — ${c.code}\n• **Status & Vulnerability:** **${hh.status.toUpperCase()}** · Flags: ${hh.vulnerabilityFlags.join(', ')}\n• **Last Aid Date:** ${hh.lastAidReceivedAt ? new Date(hh.lastAidReceivedAt).toLocaleDateString() : 'None yet'} *(Protected by 14-day duplicate-claim guard)*`,
        }),
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        actions: [
          {
            label: pick(lang, { om: 'Galmee Maatii Bani →', am: 'የተጠቃሚዎች መዝገብ →', en: 'Open Beneficiary Ledger →' }),
            type: 'navigate',
            target: 'beneficiaries',
          },
        ],
        followUps: pickList(lang, {
          om: ['Seerri guyyoota 14 irra-deebii akkamitti hojjeta?', 'Nagahee QR akkamitti mirkaneessina?'],
          am: ['የ14 ቀን ድጋሚ ክፍያ መከላከያ እንዴት ይሰራል?', 'ዜጎች ደረሰኞችን በQR እንዴት ያረጋግጣሉ?'],
          en: ['How does the 14-day duplicate-claim guard work?', 'How can citizens verify receipts?'],
        }),
      };
    }
  }

  // 8. Kebele Distribution Receipt: BG-DIST-...
  const distMatch = qUpper.match(/\bBG-DIST-[A-Z0-9-]+\b/);
  if (distMatch) {
    const code = distMatch[0];
    const rec = distributions.find(
      (d) => d.receiptCode.toUpperCase() === code || d.id.toUpperCase() === code
    );
    if (rec) {
      return {
        reply: pick(lang, {
          om: `**Nagahee Qooda Gargaarsa Gandaa · \`${rec.receiptCode}\`**\n\n• **Maatii:** ${rec.headOfHousehold} (\`${rec.householdCode}\`)\n• **Bakka:** ${rec.woreda} (${rec.kebele}) · Mana Kuusaa: \`${rec.hubId}\`\n• **Gargaarsa Kenname:** **${rec.quantityDisplay}** (\`${rec.aidType}\`)\n• **Raabsaa:** ${rec.distributedBy}${rec.incidentTicket ? ` · Ticket: \`${rec.incidentTicket}\`` : ''}`,
          am: `**የቀበሌ እርዳታ ስርጭት ደረሰኝ · \`${rec.receiptCode}\`**\n\n• **ቤተሰብ:** ${rec.headOfHousehold} (\`${rec.householdCode}\`)\n• **ቦታ:** ${rec.woreda} (${rec.kebele})\n• **የተሰጠ ድጋፍ:** **${rec.quantityDisplay}**\n• **አከፋፋይ:** ${rec.distributedBy}`,
          en: `**Verified Kebele Ration Receipt · \`${rec.receiptCode}\`**\n\n• **Household:** ${rec.headOfHousehold} (\`${rec.householdCode}\`)\n• **Location & Source Hub:** ${rec.woreda} (${rec.kebele}) · \`${rec.hubId}\`\n• **Aid Delivered:** **${rec.quantityDisplay}** (\`${rec.aidType}\`)\n• **Distributed By:** ${rec.distributedBy}${rec.incidentTicket ? ` · Linked Ticket: \`${rec.incidentTicket}\`` : ''}`,
        }),
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        actions: [
          {
            label: pick(lang, { om: 'QR Raabsaa Mirkaneessi →', am: 'የስርጭት QR አረጋግጥ →', en: 'Verify Distribution QR →' }),
            type: 'open-verify',
            target: rec.receiptCode,
          },
          {
            label: pick(lang, { om: 'Galmee Maatii Bani →', am: 'የተጠቃሚዎች መዝገብ →', en: 'Open Beneficiary Ledger →' }),
            type: 'navigate',
            target: 'beneficiaries',
          },
        ],
        followUps: pickList(lang, {
          om: ['Seerri guyyoota 14 irra-deebii akkamitti hojjeta?', 'Nagahee QR akkamitti mirkaneessina?'],
          am: ['የ14 ቀን ድጋሚ ክፍያ መከላከያ እንዴት ይሰራል?', 'ዜጎች ደረሰኞችን በQR እንዴት ያረጋግጣሉ?'],
          en: ['How does the 14-day duplicate-claim guard work?', 'How can citizens verify receipts?'],
        }),
      };
    }
  }

  // 9. Volunteer Certificate Lookup: BG-VOL-CERT-... or VOL-...
  const volMatch = qUpper.match(/\b(?:BG-VOL-CERT-[A-Z0-9-]+|VOL-\d{4}-\d{3,5})\b/);
  if (volMatch) {
    const code = volMatch[0];
    const vol = live.volunteers.find(
      (v) => v.certificateCode.toUpperCase() === code || v.id.toUpperCase() === code
    );
    if (vol) {
      const c = getClusterById(vol.clusterId);
      return {
        reply: pick(lang, {
          om: `**Waraqaa Ragaa Tola-Ooltummaa · \`${vol.certificateCode}\`**\n\n• **Maqaa:** ${vol.fullName} · Sadarkaa: \`${vol.ageGradeTier}\`\n• **Bakka:** ${vol.woreda || c.primaryHubs[0]} — ${c.code} (${c.shortName.om})\n• **Ogummaa & Haala:** ${vol.skills.join(', ')} · **${vol.status.toUpperCase()}**${vol.assignedIncidentTicket ? ` (Ticket: \`${vol.assignedIncidentTicket}\`)` : ''}\n• **Sa'aatii Mirkanaa'e:** **${vol.hoursLogged} sa'aatii**`,
          am: `**የበጎ ፈቃደኛ ሰርተፊኬት · \`${vol.certificateCode}\`**\n\n• **ስም:** ${vol.fullName} · ደረጃ: \`${vol.ageGradeTier}\`\n• **ክላስተር:** ${c.code} (${c.shortName.am})\n• **ሙያ እና ሁኔታ:** ${vol.skills.join(', ')} · **${vol.status.toUpperCase()}**\n• **የተረጋገጠ ሰዓት:** **${vol.hoursLogged} ሰዓታት**`,
          en: `**Volunteer Certificate Lookup · \`${vol.certificateCode}\`**\n\n• **Volunteer:** ${vol.fullName} · Tier: \`${vol.ageGradeTier}\`\n• **Cluster & Duty Area:** ${c.code} (${c.shortName.en}) · ${vol.woreda || c.primaryHubs[0]}\n• **Skills & Status:** ${vol.skills.join(', ')} · **${vol.status.toUpperCase()}**${vol.assignedIncidentTicket ? ` (Assigned: \`${vol.assignedIncidentTicket}\`)` : ''}\n• **Verified Service Hours:** **${vol.hoursLogged} hrs**${vol.hoursHistory?.[0] ? ` (Latest: ${vol.hoursHistory[0].activity})` : ''}`,
        }),
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        actions: [
          {
            label: pick(lang, { om: 'QR Ragaa Tola-Ooltummaa →', am: 'የሰርተፊኬት QR አረጋግጥ →', en: 'Verify Certificate QR →' }),
            type: 'open-verify',
            target: vol.certificateCode,
          },
          {
            label: pick(lang, { om: 'Fuula Tola-Ooltotaa Bani →', am: 'የበጎ ፈቃደኞች ገጽ →', en: 'Open Volunteer Corps →' }),
            type: 'navigate',
            target: 'volunteer',
          },
        ],
        followUps: pickList(lang, {
          om: ['Tola ooltonni akkamitti balaa irratti ramadamu?', 'Sadarkaaleen umrii Gadaa hundi maal fa’a?'],
          am: ['በጎ ፈቃደኞች ለአደጋ ምላሽ እንዴት ይመደባሉ?', 'ሁሉም የገዳ የዕድሜ እርከኖች ምን ምን ናቸው?'],
          en: ['How do volunteers get assigned to incidents?', 'What are all the Gadaa age grades?'],
        }),
      };
    }
  }

  // 10. Specific Project ID: proj-001..proj-008 or Vacancy ID: vac-001..vac-004
  const projIdMatch = qUpper.match(/\bPROJ-00[1-8]\b/);
  if (projIdMatch) {
    const p = infrastructureProjects.find((item) => item.id.toUpperCase() === projIdMatch[0]);
    if (p) {
      return buildSpecificProjectResponse(p.id, lang);
    }
  }

  const vacIdMatch = qUpper.match(/\bVAC-00[1-4]\b/);
  if (vacIdMatch) {
    const v = vacanciesData.find((item) => item.id.toUpperCase() === vacIdMatch[0]);
    if (v) {
      return buildVacanciesResponse(v.id, lang);
    }
  }

  return null;
}

function buildSpecificProjectResponse(projectId: string, lang: Language): BusaAIResponse {
  const p = infrastructureProjects.find((item) => item.id === projectId) || infrastructureProjects[0];
  const c = getClusterById(p.clusterId);
  return {
    reply: pick(lang, {
      om: `**Pirojektii Bu'uuraa Misoomaa · \`${p.id}\`**\n\n• **Maqaa:** ${p.name.om}\n• **Kilaastara & Godina:** ${c.code} · ${p.zoneName}\n• **Baajata & Raawwii:** **${formatETB(p.budgetETB)}** · Raawwii **${p.completionPercentage}%** (*${p.status.replace(/_/g, ' ').toUpperCase()}*)\n• **Fayyadamtoota:** **${p.beneficiariesCount.toLocaleString()}+**\n• **Konteeraaktara & Qorannoo:** ${p.contractor} (Sakatta'iinsa dhuma: ${p.lastInspectionDate})\n\n${p.description.om}`,
      am: `**የልማትና የመሠረተ ልማት ፕሮጀክት · \`${p.id}\`**\n\n• **ስም:** ${p.name.am}\n• **ክላስተር እና ቦታ:** ${c.code} · ${p.zoneName}\n• **በጀት እና አፈጻጸም:** **${formatETB(p.budgetETB)}** · **${p.completionPercentage}%** ተጠናቋል (*${p.status.replace(/_/g, ' ').toUpperCase()}*)\n• **ተጠቃሚዎች:** **${p.beneficiariesCount.toLocaleString()}+**\n• **አስፈጻሚ:** ${p.contractor} (የመጨረሻ ፍተሻ፡ ${p.lastInspectionDate})\n\n${p.description.am}`,
      en: `**Infrastructure Asset Profile · \`${p.id}\`**\n\n• **Project:** ${p.name.en}\n• **Cluster & Zone:** ${c.code} · ${p.zoneName}\n• **Budget & Progress:** **${formatETB(p.budgetETB)}** · **${p.completionPercentage}% complete** (*${p.status.replace(/_/g, ' ').toUpperCase()}*)\n• **Citizens Served:** **${p.beneficiariesCount.toLocaleString()}+**\n• **Contractor & Inspection:** ${p.contractor} (Last inspected: ${p.lastInspectionDate})\n\n**Scope:** ${p.description.en}`,
    }),
    detectedLanguage: lang,
    source: 'busa-trained-kb',
    actions: [
      {
        label: pick(lang, { om: 'Kaartaa GIS & Pirojektoota Bani →', am: 'GIS ካርታ እና ፕሮጀክቶችን ክፈት →', en: 'Inspect on GIS Asset Map →' }),
        type: 'navigate',
        target: 'asset-map',
      },
    ],
    followUps: pickList(lang, {
      om: ['Pirojektoota misoomaa 8n hunda agarsiisi', 'Wiirtuu kamtu kuusaa midhaanii guddaa qaba?'],
      am: ['ሁሉንም 8 የመሠረተ ልማት ፕሮጀክቶች አሳየኝ', 'ትልቁ የእህል ክምችት የት መጋዘን አለ?'],
      en: ['List all 8 infrastructure projects', 'Which hubs have the largest grain stock?'],
    }),
  };
}

function buildVacanciesResponse(targetVacId: string | null, lang: Language): BusaAIResponse {
  const totalOpen = vacanciesData.reduce((s, v) => s + v.positionsOpen, 0);
  if (targetVacId) {
    const v = vacanciesData.find((x) => x.id === targetVacId);
    if (v) {
      const c = getClusterById(v.clusterId);
      return {
        reply: pick(lang, {
          om: `**Carraa Hojii Banaa · \`${v.id}\`**\n\n• **Gita Hojii:** ${v.title.om}\n• **Kutaa & Kilaastara:** ${v.department} (${c.code})\n• **Bakka Hojii:** ${v.dutyStation} · Gosa: ${v.employmentType}\n• **Baay'ina & Guyyaa Dhuma:** **Bakka ${v.positionsOpen} banaa** · Dhuma galmee: **${v.deadline}**\n• **Ulaagaalee Barbaachisan:**\n  - ${v.requirements.join('\n  - ')}\n\n${v.description.om}`,
          am: `**ክፍት የስራ ማስታወቂያ · \`${v.id}\`**\n\n• **የስራ መደብ:** ${v.title.am}\n• **መምሪያ:** ${v.department} (${c.code})\n• **የስራ ቦታ:** ${v.dutyStation} · ${v.employmentType}\n• **ክፍት ቦታዎች እና ማብቂያ:** **${v.positionsOpen} ቦታዎች** · የመጨረሻ ቀን፡ **${v.deadline}**\n• **መስፈርቶች:**\n  - ${v.requirements.join('\n  - ')}\n\n${v.description.am}`,
          en: `**Open Position Details · \`${v.id}\`**\n\n• **Role:** ${v.title.en}\n• **Directorate:** ${v.department} (${c.code})\n• **Duty Station:** ${v.dutyStation} · Type: ${v.employmentType}\n• **Openings & Deadline:** **${v.positionsOpen} positions** · Apply by **${v.deadline}**\n• **Requirements:**\n  - ${v.requirements.join('\n  - ')}\n\n**Mandate:** ${v.description.en}`,
        }),
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        actions: [
          {
            label: pick(lang, { om: 'Fuula Carraa Hojii Bani →', am: 'ክፍት የስራ ቦታዎች ገጽ →', en: 'Apply on Careers Portal →' }),
            type: 'navigate',
            target: 'careers',
          },
        ],
        followUps: pickList(lang, {
          om: ['Carraa hojii banaa hunda agarsiisi', 'Tola ooltummaan akkamitti galmaa’ama?'],
          am: ['ሁሉንም ክፍት የስራ ቦታዎች አሳየኝ', 'በጎ ፈቃደኛ ሆኖ እንዴት መመዝገብ ይቻላል?'],
          en: ['Show all open vacancies', 'How do volunteers get assigned to incidents?'],
        }),
      };
    }
  }

  const list = vacanciesData
    .map(
      (v) =>
        `• **\`${v.id}\` · ${pick(lang, v.title)}** — ${v.dutyStation} · **${v.positionsOpen} pos** · Deadline: **${v.deadline}**`
    )
    .join('\n');

  return {
    reply: pick(lang, {
      om: `**Carraawwan Hojii Banaa Buusaa Gonofaa (${vacanciesData.length} Gitoota · Bakka ${totalOpen}):**\n\n${list}\n\n*Hubachiisa:* Afaan Oromoo, Amaariffaa fi Ingiliffaa dubbachuun ulaagaa ijoo dha. Fuula **Careers** irratti kallattiin iyyachuu dandeessa.`,
      am: `**የቡሳ ጎኖፋ ክፍት የስራ ቦታዎች (${vacanciesData.length} መደቦች · ${totalOpen} ቦታዎች):**\n\n${list}\n\n*ማሳሰቢያ:* በኦሮምኛ፣ በአማርኛ እና በእንግሊዝኛ መግባባት አስፈላጊ ነው።`,
      en: `**Current Busa Gonofaa Staff Vacancies (${vacanciesData.length} Roles · ${totalOpen} Open Positions):**\n\n${list}\n\n*Eligibility:* Trilingual proficiency (Afaan Oromoo, Amharic, English) is required. Apply directly on the **Careers** portal.`,
    }),
    detectedLanguage: lang,
    source: 'busa-trained-kb',
    actions: [
      {
        label: pick(lang, { om: 'Carraa Hojii (Careers) Bani →', am: 'የስራ ማስታወቂያዎችን ክፈት →', en: 'View Open Vacancies →' }),
        type: 'navigate',
        target: 'careers',
      },
      {
        label: pick(lang, { om: 'Tola Ooltummaa Galmaa’i →', am: 'በጎ ፈቃደኛ ይሁኑ →', en: 'Join Volunteer Corps →' }),
        type: 'navigate',
        target: 'volunteer',
      },
    ],
    followUps: pickList(lang, {
      om: ['Gita hojii GIS Analyst (vac-001) ibsi', 'Gita hojii Mana Kuusaa Yaabeelloo (vac-002)'],
      am: ['የGIS ባለሙያ የስራ መደብ (vac-001) አስረዳኝ', 'በጎ ፈቃደኞች ለአደጋ ምላሽ እንዴት ይመደባሉ?'],
      en: ['Tell me about the GIS Analyst role', 'Tell me about the Yabelo Warehouse role'],
    }),
  };
}

type TopicId =
  | 'dispatch_workflow'
  | 'rebalance_stock'
  | 'largest_stock_hubs'
  | 'inkind_manifest_howto'
  | 'payment_confirmation_flow'
  | 'payment_gateways_list'
  | 'gadaa_age_grades'
  | 'offline_kebele_sync'
  | 'gadisa_dual_signoff'
  | 'volunteer_workflow'
  | 'beneficiary_duplicate_guard'
  | 'programs_mandate'
  | 'infrastructure_projects'
  | 'vacancies_careers'
  | 'clearinghouse_docs'
  | 'command_rbac_guide'
  | 'contact_hq_attribution'
  | 'zero_aid_dependency'
  | 'about_overview'
  | 'laws_identity'
  | 'clusters_governance'
  | 'donate_gumaata'
  | 'crisis_ussd'
  | 'warehouses_agro'
  | 'gadisa_assembly'
  | 'culture_oromo'
  | 'volunteer_careers'
  | 'early_warning_weather'
  | 'beneficiary_verify'
  | 'live_status';

interface BuiltSection {
  topic: TopicId;
  reply: string;
  actions: AIGuideAction[];
  followUps: string[];
}

function renderTopic(
  topic: TopicId,
  lang: Language,
  live: LivePortalSnapshot,
  lowerQuery: string
): BuiltSection {
  const manifests = live.inKindManifests ?? [];
  const distributions = live.distributions ?? [];
  const alerts = live.earlyWarningAlerts ?? [];
  const rebalances = live.rebalanceTransfers ?? [];

  const openIncidents = live.incidents.filter((i) => i.status !== 'resolved');
  const criticalCount = openIncidents.filter((i) => i.severity === 'critical').length;
  const totalGrainQtl = live.warehouseHubs.reduce((s, h) => s + h.grainStockQtl, 0);
  const settledDonations = live.monetaryDonations.filter((d) => d.status === 'settled');
  const pendingDonations = live.monetaryDonations.filter((d) => d.status === 'pending');
  const totalPaidETB = settledDonations.reduce((s, d) => s + d.amountETB, 0);
  const activeConvoys = live.convoyMissions.filter((m) => m.checkpointStatus !== 'delivered').length;
  const pendingGadisaBudgets = live.budgetAllocations.filter((b) => b.status === 'pending_gadisa');

  switch (topic) {
    case 'dispatch_workflow':
      return {
        topic,
        reply: pick(lang, {
          om: `**Adeemsa Balaan Erga Bobbaafamee Booda (Dispatch -> Convoy -> POD):**\n\n1. **Qorannoo & Yeroo SLA:** Iyyannoon haaraan *Pending* ta'ee seena (SLA: **Critical 4h, High 12h, Medium 24h, Low 48h**). Triage Copilot hub dhihoo fi fe'umsa eera.\n2. **Hir'isa Kuusaa & Konvooyii (\`BG-CNV-2026-...\`) Uumuu:** Yeroo *Dispatched* ta'u, midhaanii fi meeshaan Mana Kuusaa irraa hir'atee konvooyiin lakkoofsa gabatee konkolaataa, bilbila konkolaachisaa, ETA fi tola-ooltota waliin uumama.\n3. **Checkpoints 4 Konvooyii:**\n   • \`Loading at Hub\` (Mana Kuusaa irratti fe'uu)\n   • \`In Transit\` (Karaa irra jiru)\n   • \`Kebele Gate\` (Karra Gandaa ga'e)\n   • \`POD Delivered\` (**Mirkaneessa Ga'umsa Qabatamaa**)\n4. **Xumura & Raabsaa Gandaa:** POD galmaa'een iyyannoon ofumaan *Resolved* ta'ee maatii galmaa'aniif nagahee **QR (\`BG-DIST-2026-...\`)**n kennama.\n\n*Amma konvooyiin **${activeConvoys}** imala irra jiru; iyyannoo **${openIncidents.length}** banaa dha.*`,
          am: `**አደጋ ከተላከ (Dispatch) በኋላ ያለው የስምሪትና POD ሂደት:**\n\n1. **ልየታና የSLA ጊዜ:** ሪፖርቱ ሲገባ (SLA፡ **Critical 4ሰዓት፣ High 12ሰዓት፣ Medium 24ሰዓት፣ Low 48ሰዓት**) ረዳት AI የቅርቡን ማዕከልና ጭነት ይመርጣል።\n2. **የመጋዘን ቅናሽ እና ኮንቮይ (\`BG-CNV-2026-...\`) መፍጠር:** ሲላክ (Dispatched) እህልና ቁሳቁስ ከመጋዘን ተቀንሶ የተሽከርካሪ ታርጋ፣ የሹፌር ስልክ እና በጎ ፈቃደኛ አጃቢዎች ያሉት ኮንቮይ ይፈጠራል።\n3. **4ቱ የኮንቮይ ደረጃዎች (Checkpoints):**\n   • \`Loading at Hub\` (በመጋዘን መጫን)\n   • \`In Transit\` (በጉዞ ላይ)\n   • \`Kebele Gate\` (ቀበሌ በር መድረስ)\n   • \`POD Delivered\` (የመጨረሻ የርክክብ ማረጋገጫ POD)\n4. **መዝጋትና የቀበሌ ስርጭት:** POD ሲመዘገብ ቲኬቱ ወደ *Resolved* ተቀይሮ ለቤተሰቦች በQR (\`BG-DIST-...\`) ይከፋፈላል።`,
          en: `**What Happens After Dispatch (Convoy Checkpoints & Proof-of-Delivery):**\n\n1. **Triage & SLA Clock:** Incoming incidents follow SLA targets (**Critical: 4h, High: 12h, Medium: 24h, Low: 48h**). After verification, the Triage Copilot selects the nearest stocked hub and cargo mix.\n2. **Atomic Hub Deduction & Convoy Creation:** Dispatching deducts grain, medical, and shelter stock from the source Mana Kuusaa hub and spawns a **Fleet Convoy (\`BG-CNV-2026-...\`)** with vehicle plate, driver phone, ETA hours, and volunteer escorts.\n3. **4 Physical Convoy Checkpoints:**\n   • \`loading_at_hub\` — Loading at Hub\n   • \`in_transit\` — In Transit along cluster corridor\n   • \`kebele_checkpoint\` — Arrived at Kebele Gate\n   • \`delivered\` — **POD Delivered** *(Commander logs Proof-of-Delivery notes)*\n4. **Auto-Resolution & Last-Mile Rationing:** Recording final POD optionally marks the linked ticket **\`RESOLVED\`**, while Kebele officers issue household rations verified via **\`BG-DIST-2026-...\`** QR receipts.\n\n*Live right now: **${activeConvoys}** active convoys tracked across Oromia (e.g. \`${live.convoyMissions[0]?.convoyCode || 'BG-CNV-2026-401'}\`).*`,
        }),
        actions: [
          {
            label: pick(lang, { om: 'Wiirtuu Ajajaa & Fleet Bani →', am: 'የኮንቮይ መቆጣጠሪያ ክፈት →', en: 'Open Fleet Dispatch Console →' }),
            type: 'navigate',
            target: 'rbac-admin',
          },
          {
            label: pick(lang, { om: 'Wiirtuu Balaa (*8181#) →', am: 'የአደጋ ማዕከል (*8181#) →', en: 'Track Tickets in Crisis Center →' }),
            type: 'navigate',
            target: 'crisis-center',
          },
        ],
        followUps: pickList(lang, {
          om: ['BG-CNV-2026-401 ilaali', 'Wal-jijjiirraan kuusaa kilaastaroota gidduu akkamitti hojjeta?', 'Seera mirkaneessa dachaa Gaaddisaa ibsi'],
          am: ['BG-CNV-2026-401 አሳየኝ', 'በክላስተሮች መካከል የክምችት ማመጣጠን እንዴት ይሰራል?', 'የጋዲሳ ጥምር ፊርማ ደንብን አስረዳ'],
          en: ['Inspect convoy BG-CNV-2026-401', 'How does cross-cluster rebalancing work?', 'How does the 14-day duplicate-claim guard work?'],
        }),
      };

    case 'rebalance_stock': {
      const deficitHubs = live.warehouseHubs.filter(
        (h) => h.currentStockTons / h.capacityTons < 0.72 || h.grainStockQtl < 245000
      );
      const sortedSurplus = [...live.warehouseHubs].sort((a, b) => b.grainStockQtl - a.grainStockQtl);
      const latestReb = rebalances[0];
      return {
        topic,
        reply: pick(lang, {
          om: `**Wal-Jijjiirraa Kuusaa Kilaastaroota Gidduu (Cross-Cluster Rebalancing):**\n\n• **Seera Akeekkachiisaa (<72% / <245k Qtl):** Manni kuusaa kamiyyuu yoo guutiinsi isaa **72% gadi** ta'e ykn midhaan **245,000 Qtl gadi** qabaate, sirni akkaataa gorsa ofumaa tiin gara wiirtuu irraa hafaa (**${sortedSurplus[0]?.location.split(' (')[0] || 'Adama'}**) irraa fe'umsa eera.\n• **Haala Ammaa:** Wiirtuulee hir'ina qaban (${deficitHubs.length}): ${deficitHubs.map((h) => `${getClusterById(h.clusterId).code} (${h.grainStockQtl.toLocaleString()} Qtl)`).join(', ') || 'Hundi nagaa dha'}.\n• **Raawwii Qabatamaa:** Ogeessi *manage_warehouses* transfer \`BG-REB-2026-...\` yeroo ergu, kuusaa midhaanii, qorichaa fi dunkaanaa hub ergaa irraa hir'isee kan fudhatutti dabala (\`0.1t/Qtl\`, \`0.02t/kit\`) fi Audit Log galmeessa.\n${latestReb ? `• **Jijjiirraa Dhuma:** \`${latestReb.transferCode}\` — **${latestReb.grainQtl.toLocaleString()} Qtl** (${latestReb.fromHubId} → ${latestReb.toHubId})` : ''}`,
          am: `**በክላስተሮች መካከል የመጋዘን ክምችት ማመጣጠን (Cross-Cluster Rebalancing):**\n\n• **የእጥረት መለኪያ (<72% / <245k ኩንታል):** የማንኛውም ክላስተር መጋዘን ሙሌት **ከ72% በታች** ወይም እህሉ **ከ245,000 ኩንታል በታች** ሲሆን፣ ሲስተሙ በራሱ ከተትረፈረፈው መጋዘን (**${sortedSurplus[0]?.grainStockQtl.toLocaleString()} ኩንታል**) እንዲሸጋሸግ ይመክራል።\n• **አሁን እጥረት ላይ ያሉ (${deficitHubs.length}):** ${deficitHubs.map((h) => `${getClusterById(h.clusterId).code} (${h.grainStockQtl.toLocaleString()} ኩንታል)`).join(', ') || 'ሁሉም የተሟሉ ናቸው'}።\n• **ሂደት:** \`BG-REB-2026-...\` ሽግሽግ ሲፈጸም እህል፣ መድሃኒትና ድንኳን ከላኪው ተቀንሶ ለተቀባዩ መጋዘን ይጨመራል።${latestReb ? `\n• **የቅርብ ሽግሽግ:** \`${latestReb.transferCode}\` — **${latestReb.grainQtl.toLocaleString()} ኩንታል** (${latestReb.fromHubId} → ${latestReb.toHubId})` : ''}`,
          en: `**How Cross-Cluster Stock Rebalancing Works:**\n\n• **Automatic Deficit Trigger:** Any Mana Kuusaa Hub below **72% tonnage capacity** (\`currentStockTons / capacityTons < 0.72\`) or below **245,000 Qtl grain** is flagged as a deficit hub, while the top surplus hub leads replenishment.\n• **Live Deficit Hubs (${deficitHubs.length}):** ${deficitHubs.map((h) => `${getClusterById(h.clusterId).code} \`${h.id}\` (${h.grainStockQtl.toLocaleString()} Qtl, ${Math.round((h.currentStockTons / h.capacityTons) * 100)}%)`).join(' · ') || 'All hubs above threshold'}.\n• **Atomic Execution:** Logistics officers (\`manage_warehouses\`) submit a \`BG-REB-2026-...\` transfer specifying grain Qtl, medical kits, and shelter kits. Stock is atomically deducted from the surplus depot and credited to the receiving hub (\`0.1 t/Qtl\`, \`0.02 t/kit\`) with a permanent audit entry.\n${latestReb ? `• **Recent Rebalance:** \`${latestReb.transferCode}\` moved **${latestReb.grainQtl.toLocaleString()} Qtl grain**, ${latestReb.medicalKits} med kits & ${latestReb.shelterKits} shelter kits from \`${latestReb.fromHubId}\` → \`${latestReb.toHubId}\`.` : ''}`,
        }),
        actions: [
          {
            label: pick(lang, { om: 'Mana Kuusaa Command Bani →', am: 'የመጋዘን መቆጣጠሪያ ክፈት →', en: 'Manage Rebalancing in Console →' }),
            type: 'navigate',
            target: 'rbac-admin',
          },
          {
            label: pick(lang, { om: 'Kaartaa GIS Hubootaa →', am: 'የመጋዘኖች GIS ካርታ →', en: 'Inspect Hubs on GIS Map →' }),
            type: 'navigate',
            target: 'asset-map',
          },
        ],
        followUps: pickList(lang, {
          om: ['Wiirtuu kamtu kuusaa midhaanii guddaa qaba?', 'BG-REB-2026-091 ilaali', 'Midhaan ykn loon Mana Kuusaaf akkamitti gumaachina?'],
          am: ['ትልቁ የእህል ክምችት የት መጋዘን አለ?', 'BG-REB-2026-091 አሳየኝ', 'እህል ወይም ከብት ለማና ኩሳ እንዴት መለገስ ይቻላል?'],
          en: ['Which hubs have the largest grain stock?', 'Inspect rebalance BG-REB-2026-091', 'How to donate grain or cattle to Mana Kuusaa?'],
        }),
      };
    }

    case 'largest_stock_hubs': {
      const ranked = [...live.warehouseHubs].sort((a, b) => b.grainStockQtl - a.grainStockQtl);
      const rankedLines = ranked
        .map((h, idx) => {
          const fillPct = Math.round((h.currentStockTons / h.capacityTons) * 100);
          return `${idx + 1}. **${getClusterById(h.clusterId).code} · ${h.location.split(' (')[0]}** (\`${h.id}\`) — **${h.grainStockQtl.toLocaleString()} Qtl** grain (${fillPct}% capacity) · ${h.medicalKitsCount.toLocaleString()} med kits · ${h.livestockHoldingHead.toLocaleString()} livestock · Chief: ${h.chiefCoordinator.split(' (')[0]} (\`${h.contactPhone}\`)`;
        })
        .join('\n');

      return {
        topic,
        reply: pick(lang, {
          om: `**Sadarkaa Kuusaa Midhaanii Wiirtuulee 6n (Kan Guddaa Irraa Gara Xiqqaatti):**\nWalumaagalatti **${totalGrainQtl.toLocaleString()} Qtl** kuufamee jira:\n\n${rankedLines}\n\n• **Wiirtuuwwan Oomisha Makaanaayizdii:** Harawwa Baalee (48,500 ha · 1,420k Qtl), Warshaa Nyaataa Adaamaa (18,500 ha · 680k Qtl), fi Shaashamannee (20,000 ha · 540k Qtl).`,
          am: `**የ6ቱ ማና ኩሳ መጋዘኖች የእህል ክምችት ደረጃ (ከትልቁ ወደ ትንሹ):**\nጠቅላላ ክምችት **${totalGrainQtl.toLocaleString()} ኩንታል**:\n\n${rankedLines}\n\n• **ሜካናይዝድ የስንዴ ልማት ማዕከላት:** ባሌ ሀረዋ (48,500 ሄ/ር · 1,420k ኩ/ል)፣ አዳማ ምግብ ኢንዱስትሪ (680k ኩ/ል)፣ ሻሸመኔ (540k ኩ/ል)።`,
          en: `**Live Mana Kuusaa Grain Stock Ranking Across All 6 Hubs:**\nTotal sovereign grain reserve: **${totalGrainQtl.toLocaleString()} Qtl** across 6 Grade-A Hubs:\n\n${rankedLines}\n\n**Top Producer Backing:** **Bale Harawwa & Dambal** (48,500 ha · 1,420k Qtl wheat), **Adama Food Complex** (18,500 ha · 680k Qtl rations), and **Shashemene/West Arsi** (20,000 ha · 540k Qtl).`,
        }),
        actions: [
          {
            label: pick(lang, { om: 'Kaartaa GIS irratti Ilaali →', am: 'በGIS ካርታ ይመልከቱ →', en: 'Inspect Warehouses on GIS Map →' }),
            type: 'navigate',
            target: 'asset-map',
          },
          {
            label: pick(lang, { om: 'Midhaan Mana Kuusaaf Gumaachi →', am: 'ለማና ኩሳ እህል ይለግሱ →', en: 'Donate Commodities to Mana Kuusaa →' }),
            type: 'navigate',
            target: 'mobilization',
          },
        ],
        followUps: pickList(lang, {
          om: ['Wal-jijjiirraan kuusaa kilaastaroota gidduu akkamitti hojjeta?', 'Midhaan ykn loon Mana Kuusaaf akkamitti gumaachina?', 'Of-danda’ummaan (Zero Aid Dependency) akkamitti dhugooma?'],
          am: ['በክላስተሮች መካከል የክምችት ማመጣጠን እንዴት ይሰራል?', 'እህል ወይም ከብት ለማና ኩሳ እንዴት መለገስ ይቻላል?', 'ከተረጂነት መውጣት እንዴት ይሳካል?'],
          en: ['How does cross-cluster rebalancing work?', 'How to donate grain or cattle to Mana Kuusaa?', 'How does Busa Gonofaa prevent aid dependency?'],
        }),
      };
    }

    case 'inkind_manifest_howto':
      return {
        topic,
        reply: pick(lang, {
          om: `**Midhaan, Loon ykn Meeshaa Mana Kuusaa Midhaaniif Akkamitti Gumaachina?**\n\n1. **Fuula \`Gumaata Mobilization\` -> Tabii \`In-Kind (Mana Kuusaa)\` bani.**\n2. **Tarkaanfii 3n Guuti:**\n   • **Tarkaanfii 1 — Gosa Qabeenyaa Filadhu:** *Midhaan (Qtl)*, *Loon/Beeylada (Mataa)*, *Qorichaa fi Nyaata Daa'immanii*, *Meeshaa Ijaarsaa/Dunkaanaa*, ykn *Kuusaa Bishaanii*.\n   • **Tarkaanfii 2 — Ulfaatina, Madda & QA:** Baay'ina, ulfaatina (Kg), sadarkaa qulqullinaa (\`Grade A\`, \`Grade B\`, \`Moisture Check\`), fi Kilaastara/Godina/Aanaa/Ganda guuti — hubiin Kilaastaraa ofumaan filatama.\n   • **Tarkaanfii 3 — Cargo Token (\`BG-MK-...\`) fi QR Maxxansi:** Yeroo intarneetiin hin jirre IndexedDB keessatti kuufama.\n3. **Adeemsa Mana Kuusaa (4 Stages):** \`Pledged\` → \`In Transit\` → \`Verified & Ingested\` *(qulqullinni yeroo mirkanaa'u kuusaan hubii ofumaan dabala!)* → \`Distributed\`.\n\n*Amma manifestiin **${manifests.length}** galmee live keessa jiru (fkn \`${manifests[0]?.trackingCode || 'BG-IK-2026-901'}\`).*`,
          am: `**እህል፣ ከብት ወይም ቁሳቁስ ለማና ኩሳ እንዴት መለገስ ይቻላል?**\n\n1. **\`Gumaata Mobilization\` ገጽ ውስጥ \`In-Kind / Mana Kuusaa\` የሚለውን ይምረጡ።**\n2. **ባለ 3 ደረጃ ምዝገባ:**\n   • **ደረጃ 1 — አይነት መምረጥ:** *እህል (ኩንታል)*፣ *ከብት/እንስሳት*፣ *ህክምና/አልሚ ምግብ*፣ *መጠለያ/ቁሳቁስ* ወይም *የውሃ ማጠራቀሚያ*።\n   • **ደረጃ 2 — መጠን፣ መነሻ እና ጥራት:** ክብደት (ኪ.ግ)፣ የጥራት ደረጃ (\`Grade A / Grade B\`) እና ክላስተር/ወረዳ/ቀበሌ ይሙሉ።\n   • **ደረጃ 3 — የጭነት ቶከን (\`BG-MK-...\`) እና QR ያግኙ** (ከመስመር ውጭ IndexedDB ላይ ይቀመጣል)።\n3. **የመጋዘን ሂደት:** \`Pledged\` → \`In Transit\` → \`Verified & Ingested\` *(በክብደትና ጥራት ሲረጋገጥ የመጋዘኑ ክምችት በራሱ ይጨምራል!)* → \`Distributed\`።`,
          en: `**How to Donate Grain, Livestock, or Commodities to Mana Kuusaa (3-Step In-Kind Pipeline):**\n\n1. Open **Gumaata Mobilization** and switch to the **In-Kind / Mana Kuusaa** pipeline.\n2. **Complete the 3 Steps:**\n   • **Step 1 — Property Category:** Choose **Grain** (*Quintals*), **Livestock** (*Head count*), **Medical/CMAM Nutrition**, **Building/Shelter Kits**, or **Water Storage**.\n   • **Step 2 — Weight, QA & Origin Hierarchy:** Enter quantity, estimated kg, QA grade (\`Grade A\`, \`Grade B\`, \`Moisture Check\`), donor phone, and Cluster -> Legacy Zone -> Aanaa -> Kebele. The system auto-routes to that Cluster's Grade-A Hub.\n   • **Step 3 — Printable Cargo Token (\`BG-MK-...\`):** Generates a QR-backed drop-off slip (*queues safely in IndexedDB if offline*).\n3. **4-Stage Warehouse Lifecycle:** \`pledged\` -> \`in_transit\` -> \`verified_ingested\` *(once weighted/verified by QA officers, hub stock automatically increases!)* -> \`distributed\`.\n\n*Try inspecting sample manifest \`${manifests[0]?.trackingCode || 'BG-IK-2026-901'}\` or \`${manifests[1]?.trackingCode || 'BG-IK-2026-902'}\`.*`,
        }),
        actions: [
          {
            label: pick(lang, { om: 'Mana Kuusaa In-Kind Bani →', am: 'የዓይነት ድጋፍ (Mana Kuusaa) ክፈት →', en: 'Open In-Kind Donation Pipeline →' }),
            type: 'navigate',
            target: 'mobilization',
          },
          {
            label: pick(lang, { om: 'QR Fe’umsaa Mirkaneessi →', am: 'የጭነት QR አረጋግጥ →', en: 'Verify Cargo Token →' }),
            type: 'open-verify',
            target: manifests[0]?.trackingCode || 'BG-IK-2026-901',
          },
        ],
        followUps: pickList(lang, {
          om: ['BG-IK-2026-901 ilaali', 'Wiirtuu kamtu kuusaa midhaanii guddaa qaba?', 'Gumaata CBE & Telebirr akkamitti ergina?'],
          am: ['BG-IK-2026-901 አሳየኝ', 'ትልቁ የእህል ክምችት የት መጋዘን አለ?', 'በCBE እና ቴሌብር ጉማታ እንዴት እንልካለን?'],
          en: ['Inspect manifest BG-IK-2026-901', 'Which hubs have the largest grain stock?', 'Why does a transfer say Pending Admin Confirmation?'],
        }),
      };

    case 'payment_confirmation_flow': {
      const pendingExample = pendingDonations[0];
      return {
        topic,
        reply: pick(lang, {
          om: `**Maaliif Kaffaltiin *"Pending Admin Confirmation"* Jedha? (Sirna Iftoominaa):**\n\n• **Ittisa Galmee Sobaa:** Gumaanni maallaqaa haaraan hundi yeroo toora interneetii ykn slip galmaa'u jalqaba haala **\`Pending Admin Confirmation\`** jedhuun seena malee ofumaan ida'ama herrega uummataatti hin dabalamu.\n• **Adeemsa Mirkaneessaa (Step-by-Step):**\n  1. Gumaachaan gara CBE **\`1000309599164\`** ykn Telebirr **\`0919639519\`** ergee nagahee/suuraa slip ykn koodii SMS/FT (\`TB-...\`, \`FT...\`) galcha.\n  2. Ogeessi Faayinaansii/Command Admin (\`confirm_payments\`) baankii waliin wal-bira qabee murtoo lama keessaa tokko kenna:\n     - **Confirmed Paid ✓ (\`settled\`):** Maallaqni herrega Kilaastaraatti ni ida'ama; Ragaa QR Dambii 235 ni bana; Audit Log irratti maqaa mirkaneessaatiin galmaa'a.\n     - **Not Paid (\`failed\`):** Yoo kaffaltiin hin argamne ni kufa.\n\n*Amma gumaanni mirkanaa'e **${settledDonations.length}** (${formatETB(totalPaidETB)}) jira; mirkaneessa eeggataa kan jiru **${pendingDonations.length}** (${pendingExample ? `\`${pendingExample.transactionHash}\`` : '0'}) dha.*`,
          am: `**የጉማታ ክፍያ ለምን *"Pending Admin Confirmation"* ይላል? (የግልጽነት ስርዓት):**\n\n• **ትክክለኛነትን ማረጋገጥ:** ማንኛውም አዲስ የገንዘብ መዋጮ ሲመዘገብ ወዲያውኑ ወደ ይፋዊ ድምር ከመግባቱ በፊት በ**\`Pending Admin Confirmation\`** ሁኔታ ይቆያል።\n• **የማረጋገጫ ሂደት:**\n  1. ለጋሹ ወደ CBE **\`1000309599164\`** ወይም ቴሌብር **\`0919639519\`** ከላከ በኋላ የባንክ ደረሰኝ/SMS ኮድ (\`TB-...\`, \`FT...\`) ያያይዛል።\n  2. የፋይናንስ/አመራር አስተዳዳሪ ከባንክ ስቴትመንት ጋር በማገናዘብ ይወስናል፡\n     - **Confirmed Paid ✓ (\`settled\`):** ወደ ክላስተር በጀት ይደመራል፣ የQR ሰርተፊኬት ይሰራል።\n     - **Not Paid (\`failed\`):** ክፍያው ካልተገኘ ውድቅ ይደረጋል።\n\n*በአሁኑ ወቅት **${settledDonations.length}** የተረጋገጡ እና **${pendingDonations.length}** በመጠባበቅ ላይ ያሉ (${pendingExample ? `ለምሳሌ \`${pendingExample.transactionHash}\`` : '0'}) አሉ።*`,
          en: `**Why Transfers Show *"Pending Admin Confirmation"* (Audit Safeguard):**\n\nEvery user-submitted cash transfer enters as **\`Pending Admin Confirmation\`** so unverified entries can never inflate live Cluster balances until bank/mobile money settlement is verified:\n\n1. **Donor Submission:** You transfer via CBE (\`1000309599164\`), Telebirr (\`0919639519\`), Chapa, or Diaspora rails and attach your reference code (\`TB-...\`, \`FT...\`) or slip image.\n2. **Command Finance Reconciliation:** An authorized admin (\`confirm_payments\` clearance: System Admin, Cluster VP, or Gaaddisa Auditor) cross-checks the bank statement and marks either:\n   • **Confirmed Paid ✓ (\`settled\`):** Credits the Cluster's live Gumaata pool, enables your verifiable **Regulation 235 QR Certificate**, and logs the verifier's name & timestamp in the Audit Trail.\n   • **Not Paid (\`failed\`):** Rejects unconfirmed slips with a documented note.\n\n*Live Ledger: **${settledDonations.length} Confirmed Paid** (${formatETB(totalPaidETB)}) · **${pendingDonations.length} Pending**${pendingExample ? ` (e.g. \`${pendingExample.transactionHash}\` — ETB ${pendingExample.amountETB.toLocaleString()})` : ''}.*`,
        }),
        actions: [
          ...(pendingExample
            ? [
                {
                  label: pick(lang, {
                    om: `${pendingExample.transactionHash} Mirkaneessi →`,
                    am: `${pendingExample.transactionHash} አረጋግጥ →`,
                    en: `Inspect ${pendingExample.transactionHash} →`,
                  }),
                  type: 'open-verify' as const,
                  target: pendingExample.transactionHash,
                },
              ]
            : []),
          {
            label: pick(lang, { om: 'Fuula Gumaataa Bani →', am: 'የጉማታ ገጽ ክፈት →', en: 'Open Gumaata Portal →' }),
            type: 'navigate',
            target: 'mobilization',
          },
        ],
        followUps: pickList(lang, {
          om: [
            pendingExample ? pendingExample.transactionHash : 'SMS-8181-9401',
            'Herrega CBE fi Telebirr agarsiisi',
            'Midhaan ykn loon Mana Kuusaaf akkamitti gumaachina?',
          ],
          am: [
            pendingExample ? pendingExample.transactionHash : 'SMS-8181-9401',
            'የCBE እና ቴሌብር ሂሳቦችን አሳየኝ',
            'እህል ወይም ከብት ለማና ኩሳ እንዴት መለገስ ይቻላል?',
          ],
          en: [
            pendingExample ? `Look up ${pendingExample.transactionHash}` : 'Look up SMS-8181-9401',
            'Show CBE & Telebirr accounts',
            'How to donate grain or cattle to Mana Kuusaa?',
          ],
        }),
      };
    }

    case 'payment_gateways_list':
    case 'donate_gumaata':
      return {
        topic,
        reply: pick(lang, {
          om: `**Karaalee Gumaata Maallaqaa (Gateways 10 & Maallaqoota 4: ETB · USD · EUR · GBP):**\n\n**1. Herregoota Ijoo Biyya Keessaa:**\n• **Baankii Daldalaa Itoophiyaa (CBE):** Herrega **\`1000309599164\`** (*Busa Gonofaa Oromia* · SWIFT: \`CBETETAA\` · USSD: \`*889#\`)\n• **Telebirr:** **\`0919639519\`** (\`+251 919 639 519\` · USSD: \`*127#\`)\n\n**2. Karaalee Biroo 8:** Sinqee Bank (\`*871#\`), CoopPay CBO (\`*841#\`), Awash Birr (\`*901#\`), Chapa Instant, Visa Global Card, Mastercard Global, PayPal / Apple Pay, fi SWIFT/Remittance.\n\n**3. Jijjiirraa Diyaaspooraa Portal Keessaa:** **USD (125 ETB)**, **EUR (135 ETB)**, fi **GBP (158 ETB)** kallattiin gara ETB jijjiira; sadarkaa *Gaammee Youth*, *Citizen*, *Institution* ykn *Diaspora* filachuu dandeessa.\n\n**Hubachiisa:** Kaffaltiin haaraan *Pending Admin Confirmation* ta'ee galmaa'uun erga mirkanaa'ee **"Confirmed Paid ✓"** fi Ragaa QR argatta.`,
          am: `**የጉማታ የገንዘብ መላኪያ መንገዶች (10 ጌትዌዮች እና 4 ገንዘቦች፡ ETB · USD · EUR · GBP):**\n\n**1. ዋና ይፋዊ ሂሳቦች:**\n• **የኢትዮጵያ ንግድ ባንክ (CBE):** ሂሳብ **\`1000309599164\`** (*Busa Gonofaa Oromia* · SWIFT: \`CBETETAA\` · USSD: \`*889#\`)\n• **ቴሌብር (Telebirr):** **\`0919639519\`** (\`+251 919 639 519\` · USSD: \`*127#\`)\n\n**2. ተጨማሪ 8 መንገዶች:** ስንቄ ባንክ (\`*871#\`)፣ ኩፕ ፔይ (\`*841#\`)፣ አዋሽ ብር (\`*901#\`)፣ ቻፓ፣ ቪዛ፣ ማስተርካርድ፣ PayPal/Apple Pay እና SWIFT/Remittance።\n\n**3. የዳያስፖራ ምንዛሪ:** USD (125 ETB)፣ EUR (135 ETB) እና GBP (158 ETB) በቀጥታ ይደገፋሉ፤ እንዲሁም በ**ማና ኩሳ** የእህልና ከብት መግለጫ መላክ ይቻላል።`,
          en: `**How to Contribute Gumaata (Official Accounts, 10 Gateways & 4 Currencies):**\n\n**Primary Official Accounts (*Holder: Busa Gonofaa Oromia*):**\n• **Commercial Bank of Ethiopia (CBE):** \`1000309599164\` · SWIFT: \`CBETETAA\` · USSD: \`*889#\`\n• **Telebirr:** \`0919639519\` (\`+251 919 639 519\`) · USSD: \`*127#\`\n\n**All 10 Supported Rails:** Telebirr, CBE / CBE Birr, Sinqee Bank (\`*871#\`), CoopPay CBO (\`*841#\`), Awash Birr (\`*901#\`), Chapa Instant, Visa Global Card, Mastercard Global, PayPal / Apple Pay, and International SWIFT Wire.\n**Supported Currencies & Tiers:** **ETB**, **USD (125 ETB)**, **EUR (135 ETB)**, **GBP (158 ETB)** across *Gaammee Youth*, *Citizen*, *Institution*, and *Diaspora* tiers.\n\n**Workflow:** Select cash or **Mana Kuusaa In-Kind**, pick your target Cluster, attach your bank slip/SMS reference, and submit -> stays *Pending Admin Confirmation* until reconciled into **Confirmed Paid ✓** + **QR Certificate**.`,
        }),
        actions: [
          {
            label: pick(lang, { om: 'Gara Fuula Gumaataatti Qajeeli →', am: 'የጉማታ ገጽ ክፈት →', en: 'Open Gumaata Donation Engine →' }),
            type: 'navigate',
            target: 'mobilization',
          },
          {
            label: pick(lang, { om: 'Nagahee QR Mirkaneessi →', am: 'የQR ደረሰኝ ያረጋግጡ →', en: 'Verify Existing TX Receipt →' }),
            type: 'open-verify',
            target: '',
          },
        ],
        followUps: pickList(lang, {
          om: ['Midhaan ykn loon Mana Kuusaaf akkamitti gumaachina?', 'Maaliif kaffaltiin Pending Admin Confirmation jedha?', 'Gaaddisni gumaata akkamitti odiitii godha?'],
          am: ['እህል ወይም ከብት ለማና ኩሳ እንዴት መለገስ ይቻላል?', 'ክፍያ ለምን የአስተዳዳሪ ማረጋገጫ ይጠብቃል?', 'ጋዲሳ ጉማታን እንዴት ኦዲት ያደርጋል?'],
          en: ['How to donate grain or cattle to Mana Kuusaa?', 'Why does a transfer say Pending Admin Confirmation?', 'How is Gumaata audited?'],
        }),
      };

    case 'gadaa_age_grades':
      return {
        topic,
        reply: pick(lang, {
          om: `**Sadarkaalee Umrii Sirna Gadaa 5n fi Gahee Isaanii Buusaa Gonofaa Keessatti:**\n\n1. **Dabballee (\`0–8 yrs\`):** Ijoollee jaalala hawaasaa fi eebba maanguddoo jalatti kunuunfaman.\n2. **Gaammee (\`8–24 yrs\`):** Dargaggoota barnoota hawaasaa, hojii Jigii, **Gumaata Buusaa Gonofaa** fi **Garee Tola-Ooltummaa Gaammee** eegalan.\n3. **Kuusaa & Raabaa (\`24–40 yrs\`):** Garee birmannaa, ittisa balaa ariifachiisaa fi ijaarsa hawaasaa gaggeessan.\n4. **Gadaa / Luba (\`40–48 yrs\`):** Dhaloota Bokkuu qulqulluu qabachuun waggaa 8f (*Baallii*) haqaa fi nagaa bulchan.\n5. **Yuuba & Gadamoojjii (\`48–88+ yrs\`):** Maanguddoota beekumsa Gaaddisaa qaban, araara (Araara) buusanii fi Safuu eegan.`,
          am: `**5ቱ የገዳ ስርዓት የዕድሜ እርከኖች (Gadaa Age-Grades) እና በቡሳ ጎኖፋ ያላቸው ሚና:**\n\n1. **Dabballee (\`0–8 ዓመት\`):** በማህበረሰብ ፍቅር እና በሽማግሌዎች ምርቃት የሚያድጉ ህጻናት።\n2. **Gaammee (\`8–24 ዓመት\`):** ወጣቶች የጂጊ ስራ፣ የቡሳ ጎኖፋ ጉማታ እና **የጋሜ ወጣት በጎ ፈቃድ አገልግሎት** የሚጀምሩበት እርከን።\n3. **Kuusaa & Raabaa (\`24–40 ዓመት\`):** ንቁ የማህበረሰብ ጠባቂዎች እና ፈጣን የአደጋ ምላሽ ሰጪዎች።\n4. **Gadaa / Luba (\`40–48 ዓመት\`):** ቅዱሱን **ቦኩ (Bokkuu)** በመያዝ ለ8 ዓመት (*Baallii*) በፍትህና በሰላም የሚያስተዳድሩ።\n5. **Yuuba & Gadamoojjii (\`48–88+ ዓመት\`):** የጋዲሳ ሽማግሌዎች፣ የእርቅ (አራራ) አማካሪዎች እና የሰፉ (Safuu) ጠባቂዎች።`,
          en: `**All 5 Gadaa Age-Grades & Roles in Busa Gonofaa Oromia:**\n\n1. **Dabballee (\`0–8 yrs\`):** Early childhood protected by community solidarity care and elder blessings (*Eebba*).\n2. **Gaammee (\`8–24 yrs\`):** Youth entering civic learning, communal *Jigii* work, and starting Busa Gonofaa *Gumaata* contributions + **Gaammee Youth Volunteer Corps**.\n3. **Kuusaa & Raabaa (\`24–40 yrs\`):** Active community protectors, rapid crisis dispatchers, and infrastructure builders.\n4. **Gadaa / Luba (\`40–48 yrs\`):** Governing class holding the sacred *Bokkuu* scepter for an 8-year *Baallii* democratic mandate.\n5. **Yuuba & Gadamoojjii (\`48–88+ yrs\`):** Senior advisors, *Gaaddisa* wisdom keepers, peacemakers (*Araara*), and custodians of *Safuu* ethics.`,
        }),
        actions: [
          {
            label: pick(lang, { om: 'Aadaa & Gadaa Bani →', am: 'የኦሮሞ ባህልና ገዳ →', en: 'Explore Gadaa Culture →' }),
            type: 'navigate',
            target: 'culture',
          },
          {
            label: pick(lang, { om: 'Tola Ooltummaa Gaammee Galmaa’i →', am: 'የጋሜ በጎ ፈቃድ ይመዝገቡ →', en: 'Join Gaammee Volunteer Corps →' }),
            type: 'navigate',
            target: 'volunteer',
          },
        ],
        followUps: pickList(lang, {
          om: ['Sirna Gadaa, Siinqee, Gaaddisa fi Faajjii naaf ibsi', 'Tola ooltonni akkamitti balaa irratti ramadamu?'],
          am: ['የገዳ ስርዓት፣ ስንቄ፣ ጋዲሳ እና ሰንደቅ አላማ አስረዳኝ', 'በጎ ፈቃደኞች ለአደጋ ምላሽ እንዴት ይመደባሉ?'],
          en: ['Explain Sirna Gadaa, Siinqee, Gaaddisa and the Oromo flag', 'How do volunteers get assigned to incidents?'],
        }),
      };

    case 'offline_kebele_sync':
      return {
        topic,
        reply: pick(lang, {
          om: `**Sirna Hojii Sarara-Alaa Gandaa (Offline Kebele PWA & Sync):**\n\n• **Kuusaa IndexedDB Lamaan:**\n  1. **\`BusaGonofaOfflineDB\` v2:** Sarara 2G ykn yeroo intarneetiin badu, gabaasaalee 5 ofumaan kuusa: *Iyyannoo Balaa*, *Fe'umsa In-Kind*, *Tola-Ooltota*, *Maatii Fayyadamtootaa* fi *Raabsaa Gandaa*.\n  2. **\`BusaGonofaStateDB\`:** Daataa poortaalii guutuu meeshaa keessatti kuusee eega.\n• **Xiqqeessa Suuraa & GPS (2G Optimization):** Suuraan dirree **max \`720px\`**tti xiqqaatee gara **WebP / JPEG \`0.72\`** qophaa'a; yoo GPS dadhabe caasaa Kilaastara -> Godina -> Aanaa -> Ganda fayyadama.\n• **Wal-Simsiisa Ofumaa (Auto Sync):** Akkuma intarneetiin deebi'een ykn cuqaasa **\`Sync Offline Queue\`**tiin gara live & cloud darba.\n• **Bilbila Idilee (Internet Malee):** **\`*8181#\`** USSD hojii irra oola.`,
          am: `**ከመስመር ውጭ የቀበሌ አሰራር እና ማመሳሰል (Offline Kebele Sync):**\n\n• **ሁለት የIndexedDB ቋቶች:**\n  1. **\`BusaGonofaOfflineDB\` v2:** ኢንተርኔት በሌለበት ወቅት 5 አይነት መረጃዎችን ያስቀምጣል፡ *የአደጋ ሪፖርቶች*፣ *የማና ኩሳ ጭነቶች*፣ *በጎ ፈቃደኞች*፣ *ተጠቃሚ ቤተሰቦች* እና *የቀበሌ ስርጭቶች*።\n  2. **\`BusaGonofaStateDB\`:** ሙሉ የፖርታሉን ውሂብ ያስቀምጣል።\n• **ለ2G የተመቻቸ ፎቶ እና GPS:** ፎቶዎች ወደ **ከፍተኛ \`720px\` (WebP / JPEG \`0.72\`)** ተመጥነው በትንሽ ዳታ ይቀመጣሉ።\n• **ራስ-ሰር ማመሳሰል:** ኢንተርኔት ሲመለስ በራሱ ወይም **\`Sync Offline Queue\`** ሲጫን ይላካል።\n• **ኢንተርኔት ለሌለው ስልክ:** **\`*8181#\`** USSD አለ።`,
          en: `**How Offline Kebele Sync & Rural 2G PWA Mode Work:**\n\n• **Dual IndexedDB Architecture:**\n  1. **\`BusaGonofaOfflineDB\` v2 (5 Queues):** Buffers **Incidents**, **In-Kind Manifests**, **Volunteer Registrations**, **Beneficiary Households**, and **Kebele Aid Distributions** with a \`localStorage\` mirror.\n  2. **\`BusaGonofaStateDB\`:** Persists live portal state locally across restarts.\n• **2G Media & GPS Resilience:** Field photos resize to **max \`720px\`** and compress to **WebP (\`0.72\` quality, JPEG fallback)** so rural Kebeles don't stall on weak networks; GPS uses \`10s\` timeout with hierarchy fallback.\n• **Auto-Sync & Manual Queue:** When connectivity returns (or when **Sync Offline Queue** is clicked), queued items push into live state & cloud.\n• **Zero-Internet Phones:** Feature phones can always dial **\`*8181#\` USSD**.`,
        }),
        actions: [
          {
            label: pick(lang, { om: 'Wiirtuu Balaa & *8181# Bani →', am: 'የአደጋ ማዕከልና *8181# ክፈት →', en: 'Test Offline / Crisis Center →' }),
            type: 'navigate',
            target: 'crisis-center',
          },
          {
            label: pick(lang, { om: 'Galmee Maatii Offline →', am: 'የተጠቃሚዎች መዝገብ →', en: 'Open Kebele Beneficiary Ledger →' }),
            type: 'navigate',
            target: 'beneficiaries',
          },
        ],
        followUps: pickList(lang, {
          om: ['Balaa hatattamaa akkamitti gabaasna ykn *8181# fayyadamna?', 'Seerri guyyoota 14 irra-deebii akkamitti hojjeta?'],
          am: ['አደጋ እንዴት ሪፖርት ይደረጋል ወይም *8181# እንጠቀማለን?', 'የ14 ቀን ድጋሚ ክፍያ መከላከያ እንዴት ይሰራል?'],
          en: ['How do I report a disaster or use USSD *8181#?', 'What happens after dispatch?'],
        }),
      };

    case 'gadisa_dual_signoff':
      return {
        topic,
        reply: pick(lang, {
          om: `**Seera Mirkaneessa Dachaa Gaaddisaa (Dual Sign-Off >= ETB 500,000):**\n\n• **Daangaa Baajataa:** Gaaffiin baajata hatattamaa xiqqaatus **ETB 1,000** irraa jalqaba (gosoota 6: *water_trucking, food_procurement, cash_grants, medical_cmam, shelter_idp, fuel_convoy*).\n• **Seera Daangaa ETB 500,000:**\n  - **ETB 500,000 gadi:** Bulchaa Kilaastaraa (\`cluster_vp\`) kallattiin raggaasisuu danda'a.\n  - **ETB 500,000 fi isaa ol:** Yoo Bulchaan Kilaastaraa gaafate, maallaqni haala **\`pending_gadisa\`** irratti dhaabbata — hanga **Odiitara Gaaddisaa (\`gadisa_auditor\`)** ykn **Bulchaa Sirnaa (\`super_admin\`)** mallattoo lammaffaa (\`approveBudgetAllocation\`) kennutti hin gadhiifamu!\n\n*Amma baajanni mirkaneessa Gaaddisaa eegaa jiru **${pendingGadisaBudgets.length}** jira${pendingGadisaBudgets[0] ? ` (fkn \`${pendingGadisaBudgets[0].allocationCode}\` · ${formatETB(pendingGadisaBudgets[0].amountETB)})` : ''}.*`,
          am: `**የጋዲሳ ጥምር ፊርማ ቁጥጥር ደንብ (Dual Sign-Off >= ETB 500,000):**\n\n• **ዝቅተኛ በጀት:** ከ**ETB 1,000** ጀምሮ በ6 የወጪ መደቦች (*water_trucking, food_procurement, cash_grants, medical_cmam, shelter_idp, fuel_convoy*) ይጠየቃል።\n• **የETB 500,000 ህግ:**\n  - **ከETB 500,000 በታች:** በክላስተር አስተዳዳሪ (\`cluster_vp\`) በቀጥታ ሊጸድቅ ይችላል።\n  - **ETB 500,000 እና ከዚያ በላይ:** የ**ጋዲሳ ኦዲተር (\`gadisa_auditor\`)** ወይም **ሲስተም አስተዳዳሪ (\`super_admin\`)** ጥምር ፊርማ እስኪሰጥ ድረስ **\`pending_gadisa\`** ሆኖ ይታገዳል።\n\n*አሁን በመጠባበቅ ላይ ያሉ፡ **${pendingGadisaBudgets.length}**${pendingGadisaBudgets[0] ? ` (\`${pendingGadisaBudgets[0].allocationCode}\` · ${formatETB(pendingGadisaBudgets[0].amountETB)})` : ''}።*`,
          en: `**Gaaddisa Dual-Signature Budget Control (\`>= ETB 500,000\` Rule):**\n\n1. **Request Floor & Categories:** Minimum cluster allocation is **ETB 1,000** across 6 emergency budget lines (\`water_trucking\`, \`food_procurement\`, \`cash_grants\`, \`medical_cmam\`, \`shelter_idp\`, \`fuel_convoy\`).\n2. **The ETB 500,000 Countersignature Lock:**\n   • **Below ETB 500,000:** Authorized Cluster Command can release funds directly.\n   • **\`>= ETB 500,000\`:** Requests submitted by a \`cluster_vp\` or sub-center automatically lock as **\`pending_gadisa\`** until countersigned to \`released\` by a **Gaaddisa Auditor (\`gadisa_auditor\`)** or **System Administrator (\`super_admin\`)**.\n3. **Live Audit Ledger:** Every countersignature logs actor badge, cluster, and remaining net Gumaata balance.\n\n*Live pending Gaaddisa reviews: **${pendingGadisaBudgets.length}**${pendingGadisaBudgets[0] ? ` (e.g. \`${pendingGadisaBudgets[0].allocationCode}\`, ${formatETB(pendingGadisaBudgets[0].amountETB)} in ${getClusterById(pendingGadisaBudgets[0].clusterId).code})` : ''}.*`,
        }),
        actions: [
          {
            label: pick(lang, { om: 'Baajata & Gaaddisa Command Bani →', am: 'የበጀትና ጋዲሳ መቆጣጠሪያ →', en: 'Open Budget & Gaaddisa Console →' }),
            type: 'navigate',
            target: 'rbac-admin',
          },
          {
            label: pick(lang, { om: 'Caasaa Gaaddisaa Ilaali →', am: 'የጋዲሳ መዋቅርን ይመልከቱ →', en: 'View Gaaddisa Governance →' }),
            type: 'navigate',
            target: 'governance',
          },
        ],
        followUps: pickList(lang, {
          om: [
            pendingGadisaBudgets[0] ? pendingGadisaBudgets[0].allocationCode : 'BG-BDG-2026-104',
            'Gaheewwan RBAC 5n maal fa’a?',
            'Odiitii Gaaddisaa fi Yaa’ii Waliigalaa ibsi',
          ],
          am: [
            pendingGadisaBudgets[0] ? pendingGadisaBudgets[0].allocationCode : 'BG-BDG-2026-104',
            '5ቱ የRBAC የአመራር እርከኖች ምንድን ናቸው?',
            'የጋዲሳ ኦዲትና ጠቅላላ ጉባኤን አስረዳ',
          ],
          en: [
            pendingGadisaBudgets[0] ? `Inspect ${pendingGadisaBudgets[0].allocationCode}` : 'Inspect BG-BDG-2026-104',
            'What are the 5 RBAC roles?',
            'Explain Gaaddisa Oversight',
          ],
        }),
      };

    case 'volunteer_workflow':
      return {
        topic,
        reply: pick(lang, {
          om: `**Adeemsa Galmee, Bobbaa & Sa'aatii Tola-Ooltotaa:**\n\n1. **Galmee & Sadarkaalee 4:** Fuula *Volunteer Corps* irratti garee **Gaammee Youth**, **Citizen Corps**, **Field Specialist**, ykn **Diaspora Expert** ta'uun ogummaa (*medical, logistics, WASH, distribution, translation, admin*) galmeessuun koodii **\`BG-VOL-CERT-2026-...\`** argatta (Offline illee ni hojjeta).\n2. **Mirkaneessa & Bobbaa Balaa Irratti:** Bulchaan Kilaastaraa haala \`pending\` → \`approved\` gochuun kallattiin Ticket balaa (\`BG-2026-...\`) ykn konvooyii (\`assignedVolunteerIds\`) irratti ramada -> haalli gara **\`deployed\`** jijjiirama.\n3. **Galmee Sa'aatii Mirkanaa'e:** Hoggansi dirree sa'aatii hojii, Aanaa fi ibsa tajaajilaa galmeessuun ragaa QR irratti ida'a (**${live.volunteers.length}** tola-ooltonni live keessatti galmaa'aniiru; fkn \`${live.volunteers[0]?.certificateCode || 'BG-VOL-CERT-2026-8841'}\`).`,
          am: `**የበጎ ፈቃደኞች ምዝገባ፣ ስምሪት እና የሰዓት ቆጠራ ሂደት:**\n\n1. **ምዝገባና 4 እርከኖች:** በ\`Volunteer Corps\` ገጽ በ**Gaammee Youth**፣ **Citizen Corps**፣ **Specialist** ወይም **Diaspora Expert** እርከን ተመዝግበው የQR ሰርተፊኬት (\`BG-VOL-CERT-2026-...\`) ያገኛሉ።\n2. **ማጽደቅና ለአደጋ መመደብ:** የክላስተር አስተዳዳሪ \`pending\` → \`approved\` ካደረገ በኋላ በቀጥታ ወደ አደጋ ቲኬት (\`BG-2026-...\`) ወይም ኮንቮይ አጃቢነት (\`deployed\`) ይመድባል።\n3. **የተረጋገጠ የአገልግሎት ሰዓት:** የመስክ ኃላፊዎች የስራ ሰዓቱንና ወረዳውን ሲያረጋግጡ በሰርተፊኬቱ ላይ ይታከላል።`,
          en: `**How Volunteers Register, Get Assigned to Incidents & Earn Verified Hours:**\n\n1. **4-Tier Registration (\`Volunteer Corps\`):** Citizens join as *Gaammee Youth*, *Citizen Corps*, *Field Specialists* (medical/logistics/WASH/distribution), or *Diaspora Experts*, receiving a verifiable **\`BG-VOL-CERT-2026-...\`** certificate ID (supports Offline IndexedDB queuing).\n2. **Approval & Incident / Convoy Assignment:** Command Ops moves status from \`pending\` -> \`approved\`, then assigns volunteers directly to an active ticket (\`assignVolunteerToIncident\`) or as fleet convoy escorts (\`assignedVolunteerIds\`), automatically switching their status to **\`deployed\`**.\n3. **Verified Hour Logging:** Field supervisors record verified activity logs (date, Aanaa, hours, verifier badge), updating public QR certificate totals (**${live.volunteers.length} active volunteers** right now, e.g. \`${live.volunteers[0]?.certificateCode || 'BG-VOL-CERT-2026-8841'}\`).`,
        }),
        actions: [
          {
            label: pick(lang, { om: 'Tola Ooltummaa Galmaa’i →', am: 'በጎ ፈቃደኛ ይሁኑ →', en: 'Open Volunteer Corps →' }),
            type: 'navigate',
            target: 'volunteer',
          },
          {
            label: pick(lang, { om: 'Ragaa QR Mirkaneessi →', am: 'የሰርተፊኬት QR አረጋግጥ →', en: 'Verify Volunteer Cert QR →' }),
            type: 'open-verify',
            target: live.volunteers[0]?.certificateCode || 'BG-VOL-CERT-2026-8841',
          },
        ],
        followUps: pickList(lang, {
          om: [live.volunteers[0]?.certificateCode || 'BG-VOL-CERT-2026-8841', 'Sadarkaaleen umrii Gadaa hundi maal fa’a?', 'Carraa hojii banaa hunda agarsiisi'],
          am: [live.volunteers[0]?.certificateCode || 'BG-VOL-CERT-2026-8841', 'ሁሉም የገዳ የዕድሜ እርከኖች ምን ምን ናቸው?', 'ሁሉንም ክፍት የስራ ቦታዎች አሳየኝ'],
          en: [`Inspect ${live.volunteers[0]?.certificateCode || 'BG-VOL-CERT-2026-8841'}`, 'What are all the Gadaa age grades?', 'Show all open vacancies'],
        }),
      };

    case 'beneficiary_duplicate_guard':
    case 'beneficiary_verify':
      return {
        topic,
        reply: pick(lang, {
          om: `**Galmee Maatii Gandaa, Iccitii Eenyummaa & Mirkaneessa QR:**\n\n• **Eegumsa Iccitii (Privacy-First):** Lakkoofsi Eenyummaa Fayda/Gandaa ifatti hin mul'atu — haguugamee (\`FAYDA-****-8821\`) fi cryptographic hash (\`idHash\`) ta'ee galmaa'a.\n• **Seera Guyyoota 14 Irra-Deebii Dhorku (14-Day Duplicate-Claim Guard):** Maatiin tokko gargaarsa gosa wal-fakkaatu (\`grain\`, \`water\`, \`cash_gumaata\`, \`shelter_nfi\`, \`medical_cmam\`) **guyyoota 14 keessatti** irra deebiin fudhachuu hin danda'u (*heeyyama addaa Supervisor Override malee*). Kennaan sirriin kuusaa hubii ni hir'isa.\n• **Poortaalii Mirkaneessaa QR (Gosa 5):** Nagahee Gumaataa (\`TX / SMS-8181 / BG-PENDING\`), Fe'umsa Mana Kuusaa (\`BG-IK / BG-MK\`), Ticket Balaa (\`BG-2026\`), Waraqaa Tola-Ooltummaa (\`BG-VOL-CERT\`), fi Qooda Gandaa (\`BG-DIST-2026\`) iskannii suuraa ykn koodiin ni mirkaneessa (**${live.beneficiaries.length}** maatii, **${distributions.length}** nagahee qoodaa).`,
          am: `**የቀበሌ ተጠቃሚ ቤተሰቦች መዝገብ፣ የግል መረጃ ጥበቃ እና QR ማረጋገጫ:**\n\n• **የመረጃ ጥበቃ:** የፋይዳ/ቀበሌ መታወቂያ ተሸፍኖ (\`FAYDA-****-8821\`) እና በ\`idHash\` ተቀይሮ ስለሚቀመጥ የግል መረጃ በይፋ አይጋለጥም።\n• **የ14 ቀን ድጋሚ ክፍያ መከላከያ (Duplicate-Claim Guard):** አንድ ቤተሰብ ተመሳሳይ የእርዳታ አይነት (\`grain\`, \`water\`, \`cash_gumaata\`, \`shelter_nfi\`, \`medical_cmam\`) **በ14 ቀናት ውስጥ** በድጋሚ እንዳይወስድ ሲስተሙ ይከላከላል (*የሱፐርቫይዘር Override ከሌለ በስተቀር*)።\n• **የህዝብ QR ማረጋገጫ (5 አይነቶች):** የጉማታ ደረሰኝ (\`SMS-8181 / BG-PENDING\`)፣ የማና ኩሳ ጭነት (\`BG-IK / BG-MK\`)፣ የአደጋ ቲኬት (\`BG-2026\`)፣ የበጎ ፈቃድ ሰርተፊኬት (\`BG-VOL-CERT\`) እና የቀበሌ ስርጭት (\`BG-DIST\`) በQR ማረጋገጥ ይቻላል።`,
          en: `**Kebele Beneficiary Privacy, 14-Day Duplicate-Claim Guard & Public QR Verification:**\n\n1. **Privacy-First Household Ledger (\`idHash\`):** Raw Fayda/Kebele IDs are never stored publicly—displayed only masked (\`FAYDA-****-8821\`) and deduplicated via FNV-1a cryptographic hash (**${live.beneficiaries.length} registered households**).\n2. **14-Day Duplicate-Claim Guard:** When logging aid (\`grain\`, \`water\`, \`cash_gumaata\`, \`shelter_nfi\`, \`medical_cmam\`), the ledger blocks issuing the **same aid category** to the same household within **14 days** and cites the prior receipt code unless an authorized officer enables **Supervisor Override**. Valid deliveries deduct hub stock and issue a **\`BG-DIST-2026-...\`** QR receipt (**${distributions.length} logged**).\n3. **Public QR Portal (5 Record Types):** Anyone can verify Donation Refs (\`SMS-8181-9401\`, \`BG-PENDING-88241\`), In-Kind Cargo (\`BG-IK-2026-901\`), Incident Tickets (\`BG-2026-4421\`), Volunteer Certs (\`BG-VOL-CERT-2026-8841\`), or Kebele Rations (\`BG-DIST-2026-7104\`), or upload a QR image.`,
        }),
        actions: [
          {
            label: pick(lang, { om: 'Poortaalii QR Mirkaneessaa Bani →', am: 'የQR ማረጋገጫ ፖርታል ክፈት →', en: 'Launch QR Verification Portal →' }),
            type: 'open-verify',
            target: '',
          },
          {
            label: pick(lang, { om: 'Galmee Maatii Gandaa Bani →', am: 'የተጠቃሚ ቤተሰቦች መዝገብ →', en: 'Open Kebele Beneficiary Ledger →' }),
            type: 'navigate',
            target: 'beneficiaries',
          },
        ],
        followUps: pickList(lang, {
          om: ['BG-DIST-2026-7104 ilaali', 'BG-HH-BOR-1042 ilaali', 'Maaliif kaffaltiin Pending Admin Confirmation jedha?'],
          am: ['BG-DIST-2026-7104 አሳየኝ', 'BG-HH-BOR-1042 አሳየኝ', 'ክፍያ ለምን የአስተዳዳሪ ማረጋገጫ ይጠብቃል?'],
          en: ['Inspect BG-DIST-2026-7104', 'Inspect BG-HH-BOR-1042', 'Why does a transfer say Pending Admin Confirmation?'],
        }),
      };

    case 'programs_mandate':
      return {
        topic,
        reply: pick(lang, {
          om: `**Sagantaalee Ijoo 6n Buusaa Gonofaa Oromiyaa:**\n\n1. **Qonna Makaanaayizdii & Warshaa Nyaata Qindaa'aa:** Fayyadamtoota **1.8M+** · Kilaastaroota 6 — qamadii makaanaayizdii fi kuusaa nyaata of-danda'aa.\n2. **Mana Kuusaa Midhaanii & Wabii Nyaataa (PSNP):** Fayyadamtoota **2.4M+** · Kilaastaroota 6 — gombisaa gandaa, deeggarsa maallaqaa/midhaanii fi sanyii filatamaa.\n3. **Eegumsa Maanguddootaa, Qaama Miidhamtootaa & Gaammee:** Fayyadamtoota **420,000+** — Gumaata irraa deeggarsa ji'aa fi meeshaalee NFI.\n4. **Deebisanii Dhaabuu Buqqaatota Kilaastarootaa (IDP):** Fayyadamtoota **340,000+** (Kilaastara Dhihaa & Giddugaleessaa) — manneen jireenyaa, sanyii fi meeshaalee.\n5. **Nyaata Daa'immanii (CMAM) & Barattootaa:** Fayyadamtoota **860,000+** — daakuu madaalawaa fi RUTF Warshaa Nyaataa irraa.\n6. **Birmannaa Horsiise Bultootaa & Boote Bishaanii:** Maatii **620,000 HHs** (Kilaastara Kibbaa & Kibba-Bahaa) — bishaan boote, talaallii fi kuusaa nyaata beeyladaa.`,
          am: `**6ቱ ዋና የቡሳ ጎኖፋ ኦሮሚያ የስራ ፕሮግራሞች:**\n\n1. **ሜካናይዝድ ግብርና እና የተቀናጀ የምግብ ኢንዱስትሪ:** **1.8M+** ተጠቃሚዎች (6 ክላስተሮች) — ከተረጂነት መውጣት።\n2. **ማና ኩሳ የእህል መጋዘን እና ሴፍቲኔት (PSNP):** **2.4M+** ተጠቃሚዎች — የምግብ/ገንዘብ ድጋፍና የዘር ባንክ።\n3. **ለአረጋውያን፣ አካል ጉዳተኞች እና ጋሜ ማህበራዊ ጥበቃ:** **420,000+** ተጠቃሚዎች — ወርሃዊ የጉማታ ድጋፍ።\n4. **የተፈናቃዮች ቋሚ መልሶ ማቋቋም (IDP):** **340,000+** ተጠቃሚዎች (ምዕራብና ማዕከላዊ ክላስተሮች)።\n5. **የህጻናት የተመጣጠነ ምግብ (CMAM/RUTF) እና የት/ቤት ምገባ:** **860,000+** ተጠቃሚዎች።\n6. **የአርብቶ አደር ድርቅ መቋቋሚያ እና የውሃ ቦቴ ፓኬጅ:** **620,000 ቤተሰቦች** (ደቡብና ደቡብ ምስራቅ ክላስተሮች)።`,
          en: `**The 6 Statutory Programs of Busa Gonofaa Oromia:**\n\n1. **Mechanized Agriculture & Integrated Food Industry** — **1.8M+** beneficiaries across 6 Clusters (*zero aid dependency, fortified food processing*).\n2. **Mana Kuusaa Midhaanii & Productive Safety Net (PSNP)** — **2.4M+** beneficiaries (*community granaries, food/cash transfers, seed banks*).\n3. **Elderly, Disabled & Gaammee Solidarity Protection** — **420,000+** beneficiaries (*monthly cash grants & NFI kits funded by Gumaata*).\n4. **Cluster IDP Resettlement & Durable Solutions** — **340,000+** beneficiaries (*West & Central permanent housing, seeds, tools*).\n5. **Child Nutrition & Anticipatory Health Action** — **860,000+** beneficiaries (*CMAM clinics, fortified RUTF rations, school feeding*).\n6. **Pastoralist Drought & Water Tanker Package** — **620,000 HHs** (*South & Southeast water fleets, solar boreholes, fodder banks*).`,
        }),
        actions: [
          {
            label: pick(lang, { om: 'Sagantaalee 6n Bani →', am: 'ፕሮግራሞችን ክፈት →', en: 'Explore All 6 Programs →' }),
            type: 'navigate',
            target: 'programs',
          },
          {
            label: pick(lang, { om: 'Pirojektoota Misoomaa →', am: 'የመሠረተ ልማት ፕሮጀክቶች →', en: 'View 8 Infrastructure Projects →' }),
            type: 'navigate',
            target: 'asset-map',
          },
        ],
        followUps: pickList(lang, {
          om: ['Pirojektoota misoomaa 8n hunda agarsiisi', 'Of-danda’ummaan (Zero Aid Dependency) akkamitti dhugooma?', 'Wiirtuu kamtu kuusaa midhaanii guddaa qaba?'],
          am: ['ሁሉንም 8 የመሠረተ ልማት ፕሮጀክቶች አሳየኝ', 'ከተረጂነት መውጣት እንዴት ይሳካል?', 'ትልቁ የእህል ክምችት የት መጋዘን አለ?'],
          en: ['List all 8 infrastructure projects', 'How does Busa Gonofaa prevent aid dependency?', 'Which hubs have the largest grain stock?'],
        }),
      };

    case 'infrastructure_projects': {
      const PROJECT_QUERY_PATTERNS: [RegExp, string][] = [
        [/borana|boorana|water|pipeline|borehole|bo'oo|bishaanii|ቦረና.*ውሃ|የውሃ.*ቦረና/, 'proj-001'],
        [/adama.*food|adaamaa.*nyaat|food complex|silo|warshaa|500,?000|አዳማ.*ምግብ/, 'proj-002'],
        [/livestock|clinic|fodder|talaallii|beeylada|እንስሳት.*መኖ/, 'proj-003'],
        [/nekemte|naqamtee|1,?200|village|idp|ነቀምቴ.*መንደር/, 'proj-004'],
        [/awash|awaash|dyke|flood defense|32 ?km|bora.*dugda|አዋሽ.*ጎርፍ/, 'proj-005'],
        [/seed bank|arsi.*silo|gombisaa|ጎተራ.*ዘር/, 'proj-006'],
        [/jimma.*reserve|jimmaa.*kuusaa|landslide|ጅማ.*ክምችት/, 'proj-007'],
        [/harar.*resilience|chiro.*grain|ciroo|ሐረር.*ክምችት|ጭሮ/, 'proj-008'],
      ];
      if (!/all 8|list all|hunda|ሁሉ/.test(lowerQuery)) {
        const matched = PROJECT_QUERY_PATTERNS.find(([re]) => re.test(lowerQuery));
        if (matched) {
          return { topic, ...buildSpecificProjectResponse(matched[1], lang) };
        }
      }

      const totalBudget = infrastructureProjects.reduce((s, p) => s + p.budgetETB, 0);
      const totalBen = infrastructureProjects.reduce((s, p) => s + p.beneficiariesCount, 0);
      const list = infrastructureProjects
        .map(
          (p) =>
            `• **\`${p.id}\` · ${pick(lang, p.name)}** (${getClusterById(p.clusterId).code}) — **${formatETB(p.budgetETB)}** · **${p.completionPercentage}%** (*${p.status.replace(/_/g, ' ')}*, ${p.beneficiariesCount.toLocaleString()} ben.)`
        )
        .join('\n');

      return {
        topic,
        reply: pick(lang, {
          om: `**Pirojektoota Misoomaa & Wabii Nyaataa 8n (Walitti ${formatETB(totalBudget)} · Fayyadamtoota ${totalBen.toLocaleString()}+):**\n\n${list}`,
          am: `**8ቱ የቡሳ ጎኖፋ የመሠረተ ልማትና የምግብ ዋስትና ፕሮጀክቶች (ጠቅላላ በጀት፡ ${formatETB(totalBudget)}):**\n\n${list}`,
          en: `**8 Flagship Infrastructure & Resilience Projects (Total Investment: ${formatETB(totalBudget)} · ${totalBen.toLocaleString()}+ citizens):**\n\n${list}\n\n*Tip: Ask about any project ID (\`proj-001\`–\`proj-008\`) or topic like "Borana water pipeline" for full contractor & inspection details.*`,
        }),
        actions: [
          {
            label: pick(lang, { om: 'Kaartaa GIS Pirojektootaa Bani →', am: 'የፕሮጀክቶች GIS ካርታ ክፈት →', en: 'Explore 6-Cluster GIS Asset Map →' }),
            type: 'navigate',
            target: 'asset-map',
          },
        ],
        followUps: pickList(lang, {
          om: ['Pirojektii bishaanii Booranaa (proj-001) ibsi', 'Warshaa nyaataa Adaamaa (proj-002) ibsi', 'Sagantaalee 6n maal fa’a?'],
          am: ['የቦረና የውሃ ፕሮጀክት (proj-001) አስረዳ', 'የአዳማ የምግብ ኢንዱስትሪ (proj-002) አስረዳ', '6ቱ ዋና ፕሮግራሞች ምን ምን ናቸው?'],
          en: ['Details on Borana water pipeline (proj-001)', 'Details on Awash flood dykes (proj-005)', 'What are the 6 core programs?'],
        }),
      };
    }

    case 'vacancies_careers': {
      let targetVacId: string | null = null;
      if (/gis|analyst|meteorolog|xiinxala/.test(lowerQuery)) targetVacId = 'vac-001';
      else if (/warehouse|yabelo|yaabeelloo|nageelle|in-kind|qa|ያቤሎ|መጋዘን/.test(lowerQuery)) targetVacId = 'vac-002';
      else if (/agro|mechanized|robe|roobee|harawwa|engineer|ሮቤ|ሜካናይዝድ/.test(lowerQuery)) targetVacId = 'vac-003';
      else if (/diaspora|audit liaison|finfinnee.*officer|diyaaspooraa|ዳያስፖራ|ፊንፊኔ/.test(lowerQuery)) targetVacId = 'vac-004';
      return { topic, ...buildVacanciesResponse(targetVacId, lang) };
    }

    case 'clearinghouse_docs':
    case 'laws_identity': {
      const docList = documentsData
        .map(
          (d) =>
            `• **\`${d.documentNumber}\`** (${d.publishDate}, ${d.fileSize}) — ${pick(lang, d.title)}`
        )
        .join('\n');
      return {
        topic,
        reply: pick(lang, {
          om: `**Labsii, Dambii & Sanadoota Ijoo (${documentsData.length} Sanadoota):**\n• **Labsii Lakk. 244/2014 (2022):** Buusaa Gonofaa sirna aadaa irraa gara dhaabbata seeraa naannoo ammayyaatti ceesise (Komishinii Sodaa Balaa duraanii bakka buuse).\n• **Dambii Raawwii Lakk. 235/2015 (2023):** Istaandardii asxaa **Magariisa (#0d6b3e)** fi **Piirpilii (#6b21a8)** (namoota 3 kortoo bahan, *Bokkuu*, fi xiyyaa), tajaajila **Afaan Oromoo / Amaariffaa / Ingiliffaa**, fi odiitii *Gaaddisaa* mirkaneessa.\n\n**Sanadoota Clearinghouse keessatti argaman:**\n${docList}`,
          am: `**ህጋዊ መሠረት፣ አዋጆች እና ይፋዊ ሰነዶች (${documentsData.length} ሰነዶች):**\n• **አዋጅ ቁጥር 244/2014 (2022):** ቡሳ ጎኖፋን የቀድሞውን የአደጋ ስጋት አመራር ኮሚሽን በመተካት በህግ የጸና የክልል ተቋም አደረገው።\n• **ደንብ ቁጥር 235/2015 (2023):** ክብ **አረንጓዴ (#0d6b3e)** እና **ወይንጠጅ (#6b21a8)** አርማ (3 የተሳሰሩ ሰዎች፣ ቦኩ እና ቀስት) እና በ**3 ቋንቋዎች (ኦሮምኛ፣ አማርኛ፣ እንግሊዝኛ)** አገልግሎት ይደነግጋል።\n\n**በፖርታሉ የሚገኙ ሰነዶች:**\n${docList}`,
          en: `**Legal Mandate, Emblem Standards & Official Documents (${documentsData.length} Records):**\n• **Proclamation No. 244/2014 E.C. (2022):** Established Busa Gonofaa Oromia as a statutory regional disaster risk management & social solidarity agency replacing the former DRMC.\n• **Implementation Regulation No. 235/2015 (2023):** Mandates the circular **Green (#0d6b3e) & Purple (#6b21a8)** emblem (3 linked figures ascending steps, sacred *Bokkuu* scepter, upward arrow), **trilingual OM/AM/EN interfaces**, *Gumaata* mobilization, and *Gaaddisa* oversight.\n\n**Available Clearinghouse Documents & SitReps:**\n${docList}`,
        }),
        actions: [
          {
            label: pick(lang, { om: 'Sanadoota & SitReps Bani →', am: 'አዋጆችና ሪፖርቶችን ክፈት →', en: 'Open Proclamations & SitReps →' }),
            type: 'navigate',
            target: 'clearinghouse',
          },
          {
            label: pick(lang, { om: 'Caasaa 2026 Ilaali →', am: 'የ2026 መዋቅር →', en: 'Explore 2026 Structure →' }),
            type: 'navigate',
            target: 'governance',
          },
        ],
        followUps: pickList(lang, {
          om: ['Kilaastaroonni 6 maal fa’a?', 'Odiitii Gaaddisaa fi Yaa’ii Waliigalaa ibsi', 'Nagahee QR akkamitti mirkaneessina?'],
          am: ['6ቱ ክላስተሮች ምን ምን ናቸው?', 'የጋዲሳ ኦዲትና ጠቅላላ ጉባኤን አስረዳ', 'ዜጎች ደረሰኞችን በQR እንዴት ያረጋግጣሉ?'],
          en: ['Explain the September 2026 6 Administrative Clusters', 'Explain Gaaddisa Oversight', 'How can citizens verify receipts?'],
        }),
      };
    }

    case 'command_rbac_guide':
      return {
        topic,
        reply: pick(lang, {
          om: `**Wiirtuu Ajajaa & Caasaa RBAC Sadarkaa 5n:**\n\n• **\`super_admin\` (Sadarkaa 1 — Bulchaa Sirnaa):** To'annoo guutuu Kilaastaroota 6, uumuu/haquu fayyadamtootaa (\`manage_users\`), fi deebisanii jalqabsiisuu.\n• **\`cluster_vp\` (Sadarkaa 2 — Bulchaa Kilaastaraa / Itti Aanaa Pireezidaantii):** Bobbaa balaa, mirkaneessa kaffaltii, Mana Kuusaa, tola-ooltota & akeekkachiisa SMS/USSD.\n• **\`gadisa_auditor\` (Sadarkaa 2 — Odiitara Gaaddisaa):** Mirkaneessa odiitii kurmaanaa, mallattoo dachaa baajataa **>= ETB 500,000**, fi mirkaneessa kaffaltii.\n• **\`zonal_manager\` (Sadarkaa 3 — Wiirtuu Xiqqaa / Godina Duraanii):** Hordoffii \`legacy_zone_id\`, mirkaneessa Mana Kuusaa fi tola-ooltotaa.\n• **\`woreda_operator\` (Sadarkaa 4 — Hojjataa Aanaa/Gandaa):** Galmee sarara-alaa IndexedDB fi qindoomina tola-ooltotaa.\n\n**Meeshaalee Command Center:** Paanaalota 13 (Tactical GIS, AI SLA Triage, Fleet POD, Budget Dual Sign-Off, Beneficiary Ledger), **\`Ctrl+K\`** Command Palette, Print SitRep, fi cufama ofumaa **daqiiqaa 30** booda.`,
          am: `**የአመራር ማዕከል እና 5ቱ የRBAC የስልጣን እርከኖች:**\n\n• **\`super_admin\` (ደረጃ 1 — ሲስተም አስተዳዳሪ):** ሙሉ የ6ቱ ክላስተሮች ቁጥጥር እና የተጠቃሚዎች አስተዳደር (CRUD)።\n• **\`cluster_vp\` (ደረጃ 2 — የክላስተር ም/ፕሬዝዳንት):** የአደጋ ስምሪት፣ የክፍያ ማረጋገጫ፣ መጋዘኖች፣ በጎ ፈቃደኞች እና ማስጠንቀቂያ።\n• **\`gadisa_auditor\` (ደረጃ 2 — የጋዲሳ ኦዲተር):** የሩብ ዓመት ኦዲት ማጽደቅ እና **>= ETB 500,000** በጀት ጥምር ፊርማ።\n• **\`zonal_manager\` (ደረጃ 3 — ንዑስ ማዕከል ዴስክ):** የ\`legacy_zone_id\` ክትትልና የመጋዘን ገቢ ማረጋገጥ።\n• **\`woreda_operator\` (ደረጃ 4 — የወረዳ/ቀበሌ ኦፕሬተር):** ከመስመር ውጭ IndexedDB ምዝገባ።\n\n**ልዩ ባህሪያት:** 13 የስራ መቆጣጠሪያዎች፣ **\`Ctrl+K\`** ፈጣን ፍለጋ እና **የ30 ደቂቃ** ራስ-ሰር መቆለፊያ (Idle Lock)።`,
          en: `**Command & Operations Center (Exact 5-Tier RBAC Roles):**\n\n• **Tier 1 — \`super_admin\` (System Administrator):** Unrestricted control across all 6 Clusters, Staff User CRUD (\`manage_users\`), Audit export, and system reset.\n• **Tier 2 — \`cluster_vp\` (Cluster Chief Administrator / Regional VP):** Incident dispatch, payment confirmations, Mana Kuusaa management, volunteers, and USSD/SMS broadcasts.\n• **Tier 2 — \`gadisa_auditor\` (Gaaddisa Oversight Council Auditor):** Quarterly audit sign-off, **>= ETB 500,000** budget dual countersignature (\`gadisa_signoff\`), and ledger audits.\n• **Tier 3 — \`zonal_manager\` (Sub-Center / Legacy Zone Desk):** \`legacy_zone_id\` GIS triage, warehouse intake verification, and alerts.\n• **Tier 4 — \`woreda_operator\` (Aanaa / Kebele Offline Field Node):** Offline IndexedDB assessment intake and field volunteer coordination.\n\n**Console Features:** 13 modules (War Room GIS, SLA Triage, Fleet POD, Rebalancing, Budget Ledger, Beneficiaries), **\`Ctrl+K\` / \`Cmd+K\`** Command Palette, Print SitRep, and **30-minute idle auto-lock**. Use **Staff Login** in the top bar to authenticate.`,
        }),
        actions: [
          {
            label: pick(lang, { om: 'Seensa Hojjettootaa (Staff Login) →', am: 'የሰራተኞች መግቢያ (Staff Login) →', en: 'Open Command & Staff Login →' }),
            type: 'navigate',
            target: 'rbac-admin',
          },
          {
            label: pick(lang, { om: 'Caasaa 2026 Ilaali →', am: 'የ2026 መዋቅር →', en: 'Inspect 2026 Governance Tiers →' }),
            type: 'navigate',
            target: 'governance',
          },
        ],
        followUps: pickList(lang, {
          om: ['Seera mirkaneessa dachaa Gaaddisaa ibsi', 'Bobbaa konvooyii booda maaltu ta’a?', 'Sirni hojii sarara-alaa (Offline Sync) akkamitti hojjeta?'],
          am: ['የጋዲሳ ጥምር ፊርማ ደንብን አስረዳ', 'ኮንቮይ ከተላከ በኋላ ምን ይሆናል?', 'ከመስመር ውጭ የቀበሌ ማመሳሰል እንዴት ይሰራል?'],
          en: ['Explain Gaaddisa dual sign-off rules', 'What happens after dispatch?', 'How does offline Kebele sync work?'],
        }),
      };

    case 'contact_hq_attribution':
      return {
        topic,
        reply: pick(lang, {
          om: `**Teessoo Waajjira Muummee & Quunnamtii Idilee:**\n\n• **Waajjira Muummee:** Finfinnee Executive Office, Mootummaa Naannoo Oromiyaa\n• **Bilbila & Sarara Hatattamaa:** \`+251 11 470 9215\` · \`+251-11-551-8181\` · Sarara Bilisaa **\`8181\`** / USSD **\`*8181#\`**\n• **Imeelii & Weebsaayitii:** \`info@busagonofa.gov.et\` · \`https://busagonofa.gov.et\`\n• **Herrega Gumaataa:** CBE \`1000309599164\` · Telebirr \`0919639519\`\n• **Sirna Dijitaalaa Kan Hojete:** **Goldman Tech Solution PLC** (\`+251 934 953 593\` · \`+251 919 639 519\` · \`workufikadu643@gmail.com\`)`,
          am: `**የቡሳ ጎኖፋ ኦሮሚያ ዋና ቢሮ አድራሻ እና የመገናኛ መረጃዎች:**\n\n• **ዋና መሥሪያ ቤት:** የፊንፊኔ ዋና አስፈጻሚ ቢሮ፣ ኦሮሚያ ክልላዊ መንግሥት\n• **ስልክና የአደጋ መስመር:** \`+251 11 470 9215\` · \`+251-11-551-8181\` · ነጻ የስልክ መስመር **\`8181\`** / USSD **\`*8181#\`**\n• **ኢሜይል እና ድረ-ገጽ:** \`info@busagonofa.gov.et\` · \`https://busagonofa.gov.et\`\n• **የጉማታ ሂሳቦች:** CBE \`1000309599164\` · ቴሌብር \`0919639519\`\n• **ሲስተሙን የገነባው:** **Goldman Tech Solution PLC** (\`+251 934 953 593\` · \`+251 919 639 519\` · \`workufikadu643@gmail.com\`)`,
          en: `**Official Contacts & Finfinnee Executive HQ:**\n\n• **Executive Office:** Finfinnee Executive Office, Oromia Regional State\n• **Phone & Emergency Dispatch:** \`+251 11 470 9215\` · Hotline \`+251-11-551-8181\` · Toll-Free **\`8181\`** / Feature-Phone USSD **\`*8181#\`**\n• **Email & Official Domain:** \`info@busagonofa.gov.et\` · \`https://busagonofa.gov.et\`\n• **Official Gumaata Accounts:** CBE \`1000309599164\` · Telebirr \`0919639519\`\n• **Portal System Developed By:** **Goldman Tech Solution PLC** (\`+251 934 953 593\` · \`+251 919 639 519\` · \`workufikadu643@gmail.com\`)`,
        }),
        actions: [
          {
            label: pick(lang, { om: 'Wiirtuu Balaa (*8181#) Bani →', am: 'የአደጋ ማዕከል (*8181#) →', en: 'Open Crisis Center (*8181#) →' }),
            type: 'navigate',
            target: 'crisis-center',
          },
          {
            label: pick(lang, { om: 'Gara Gumaataatti Qajeeli →', am: 'የጉማታ ገጽ ክፈት →', en: 'Open Gumaata Portal →' }),
            type: 'navigate',
            target: 'mobilization',
          },
        ],
        followUps: pickList(lang, {
          om: ['Balaa hatattamaa akkamitti gabaasna ykn *8181# fayyadamna?', 'Gumaata CBE fi Telebirr dhaan akkamitti ergina?'],
          am: ['አደጋ እንዴት ሪፖርት ይደረጋል ወይም *8181# እንጠቀማለን?', 'በCBE እና ቴሌብር ጉማታ እንዴት እንልካለን?'],
          en: ['How do I report a disaster or use USSD *8181#?', 'How do I send Gumaata via CBE or Telebirr?'],
        }),
      };

    case 'zero_aid_dependency':
      return {
        topic,
        reply: pick(lang, {
          om: `**Of-Danda'ummaa — *"Gargaaramtummaa irraa gara Oomishtummaa"* (Preventing Aid Dependency):**\n\nBuusaa Gonofaa deeggarsa alaa irratti hirkannaa dhaabuuf tarsimoo 4n hojjeta:\n1. **Qonna Makaanaayizdii (87,000+ ha):** Kilaastara Harawwaa & Dambal Baalee (**48,500 ha · 1.42M Qtl** qamadii) fi Shaashamannee (**20,000 ha · 540k Qtl**) naannoon midhaan ofii akka oomishu godha.\n2. **Warshaa Nyaata Qindaa'aa Adaamaa-Shaggar:** Midhaan gara daakuu madaalawaa fi RUTF (**680,000 Qtl**)tti jijjiira.\n3. **Kuusaa Mana Kuusaa Midhaanii (**${totalGrainQtl.toLocaleString()} Qtl**):** Wiirtuulee 6 keessatti midhaan duraanuu kuusuun balaa osoo hin eegin birmata.\n4. **Gumaata Hawaasaa & Diyaaspooraa:** Mootoo *"Uummata irraa, uummataan, uummataaf"* jala Gaammee irraa kaasee maallaqaa fi midhaan walitti qaba.`,
          am: `**ከተረጂነት ወደ አምራችነት መሸጋገር (Zero Aid Dependency):**\n\nቡሳ ጎኖፋ የውጭ እርዳታ ጥገኝነትን ለማስቀረት 4 ስልቶችን ይተገብራል፡\n1. **ሜካናይዝድ ግብርና (87,000+ ሄ/ር):** በባሌ ሀረዋ (**48,500 ሄ/ር · 1.42M ኩንታል** ስንዴ) እና ሻሸመኔ (**540k ኩ/ል**) ክልላዊ ምርት ማምረት።\n2. **የአዳማ-ሸገር የተቀናጀ የምግብ ኢንዱስትሪ:** እህልን ወደ አልሚ ምግብና RUTF (**680,000 ኩ/ል**) ማቀነባበር።\n3. **ስልታዊ የማና ኩሳ ክምችት (**${totalGrainQtl.toLocaleString()} ኩንታል**):** በ6 ማዕከላት ቅድመ-ክምችት መያዝ።\n4. **ህዝባዊ የጉማታ ተሳትፎ:** *"ከህዝብ፣ በህዝብ፣ ለህዝብ"* መርህ በገንዘብ እና በእህል ራስን መቻል።`,
          en: `**How Busa Gonofaa Prevents Aid Dependency (*"Zero Aid Dependency"* Strategy):**\n\n1. **Large-Scale Mechanized Farming (87,000 ha):** **Bale Harawwa & Dambal** (**48,500 ha · 1.42M Qtl** wheat) and **Shashemene/West Arsi** (**20,000 ha · 540k Qtl**) produce sovereign regional grain surpluses.\n2. **Adama–Shaggar Integrated Food Processing Complex:** Converts regional grain into fortified flour, RUTF therapeutic nutrition, and emergency rations (**18,500 ha · 680k Qtl**).\n3. **Prepositioned Mana Kuusaa Reserves (${totalGrainQtl.toLocaleString()} Qtl live):** Anticipatory grain & medical buffers across all 6 Mega-Hubs plus cross-cluster rebalancing.\n4. **Civic & Diaspora Gumaata Solidarity:** Unites citizens (*Gaammee*-upward) to self-fund safety nets instead of waiting for external relief.`,
        }),
        actions: [
          {
            label: pick(lang, { om: 'Sagantaalee & Qonna Ilaali →', am: 'ፕሮግራሞችን ይመልከቱ →', en: 'Explore Food & Agro Programs →' }),
            type: 'navigate',
            target: 'programs',
          },
          {
            label: pick(lang, { om: 'Kaartaa Mana Kuusaa →', am: 'የመጋዘኖች ካርታ →', en: 'View Warehouses on GIS Map →' }),
            type: 'navigate',
            target: 'asset-map',
          },
        ],
        followUps: pickList(lang, {
          om: ['Wiirtuu kamtu kuusaa midhaanii guddaa qaba?', 'Wal-jijjiirraan kuusaa kilaastaroota gidduu akkamitti hojjeta?', 'Kilaastaroonni 6 maal fa’a?'],
          am: ['ትልቁ የእህል ክምችት የት መጋዘን አለ?', 'በክላስተሮች መካከል የክምችት ማመጣጠን እንዴት ይሰራል?', '6ቱ ክላስተሮች ምን ምን ናቸው?'],
          en: ['Which hubs have the largest grain stock?', 'How does cross-cluster rebalancing work?', 'What are the 6 core programs?'],
        }),
      };

    case 'about_overview':
      return {
        topic,
        reply: pick(lang, {
          om: `**Buusaa Gonofaa Oromiyaa** sirna wal-gargaarsaa fi birmannaa hawaasummaa Oromoo ganamaa kan **Sirna Gadaa** irraa madde yoo ta'u, **Labsii Lakk. 244/2014**tiin Ejensii Bulchiinsa Sodaa Balaa fi Birmannaa Mootummaa Naannoo Oromiyaa ta'ee ammayyeessame.\n\n**Utubaalee Ijoo 4:**\n1. **Mootoo:** *"Uummata irraa, uummataan, uummataaf"* — hirmaannaa uummataa Gaammee irraa hanga Diyaaspooraatti.\n2. **Of-Danda'ummaa (Zero Aid Dependency):** Kuusaa midhaanii Mana Kuusaa (**${totalGrainQtl.toLocaleString()} Qtl**), qonna makaanaayizdii Baalee, fi warshaa nyaataa Adaamaatiin deeggarsa alaa irratti hirkannaa balleessuu.\n3. **Gurmaa'insa Kilaastaroota 6 (Reform 2026):** Godinoota duraanii 21 gara Wiirtuulee Kilaastaraa 6tti qindeessuu.\n4. **Iftoomina Gaaddisaa:** Yaa'ii Waliigalaa waggaa 4n fi odiitii Gaaddisaa kurmaanaan sadarkaa hundatti gaggeeffamu.`,
          am: `**ቡሳ ጎኖፋ ኦሮሚያ** ከጥንታዊው የኦሮሞ **የገዳ ስርዓት** የመረዳዳት ባህል የመነጨ እና በ**አዋጅ ቁጥር 244/2014** የቀድሞውን የአደጋ ስጋት አመራር ኮሚሽን በመተካት የተቋቋመ ዘመናዊ የክልል ተቋም ነው።\n\n**4ቱ ዋና ምሰሶዎች:**\n1. **መርህ:** *"ከህዝብ፣ በህዝብ፣ ለህዝብ"* — ከጋሜ እድሜ እርከን ጀምሮ ህዝባዊ ተሳትፎ።\n2. **ከተረጂነት መውጣት (Zero Aid Dependency):** በማና ኩሳ መጋዘኖች (**${totalGrainQtl.toLocaleString()} ኩንታል** እህል) እና በባሌ ሜካናይዝድ ስንዴ ልማት ራስን መቻል።\n3. **የ2026 ባለ 6 ክላስተር መዋቅር:** 21 ዞኖችን በ6 አቅጣጫ-ተኮር ክላስተሮች ማዋቀር።\n4. **የጋዲሳ ግልጽነት:** በየ 4 ዓመቱ ጠቅላላ ጉባኤ እና በየሩብ ዓመቱ የጋዲሳ ኦዲት።`,
          en: `**Busa Gonofaa Oromia** is both an ancestral **Sirna Gadaa** mutual-aid institution (traditionally pooling cattle, grain, and milk so no family in crisis is abandoned) and Oromia's modern statutory disaster risk management & social solidarity agency established under **Proclamation No. 244/2014 E.C. (2022)**.\n\n**Four Defining Pillars:**\n1. **Founding Ethos:** *"Uummata irraa, uummataan, uummataaf"* (*From the people, by the people, for the people*) uniting youth (*Gaammee*-upward) through diaspora.\n2. **Zero Aid Dependency:** Transitioning from relief to regional production via **${totalGrainQtl.toLocaleString()} Qtl** live strategic grain reserves, Bale mechanized wheat farms, and the Adama Integrated Food Complex.\n3. **September 2026 6-Cluster Reform:** Consolidates 21 former zones into 6 Mega-Clusters led by Regional Vice Presidents while keeping \`legacy_zone_id\` continuity.\n4. **Gaaddisa Accountability:** Quarterly financial & logistics audits plus 4-year *Yaa'ii Waliigalaa* assemblies.`,
        }),
        actions: [
          {
            label: pick(lang, { om: 'Caasaa 2026 Ilaali →', am: 'የ2026 መዋቅር →', en: 'Explore 2026 6-Cluster Structure →' }),
            type: 'navigate',
            target: 'governance',
          },
          {
            label: pick(lang, { om: 'Sagantaalee 6n Ilaali →', am: 'ፕሮግራሞችን ይመልከቱ →', en: 'View 6 Core Programs →' }),
            type: 'navigate',
            target: 'programs',
          },
          {
            label: pick(lang, { om: 'Gumaata Godhi →', am: 'ጉማታ ያድርጉ →', en: 'Contribute Gumaata →' }),
            type: 'navigate',
            target: 'mobilization',
          },
        ],
        followUps: pickList(lang, {
          om: ['Labsiin 244 fi Dambiin 235 maal jedhu?', 'Kilaastaroonni 6 maal fa’a?', 'Gumaata CBE fi Telebirr dhaan akkamitti ergina?'],
          am: ['አዋጅ 244 እና ደንብ 235 ምን ይላሉ?', '6ቱ ክላስተሮች ምን ምን ናቸው?', 'በCBE እና ቴሌብር ጉማታ እንዴት እንልካለን?'],
          en: ['Explain Regulation 235/2015', 'Explain all 6 Administrative Clusters', 'How do I send Gumaata via CBE or Telebirr?'],
        }),
      };

    case 'clusters_governance': {
      const sectorLabels = FOUR_SECTOR_GROUPINGS.map((s) => pick(lang, s)).join(' · ');
      const list = clustersData
        .map(
          (c) =>
            `• **${c.code} · ${pick(lang, c.shortName)}** — Hubs: *${c.primaryHubs.join(' & ')}* | Chief: ${c.chiefAdministrator.split(' (')[0]} | ${c.woredasCount} Aanaalee | Risk: **${c.riskLevel.toUpperCase()}**`
        )
        .join('\n');

      return {
        topic,
        reply: pick(lang, {
          om: `**Gurmaa'insa Kilaastaroota 6 (Caffee Oromiyaa bara 2026):**\nGodinoota duraanii 21 gara Kilaastaroota 6 Itti Aantota Pireezidaantiin hoogganamanitti qindeessaman (Sadarkaa 5: \`Naannoo → Kilaastara → Aanaa/Magaalaa → Ganda → Garee\`):\n\n${list}\n\n• **Hooggansa Tokkoon Tokkoo Kilaastaraa:** Itti Aantota 2 (*Misoomaa* & *Nagaa/Haqaa*) fi garee sektaraa 4 (**${sectorLabels}**).\n\n*Gorsa: Maqaa Kilaastaraa (\`CL-01\`–\`CL-06\`) ykn godinaa (fkn "Boorana", "Baalee", "Wallagga") na gaafadhu!*`,
          am: `**የመስከረም 2026 የጨፌ ኦሮሚያ ባለ 6 ክላስተር አስተዳደር መዋቅር:**\n21 ነባር ዞኖች በምክትል ፕሬዝዳንት ማዕረግ በሚመሩ 6 ክላስተሮች ተዋቅረዋል (5 እርከኖች፡ \`ክልል → ክላስተር → ወረዳ/ከተማ → ቀበሌ → ጋሬ\`):\n\n${list}\n\n• **4ቱ የዘርፍ ቡድኖች:** ${sectorLabels}።`,
          en: `**September 2026 Caffee Oromia 6-Cluster Administrative Reform:**\nConsolidates **21 former legacy zones** (\`legacy_zone_id\` preserved) under **6 Mega-Clusters** led by Regional Vice Presidents, supported by 2 Deputies (*Development* & *Peace/Justice*) and **4 functional sector groupings** (*${sectorLabels}*) across 5 tiers (\`Region → Cluster → Woreda/City → Kebele → Gare\`):\n\n${list}\n\n*Tip: Ask me about any cluster (\`CL-01\`–\`CL-06\`), legacy zone (e.g. "Borana", "East Hararghe"), or Aanaa (e.g. "Dillo", "Sibu Sire").*`,
        }),
        actions: [
          {
            label: pick(lang, { om: 'Caasaa 2026 Ilaali →', am: 'የ2026 መዋቅር ይመልከቱ →', en: 'Explore 2026 Governance Structure →' }),
            type: 'navigate',
            target: 'governance',
          },
          {
            label: pick(lang, { om: 'Kaartaa GIS 6n Bani →', am: 'የ6ቱን ክላስተሮች GIS ካርታ ክፈት →', en: 'View All 6 Clusters on GIS Map →' }),
            type: 'navigate',
            target: 'asset-map',
          },
        ],
        followUps: pickList(lang, {
          om: ['Waa’ee CL-06 Kibba Oromiyaa naaf ibsi', 'Waa’ee CL-05 Kibba-Bahaa / Baalee ibsi', 'Odiitii Gaaddisaa fi Yaa’ii Waliigalaa ibsi'],
          am: ['ስለ CL-06 ደቡብ ኦሮሚያ ክላስተር አስረዳኝ', 'ስለ CL-05 ደቡብ ምስራቅ / ባሌ አስረዳኝ', 'ጋዲሳ ክላስተሮችን እንዴት ኦዲት ያደርጋል?'],
          en: ['Tell me about CL-06 South Oromia', 'Tell me about CL-05 Southeast / Bale', 'How does Gaaddisa audit clusters?'],
        }),
      };
    }

    case 'crisis_ussd':
      return {
        topic,
        reply: pick(lang, {
          om: `**Akkaataa Balaa Hatattamaa Itti Gabaasan & Lakkoofsa \`*8181#\`:**\n1. **Kallattii Web / Offline PWA:** Fuula **Crisis Center** seenii gosa balaa 8 keessaa (Hongee, Lolaa, Buqqa'insa, Ilbiisa, Sigiga Lafaa, Ibidda, Dhukkuba Beeyladaa...) fi Kilaastara/Aanaa/Ganda guuti. Suuraan ofiin \`720px\` WebP/JPEGtti xiqqaata; GPS fi IndexedDB \`BusaGonofaOfflineDB\` dhaan intarneeta malee hojjeta!\n2. **Lakkoofsa Bilisaa USSD \`*8181#\`:** Moobaayilii kamiyyuu irratti \`*8181#\` bilbili:\n   • \`1\` — Gabaasa Balaa Hatattamaa\n   • \`2\` — Haala Iyyannoo (\`BG-2026-...\`) Hordofuu\n   • \`3\` — Deeggarsa Gumaata (\`*127#\` / \`*889#\`)\n   • \`4\` — Akeekkachiisa Haala Qilleensaa Kilaastaraa\n• **Sarara Hatattamaa:** \`+251-11-551-8181\` (Amma iyyannoo **${openIncidents.length}** banaa, ${criticalCount} Critical).`,
          am: `**አደጋን ሪፖርት ማድረግ እና \`*8181#\` USSD መጠቀም:**\n1. **Crisis Center (በድረ-ገጽ ወይም ከመስመር ውጭ):** ከ8 የአደጋ አይነቶች (ድርቅ፣ ጎርፍ፣ መፈናቀል...)፣ ክላስተር፣ ወረዳ/ቀበሌ፣ GPS እና የታመቀ ፎቶ (\`720px\`) በማያያዝ ቲኬት (\`BG-2026-...\`) ያግኙ። ኢንተርኔት ከሌለ IndexedDB ውስጥ ተቀምጦ በራሱ ይላካል።\n2. **ያለ ኢንተርኔት \`*8181#\` USSD ይደውሉ:**\n   • \`1\` — አስቸኳይ አደጋ ሪፖርት\n   • \`2\` — የቲኬት ሁኔታ መከታተያ\n   • \`3\` — ጉማታ መለገሻ\n   • \`4\` — የክላስተር ቅድመ ማስጠንቀቂያ\n• **የአደጋ መስመር:** \`+251-11-551-8181\` (አሁን **${openIncidents.length}** ክፍት አደጋዎች አሉ)።`,
          en: `**Reporting an Emergency & Using Feature-Phone USSD \`*8181#\`:**\n1. **Web / Offline Kebele Crisis Form:** Choose among 8 hazard categories (*Drought, Flood, Displacement, Landslide, Fire, Crop Pest, Livestock Disease, Other*), Cluster, Aanaa, Kebele, affected count, optional **10s GPS capture**, & **720px WebP photo compression**. Works 100% offline via IndexedDB!\n2. **Toll-Free Zero-Data USSD \`*8181#\`:** Works on any mobile phone:\n   • Press \`1\` Report Emergency Disaster\n   • Press \`2\` Track Incident Ticket (\`BG-2026-XXXX\`)\n   • Press \`3\` Donate Gumaata (\`*127#\` / \`*889#\`)\n   • Press \`4\` Active Cluster Early Warnings\n3. **Hotline:** \`+251-11-551-8181\` · **${openIncidents.length} open incidents** (${criticalCount} critical) right now.`,
        }),
        actions: [
          {
            label: pick(lang, { om: 'Balaa Gabaasi / *8181# Bani →', am: 'አደጋ ሪፖርት & *8181# ክፈት →', en: 'Open Crisis Center & *8181# USSD →' }),
            type: 'navigate',
            target: 'crisis-center',
          },
          {
            label: pick(lang, { om: 'Akeekkachiisa Dursoo Ilaali →', am: 'ቅድመ ማስጠንቀቂያን ይመልከቱ →', en: 'Check Active Early Warnings →' }),
            type: 'navigate',
            target: 'early-warning',
          },
        ],
        followUps: pickList(lang, {
          om: ['BG-2026-4421 ilaali', 'Sirni hojii sarara-alaa (Offline Sync) akkamitti hojjeta?', 'Bobbaa konvooyii booda maaltu ta’a?'],
          am: ['BG-2026-4421 አሳየኝ', 'ከመስመር ውጭ የቀበሌ ማመሳሰል እንዴት ይሰራል?', 'ኮንቮይ ከተላከ በኋላ ምን ይሆናል?'],
          en: ['Look up ticket BG-2026-4421', 'How does offline Kebele sync work?', 'What happens after dispatch?'],
        }),
      };

    case 'warehouses_agro': {
      const hubsList = [...live.warehouseHubs]
        .sort((a, b) => b.grainStockQtl - a.grainStockQtl)
        .map(
          (h) =>
            `• **${getClusterById(h.clusterId).code} · ${h.location.split(' (')[0]}:** ${h.grainStockQtl.toLocaleString()} Qtl grain · ${h.medicalKitsCount.toLocaleString()} medical kits · Chief: ${h.chiefCoordinator.split(' (')[0]}`
        )
        .join('\n');
      const agroList = MECHANIZED_AGRO_HUBS.map(
        (a) =>
          `• **${pick(lang, a.name)}:** ${a.hectaresCultivated.toLocaleString()} ha · ${(a.harvestYieldQtl / 1000).toLocaleString()}k Qtl yield (*${a.status}*)`
      ).join('\n');

      return {
        topic,
        reply: pick(lang, {
          om: `**Kuusaa Mana Kuusaa Midhaanii & Qonna Makaanaayizdii (${totalGrainQtl.toLocaleString()} Qtl):**\nWiirtuulee Grade-A 6n keessatti:\n\n${hubsList}\n\n**Oomisha Nyaata Of-Danda'aa (87,000 ha):**\n${agroList}`,
          am: `**የማና ኩሳ እህል መጋዘኖች እና ሜካናይዝድ ግብርና (ጠቅላላ ${totalGrainQtl.toLocaleString()} ኩንታል):**\n\n${hubsList}\n\n**ራስን የመቻል የምግብ ልማት (87,000 ሄክታር):**\n${agroList}`,
          en: `**Mana Kuusaa Reserves & Mechanized Agro-Production:**\nCurrently holding **${totalGrainQtl.toLocaleString()} Qtl** regional grain reserves across 6 Grade-A Strategic Hubs:\n\n${hubsList}\n\n**Sovereign Food Hubs (*Zero Aid Dependency · 87,000 ha*):**\n${agroList}`,
        }),
        actions: [
          {
            label: pick(lang, { om: 'Kaartaa Mana Kuusaa Bani →', am: 'የመጋዘኖች GIS ካርታ ክፈት →', en: 'Inspect Warehouses on GIS Map →' }),
            type: 'navigate',
            target: 'asset-map',
          },
          {
            label: pick(lang, { om: 'Midhaan Mana Kuusaaf Gumaachi →', am: 'ለማና ኩሳ እህል ይለግሱ →', en: 'Donate Commodities to Mana Kuusaa →' }),
            type: 'navigate',
            target: 'mobilization',
          },
        ],
        followUps: pickList(lang, {
          om: ['Wal-jijjiirraan kuusaa kilaastaroota gidduu akkamitti hojjeta?', 'Midhaan ykn loon Mana Kuusaaf akkamitti gumaachina?', 'Of-danda’ummaan (Zero Aid Dependency) akkamitti dhugooma?'],
          am: ['በክላስተሮች መካከል የክምችት ማመጣጠን እንዴት ይሰራል?', 'እህል ወይም ከብት ለማና ኩሳ እንዴት መለገስ ይቻላል?', 'ከተረጂነት መውጣት እንዴት ይሳካል?'],
          en: ['How does cross-cluster rebalancing work?', 'How to donate grain or cattle to Mana Kuusaa?', 'How does Busa Gonofaa prevent aid dependency?'],
        }),
      };
    }

    case 'gadisa_assembly': {
      const completedCount = live.gadisaSessions.filter((s) => s.status === 'completed').length;
      return {
        topic,
        reply: pick(lang, {
          om: `**Yaa'ii Waliigalaa & Mana Maree Gaaddisaa:**\n• **Yaa'ii Waliigalaa:** Waggaa 4n al tokko gaggeeffamuun tarsiimoo naannoo fi hooggansa ni madaala.\n• **Mana Maree Gaaddisaa (Sadarkaa 4):** Kurmaana kurmaanaan sadarkaa **Naannoo, Kilaastaraa, Bulchiinsa Magaalaa fi Aanaatti** odiitii bilisaa maallaqa Gumaataa, kuusaa Mana Kuusaa, mirkaneessa raabsaa Gandaa fi haqummaa Aanaalee mirkaneessa.\n• **Mirkaneessa Dachaa:** Baasiin Kilaastaraa **ETB 500,000 ol** ta'e mirkaneessa dachaa **Odiitara Gaaddisaa (\`gadisa_auditor\`)** ykn **Bulchaa Sirnaa (\`super_admin\`)** malee hin gadhiifamu.\n• **Amma Portal Irratti:** Yaa'iiwwan **${live.gadisaSessions.length}** (*${completedCount}* xumuraman) galmaa'anii hordofamu.`,
          am: `**ጠቅላላ ጉባኤ (ያኢ ወሊጋላ) እና የጋዲሳ ቁጥጥር ምክር ቤት:**\n• **ጠቅላላ ጉባኤ:** በየ 4 ዓመቱ የሚካሄድ ከፍተኛ የህዝብ ጉባኤ።\n• **የጋዲሳ ቁጥጥር ምክር ቤት (በ4 ደረጃ):** በየሩብ ዓመቱ በክልል፣ በክላስተር፣ በከተማ አስተዳደር እና በወረዳ ደረጃ የጉማታ ገንዘብን፣ የማና ኩሳ እህል ክምችትን እና የቀበሌ ስርጭት ፍትሃዊነትን ኦዲት ያደርጋል።\n• **ጥምር ፊርማ ቁጥጥር:** ከ **ETB 500,000 በላይ** የሆነ የክላስተር በጀት የጋዲሳ ኦዲተር ጥምር ፊርማ ያስፈልገዋል። (**${live.gadisaSessions.length}** የጋዲሳ ስብሰባዎች ተመዝግበዋል)።`,
          en: `**General Assembly (*Yaa'ii Waliigalaa*) & *Gaaddisa* Oversight Councils:**\n• **Yaa'ii Waliigalaa:** Meets every **4 years** as the highest participatory assembly governing Busa Gonofaa Oromia.\n• **Gaaddisa Oversight Council:** Meets **quarterly** across 4 tiers (*Regional, Cluster, City Admin, and Aanaa*) to audit Gumaata cash mobilization, Mana Kuusaa grain reserves/moisture, convoy POD deliveries, and Kebele household distribution equity.\n• **Dual-Signature Safeguard:** Any Cluster budget allocation **\`>= ETB 500,000\`** locks as \`pending_gadisa\` until countersigned by a \`gadisa_auditor\` or \`super_admin\`.\n• **Live Sessions:** **${live.gadisaSessions.length} quarterly Gaaddisa sessions** (*${completedCount} certified*) are tracked in the portal.`,
        }),
        actions: [
          {
            label: pick(lang, { om: 'Caasaa Gaaddisaa Ilaali →', am: 'የጋዲሳ መዋቅርን ይመልከቱ →', en: 'View Gaaddisa Structure →' }),
            type: 'navigate',
            target: 'governance',
          },
          {
            label: pick(lang, { om: 'Wiirtuu Ajajaa & Odiitii →', am: 'የኦዲት መቆጣጠሪያ ክፈት →', en: 'Open Command Oversight Console →' }),
            type: 'navigate',
            target: 'rbac-admin',
          },
        ],
        followUps: pickList(lang, {
          om: ['Seera mirkaneessa dachaa Gaaddisaa ibsi', 'Nagahee QR akkamitti mirkaneessina?', 'Labsiin 244 fi Dambiin 235 maal jedhu?'],
          am: ['የጋዲሳ ጥምር ፊርማ ደንብን አስረዳ', 'ዜጎች ደረሰኞችን በQR እንዴት ያረጋግጣሉ?', 'አዋጅ 244 እና ደንብ 235 ምን ይላሉ?'],
          en: ['Explain Gaaddisa dual sign-off rules', 'How can citizens verify receipts?', 'Explain Regulation 235/2015'],
        }),
      };
    }

    case 'culture_oromo':
      return {
        topic,
        reply: pick(lang, {
          om: `**Bu'uura Aadaa Oromoo fi Sirna Gadaa keessatti Buusaa Gonofaa:**\n• **Sirna Gadaa & Bokkuu:** Bulchiinsa demokiraasii UNESCO waggaa 8n *Baallii*n nagaan itti darbu; Abbaan Gadaa gaaddisa *Odaa* jalatti *Bokkuu* qabachuun nagaa fi seera lallaba.\n• **Sadarkaalee Umrii 5:** *Dabballee* (0–8) → *Gaammee* (8–24) → *Kuusaa & Raabaa* (24–40) → *Gadaa/Luba* (40–48) → *Yuuba & Gadamoojjii* (48–88+).\n• **Buusaa Gonofaa, Daboo & Jigii:** Hawaasni humna, loonii fi midhaan walitti qabuun rakkataa gargaaru (*"Kan wal-gargaaru hin kufu"*).\n• **Siinqee & Haadha Siinqee:** Dubartoonni Siinqee fi *Coqorsa* qabatanii waldhabdee dhaabanii araara (*Araara*) buusu.\n• **Irreechaa, Buna Qalaa & Safuu:** Ayyaana galataa *Horaa* fi *Tulluu* irratti kabajamu, sirna keessummeessuu fi safuu naamusa Oromoo.\n• **Faajjii Abbaa Gadaa (Gurraacha · Diimaa · Adii):** **Gurraachi** Waaqa & duumessa roobaa; **Diimaan** jireenya, gootummaa & dhaloota *Luba*; **Adiin** *Nagaa* (peace) & *Dhugaa* (truth) mul'isa.`,
          am: `**የቡሳ ጎኖፋ ባህላዊ እና የገዳ ስርዓት መሰረቶች:**\n• **የገዳ ስርዓትና ቦኩ:** በየ 8 ዓመቱ በሰላም ስልጣን የሚተላለፍበት በዩኔስኮ የተመዘገበ የኦሮሞ ዴሞክራሲ (ከ*ዳበሌ* እስከ *ገደሞጂ* 5 እርከኖች)።\n• **ቡሳ ጎኖፋ፣ ዳቦ እና ጂጊ:** በማህበረሰብ ትብብር የተቸገሩ ወገኖችን የሚደግፍ ጥንታዊ ስርዓት።\n• **ስንቄ (Siinqee):** የኦሮሞ እናቶች (*ሀደ ስንቄ*) በስንቄ በትር እና *ጮቆርሳ* ሳር ግጭትን የሚያቆሙበት እና እርቅ (*አራራ*) የሚያወርዱበት የሰላም ተቋም።\n• **ኢሬቻ፣ ቡና ቀላ እና ሰፉ:** በ*ሆራ* እና *ቱሉ* የሚከበር የምስጋና በዓል፣ የእንግዳ ተቀባይነትና የስነ-ምግባር እሴቶች።\n• **የአባ ገዳ ሰንደቅ (ጥቁር · ቀይ · ነጭ):** **ጥቁር** ፈጣሪንና የዝናብ ደመናን፣ **ቀይ** ህይወትና ጀግንነትን፣ **ነጭ** ሰላምንና እውነትን (*ዱጋ*) ይወክላል።`,
          en: `**Oromo Cultural & Sirna Gadaa Foundations of Busa Gonofaa:**\n• **Sirna Gadaa & Bokkuu:** UNESCO-recognized democracy with 8-year *Baallii* peaceful transitions across 5 age-grades (*Dabballee -> Gaammee -> Kuusaa/Raabaa -> Luba -> Yuuba/Gadamoojjii*). Under the sacred *Odaa* tree, the *Abbaa Gadaa* holds the *Bokkuu* scepter to proclaim law and peace.\n• **Buusaa Gonofaa, Daboo & Jigii:** Ancestral community safety nets pooling cattle, harvests, and labor (*"Kan wal-gargaaru hin kufu — Those who help each other never fall"*).\n• **Siinqee & Haadha Siinqee:** Oromo women's moral peace institution raising the carved *Siinqee* stick & *Coqorsa* grass to halt disputes and restore *Araara*.\n• **Irreechaa, Buna Qalaa & Safuu:** Spring thanksgiving at sacred *Hora* waters & *Tulluu* hilltops, *Bullukkoo/Geerarsa* artistry, and *Safuu* moral harmony.\n• **Faajjii Abbaa Gadaa Flag:** **Black (*Gurraacha*)** = Waaqa & rain clouds; **Red (*Diimaa*)** = vitality, courage & Luba generation; **White (*Adii*)** = *Nagaa* (peace) & *Dhugaa* (truth).`,
        }),
        actions: [
          {
            label: pick(lang, { om: 'Fuula Aadaa & Faajjii Bani →', am: 'የኦሮሞ ባህልና ሰንደቅ ገጽ →', en: 'Explore Oromo Culture & Heritage →' }),
            type: 'navigate',
            target: 'culture',
          },
        ],
        followUps: pickList(lang, {
          om: ['Sadarkaaleen umrii Gadaa hundi maal fa’a?', 'Of-danda’ummaan (Zero Aid Dependency) akkamitti dhugooma?', 'Odiitii Gaaddisaa fi Yaa’ii Waliigalaa ibsi'],
          am: ['ሁሉም የገዳ የዕድሜ እርከኖች ምን ምን ናቸው?', 'ከተረጂነት መውጣት እንዴት ይሳካል?', 'የጋዲሳ ኦዲትና ጠቅላላ ጉባኤን አስረዳ'],
          en: ['What are Gadaa age grades like Gaammee?', 'How does Busa Gonofaa prevent aid dependency?', 'Explain Gaaddisa Oversight'],
        }),
      };

    case 'volunteer_careers': {
      const totalOpen = vacanciesData.reduce((s, v) => s + v.positionsOpen, 0);
      return {
        topic,
        reply: pick(lang, {
          om: `**Tola Ooltummaa (Gaammee irraa) & Carraa Hojii (${vacanciesData.length} Gitoota · Bakka ${totalOpen} Banaa):**\n• **Sadarkaalee 4:** *Gaammee Youth* (8–24 yrs), *Citizen Corps*, *Field Specialists* (fayyaa, WASH, GIS, loojistiksii), fi *Diaspora Experts*.\n• **Ragaa & Bobbaa:** Galmaa'uun waraqaa ragaa **QR (\`BG-VOL-CERT-2026-...\`)**, sa'aatii hojii mirkanaa'e fi bobbaa konvooyii balaa argachuu dandeessa (**${live.volunteers.length}** tola-ooltonni live keessa jiru).\n• **Carraa Hojii Ammaa:** *${vacanciesData[0].title.om}*, *${vacanciesData[1].title.om}*, *${vacanciesData[2].title.om}* fi *${vacanciesData[3].title.om}*.`,
          am: `**የበጎ ፈቃድ አገልግሎት (ከጋሜ እርከን) እና ክፍት የስራ ቦታዎች (${vacanciesData.length} መደቦች · ${totalOpen} ቦታዎች):**\n• **4 የአባልነት እርከኖች:** *Gaammee Youth* (8–24 ዓመት)፣ *Citizen Corps*፣ *Specialists* (ህክምና፣ WASH፣ GIS፣ ሎጂስቲክስ) እና *Diaspora Experts*።\n• **የተረጋገጠ ሰዓትና ሰርተፊኬት (\`BG-VOL-CERT-2026-...\`)** ይሰጣል (**${live.volunteers.length}** ንቁ አባላት)።\n• **ክፍት የስራ ቦታዎች (${totalOpen}):** GIS ተንታኝ፣ የማና ኩሳ አስተባባሪ (ያቤሎ)፣ ሜካናይዝድ ግብርና መሪ (ሮቤ) እና የዳያስፖራ/ጋዲሳ ባለሙያ (ፊንፊኔ)።`,
          en: `**Volunteer & Gaammee Corps + Career Opportunities:**\n• **4 Membership Tiers:** Rooted in Gadaa age-grades—**Gaammee Youth (8–24 yrs)**, **Citizen Corps**, **Field Specialists** (medical, WASH, GIS, logistics), and **Diaspora Experts**.\n• **Active Corps (**${live.volunteers.length}** Members):** Volunteers receive verifiable **\`BG-VOL-CERT-2026-...\`** QR certificates, incident/convoy deployments, and logged service hours.\n• **Open Staff Vacancies (${vacanciesData.length} Postings · ${totalOpen} Positions):** Including *${vacanciesData[0].title.en}* (${vacanciesData[0].positionsOpen} pos), *${vacanciesData[1].title.en}* (${vacanciesData[1].positionsOpen} pos), *${vacanciesData[2].title.en}* (${vacanciesData[2].positionsOpen} pos), and *${vacanciesData[3].title.en}* (${vacanciesData[3].positionsOpen} pos).`,
        }),
        actions: [
          {
            label: pick(lang, { om: 'Tola Ooltummaa Galmaa’i →', am: 'በጎ ፈቃደኛ ይሁኑ →', en: 'Join Volunteer Corps →' }),
            type: 'navigate',
            target: 'volunteer',
          },
          {
            label: pick(lang, { om: 'Carraa Hojii Bani →', am: 'ክፍት የስራ ቦታዎች →', en: 'View Open Vacancies (Careers) →' }),
            type: 'navigate',
            target: 'careers',
          },
        ],
        followUps: pickList(lang, {
          om: ['Sadarkaaleen umrii Gadaa hundi maal fa’a?', 'Tola ooltonni akkamitti balaa irratti ramadamu?', 'Carraa hojii banaa hunda agarsiisi'],
          am: ['ሁሉም የገዳ የዕድሜ እርከኖች ምን ምን ናቸው?', 'በጎ ፈቃደኞች ለአደጋ ምላሽ እንዴት ይመደባሉ?', 'ሁሉንም ክፍት የስራ ቦታዎች አሳየኝ'],
          en: ['What are all the Gadaa age grades?', 'How do volunteers get assigned to incidents?', 'Show all open vacancies'],
        }),
      };
    }

    case 'early_warning_weather':
      return {
        topic,
        reply: pick(lang, {
          om: `**Akeekkachiisa Dursoo & Haala Qilleensaa Live (Open-Meteo):**\n• Kilaastaroota 6n keessatti raagni roobaa guyyaa 7, roobni sa'aatii 24, hoo'i, jiidhiinsi biyyee fi qilleensi **Open-Meteo Telemetry** irraa kallattiin hordofama.\n• Akeekkachiisni gara **USSD \`*8181#\`, SMS, Web Push fi Sagalee Afaan 3n (Audio)** Aanaalee ga'a.\n• **Akeekkachiisota Ergamani (${alerts.length}):** ${alerts[0] ? `${getClusterById(alerts[0].clusterId).code} — ${alerts[0].targetAanaalee.join(', ')} (${alerts[0].recipientsReached.toLocaleString()} recipients)` : 'Hordoffii idilee'}\n• **Beeksisa Marquee Ammaa:** ${live.tickerActive && live.tickerMessage ? live.tickerMessage : 'Beeksifni idilee qilleensaa hojii irra jira.'}`,
          am: `**የቅድመ ማስጠንቀቂያ እና የቀጥታ የአየር ሁኔታ ክትትል (Open-Meteo):**\n• በ6ቱ ክላስተሮች የ7 ቀን የዝናብ፣ የሙቀት፣ የአፈር እርጥበትና የንፋስ መረጃ በቀጥታ ይሰላል።\n• ማስጠንቀቂያዎች በ\`*8181#\` USSD፣ በSMS፣ በPush እና **በሶስት ቋንቋ የድምጽ መልዕክት** ይሰራጫሉ።\n• **ንቁ ማስጠንቀቂያዎች (${alerts.length}):** ${alerts[0] ? `${getClusterById(alerts[0].clusterId).code} — ${alerts[0].targetAanaalee.join(', ')}` : 'መደበኛ ክትትል'}`,
          en: `**Early Warning & Live 7-Day Hydro-Meteorological Watch:**\n• Tracks live **Open-Meteo telemetry** (max temp, 24h & 7-day precipitation, soil moisture %, wind) across all 6 Cluster Hubs to compute flood and drought stress before crisis hits.\n• **Multi-Channel Broadcasts:** Triggers geo-targeted **USSD \`*8181#\`, SMS, Web Push alerts, and trilingual Audio Playback** (${alerts.length} recent dispatches; e.g. ${alerts[0] ? `${alerts[0].targetAanaalee.join(', ')} reaching ${alerts[0].recipientsReached.toLocaleString()} citizens` : 'standby'}).\n• **Portal Advisory Banner:** ${live.tickerActive && live.tickerMessage ? live.tickerMessage : 'Standard hydrological watch active across clusters.'}`,
        }),
        actions: [
          {
            label: pick(lang, { om: 'Akeekkachiisa Dursoo Bani →', am: 'ቅድመ ማስጠንቀቂያን ክፈት →', en: 'Open Early Warning Intelligence →' }),
            type: 'navigate',
            target: 'early-warning',
          },
          {
            label: pick(lang, { om: 'Kaartaa GIS 6n Ilaali →', am: 'የክላስተር GIS ካርታ →', en: 'View Tactical 6-Cluster Map →' }),
            type: 'navigate',
            target: 'asset-map',
          },
        ],
        followUps: pickList(lang, {
          om: ['Haala balaa fi kuusaa midhaanii ammaa naaf himi', 'Balaa hatattamaa akkamitti gabaasna ykn *8181# fayyadamna?'],
          am: ['አሁን ያለውን የአደጋና የእህል ክምችት ሁኔታ አሳየኝ', 'አደጋ እንዴት ሪፖርት ይደረጋል ወይም *8181# እንጠቀማለን?'],
          en: ['Show live status across clusters', 'How do I report a disaster or use USSD *8181#?'],
        }),
      };

    case 'live_status':
    default:
      return {
        topic: 'live_status',
        reply: pick(lang, {
          om: `**Haala Hojii Ammaa (Live Operational Snapshot):**\n• **Iyyannoo Balaa Banaa:** ${openIncidents.length} (*${criticalCount} Critical*)\n• **Konvooyii Imala Irra Jiran:** ${activeConvoys}\n• **Kuusaa Midhaanii Mana Kuusaa:** **${totalGrainQtl.toLocaleString()} Qtl** (Wiirtuulee 6 keessatti) · Manifestii In-Kind: ${manifests.length}\n• **Gumaata Mirkanaa'e (Confirmed Paid):** **${formatETB(totalPaidETB)}** (*${settledDonations.length}* kaffalame · *${pendingDonations.length}* Admin eegaa jiru)\n• **Maatii & Raabsaa Gandaa:** **${live.beneficiaries.length}** Maatii · **${distributions.length}** Nagahee Raabsaa\n• **Tola Ooltota:** **${live.volunteers.length}** Members\n\n*Gorsa: Koodii Ticket (\`BG-2026-4421\`), TX (\`BG-PENDING-88241\`), Konvooyii (\`BG-CNV-2026-401\`), ykn Manifestii (\`BG-IK-2026-901\`) barreessee kallattiin ilaali!*`,
          am: `**የቡሳ ጎኖፋ ቀጥታ የስራ ሁኔታ (Live Operational Status):**\n• **ክፍት የአደጋ ቲኬቶች:** ${openIncidents.length} (*${criticalCount} አስቸኳይ*)\n• **በጉዞ ላይ ያሉ ኮንቮዮች:** ${activeConvoys}\n• **የማና ኩሳ እህል ክምችት:** **${totalGrainQtl.toLocaleString()} ኩንታል** (በ6 ማዕከላት)\n• **የተረጋገጠ ጉማታ:** **${formatETB(totalPaidETB)}** (*${settledDonations.length}* የተከፈለ · *${pendingDonations.length}* ማረጋገጫ የሚጠብቁ)\n• **የተመዘገቡ ቤተሰቦች እና ስርጭቶች:** **${live.beneficiaries.length}** ቤተሰቦች · **${distributions.length}** ደረሰኞች\n• **በጎ ፈቃደኞች:** **${live.volunteers.length}**\n\n*ማንኛውንም ኮድ (ለምሳሌ \`BG-2026-4421\`፣ \`BG-CNV-2026-401\`) ጽፈው በቀጥታ መፈለግ ይችላሉ!*`,
          en: `**Busa Gonofaa Oromia — Live Operational Telemetry:**\n• **Open Field Incidents:** ${openIncidents.length} (**${criticalCount} Critical**)\n• **Active Fleet Convoys:** ${activeConvoys}\n• **Mana Kuusaa Sovereign Grain Stock:** **${totalGrainQtl.toLocaleString()} Qtl** across 6 Mega-Hubs (${manifests.length} in-kind manifests)\n• **Confirmed Settled Gumaata:** **${formatETB(totalPaidETB)}** (*${settledDonations.length} Confirmed Paid*, *${pendingDonations.length} Pending Admin Confirmation*)\n• **Kebele Registry & Distributions:** **${live.beneficiaries.length}** Households · **${distributions.length}** Ration Receipts\n• **Volunteer Corps:** **${live.volunteers.length}** Rostered Members\n\n*Tip: Paste any live code — e.g. \`BG-2026-4421\`, \`BG-PENDING-88241\`, \`BG-IK-2026-901\`, \`BG-CNV-2026-401\`, \`BG-DIST-2026-7104\`, or \`BG-VOL-CERT-2026-8841\` — for instant inspection.*`,
        }),
        actions: [
          {
            label: pick(lang, { om: 'Wiirtuu Balaa Ilaali →', am: 'የአደጋ ማዕከል →', en: 'View Crisis Center →' }),
            type: 'navigate',
            target: 'crisis-center',
          },
          {
            label: pick(lang, { om: 'Kaartaa GIS 6n Bani →', am: 'የክላስተር GIS ካርታ →', en: 'Open Cluster GIS Map →' }),
            type: 'navigate',
            target: 'asset-map',
          },
          {
            label: pick(lang, { om: 'Wiirtuu Ajajaa →', am: 'የአመራር ማዕከል →', en: 'Open Command Console →' }),
            type: 'navigate',
            target: 'rbac-admin',
          },
        ],
        followUps: pickList(lang, {
          om: ['BG-2026-4421 ilaali', 'Wiirtuu kamtu kuusaa midhaanii guddaa qaba?', 'Gumaata akkamitti ergina?'],
          am: ['BG-2026-4421 አሳየኝ', 'ትልቁ የእህል ክምችት የት መጋዘን አለ?', 'በCBE እና ቴሌብር ጉማታ እንዴት እንልካለን?'],
          en: ['Look up BG-2026-4421', 'Which hubs have the largest grain stock?', 'How do I send Gumaata via CBE or Telebirr?'],
        }),
      };
  }
}

interface TopicRule {
  id: TopicId;
  patterns: { re: RegExp; w: number }[];
}

const TOPIC_RULES: TopicRule[] = [
  {
    id: 'dispatch_workflow',
    patterns: [
      { re: /\bafter dispatch\b|happens after dispatch|erga bobbaafamee|bobbaa konvooyii booda|ከተላከ በኋላ/i, w: 6 },
      { re: /\bcheckpoint|\bproof[- ]of[- ]delivery|\bpod\b|loading_at_hub|kebele_checkpoint|fleet convoy|convoy checkpoint/i, w: 5 },
      { re: /\bdispatch(?:ing)? convoys?\b|bobbaa konvooyii|ኮንቮይ.*ስምሪት/i, w: 5 },
      { re: /\bsla clock|\bsla target/i, w: 4 },
    ],
  },
  {
    id: 'rebalance_stock',
    patterns: [
      { re: /cross[- ]cluster|inter[- ]cluster|rebalanc|surplus[- ]to[- ]deficit|deficit hub|surplus hub/i, w: 6 },
      { re: /wal-jijjiirraa.*kuusaa|kilaastaroota gidduu|የክምችት ማመጣጠን|ክምችት.*ሽግሽግ/i, w: 6 },
      { re: /72%|245,?000\s*qtl/i, w: 4 },
    ],
  },
  {
    id: 'largest_stock_hubs',
    patterns: [
      { re: /\b(largest|most|highest|biggest|top|rank|ranking)\b.*\b(grain|stock|reserve|hub|warehouse)\b/i, w: 6 },
      { re: /\b(which hub|which warehouse)\b.*\b(grain|stock|most|largest)\b/i, w: 6 },
      { re: /kamtu kuusaa.*guddaa|kuusaa.*baay'ee|ትልቁ.*እህል.*ክምችት|የት መጋዘን/i, w: 6 },
    ],
  },
  {
    id: 'inkind_manifest_howto',
    patterns: [
      { re: /\b(in[- ]kind|commodit(?:y|ies)|grain|wheat|cattle|livestock|goats)\b.*\b(donate|donat\w*|pledge|mana kuusaa|manifest|gumaach\w*)/i, w: 6 },
      { re: /\b(donate|send|give|gumaach\w*|ergina)\b.*\b(grain|wheat|cattle|livestock|commodit|in[- ]kind|midhaan|loon|beeylada)/i, w: 6 },
      { re: /(?:midhaan|loon|beeylada).*(?:gumaach\w*|ergina|mana kuusaa)|(?:እህል|ከብት).*(?:ለግስ|መለገስ|ማና ኩሳ)/i, w: 6 },
      { re: /\bmanifest lifecycle|verified_ingested|cargo token\b/i, w: 5 },
    ],
  },
  {
    id: 'payment_confirmation_flow',
    patterns: [
      { re: /pending admin confirmation|confirmed paid|not paid|payment confirmation|confirm.*payment|why.*transfer.*pending/i, w: 6 },
      { re: /mirkaneessa admin|kaffaltiin.*pending|kaffalame|hin kaffalamne|የአስተዳዳሪ ማረጋገጫ|ክፍያ.*ማረጋገጫ/i, w: 6 },
      { re: /reconcil.*slip|bank slip.*verify/i, w: 4 },
    ],
  },
  {
    id: 'payment_gateways_list',
    patterns: [
      { re: /\bcbe\b.*\btelebirr\b|\btelebirr\b.*\bcbe\b|1000309599164|0919639519/i, w: 5 },
      { re: /cbe.*ቴሌብር|ቴሌብር.*cbe|የcbe.*ቴሌብር/i, w: 5 },
      { re: /payment gateway|payment method|payment rail|which currenc|usd.*eur.*gbp|sinqee bank|cooppay|awash birr|chapa|paypal|commercial bank|bank account|\bswift\b/i, w: 5 },
    ],
  },
  {
    id: 'gadaa_age_grades',
    patterns: [
      { re: /age[- ]grade|sadarkaa\w*\s+umrii|sadarkaaleen umrii|የዕድሜ እርከን|የዕድሜ እርከኖች/i, w: 6 },
      { re: /\bdabballee\b|\bluba\b|\bgadamoojjii\b|\bkuusaa\s*&\s*raabaa\b/i, w: 5 },
    ],
  },
  {
    id: 'offline_kebele_sync',
    patterns: [
      { re: /offline.*sync|kebele sync|indexeddb|2g mode|photo compress|720px|sarara[- ]alaa|ከመስመር ውጭ.*ማመሳሰል|ከመስመር ውጭ.*ቀበሌ/i, w: 6 },
      { re: /sync.*offline|offline.*queue|work offline|works offline/i, w: 5 },
    ],
  },
  {
    id: 'gadisa_dual_signoff',
    patterns: [
      { re: /dual sign[- ]?off|dual signature|500,?000|budget.*threshold|budget.*approval|budget.*lock|countersign|mirkaneessa dachaa|ጥምር ፊርማ/i, w: 6 },
    ],
  },
  {
    id: 'volunteer_workflow',
    patterns: [
      { re: /\bvolunteers?\b.*\b(assign\w*|incidents?|convoys?|deploy\w*|hours|log|certificates?)\b|assign.*volunteers?/i, w: 6 },
      { re: /tola oolt\w*.*(?:ramad|sa'aatii|waraqaa|bobba)|በጎ ፈቃደ[ኛኞ]ች.*(?:ምደባ|ይመደባሉ|ሰዓት)/i, w: 6 },
    ],
  },
  {
    id: 'beneficiary_duplicate_guard',
    patterns: [
      { re: /14[- ]day|duplicate[- ]claim|double[- ]ration|supervisor override|idhash|fayda.*mask|privacy.*beneficiar/i, w: 6 },
      { re: /guyyoota 14|irra[- ]deebii|14 ?ቀ[ንና]|ድጋሚ.*(?:ክፍያ|እርዳታ|ድጋፍ)/i, w: 6 },
    ],
  },
  {
    id: 'beneficiary_verify',
    patterns: [
      { re: /\b(verify|verification|authenticate|check)\b.*\b(receipts?|qr|tx|certificates?|tickets?|records?|rations?|dist\w*|transfers?)\b/i, w: 6 },
      { re: /beneficiar(?:y|ies)|household ledger|kebele ledger|mirkaneess\w*.*qr|nagahee.*mirkaneess|ደረሰ[ኝኞ]ችን.*qr|በqr.*ያረጋግጣሉ|ማረጋገጫ|ተረጂ/i, w: 5 },
    ],
  },
  {
    id: 'programs_mandate',
    patterns: [
      { re: /\bprograms?\b|\bpsnp\b|\bcmam\b|\brutf\b|school feeding|sagantaa|sagantaalee|ፕሮግራ[ምሞ]/i, w: 5 },
    ],
  },
  {
    id: 'infrastructure_projects',
    patterns: [
      { re: /\bprojects?\b|\binfrastructure\b|\basset map\b|water pipeline|food complex|silo complex|flood defense|dykes|livestock clinic|idp village|resettlement village|pirojekt|ፕሮጀክ[ትቶ]|መሠረተ ልማት/i, w: 5 },
      { re: /\b(completion|contractor|budget)\b.*\b(borana|adama|awash|nekemte|bale|jimma|harar)\b/i, w: 5 },
    ],
  },
  {
    id: 'vacancies_careers',
    patterns: [
      { re: /\bvacanc(?:y|ies)\b|\bcareers?\b|\bjobs?\b|\bhiring\b|\bapply\b|\bgis analyst\b|carraa hojii|gita hojii|ክፍት የስራ|ስራ ቦታ/i, w: 5 },
    ],
  },
  {
    id: 'command_rbac_guide',
    patterns: [
      { re: /\brbac\b|\broles?\b|\bpermissions?\b|\bsuper_admin\b|\bcluster_vp\b|\bgadisa_auditor\b|\bzonal_manager\b|\bworeda_operator\b|system administrator|cluster vp|gaaddisa auditor|sub-center desk|woreda operator|ctrl\+k|idle timeout|staff login|command console|command center/i, w: 5 },
      { re: /gaheewwan rbac|የrbac|የአመራር እርከ[ንኖ]|ሲስተም አስተዳዳሪ/i, w: 5 },
    ],
  },
  {
    id: 'contact_hq_attribution',
    patterns: [
      { re: /\bcontacts?\b|\bphones?\b|\bemails?\b|\baddress\b|\bwebsite\b|\boffices?\b|\bheadquarters?\b|\bhotline\b|goldman tech|who (?:built|developed|made|created)|teessoo|imeelii|lakkoofsa bilbilaa|ስልክ|ኢሜይል|አድራሻ|ማን ገነባው/i, w: 5 },
    ],
  },
  {
    id: 'zero_aid_dependency',
    patterns: [
      { re: /prevent aid dependency|zero aid dependency|self[- ]reliance|self reliance|gargaaramtummaa irraa|of-danda|ከተረጂነት.*መውጣት|ራስን መቻል/i, w: 5 },
    ],
  },
  {
    id: 'about_overview',
    patterns: [
      { re: /\bwhat is busa|\bwhat is buusaa|about busa|buusaa gonofaa.*maali|buusaa gonofaa.*ibsi|ቡሳ ጎኖፋ.*ምንድን ነው|history|seenaa|ታሪክ|motto|from the people.*for the people|uummata irraa/i, w: 5 },
    ],
  },
  {
    id: 'laws_identity',
    patterns: [
      { re: /\b244\/2014\b|\b235\/2015\b|\b244\b|\b235\b|proclamations?|regulations?|labsii|dambii|አዋጅ|ደንብ|logo|emblem|asxaa|አርማ/i, w: 5 },
    ],
  },
  {
    id: 'clearinghouse_docs',
    patterns: [
      { re: /\bclearinghouse\b|\bsitreps?\b|\bgazette\b|\bsop-vol\b|\bdocuments?\b|sanadoota|ሰነ[ድዶ]|ሪፖር[ትቶ]/i, w: 5 },
    ],
  },
  {
    id: 'gadisa_assembly',
    patterns: [
      { re: /\bgaaddisa\b|\bgadisa\b|yaa'ii waliigalaa|general assembly|quarterly audits?|odiitii|oversight|audit.*cluster|audit.*gumaat|ጋዲሳ|ኦዲት|ጠቅላላ ጉባኤ/i, w: 6 },
      { re: /how is.*audit/i, w: 5 },
    ],
  },
  {
    id: 'clusters_governance',
    patterns: [
      { re: /6[- ](?:mega-?)?clusters?|six clusters?|all 6.*clusters?|kilaastaroota 6|kilaastaroonni 6|6ቱ ክላስተ[ርሮ]|ባለ 6 ክላስተ[ርሮ]|2026.*reform|2026.*structure|21.*zones?|legacy_zone|caasaa.*2026|መዋቅር|አስተዳደር|sector groupings?/i, w: 5 },
      { re: /\bclusters?\b|kilaastara|ክላስተ[ርሮ]/i, w: 2 },
    ],
  },
  {
    id: 'donate_gumaata',
    patterns: [
      { re: /\bdonate\b|\bdonation\b|\bgumaata\b|\bhirpha\b|\bgumaat\w*|መለገስ|ጉማታ|ergina|contribute|diaspora.*send|send money/i, w: 4 },
    ],
  },
  {
    id: 'crisis_ussd',
    patterns: [
      { re: /\*8181#|\b8181\b|\bussd\b|\breport.*(?:disaster|crisis|emergency|hazard)\b|emergency.*report|gabaas.*balaa|balaa.*gabaas|አደጋ.*ሪፖርት|ሪፖርት.*አደጋ/i, w: 5 },
      { re: /\b(drought|flood|landslide|wildfire|locust|displacement|crisis center)\b|wiirtuu balaa|hongee|lolaa|buqqa'insa|ድርቅ|ጎርፍ|መፈናቀል/i, w: 2 },
    ],
  },
  {
    id: 'warehouses_agro',
    patterns: [
      { re: /\bwarehous|mana kuusaa|silo|gombisaa|mechanized|makaanaayizd|agro[- ]?(?:hub|processing)|harawwa|grain reserve|food reserve|kuusaa midhaanii|ማና ኩሳ|መጋዘን|ሜካናይዝድ/i, w: 4 },
    ],
  },
  {
    id: 'culture_oromo',
    patterns: [
      { re: /\bgadaa\b|sirna gadaa|abbaa gadaa|\bbokkuu?\b|\bsiinqee\b|haadha siinqee|\birreechaa?\b|\bdaboo\b|\bjigii\b|\bsafuu\b|\bfaajjii\b|oromo flag|gurraacha|diimaa|adii|buna qalaa|coqorsa|araara|mammaaksa|bullukkoo|geerarsa|ባህል|ገዳ|ስንቄ|ኢሬቻ|ሰንደቅ|ቦኩ/i, w: 4 },
    ],
  },
  {
    id: 'volunteer_careers',
    patterns: [
      { re: /\bvolunteer|tola[- ]?oolt|በጎ ፈቃድ/i, w: 4 },
    ],
  },
  {
    id: 'early_warning_weather',
    patterns: [
      { re: /early warning|akeekkachiisa|ቅድመ ማስጠንቀቂያ|open-meteo|weather|forecast|rainfall|soil moisture|audio.*alert|marquee|ticker/i, w: 5 },
    ],
  },
  {
    id: 'live_status',
    patterns: [
      { re: /live.*status|operational status|right now|haala.*ammaa|ammaa naaf himi|አሁን ያለውን.*ሁኔታ|ቀጥታ.*ሁኔታ|how many.*incidents|(?:show|active|open|current)\s+incidents?|statistics|metrics|kpi/i, w: 5 },
    ],
  },
];

function scoreTopics(lower: string): { id: TopicId; score: number }[] {
  const results: { id: TopicId; score: number }[] = [];
  for (const rule of TOPIC_RULES) {
    let score = 0;
    for (const p of rule.patterns) {
      if (p.re.test(lower)) score += p.w;
    }
    if (score > 0) results.push({ id: rule.id, score });
  }
  results.sort((a, b) => b.score - a.score);
  return results;
}

const WOREDA_FALSE_POSITIVES = new Set(['mana']);

function findMatchedZoneOrWoreda(
  lower: string
): { kind: 'zone'; zone: ZoneData } | { kind: 'woreda'; woreda: string; zones: ZoneData[] } | null {
  // Check longest zone names first so "East Borana Zone" matches before "Borana Zone"
  const zoneCandidates: { zone: ZoneData; matchLen: number }[] = [];
  for (const z of zonesData) {
    const names = [
      z.name.en.toLowerCase(),
      z.name.om.toLowerCase(),
      z.name.am.toLowerCase(),
      z.id.replace(/_/g, ' '),
    ];
    for (const n of names) {
      if (n.length >= 4 && lower.includes(n)) {
        zoneCandidates.push({ zone: z, matchLen: n.length });
      }
    }
  }
  if (zoneCandidates.length > 0) {
    zoneCandidates.sort((a, b) => b.matchLen - a.matchLen);
    return { kind: 'zone', zone: zoneCandidates[0].zone };
  }

  // Then specific Aanaa / Woreda name match (excluding ambiguous words like "Mana" unless coupled with woreda/jimma)
  for (const z of zonesData) {
    for (const w of z.woredasAtRisk) {
      const wLower = w.toLowerCase();
      if (wLower.length < 4) continue;
      if (WOREDA_FALSE_POSITIVES.has(wLower) && !/woreda|aanaa|jimma/i.test(lower)) continue;
      const escaped = wLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp(`\\b${escaped}\\b`, 'i').test(lower)) {
        const matchingZones = zonesData.filter((zn) =>
          zn.woredasAtRisk.some((wr) => wr.toLowerCase() === wLower)
        );
        return { kind: 'woreda', woreda: w, zones: matchingZones };
      }
    }
  }
  return null;
}

function mergeActions(primary: AIGuideAction[], secondary: AIGuideAction[]): AIGuideAction[] {
  const seen = new Set<string>();
  const out: AIGuideAction[] = [];
  for (const act of [...primary, ...secondary]) {
    const key = `${act.type}:${act.target}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push(act);
    }
    if (out.length >= 3) break;
  }
  return out;
}

const EQUIVALENT_PAIRS = new Set([
  'donate_gumaata:payment_gateways_list',
  'payment_gateways_list:donate_gumaata',
  'laws_identity:clearinghouse_docs',
  'clearinghouse_docs:laws_identity',
  'beneficiary_verify:beneficiary_duplicate_guard',
  'beneficiary_duplicate_guard:beneficiary_verify',
  'volunteer_careers:volunteer_workflow',
  'volunteer_workflow:volunteer_careers',
  'warehouses_agro:largest_stock_hubs',
  'largest_stock_hubs:warehouses_agro',
  'gadisa_assembly:gadisa_dual_signoff',
  'gadisa_dual_signoff:gadisa_assembly',
]);

export function queryLocalBusaGonofaAI(
  query: string,
  uiLanguage: Language,
  live: LivePortalSnapshot
): BusaAIResponse {
  const lang = detectQueryLanguage(query, uiLanguage);
  const q = query.trim();
  const lower = normalize(q);

  // 1. Direct live record / project / vacancy code lookup
  const entityHit = tryLiveEntityLookup(q, lang, live);
  if (entityHit) return entityHit;

  // 2. Score all specialized workflows & institutional domains
  const scores = scoreTopics(lower);
  const top = scores[0];

  // Check explicit cluster or legacy zone / woreda match
  const matchedCluster = ZONE_TO_CLUSTER_KEYWORDS.find((m) =>
    m.keywords.some((kw) => lower.includes(kw))
  );
  const asksAllClusters =
    /all 6|6 cluster|six cluster|kilaastaroota 6|kilaastaroonni 6|6ቱ ክላስተር|across clusters|across all|which hub|largest grain|most grain/i.test(
      lower
    );
  const isSpecificWorkflowOrAsset =
    top &&
    top.score >= 5 &&
    [
      'infrastructure_projects',
      'vacancies_careers',
      'rebalance_stock',
      'largest_stock_hubs',
      'dispatch_workflow',
      'inkind_manifest_howto',
      'payment_confirmation_flow',
      'payment_gateways_list',
      'gadaa_age_grades',
      'offline_kebele_sync',
      'gadisa_dual_signoff',
      'volunteer_workflow',
      'beneficiary_duplicate_guard',
      'beneficiary_verify',
      'programs_mandate',
      'clearinghouse_docs',
      'laws_identity',
      'command_rbac_guide',
      'contact_hq_attribution',
      'zero_aid_dependency',
      'about_overview',
      'culture_oromo',
    ].includes(top.id);

  // Route to specific Woreda / Zone / Cluster detail when the user is asking about that place rather than a general portal process
  if (!isSpecificWorkflowOrAsset && !asksAllClusters) {
    const placeMatch = findMatchedZoneOrWoreda(lower);
    if (placeMatch?.kind === 'woreda') {
      // Avoid intercepting hub names when user asked specifically about cluster code CL-XX
      if (!/cl-0[1-6]|cl0[1-6]/.test(lower)) {
        return buildWoredaMatchResponse(placeMatch.woreda, placeMatch.zones, lang, live);
      }
    }
    if (placeMatch?.kind === 'zone' && !/cl-0[1-6]|cl0[1-6]/.test(lower)) {
      return buildZoneDetailResponse(placeMatch.zone, lang, live);
    }
    if (matchedCluster) {
      return buildClusterDetailResponse(matchedCluster.clusterId, lang, live);
    }
  }

  // 3. Render primary topic and compose a secondary section if compound multi-part question
  if (top) {
    const primary = renderTopic(top.id, lang, live, lower);
    const second = scores.find(
      (s) =>
        s.id !== top.id &&
        s.score >= 4 &&
        !EQUIVALENT_PAIRS.has(`${top.id}:${s.id}`)
    );

    if (second) {
      const secondary = renderTopic(second.id, lang, live, lower);
      return {
        reply: `${primary.reply}\n\n---\n\n${secondary.reply}`,
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        actions: mergeActions(primary.actions, secondary.actions),
        followUps: primary.followUps.slice(0, 3),
      };
    }

    return {
      reply: primary.reply,
      detectedLanguage: lang,
      source: 'busa-trained-kb',
      actions: primary.actions,
      followUps: primary.followUps,
    };
  }

  // 4. Default Welcome & Complete Knowledge Map (trilingual)
  const totalGrainQtl = live.warehouseHubs.reduce((s, h) => s + h.grainStockQtl, 0);
  return {
    detectedLanguage: lang,
    source: 'busa-trained-kb',
    reply: pick(lang, {
      om: `**Ani Gargaaraa AI Buusaa Gonofaa Oromiyaati!** Waan Buusaa Gonofaa ilaallatu kamiyyuu na gaafadhu — siif nan ibsa, karaas si qajeelcha:\n\n• **Seenaa, Seera & Sagantaalee:** Maalummaa Buusaa Gonofaa, Labsii 244/2014, Dambii 235/2015, Sagantaalee 6 fi Pirojektoota 8\n• **Caasaa Bara 2026:** Kilaastaroota 6 (\`CL-01\`–\`CL-06\`), Godinoota duraanii 21 & Aanaalee\n• **Gumaata & Mana Kuusaa:** CBE (\`1000309599164\`), Telebirr (\`0919639519\`), Karaalee 10, *Pending Admin Confirmation*, Gumaata Midhaanii/Loonii & Kuusaa (**${totalGrainQtl.toLocaleString()} Qtl**)\n• **Balaa & Hordoffii Live:** Crisis Center, Offline Sync, USSD \`*8181#\`, Konvooyii POD (\`BG-CNV-...\`), Ticket (\`BG-2026-4421\`) & Maatii/QR\n• **Aadaa, Gaaddisa & RBAC:** Sirna Gadaa (sadarkaa 5), Siinqee, Irreechaa, Faajjii, Odiitii Gaaddisaa (\`>= ETB 500k\`), Tola-Ooltota & Carraa Hojii`,
      am: `**እኔ በቡሳ ጎኖፋ ኦሮሚያ የሰለጠንኩ የAI ረዳት ነኝ!** ማንኛውንም ጥያቄ በአማርኛ፣ በአፋን ኦሮሞ ወይም በእንግሊዝኛ ይጠይቁኝ፡\n\n• **ታሪክ፣ ህግ እና ፕሮግራሞች:** አዋጅ 244/2014፣ ደንብ 235/2015፣ 6ቱ ፕሮግራሞችና 8ቱ ፕሮጀክቶች\n• **የ2026 ባለ 6 ክላስተር መዋቅር:** \`CL-01\`–\`CL-06\`፣ 21 ዞኖች እና ወረዳዎች\n• **ጉማታ እና ማና ኩሳ:** CBE (\`1000309599164\`)፣ ቴሌብር (\`0919639519\`)፣ የእህል/ከብት መግለጫ እና **${totalGrainQtl.toLocaleString()} ኩንታል** ክምችት\n• **አደጋ፣ \`*8181#\` እና ቀጥታ ኮዶች:** \`BG-2026-4421\`፣ \`BG-CNV-2026-401\`፣ የ14 ቀን ተጠቃሚ ጥበቃ እና QR ማረጋገጫ\n• **ባህል፣ ጋዲሳ እና ስራ:** ገዳ፣ ስንቄ፣ ኢሬቻ፣ የጋዲሳ ጥምር ፊርማ፣ በጎ ፈቃደኞች እና ክፍት የስራ ቦታዎች`,
      en: `**Welcome! I am Busa AI — trained on Busa Gonofaa Oromia.** Ask me anything in **English, Afaan Oromoo, or Amharic**, and I will answer accurately and route you directly:\n\n• **Mandate, Laws & Programs:** Proclamation 244/2014, Regulation 235/2015, Zero Aid Dependency, 6 Programs & 8 Projects\n• **2026 6-Cluster Reform:** All 6 Clusters (\`CL-01\`–\`CL-06\`), 21 legacy zones, Hubs, and Aanaalee\n• **Gumaata & Mana Kuusaa:** CBE (\`1000309599164\`), Telebirr (\`0919639519\`), 10 Payment Rails, *Pending Admin Confirmation*, In-Kind Manifests & **${totalGrainQtl.toLocaleString()} Qtl** Reserve\n• **Crisis, Logistics & Live Lookup:** Offline Sync, USSD \`*8181#\`, Convoy POD (\`BG-CNV-2026-401\`), Tickets (\`BG-2026-4421\`), Cross-Cluster Rebalancing, 14-Day Guard & QR Verify\n• **Culture, Gaaddisa, Careers & RBAC:** 5 Gadaa Age-Grades, Siinqee, Irreechaa, Oromo Flag, \`>= ETB 500,000\` Gaaddisa Dual Sign-Off & 5 RBAC Roles`,
    }),
    actions: [
      {
        label: pick(lang, { om: 'Gumaata Godhi →', am: 'ጉማታ ያድርጉ →', en: 'Donate Gumaata →' }),
        type: 'navigate',
        target: 'mobilization',
      },
      {
        label: pick(lang, { om: 'Balaa Gabaasi →', am: 'አደጋ ሪፖርት ያድርጉ →', en: 'Report Disaster →' }),
        type: 'navigate',
        target: 'crisis-center',
      },
      {
        label: pick(lang, { om: 'Caasaa 2026 →', am: 'የ2026 መዋቅር →', en: 'Explore 6 Clusters →' }),
        type: 'navigate',
        target: 'governance',
      },
    ],
    followUps: pickList(lang, {
      om: ['Buusaa Gonofaa Oromiyaa maali?', 'Gumaata CBE fi Telebirr dhaan akkamitti ergina?', 'Kilaastaroota 6 bara 2026 maal fa’a?'],
      am: ['ቡሳ ጎኖፋ ኦሮሚያ እና አዋጅ 244/2014 ምንድን ነው?', 'በCBE እና ቴሌብር ጉማታ እንዴት እንልካለን?', 'የ2026 ባለ 6 ክላስተር የኦሮሚያ መዋቅር አስረዳኝ'],
      en: ['What is Busa Gonofaa Oromia and Proclamation 244/2014?', 'How do I send Gumaata via CBE or Telebirr?', 'Explain all 6 Administrative Clusters'],
    }),
  };
}

export async function askBusaGonofaAI(params: {
  query: string;
  history: AIChatTurn[];
  uiLanguage: Language;
  live: LivePortalSnapshot;
}): Promise<BusaAIResponse> {
  const { query, history, uiLanguage, live } = params;
  const localResult = queryLocalBusaGonofaAI(query, uiLanguage, live);

  // If simulating offline or offline browser, stay 100% instant & zero-network
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return localResult;
  }

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 8000);

    const openIncidents = live.incidents.filter((i) => i.status !== 'resolved');
    const totalGrainQtl = live.warehouseHubs.reduce((s, h) => s + h.grainStockQtl, 0);
    const totalPaidETB = live.monetaryDonations
      .filter((d) => d.status === 'settled')
      .reduce((s, d) => s + d.amountETB, 0);
    const pendingDonationsCount = live.monetaryDonations.filter((d) => d.status === 'pending').length;
    const activeConvoys = live.convoyMissions.filter((m) => m.checkpointStatus !== 'delivered').length;

    const response = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        query,
        language: localResult.detectedLanguage,
        history: history.slice(-6),
        liveSummary: {
          openIncidentsCount: openIncidents.length,
          openTicketsSample: openIncidents.slice(0, 6).map((i) => ({
            ticket: i.ticketNumber,
            cluster: i.clusterId,
            woreda: i.woreda,
            category: i.category,
            severity: i.severity,
            status: i.status,
            affected: i.affectedPeopleEstimated,
          })),
          totalGrainQtl,
          hubStocks: live.warehouseHubs.map((h) => ({
            id: h.id,
            cluster: h.clusterId,
            grainQtl: h.grainStockQtl,
          })),
          totalPaidETB,
          pendingDonationsCount,
          activeConvoys,
          inKindManifestsCount: (live.inKindManifests ?? []).length,
          rebalanceTransfersCount: (live.rebalanceTransfers ?? []).length,
          beneficiariesCount: live.beneficiaries.length,
          distributionsCount: (live.distributions ?? []).length,
          volunteersCount: live.volunteers.length,
          tickerActive: live.tickerActive,
          tickerMessage: live.tickerMessage,
        },
      }),
    });

    window.clearTimeout(timer);

    if (!response.ok) return localResult;
    const data = (await response.json()) as {
      available?: boolean;
      reply?: string;
      routes?: string[];
      followUps?: string[];
    };

    if (!data.available || !data.reply) {
      return localResult;
    }

    const ROUTE_LABELS: Record<string, { om: string; am: string; en: string }> = {
      mobilization: { om: 'Gara Gumaataatti Qajeeli →', am: 'ወደ ጉማታ ይሂዱ →', en: 'Open Gumaata Mobilization →' },
      'crisis-center': { om: 'Wiirtuu Balaa Bani →', am: 'የአደጋ ማዕከልን ክፈት →', en: 'Open Crisis Center (*8181#) →' },
      governance: { om: 'Caasaa 2026 Ilaali →', am: 'የ2026 መዋቅር ይመልከቱ →', en: 'Explore 2026 Structure →' },
      programs: { om: 'Sagantaalee 6n Ilaali →', am: 'ፕሮግራሞችን ይመልከቱ →', en: 'Explore 6 Core Programs →' },
      'asset-map': { om: 'Kaartaa GIS Bani →', am: 'የGIS ካርታ ክፈት →', en: 'View Cluster GIS Map →' },
      'early-warning': { om: 'Akeekkachiisa Dursoo →', am: 'ቅድመ ማስጠንቀቂያ →', en: 'Early Warning Alerts →' },
      culture: { om: 'Aadaa & Gadaa Ilaali →', am: 'ባህልና ገዳ →', en: 'Oromo Gadaa & Culture →' },
      beneficiaries: { om: 'Galmee Maatii Deeggaraman →', am: 'የተጠቃሚ ቤተሰቦች መዝገብ →', en: 'Kebele Beneficiary Ledger →' },
      volunteer: { om: 'Tola Ooltummaa Galmaa’i →', am: 'በጎ ፈቃደኛ ይሁኑ →', en: 'Join Volunteer Corps →' },
      clearinghouse: { om: 'Labsii & SitReps Bani →', am: 'አዋጆችና ሪፖርቶች →', en: 'Proclamations & SitReps →' },
      careers: { om: 'Carraa Hojii Ilaali →', am: 'ክፍት የስራ ቦታዎች →', en: 'Browse Careers →' },
      'rbac-admin': { om: 'Wiirtuu Ajajaa (Command) →', am: 'የአመራር ማዕከል (Command) →', en: 'Open Command Console →' },
    };

    const cloudActions: AIGuideAction[] = [];
    if (Array.isArray(data.routes)) {
      data.routes.slice(0, 3).forEach((r) => {
        if (ROUTE_LABELS[r]) {
          cloudActions.push({
            label: pick(localResult.detectedLanguage, ROUTE_LABELS[r]),
            type: 'navigate',
            target: r,
          });
        }
      });
    }

    return {
      reply: data.reply,
      detectedLanguage: localResult.detectedLanguage,
      source: 'vercel-ai-gateway',
      actions: cloudActions.length > 0 ? cloudActions : localResult.actions,
      followUps:
        Array.isArray(data.followUps) && data.followUps.length > 0
          ? data.followUps.slice(0, 3)
          : localResult.followUps,
    };
  } catch {
    return localResult;
  }
}
