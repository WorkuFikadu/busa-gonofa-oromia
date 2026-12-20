import {
  AuditLogEntry,
  BeneficiaryHousehold,
  BudgetAllocation,
  ClusterId,
  ConvoyMission,
  GadisaCouncilSession,
  IncidentReport,
  Language,
  MonetaryDonation,
  Volunteer,
  WarehouseHub,
} from '../types';
import {
  clustersData,
  getClusterById,
  MECHANIZED_AGRO_HUBS,
} from '../data/clustersData';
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
}

export interface AIChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

const OROMO_MARKERS = [
  'maali',
  'maal',
  'akkamitti',
  'buusaa',
  'gonofaa',
  'gumaata',
  'kilaastara',
  'kilaastaroota',
  'aanaa',
  'ganda',
  'hongee',
  'lolaa',
  'gargaarsa',
  'deeggarsa',
  'eessa',
  'yoom',
  'meeqa',
  'tola',
  'olmaa',
  'gaaddisa',
  'bokkuu',
  'gadaa',
  'siinqee',
  'kuusaa',
  'midhaan',
  'bishaan',
  'nagaa',
  'uummata',
  'irratti',
  'keessatti',
  'barbaada',
  'ibsi',
  'natti himi',
];

export function detectQueryLanguage(query: string, fallback: Language): Language {
  if (/[\u1200-\u137F]/.test(query)) return 'am';
  const lower = query.toLowerCase();
  const omHits = OROMO_MARKERS.filter((m) => lower.includes(m)).length;
  if (omHits >= 2 || /\b(maali|akkamitti|eessatti|natti himi|gargaarsi)\b/i.test(lower)) {
    return 'om';
  }
  return fallback;
}

function localizedPick(lang: Language, text: { om: string; en: string; am: string }): string {
  return text[lang] || text.en;
}

const ZONE_TO_CLUSTER_KEYWORDS: { clusterId: ClusterId; keywords: string[] }[] = [
  {
    clusterId: 'central_oromia',
    keywords: [
      'cl-01',
      'cl01',
      'central',
      'giddugaleessa',
      'giddu galeessa',
      'shaggar',
      'adama',
      'adaamaa',
      'waliso',
      'fitche',
      'ambo',
      'shewa',
      'shawaa',
      'awash',
      'finfinnee',
    ],
  },
  {
    clusterId: 'southwest_oromia',
    keywords: [
      'cl-02',
      'cl02',
      'southwest',
      'kibba-dhihaa',
      'kibba dhihaa',
      'jimma',
      'jimmaa',
      'bedele',
      'beddellee',
      'ilu',
      'buno',
      'mattu',
      'agaro',
      'coffee',
    ],
  },
  {
    clusterId: 'west_oromia',
    keywords: [
      'cl-03',
      'cl03',
      'west oromia',
      'dhiha oromiyaa',
      'nekemte',
      'naqamtee',
      'gimbi',
      'giimbii',
      'wollega',
      'wallagga',
      'dambi dolo',
      'shambu',
      'kelam',
      'horo guduru',
    ],
  },
  {
    clusterId: 'east_oromia',
    keywords: [
      'cl-04',
      'cl04',
      'east oromia',
      'baha oromiyaa',
      'harar',
      'chiro',
      'ciroo',
      'hararghe',
      'harargee',
      'babile',
      'mieso',
    ],
  },
  {
    clusterId: 'southeast_oromia',
    keywords: [
      'cl-05',
      'cl05',
      'southeast',
      'kibba-bahaa',
      'kibba bahaa',
      'robe',
      'roobee',
      'shashemene',
      'shaashamannee',
      'bale',
      'baalee',
      'arsi',
      'arsii',
      'harawwa',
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
      'borana',
      'boorana',
      'east borana',
      'guji',
      'gujii',
      'yabelo',
      'yaabeelloo',
      'nageelle',
      'dillo',
      'moyale',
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
  const legacyNames = c.constituentLegacyZones
    .map((z) => z.replace(/_/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase()))
    .join(', ');

  const reply = localizedPick(lang, {
    om: `**${c.code} · ${c.name.om}**\n\n• **Bulchaa Olaanaa:** ${c.chiefAdministrator}\n• **Itti Aantota:** ${c.deputies.development} fi ${c.deputies.peaceAndJustice}\n• **Wiirtuulee Muummee (Primary Hubs):** ${c.primaryHubs.join(' & ')} (Itti aantota: ${c.subCenters.join(', ')})\n• **Godinoota Duraanii (legacy_zone_id):** ${legacyNames}\n• **Uwwisa Bulchiinsaa:** Aanaalee ${c.woredasCount}, Bulchiinsa Magaalaa ${c.cityAdminsCount}, Gandoota ${c.kebelesCount.toLocaleString()}\n• **Haala Ammaa (Live):** Sadarkaa balaa **${c.riskLevel.toUpperCase()}**, kuusaa Mana Kuusaa **${(hub ? hub.grainStockQtl : c.grainReserveQtl).toLocaleString()} Qtl**, gabaasaalee balaa banaa **${openInc.length}**, konvooyii bobba'aa **${activeConvoys.length}**.\n\n**Xiyyeeffannoo Kilaastaraa:** ${c.summary.om}`,
    am: `**${c.code} · ${c.name.am}**\n\n• **ዋና አስተዳዳሪ (ም/ፕሬዝዳንት):** ${c.chiefAdministrator}\n• **ምክትሎች:** ${c.deputies.development} እና ${c.deputies.peaceAndJustice}\n• **ዋና ማዕከላት (Hubs):** ${c.primaryHubs.join(' & ')} (ንዑስ ማዕከላት፡ ${c.subCenters.join(', ')})\n• **የቀድሞ ዞኖች (legacy_zone_id):** ${legacyNames}\n• **ሽፋን:** ${c.woredasCount} ወረዳዎች፣ ${c.cityAdminsCount} ከተሞች፣ ${c.kebelesCount.toLocaleString()} ቀበሌዎች\n• **ቀጥታ ሁኔታ (Live):** የስጋት ደረጃ **${c.riskLevel.toUpperCase()}**፣ የመጋዘን እህል **${(hub ? hub.grainStockQtl : c.grainReserveQtl).toLocaleString()} ኩንታል**፣ ክፍት አደጋዎች **${openInc.length}**፣ በጉዞ ላይ ያሉ ኮንቮዮች **${activeConvoys.length}**።\n\n${c.summary.am}`,
    en: `**${c.code} · ${c.name.en}**\n\n• **Chief Administrator:** ${c.chiefAdministrator}\n• **Deputies:** ${c.deputies.development}; ${c.deputies.peaceAndJustice}\n• **Primary Hubs:** ${c.primaryHubs.join(' & ')} (Sub-Centers: ${c.subCenters.join(', ')})\n• **Constituent Legacy Zones (\`legacy_zone_id\`):** ${legacyNames}\n• **Coverage:** ${c.woredasCount} Aanaalee · ${c.cityAdminsCount} City Admins · ${c.kebelesCount.toLocaleString()} Kebeles\n• **Live Status:** Risk level **${c.riskLevel.toUpperCase()}** · Warehouse Grain **${(hub ? hub.grainStockQtl : c.grainReserveQtl).toLocaleString()} Qtl** · Open Incidents **${openInc.length}** · Active Convoys **${activeConvoys.length}**\n\n**Mandate Summary:** ${c.summary.en}`,
  });

  return {
    reply,
    detectedLanguage: lang,
    source: 'busa-trained-kb',
    actions: [
      {
        label: localizedPick(lang, {
          om: 'Kaartaa GIS Kilaastaraa Bani',
          am: 'የክላስተር GIS ካርታ ክፈት',
          en: 'Inspect on 6-Cluster GIS Map →',
        }),
        type: 'navigate',
        target: 'asset-map',
      },
      {
        label: localizedPick(lang, {
          om: 'Akeekkachiisa Dursoo Ilaali',
          am: 'ቅድመ ማስጠንቀቂያን ይመልከቱ',
          en: 'View Early Warnings →',
        }),
        type: 'navigate',
        target: 'early-warning',
      },
    ],
    followUps:
      lang === 'om'
        ? ['Kilaastaroonni 6 maal fa’a?', 'Gumaata akkamitti ergina?', 'Haala balaa ammaa maal fakkaata?']
        : ['Explain the 6-Cluster Reform', 'How to send Gumaata?', 'Show live Oromia status'],
  };
}

function tryLiveEntityLookup(query: string, lang: Language, live: LivePortalSnapshot): BusaAIResponse | null {
  const qUpper = query.trim().toUpperCase();

  // 1. Incident ticket lookup: BG-2026-XXXX
  const ticketMatch = qUpper.match(/BG-\d{4}-\d{3,5}/);
  if (ticketMatch) {
    const code = ticketMatch[0];
    const inc = live.incidents.find((i) => i.ticketNumber.toUpperCase() === code);
    if (inc) {
      const c = getClusterById(inc.clusterId);
      const reply = localizedPick(lang, {
        om: `**Iyyannoo Balaa ${inc.ticketNumber} Argamuu isaa**\n• **Bakka:** ${inc.woreda} (${inc.kebele}) — ${c.code} (${c.shortName.om})\n• **Gosa & Sadarkaa:** ${inc.category.toUpperCase()} · **${inc.severity.toUpperCase()}**\n• **Uummata Miidhame:** Tilmaama ${inc.affectedPeopleEstimated.toLocaleString()}\n• **Haala Ammaa:** **${inc.status.toUpperCase()}**\n• **Ibsa:** ${inc.statusNotes || inc.description}`,
        am: `**የአደጋ ቲኬት ${inc.ticketNumber} ቀጥታ መረጃ**\n• **ቦታ:** ${inc.woreda} (${inc.kebele}) — ${c.code}\n• **አይነትና ደረጃ:** ${inc.category.toUpperCase()} · **${inc.severity.toUpperCase()}**\n• **የተጎዱ ዜጎች (ግምት):** ${inc.affectedPeopleEstimated.toLocaleString()}\n• **አሁን ያለበት ደረጃ:** **${inc.status.toUpperCase()}**\n• **ማስታወሻ:** ${inc.statusNotes || inc.description}`,
        en: `**Live Incident Lookup · ${inc.ticketNumber}**\n• **Location:** ${inc.woreda} (${inc.kebele}) — ${c.code} (${c.shortName.en}, \`${inc.legacy_zone_id}\`)\n• **Category & Severity:** ${inc.category.toUpperCase()} · **${inc.severity.toUpperCase()}**\n• **Estimated Affected Citizens:** ${inc.affectedPeopleEstimated.toLocaleString()}\n• **Current Status:** **${inc.status.toUpperCase()}**${inc.dispatchedGrainQtl ? ` (${inc.dispatchedGrainQtl} Qtl grain, ${inc.dispatchedWaterTankers || 0} tankers allocated)` : ''}\n• **Notes:** ${inc.statusNotes || inc.description}`,
      });
      return {
        reply,
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        actions: [
          {
            label: lang === 'om' ? 'Wiirtuu Balaa keessatti Hordofi →' : 'Track in Crisis Center →',
            type: 'track-ticket',
            target: inc.ticketNumber,
          },
          {
            label: lang === 'om' ? 'Wiirtuu Mirkaneessaa QR Bani' : 'Verify QR Status →',
            type: 'open-verify',
            target: inc.ticketNumber,
          },
        ],
        followUps: ['How to dispatch convoys?', 'Show other open incidents'],
      };
    }
  }

  // 2. Payment Transaction Hash lookup: TX-...
  const txMatch = qUpper.match(/TX-[A-Z0-9-]+/);
  if (txMatch) {
    const code = txMatch[0];
    const tx = live.monetaryDonations.find((d) => d.transactionHash.toUpperCase() === code);
    if (tx) {
      const c = getClusterById(tx.clusterId);
      const reply = `**Gumaata Transaction \`${tx.transactionHash}\`**\n• **Donor:** ${tx.isAnonymous ? 'Anonymous' : tx.donorName}\n• **Amount:** ETB ${tx.amountETB.toLocaleString()} via **${tx.paymentGateway.toUpperCase()}**\n• **Cluster:** ${c.code} (${c.shortName.en}) · ${tx.campaignTitle}\n• **Confirmation Status:** **${tx.status === 'settled' ? 'Confirmed Paid ✓' : tx.status === 'pending' ? 'Pending Admin Confirmation' : 'Not Paid / Declined'}**`;
      return {
        reply,
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        actions: [
          { label: 'Verify Receipt Certificate →', type: 'open-verify', target: tx.transactionHash },
          { label: 'Open Gumaata Portal →', type: 'navigate', target: 'mobilization' },
        ],
        followUps: ['How do payment confirmations work?', 'Show CBE & Telebirr accounts'],
      };
    }
  }

  // 3. Convoy Code lookup: CNV-...
  const cnvMatch = qUpper.match(/CNV-[A-Z0-9-]+/);
  if (cnvMatch) {
    const code = cnvMatch[0];
    const convoy = live.convoyMissions.find((m) => m.convoyCode.toUpperCase() === code);
    if (convoy) {
      const reply = `**Convoy Mission \`${convoy.convoyCode}\`**\n• **Route:** ${convoy.fromHubId} → ${convoy.destinationWoreda} (${convoy.destinationKebele})\n• **Vehicle & Driver:** Plate \`${convoy.vehiclePlate}\` · ${convoy.driverName} (${convoy.driverPhone})\n• **Cargo:** ${convoy.cargoSummary}\n• **Checkpoint Stage:** **${convoy.checkpointStatus.replace(/_/g, ' ').toUpperCase()}**`;
      return {
        reply,
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        actions: [{ label: 'Open Command Console →', type: 'navigate', target: 'rbac-admin' }],
        followUps: ['How does Proof-of-Delivery work?', 'Show active incidents'],
      };
    }
  }

  return null;
}

export function queryLocalBusaGonofaAI(
  query: string,
  uiLanguage: Language,
  live: LivePortalSnapshot
): BusaAIResponse {
  const lang = detectQueryLanguage(query, uiLanguage);
  const q = query.trim();
  const lower = q.toLowerCase();

  // Direct live record lookup if user typed a code
  const entityHit = tryLiveEntityLookup(q, lang, live);
  if (entityHit) return entityHit;

  // Live snapshot calculations for grounded facts
  const openIncidents = live.incidents.filter((i) => i.status !== 'resolved');
  const criticalCount = openIncidents.filter((i) => i.severity === 'critical').length;
  const totalGrainQtl = live.warehouseHubs.reduce((s, h) => s + h.grainStockQtl, 0);
  const totalPaidETB = live.monetaryDonations
    .filter((d) => d.status === 'settled')
    .reduce((s, d) => s + d.amountETB, 0);
  const activeConvoys = live.convoyMissions.filter((m) => m.checkpointStatus !== 'delivered').length;

  // Specific cluster / legacy zone match
  for (const mapping of ZONE_TO_CLUSTER_KEYWORDS) {
    if (mapping.keywords.some((kw) => lower.includes(kw))) {
      // Only jump directly to single cluster detail if user isn't explicitly asking to list all 6 clusters
      if (!lower.includes('all 6') && !lower.includes('6 cluster') && !lower.includes('kilaastaroota 6') && !lower.includes('list cluster')) {
        return buildClusterDetailResponse(mapping.clusterId, lang, live);
      }
    }
  }

  // Intent scoring table across all institutional domains
  type TopicScore = { id: string; score: number };
  const matchers: { id: string; terms: string[]; weight?: number }[] = [
    {
      id: 'about_overview',
      terms: [
        'what is busa',
        'what is buusaa',
        'busa gonofa',
        'buusaa gonofaa',
        'maali',
        'ምንድን ነው',
        'ቡሳ ጎኖፋ',
        'history',
        'seenaa',
        'ታሪክ',
        'motto',
        'mission',
        'kaayyoo',
        'who are you',
        'uummata irraa',
        'zero aid',
        'dependency',
        'self reliance',
        'self-reliance',
        'of-danda',
        'ራስን መቻል',
      ],
    },
    {
      id: 'laws_identity',
      terms: [
        '244',
        '235',
        'proclamation',
        'regulation',
        'labsii',
        'dambii',
        'አዋጅ',
        'ደንብ',
        'logo',
        'emblem',
        'asxaa',
        'አርማ',
        'bokku',
        'bokkuu',
        'green',
        'purple',
        'legal',
        'statute',
        'seera',
        'clear',
        'sitrep',
        'document',
        'gazette',
      ],
    },
    {
      id: 'clusters_governance',
      terms: [
        '6 cluster',
        'six cluster',
        'kilaastaroota 6',
        'mega-zone',
        'mega zone',
        '21 zone',
        'legacy_zone',
        '2026 reform',
        'caffee',
        'structure',
        'caasaa',
        'መዋቅር',
        'governance',
        'sector',
        'vice president',
        'bulchaa',
        'deputy',
        'woreda',
        'aanaa',
        'kebele',
        'gare',
        'clusters',
        'ክላስተር',
      ],
    },
    {
      id: 'donate_gumaata',
      terms: [
        'donate',
        'donation',
        'gumaata',
        'hirpha',
        'money',
        'cbe',
        '1000309599164',
        'telebirr',
        '0919639519',
        'chapa',
        'sinqee bank',
        'cooppay',
        'awash',
        'swift',
        'paypal',
        'diaspora',
        'in-kind',
        'grain',
        'cattle',
        'መለገስ',
        'ጉማታ',
        'kaffaltii',
        'account',
        'pay',
        'slip',
        'receipt',
        'certificate',
        'pending admin',
        'confirmed paid',
      ],
    },
    {
      id: 'crisis_ussd',
      terms: [
        'report',
        'emergency',
        'crisis',
        'disaster',
        '8181',
        '*8181',
        'ussd',
        'balaa',
        'gabaasi',
        'gabaasa',
        'አደጋ',
        'ሪፖርት',
        'drought',
        'hongee',
        'flood',
        'lolaa',
        'landslide',
        'displacement',
        'idp',
        'locust',
        'offline',
        'sms',
        'track',
        'ticket',
        'hotline',
      ],
    },
    {
      id: 'warehouses_agro',
      terms: [
        'warehouse',
        'mana kuusaa',
        'reserve',
        'food',
        'wheat',
        'qamadii',
        'ስንዴ',
        'mechanized',
        'makaanaayizdii',
        'agro',
        'harawwa',
        'silo',
        'gombisaa',
        'stock',
        'rebalance',
        'midhaan',
        'hub',
        'wiirtuu',
        'quintal',
        'qtl',
      ],
    },
    {
      id: 'gadisa_assembly',
      terms: [
        'gaaddisa',
        'gadisa',
        'yaa\'ii',
        'waliigalaa',
        'general assembly',
        'audit',
        'odiitii',
        'oversight',
        'council',
        'quarterly',
        'transparency',
        'sign-off',
        'signoff',
        'ጋዲሳ',
        'ኦዲት',
      ],
    },
    {
      id: 'culture_oromo',
      terms: [
        'culture',
        'aadaa',
        'ባህል',
        'gadaa',
        'abbaa gadaa',
        'siinqee',
        'haadha siinqee',
        'irreechaa',
        'irecha',
        'daboo',
        'jigii',
        'safuu',
        'flag',
        'faajjii',
        'ሰንደቅ',
        'gurraacha',
        'diimaa',
        'adii',
        'buna qalaa',
        'coqorsa',
        'odaa',
        'araara',
        'mammaaksa',
        'eebba',
        'age grade',
      ],
    },
    {
      id: 'volunteer_careers',
      terms: [
        'volunteer',
        'tola ooltummaa',
        'በጎ ፈቃድ',
        'gaammee',
        'kuusaa',
        'raabaa',
        'luba',
        'gadamoojjii',
        'join',
        'register',
        'galmee',
        'hours',
        'career',
        'job',
        'vacancy',
        'hiring',
        'work',
        'hojjii',
        'ስራ',
      ],
    },
    {
      id: 'early_warning_weather',
      terms: [
        'early warning',
        'akeekkachiisa',
        'ቅድመ ማስጠንቀቂያ',
        'weather',
        'open-meteo',
        'rain',
        'temperature',
        'forecast',
        'alert',
        'audio',
        'marque',
        'ticker',
      ],
    },
    {
      id: 'beneficiary_verify',
      terms: [
        'beneficiary',
        'beneficiaries',
        'household',
        'qr',
        'verify',
        'verification',
        'mirkaneess',
        'maatii',
        'gargaaramaa',
        'ተረጂ',
        'ማረጋገጫ',
        'ledger',
        'distribution',
        'mask',
        'privacy',
      ],
    },
    {
      id: 'command_admin',
      terms: [
        'admin',
        'rbac',
        'command',
        'login',
        'password',
        'passphrase',
        'role',
        'super_admin',
        'system admin',
        'fleet',
        'convoy',
        'budget',
        'sla',
        'tactical',
        'war room',
        'ctrl+k',
        'dispatcher',
        'dashboard',
        'operations',
      ],
    },
    {
      id: 'live_status',
      terms: [
        'live',
        'status',
        'right now',
        'today',
        'current',
        'how many',
        'amme',
        'amma',
        'አሁን',
        'ስንት',
        'statistics',
        'numbers',
        'metrics',
        'kpi',
      ],
    },
  ];

  const scores: TopicScore[] = matchers.map((m) => ({
    id: m.id,
    score: m.terms.reduce((acc, term) => (lower.includes(term) ? acc + (term.length > 5 ? 2 : 1) : acc), 0),
  }));
  scores.sort((a, b) => b.score - a.score);

  const topTopic = scores[0]?.score > 0 ? scores[0].id : 'welcome_overview';

  switch (topTopic) {
    case 'about_overview':
      return {
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        reply: localizedPick(lang, {
          om: `**Buusaa Gonofaa Oromiyaa** sirna wal-gargaarsaa fi birmannaa hawaasummaa Oromoo ganamaa kan **Sirna Gadaa** irraa madde yoo ta'u, **Labsii Lakk. 244/2014**tiin Ejensii Bulchiinsa Sodaa Balaa fi Birmannaa Mootummaa Naannoo Oromiyaa ta'ee ammayyeessame.\n\n**Utubaalee Ijoo 4:**\n1. **Mootoo:** *"Uummata irraa, uummataan, uummataaf"* — hirmaannaa uummataa Gaammee irraa hanga Diyaaspooraatti.\n2. **Of-Danda'ummaa (Zero Aid Dependency):** Kuusaa midhaanii Mana Kuusaa (**${totalGrainQtl.toLocaleString()} Qtl**), qonna makaanaayizdii Baalee, fi warshaa nyaataa Adaamaatiin deeggarsa alaa irratti hirkannaa balleessuu.\n3. **Gurmaa'insa Kilaastaroota 6 (Reform 2026):** Godinoota duraanii 21 gara Wiirtuulee Kilaastaraa 6tti qindeessuu.\n4. **Iftoomina Gaaddisaa:** Yaa'ii Waliigalaa waggaa 4n fi odiitii Gaaddisaa kurmaanaan sadarkaa hundatti gaggeeffamu.`,
          am: `**ቡሳ ጎኖፋ ኦሮሚያ** ከጥንታዊው የኦሮሞ **የገዳ ስርዓት** የመረዳዳት ባህል የመነጨ እና በ**አዋጅ ቁጥር 244/2014** የቀድሞውን የአደጋ ስጋት አመራር ኮሚሽን በመተካት የተቋቋመ ዘመናዊ የክልል ተቋም ነው።\n\n**4ቱ ዋና ምሰሶዎች:**\n1. **መርህ:** *"ከህዝብ፣ በህዝብ፣ ለህዝብ"* — ከጋሜ እድሜ እርከን ጀምሮ ህዝባዊ ተሳትፎ።\n2. **ከተረጂነት መውጣት (Zero Aid Dependency):** በማና ኩሳ መጋዘኖች (**${totalGrainQtl.toLocaleString()} ኩንታል** እህል) እና በባሌ ሜካናይዝድ ስንዴ ልማት ራስን መቻል።\n3. **የ2026 ባለ 6 ክላስተር መዋቅር:** 21 ዞኖችን በ6 አቅጣጫ-ተኮር ክላስተሮች ማዋቀር።\n4. **የጋዲሳ ግልጽነት:** በየ 4 ዓመቱ ጠቅላላ ጉባኤ እና በየሩብ ዓመቱ የጋዲሳ ኦዲት።`,
          en: `**Busa Gonofaa Oromia** is both an ancestral **Sirna Gadaa** mutual-aid institution (traditionally sharing cattle, grain, and milk so no crisis-hit family is ever abandoned) and Oromia's modern statutory disaster risk management & social solidarity agency established under **Proclamation No. 244/2014 E.C. (2022)**.\n\n**Four Defining Pillars:**\n1. **Founding Ethos:** *"Uummata irraa, uummataan, uummataaf"* (*From the people, by the people, for the people*) uniting youth (*Gaammee*-upward) through diaspora.\n2. **Zero Aid Dependency:** Transitioning from relief to regional production via **${totalGrainQtl.toLocaleString()} Qtl** live strategic grain reserves, Bale mechanized wheat farms, and the Adama Integrated Food Complex.\n3. **September 2026 6-Cluster Reform:** Consolidates 21 former zones into 6 Mega-Clusters led by Regional Vice Presidents while keeping \`legacy_zone_id\` continuity.\n4. **Gaaddisa Accountability:** Public quarterly financial & logistics audits plus 4-year *Yaa'ii Waliigalaa* assemblies.`,
        }),
        actions: [
          {
            label: lang === 'om' ? 'Caasaa 2026 Ilaali →' : 'Explore 2026 6-Cluster Structure →',
            type: 'navigate',
            target: 'governance',
          },
          {
            label: lang === 'om' ? 'Aadaa & Gadaa Ilaali →' : 'Oromo Gadaa & Culture →',
            type: 'navigate',
            target: 'culture',
          },
          {
            label: lang === 'om' ? 'Gumaata Godhi →' : 'Contribute Gumaata →',
            type: 'navigate',
            target: 'mobilization',
          },
        ],
        followUps:
          lang === 'om'
            ? ['Labsiin 244 fi Dambiin 235 maal jedhu?', 'Kilaastaroonni 6 maal fa’a?', 'Gumaata akkamitti ergina?']
            : ['Explain Regulation 235/2015', 'List all 6 Administrative Clusters', 'How can I donate (Gumaata)?'],
      };

    case 'laws_identity':
      return {
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        reply: localizedPick(lang, {
          om: `**Labsii 244/2014 fi Dambii Raawwii 235/2015:**\n• **Labsii 244/2014:** Buusaa Gonofaa sirna aadaa irraa gara dhaabbata seeraa ammayyaatti ceesise (Komishinii Sodaa Balaa duraanii bakka buuse).\n• **Dambii 235/2015:** Istaandardii asxaa **Magariisa (#0d6b3e)** fi **Piirpilii (#6b21a8)**, fakkii namoota 3 kortoo bahanii, Bokkuu fi xiyyaa; akkasumas tajaajila **Afaan Oromoo, Amaariffaa fi Ingiliffaan** dirqama godha.\n• **Sanadoota Ijoo (${documentsData.length}):** Portal "Law & SitReps" keessatti dubbisuu fi SitRep maxxansuun ni danda'ama.`,
          am: `**አዋጅ 244/2014 እና ደንብ 235/2015:**\n• **አዋጅ 244/2014:** ቡሳ ጎኖፋን የቀድሞውን የአደጋ ስጋት አመራር ኮሚሽን በመተካት በህግ የጸና የክልል ተቋም አደረገው።\n• **ደንብ 235/2015:** ክብ **አረንጓዴ (#0d6b3e)** እና **ወይንጠጅ (#6b21a8)** አርማ (3 የተሳሰሩ ሰዎች፣ ቦኩ እና ቀስት) እና በ**3 ቋንቋዎች (ኦሮምኛ፣ አማርኛ፣ እንግሊዝኛ)** አገልግሎት መስጠትን ይደነግጋል።`,
          en: `**Legal & Institutional Identity of Busa Gonofaa Oromia:**\n• **Proclamation No. 244/2014 E.C. (2022):** Institutionalized traditional *Buusaa Gonofaa* mutual aid into Oromia's sovereign statutory disaster management & social solidarity agency.\n• **Implementation Regulation No. 235/2015 (2023):** Mandates the circular **Green (#0d6b3e) & Purple (#6b21a8)** emblem (3 linked figures ascending steps, *Bokkuu* scepter, upward arrow), **trilingual Afaan Oromoo / Amharic / English** access, *Gumaata* resource mobilization, and *Gaaddisa* oversight.\n• **Caffee Reform Act Sept-2026:** Reorganized 21 former zones into the **6 Mega-Clusters**.`,
        }),
        actions: [
          {
            label: lang === 'om' ? 'Sanadoota & SitReps Bani →' : 'Open Proclamations & SitReps →',
            type: 'navigate',
            target: 'clearinghouse',
          },
        ],
        followUps: ['What are the 6 Mega-Clusters?', 'Explain Gaaddisa Oversight', 'Verify a receipt or certificate'],
      };

    case 'clusters_governance': {
      const listEn = clustersData
        .map(
          (c) =>
            `• **${c.code} · ${c.shortName.en}** — Hubs: *${c.primaryHubs.join(' & ')}* | Chief: ${c.chiefAdministrator.split(' (')[0]} | ${c.woredasCount} Aanaalee | Risk: **${c.riskLevel.toUpperCase()}**`
        )
        .join('\n');
      const listOm = clustersData
        .map(
          (c) =>
            `• **${c.code} · ${c.shortName.om}** — Wiirtuu: *${c.primaryHubs.join(' & ')}* | Aanaalee ${c.woredasCount} | Sadarkaa: **${c.riskLevel.toUpperCase()}**`
        )
        .join('\n');
      const listAm = clustersData
        .map(
          (c) =>
            `• **${c.code} · ${c.shortName.am}** — ማዕከላት: *${c.primaryHubs.join(' & ')}* | ${c.woredasCount} ወረዳዎች | ደረጃ: **${c.riskLevel.toUpperCase()}**`
        )
        .join('\n');

      return {
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        reply: localizedPick(lang, {
          om: `**Gurmaa'insa Kilaastaroota 6 (Caffee Oromiyaa 2026):**\nGodinoota duraanii 21 gara Kilaastaroota 6tti Itti Aantota Pireezidaantiin hoogganamanitti qindeessaman (Bulchiinsa 5: Naannoo → Kilaastara → Aanaa/Magaalaa → Ganda → Garee):\n\n${listOm}\n\nTokkoon tokkoon Kilaastaraa Itti Aantota 2 (Misoomaa fi Nagaa/Haqaa) fi garee sektaraa 4 qaba.`,
          am: `**የ2026 ባለ 6 ክላስተር የኦሮሚያ አስተዳደር መዋቅር:**\n21 ነባር ዞኖች በምክትል ፕሬዝዳንት ማዕረግ በሚመሩ 6 ክላስተሮች ተደራጅተዋል (ክልል → ክላስተር → ወረዳ/ከተማ → ቀበሌ → ጋሬ)፡\n\n${listAm}\n\nበየትኛውም ክላስተር ስም ጠይቁኝ ዝርዝሩን እሰጣችኋለሁ።`,
          en: `**September 2026 Caffee Oromia 6-Cluster Reform:**\nUnifies **21 former legacy zones** under **6 Mega-Clusters** led by Regional Vice Presidents with 2 Deputies (*Development* & *Peace/Justice*) and **4 functional sector groupings** across 5 tiers (\`Region → Cluster → Woreda/City → Kebele → Gare\`):\n\n${listEn}\n\n*Tip: Ask me about any cluster code (\`CL-01\`–\`CL-06\`) or zone name (e.g. "Borana", "Wollega", "Bale") for full details.*`,
        }),
        actions: [
          { label: 'Explore 2026 Governance Structure →', type: 'navigate', target: 'governance' },
          { label: 'View All 6 Clusters on GIS Map →', type: 'navigate', target: 'asset-map' },
        ],
        followUps: ['Tell me about CL-06 South Oromia', 'Tell me about CL-05 Southeast / Bale', 'How does Gaaddisa audit clusters?'],
      };
    }

    case 'donate_gumaata':
      return {
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        reply: localizedPick(lang, {
          om: `**Gumaata Maallaqaa fi Midhaanii Akkaataa Itti Ergan (Direct Guide):**\n\n**1. Baankii Daldalaa Itoophiyaa (CBE):**\n• Herrega: **\`1000309599164\`** (*Busa Gonofaa Oromia*)\n• SWIFT (Diyaaspooraaf): **\`CBETETAA\`** · USSD: **\`*889#\`**\n\n**2. Telebirr (Moobaayilii):**\n• Lakkoofsa: **\`0919639519\`** (\`+251 919 639 519\`) · USSD: **\`*127#\`**\n\n**3. Karaalee Biroo:** Sinqee Bank (\`*871#\`), CoopPay, Awash Birr, Chapa, Visa/Mastercard/PayPal/Wire (ETB, USD, EUR, GBP), akkasumas **Gumaata Midhaanii & Loonii (Mana Kuusaa)**.\n\n**Hubachiisa Iftoominaa:** Gumaanni haaraan yeroo galmaa'u nagahee/slip waliin *"Pending Admin Confirmation"* ta'ee galmaa'a; Ogeessi Faayinaansii akkuma mirkaneesseen **"Confirmed Paid"** fi Ragaa QR Dambii 235 argatta.`,
          am: `**ጉማታ (ገንዘብ ወይም እህል) መለገስ የሚችሉባቸው መንገዶች:**\n\n**1. የኢትዮጵያ ንግድ ባንክ (CBE):**\n• ሂሳብ ቁጥር: **\`1000309599164\`** (*Busa Gonofaa Oromia*)\n• SWIFT: **\`CBETETAA\`** · USSD: **\`*889#\`**\n\n**2. ቴሌብር (Telebirr):**\n• ቁጥር: **\`0919639519\`** (\`+251 919 639 519\`) · USSD: **\`*127#\`**\n\n**3. ሌሎች:** ስንቄ ባንክ (\`*871#\`)፣ ኩፕ ፔይ፣ አዋሽ ብር፣ ቻፓ፣ ካርድ/PayPal እና በ**ማና ኩሳ** የእህል/ከብት/መድሀኒት መግለጫ ማስመዝገብ ይቻላል።\n• ሲመዘግቡ የክፍያ ደረሰኝ ያያይዙ፤ አስተዳዳሪ ሲያረጋግጠው **Confirmed Paid** እና የQR ሰርተፊኬት ይወጣልዎታል።`,
          en: `**How to Contribute Gumaata (Cash, Diaspora & In-Kind Aid):**\n\n**Official Domestic & Mobile Accounts:**\n• **Commercial Bank of Ethiopia (CBE):** Account \`1000309599164\` (*Holder: Busa Gonofaa Oromia* · SWIFT: \`CBETETAA\` · USSD: \`*889#\`)\n• **Telebirr:** \`0919639519\` (\`+251 919 639 519\` · USSD: \`*127#\`)\n• **Additional Rails:** Sinqee Bank (\`*871#\`), CoopPay, Awash Birr, Chapa, Visa/Mastercard, PayPal & Intl Wire (**ETB, USD, EUR, GBP**)\n\n**Step-by-Step in Portal:**\n1. Open **Gumaata Mobilization** below, choose Cash or In-Kind (*Grain, Livestock, Medical, Shelter*), select target cluster.\n2. Transfer to CBE/Telebirr (or select Chapa/Card), optionally upload your slip screenshot & reference code.\n3. New transfers enter **"Pending Admin Confirmation"** until the Command Finance Desk marks them **"Confirmed Paid ✓"**, issuing a verifiable **Regulation 235 QR Certificate**.`,
        }),
        actions: [
          {
            label: lang === 'om' ? 'Gara Fuula Gumaataatti Qajeeli →' : 'Open Gumaata Donation Engine →',
            type: 'navigate',
            target: 'mobilization',
          },
          {
            label: lang === 'om' ? 'Nagahee QR Mirkaneessi' : 'Verify Existing TX Receipt →',
            type: 'open-verify',
            target: '',
          },
        ],
        followUps: ['How to donate grain or cattle to Mana Kuusaa?', 'Why does a transfer say Pending Admin Confirmation?', 'How is Gumaata audited?'],
      };

    case 'crisis_ussd':
      return {
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        reply: localizedPick(lang, {
          om: `**Akkaataa Balaa Hatattamaa Itti Gabaasan & Lakkoofsa \`*8181#\`:**\n1. **Kallattii Web / Offline PWA:** Fuula **Crisis Center** seenii gosa balaa (Hongee, Lolaa, Buqqa'insa, Ilbiisa, Sigiga Lafaa...), Kilaastara, Aanaa, Ganda fi lakkoofsa namootaa guuti. Suuraa (2G irratti ofiin xiqqeessa) fi GPS dabaluu dandeessa. Intarneetiin yoo hin jirre IndexedDB keessatti kuusee akkuma wal-qunnameen erga!\n2. **Lakkoofsa Bilisaa USSD \`*8181#\`:** Moobaayilii kamiyyuu (intarneeta malee) irratti \`*8181#\` bilbili:\n   • \`1\` — Gabaasa Balaa Hatattamaa\n   • \`2\` — Haala Iyyannoo (\`BG-2026-...\`) Hordofuu\n   • \`3\` — Deeggarsa Gumaata (\`*127#\` / \`*889#\`)\n   • \`4\` — Akeekkachiisa Haala Qilleensaa Kilaastaraa\n• Sarara Hatattamaa: **+251-11-551-8181**`,
          am: `**አደጋን ሪፖርት ማድረግ እና \`*8181#\` USSD መጠቀም:**\n1. **Crisis Center (በድረ-ገጽ ወይም ከመስመር ውጭ):** የአደጋ አይነት (ድርቅ፣ ጎርፍ፣ መፈናቀል...)፣ ክላስተር፣ ወረዳ/ቀበሌ፣ GPS እና ፎቶ በማያያዝ ቲኬት (\`BG-2026-...\`) ያግኙ። ኢንተርኔት ከሌለ ከመስመር ውጭ ተቀምጦ በራሱ ይላካል።\n2. **ያለ ኢንተርኔት \`*8181#\` USSD ይደውሉ:**\n   • \`1\` — አስቸኳይ አደጋ ሪፖርት\n   • \`2\` — የቲኬት ሁኔታ መከታተያ\n   • \`3\` — ጉማታ መለገሻ\n   • \`4\` — የክላስተር ቅድመ ማስጠንቀቂያ`,
          en: `**Reporting an Emergency & Tracking Response (\`*8181#\`):**\n1. **Online / Offline Crisis Center Form:** Choose the hazard (*Drought, Flood, Displacement, Landslide, Fire, Crop Pest, Livestock Disease*), Cluster, Aanaa, Kebele, affected count, optional **GPS capture** & **2G-compressed photo**. If offline in a rural Kebele, your submission queues safely in IndexedDB and auto-syncs on reconnection.\n2. **Toll-Free Feature-Phone USSD (\`*8181#\`):** Works on any handset without internet:\n   • Press \`1\` Report Emergency Disaster\n   • Press \`2\` Track Incident Ticket (\`BG-2026-XXXX\`)\n   • Press \`3\` Donate Gumaata (\`*127#\` / \`*889#\`)\n   • Press \`4\` Active Cluster Early Warnings\n3. **Hotline:** \`+251-11-551-8181\`. Currently **${openIncidents.length} open incidents** (${criticalCount} critical) are active on the board.`,
        }),
        actions: [
          {
            label: lang === 'om' ? 'Balaa Gabaasi / *8181# Bani →' : 'Open Crisis Center & *8181# USSD →',
            type: 'navigate',
            target: 'crisis-center',
          },
          {
            label: lang === 'om' ? 'Akeekkachiisa Dursoo Ilaali →' : 'Check Active Early Warnings →',
            type: 'navigate',
            target: 'early-warning',
          },
        ],
        followUps: ['Look up ticket BG-2026-4421', 'How does offline Kebele sync work?', 'What happens after dispatch?'],
      };

    case 'warehouses_agro': {
      const hubsList = live.warehouseHubs
        .map((h) => `• **${getClusterById(h.clusterId).code} · ${h.location.split(' (')[0]}:** ${h.grainStockQtl.toLocaleString()} Qtl grain · ${h.medicalKitsCount.toLocaleString()} medical kits · Chief: ${h.chiefCoordinator}`)
        .join('\n');
      const agroList = MECHANIZED_AGRO_HUBS.map(
        (a) => `• **${localizedPick(lang, a.name)}:** ${a.hectaresCultivated.toLocaleString()} ha · ${(a.harvestYieldQtl / 1000).toLocaleString()}k Qtl yield (*${a.status}*)`
      ).join('\n');

      return {
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        reply: `**Mana Kuusaa Reserves & Mechanized Agro-Production:**\nCurrently holding **${totalGrainQtl.toLocaleString()} Qtl** regional grain reserves across 6 Grade-A Strategic Hubs:\n\n${hubsList}\n\n**Sovereign Food Hubs (*"Gargaaramtummaa irraa gara Oomishtummaa"*):**\n${agroList}`,
        actions: [
          { label: 'Inspect Warehouses on GIS Map →', type: 'navigate', target: 'asset-map' },
          { label: 'Donate Commodities to Mana Kuusaa →', type: 'navigate', target: 'mobilization' },
        ],
        followUps: ['How does cross-cluster rebalancing work?', 'Show Command & Fleet Dispatch'],
      };
    }

    case 'gadisa_assembly':
      return {
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        reply: localizedPick(lang, {
          om: `**Yaa'ii Waliigalaa & Mana Maree Gaaddisaa:**\n• **Yaa'ii Waliigalaa:** Waggaa 4n al tokko gaggeeffamuun tarsiimoo naannoo fi hooggansa ni madaala.\n• **Mana Maree Gaaddisaa:** Kurmaana kurmaanaan sadarkaa **Naannoo, Kilaastaraa, Bulchiinsa Magaalaa fi Aanaatti** odiitii bilisaa maallaqa Gumaataa, kuusaa Mana Kuusaa fi haqummaa raabsaa Aanaalee mirkaneessa.\n• **Mirkaneessa Dachaa:** Baasiin Kilaastaraa **ETB 500,000 ol** ta'e eeyyama Dachaa Odiitara Gaaddisaa / System Admin malee hin gadhiifamu.`,
          am: `**ጠቅላላ ጉባኤ (ያኢ ወሊጋላ) እና የጋዲሳ ቁጥጥር ምክር ቤት:**\n• **ጠቅላላ ጉባኤ:** በየ 4 ዓመቱ የሚካሄድ ከፍተኛ የህዝብ ጉባኤ።\n• **የጋዲሳ ቁጥጥር ምክር ቤት:** በየሩብ ዓመቱ በክልል፣ በክላስተር፣ በከተማ አስተዳደር እና በወረዳ ደረጃ የጉማታ ገንዘብን፣ የማና ኩሳ እህል ክምችትን እና የስርጭት ፍትሃዊነትን ኦዲት ያደርጋል።\n• ከ **ETB 500,000 በላይ** የሆነ የክላስተር በጀት የጋዲሳ ኦዲተር ጥምር ፊርማ ያስፈልገዋል።`,
          en: `**General Assembly (*Yaa'ii Waliigalaa*) & *Gaaddisa* Oversight Councils:**\n• **Yaa'ii Waliigalaa:** Meets every 4 years as the highest participatory assembly overseeing Busa Gonofaa Oromia.\n• **Gaaddisa Oversight Council:** Meets **quarterly** across 4 tiers (*Regional, Cluster, City Admin, and Aanaa*) to audit Gumaata cash mobilization, Mana Kuusaa grain moisture/reserves, convoy deliveries, and Kebele equity.\n• **Dual-Signature Safeguard:** Any cluster budget allocation **>= ETB 500,000** requires Gaaddisa Auditor or System Admin countersignature before release. Right now **${live.gadisaSessions.length} Gaaddisa sessions** are tracked in the portal.`,
        }),
        actions: [
          { label: 'View Gaaddisa Structure →', type: 'navigate', target: 'governance' },
          { label: 'Open Command Oversight Console →', type: 'navigate', target: 'rbac-admin' },
        ],
        followUps: ['How can citizens verify receipts?', 'Explain Regulation 235/2015'],
      };

    case 'culture_oromo':
      return {
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        reply: localizedPick(lang, {
          om: `**Bu'uura Aadaa Oromoo fi Sirna Gadaa keessatti Buusaa Gonofaa:**\n• **Sirna Gadaa & Bokkuu:** Bulchiinsa demokiraasii waggaa 8n Baalliin nagaan itti darbu; Abbaan Gadaa gaaddisa Odaa jalatti Bokkuu qabachuun nagaa fi seera lallaba.\n• **Buusaa Gonofaa, Daboo & Jigii:** Hawaasni humna, loonii fi midhaan walitti qabuun rakkataa gargaaru ("Kan wal-gargaaru hin kufu").\n• **Siinqee & Haadha Siinqee:** Dubartoonni Siinqee fi Coqorsa qabatanii waldhabdee dhaabanii araara buusu.\n• **Faajjii Abbaa Gadaa (Gurraacha · Diimaa · Adii):** **Gurraachi** Waaqa fi duumessa roobaa; **Diimaan** jireenya, gootummaa fi dhaloota hojii (Luba); **Adiin** Nagaa Oromoo fi Dhugaa mul'isa.`,
          am: `**የቡሳ ጎኖፋ ባህላዊ እና የገዳ ስርዓት መሰረቶች:**\n• **የገዳ ስርዓትና ቦኩ:** በየ 8 ዓመቱ በሰላም ስልጣን የሚተላለፍበት በዩኔስኮ የተመዘገበ የኦሮሞ ዴሞክራሲ።\n• **ቡሳ ጎኖፋ፣ ዳቦ እና ጂጊ:** በማህበረሰብ ትብብር የተቸገሩ ወገኖችን የሚደግፍ ጥንታዊ ስርዓት።\n• **ስንቄ (Siinqee):** የኦሮሞ እናቶች በስንቄ በትር ግጭትን የሚያቆሙበት እና እርቅ (አራራ) የሚያወርዱበት የሰላም ተቋም።\n• **የአባ ገዳ ሰንደቅ (ጥቁር · ቀይ · ነጭ):** ጥቁር ፈጣሪንና የዝናብ ደመናን፣ ቀይ ህይወትና ጀግንነትን፣ ነጭ ሰላምንና እውነትን (ዱጋ) ይወክላል።`,
          en: `**Oromo Cultural & Sirna Gadaa Foundations of Busa Gonofaa:**\n• **Sirna Gadaa & Bokkuu:** UNESCO-recognized democratic system with 8-year *Baallii* transitions; the *Abbaa Gadaa* raises the sacred *Bokkuu* scepter under the *Odaa* tree to uphold peace (*Nagaa*) and law.\n• **Buusaa Gonofaa, Daboo & Jigii:** Ancestral community safety nets pooling cattle, harvests, and communal labor (*"Those who help each other never fall"*).\n• **Siinqee & Haadha Siinqee:** Oromo women's sacred moral institution using the carved *Siinqee* stick and *Coqorsa* grass to halt conflict and restore *Araara* (peace).\n• **Irreechaa & Safuu:** Annual thanksgiving at sacred *Hora* waters & *Tulluu* hilltops grounded in moral harmony (*Safuu*).\n• **Faajjii Abbaa Gadaa Flag:** **Black (*Gurraacha*)** = Waaqa & life-giving rain clouds; **Red (*Diimaa*)** = vitality, courage & active Luba generation; **White (*Adii*)** = Nagaa (peace) & Dhugaa (truth).`,
        }),
        actions: [
          { label: lang === 'om' ? 'Fuula Aadaa & Faajjii Bani →' : 'Explore Oromo Culture & Heritage →', type: 'navigate', target: 'culture' },
        ],
        followUps: ['What are Gadaa age grades like Gaammee?', 'How does Busa Gonofaa prevent aid dependency?'],
      };

    case 'volunteer_careers':
      return {
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        reply: localizedPick(lang, {
          om: `**Tola Ooltummaa (Gaammee irraa) & Carraa Hojii (${vacanciesData.length} banaa):**\n• **Sadarkaa Gadaa:** *Gaammee Youth* (waggaa 8–24), *Citizen Corps*, *Specialists* (fayyaa, GIS, loojistiksii) fi *Diaspora Experts*.\n• Galmaa'uun waraqaa ragaa **Certificate Code (\`VOL-...\`)**, sa'aatii hojii mirkanaa'e fi bobbaa konvooyii balaa argachuu dandeessa.\n• Hojiiwwan banaa ammaa (${vacanciesData.length} positions): e.g., *${vacanciesData[0].title.om}* fi *${vacanciesData[1].title.om}*.`,
          am: `**የበጎ ፈቃድ አገልግሎት (ከጋሜ እርከን) እና ክፍት የስራ ቦታዎች (${vacanciesData.length}):**\n• ከ **ጋሜ (8–24 ዓመት)** ጀምሮ ወጣቶች፣ ዜጎች፣ ባለሙያዎች (ህክምና፣ GIS፣ ሎጂስቲክስ) እና ዲያስፖራ በጎ ፈቃደኛ ሆነው መመዝገብ ይችላሉ።\n• የተረጋገጠ የስራ ሰዓት እና የQR ሰርተፊኬት ይሰጣል።`,
          en: `**Volunteer & Gaammee Corps + Career Opportunities:**\n• **Membership Tiers:** Rooted in Gadaa age-grades—starting at **Gaammee Youth (8–24 yrs)** alongside *Citizen Corps*, *Field Specialists* (medical, WASH, GIS, logistics), and *Diaspora Experts*.\n• Registered volunteers (**${live.volunteers.length} active roster members**) receive verified hour logs, digital certificates (\`VOL-...\`), and direct incident convoy assignments.\n• **Open Staff Vacancies (${vacanciesData.length}):** Includes *${vacanciesData[0].title.en}*, *${vacanciesData[1].title.en}*, and *${vacanciesData[2].title.en}*.`,
        }),
        actions: [
          { label: 'Join Volunteer Corps →', type: 'navigate', target: 'volunteer' },
          { label: 'View Open Vacancies (Careers) →', type: 'navigate', target: 'careers' },
        ],
        followUps: ['What are all the Gadaa age grades?', 'How do volunteers get assigned to incidents?'],
      };

    case 'early_warning_weather':
      return {
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        reply: localizedPick(lang, {
          om: `**Akeekkachiisa Dursoo & Haala Qilleensaa Live (Open-Meteo):**\n• Kilaastaroota 6n keessatti raagni roobaa guyyaa 7, hoo'i, jiidhiinsi biyyee fi qilleensi **Open-Meteo API** irraa kallattiin ni hordofama.\n• Akeekkachiisni **USSD \`*8181#\`, SMS fi Audio Trilingual** dhaan gara Aanaalee fi Portal Header darba.\n• **Akeekkachiisa Amma Hojiirra Jiru:** ${live.tickerActive ? live.tickerMessage : 'Yeroo ammaa akeekkachiisni marquee banaa hin jiru.'}`,
          am: `**የቅድመ ማስጠንቀቂያ እና የቀጥታ የአየር ሁኔታ ክትትል (Open-Meteo):**\n• በ 6ቱ ክላስተሮች የ 7 ቀን የዝናብ፣ የሙቀትና የአፈር እርጥበት መረጃ በቀጥታ ይሰላል።\n• ማስጠንቀቂያዎች በ \`*8181#\` USSD፣ SMS እና በሶስት ቋንቋ የድምጽ መልዕክት ይሰራጫሉ።`,
          en: `**Early Warning & Live 7-Day Hydro-Meteorological Watch:**\n• Combines live **Open-Meteo telemetry** (precipitation, temperature, soil moisture, wind) across all 6 Cluster Hubs with community \`*8181#\` field triggers.\n• Supports geo-targeted SMS/USSD alerts, Web Push notifications, and **trilingual Audio Playback**.\n• **Current Portal Broadcast:** ${live.tickerActive ? live.tickerMessage : 'No active emergency marquee banner right now.'}`,
        }),
        actions: [
          { label: 'Open Early Warning Intelligence →', type: 'navigate', target: 'early-warning' },
          { label: 'View Tactical 6-Cluster Map →', type: 'navigate', target: 'asset-map' },
        ],
        followUps: ['Show live status across clusters', 'How to report a hazard via *8181#?'],
      };

    case 'beneficiary_verify':
      return {
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        reply: `**Kebele Beneficiary Ledger & Public QR Verification Portal:**\n• **Privacy-First Household Registry:** Stores **${live.beneficiaries.length} registered households** across Aanaalee and Kebeles using masked National/Kebele IDs (\`idNumberMasked\`) and cryptographic ID hashes (\`idHash\`) so PII is never exposed publicly.\n• **Direct Receipt Verification:** Anyone (donors, auditors, journalists, beneficiaries) can enter a Transaction Hash (\`TX-...\`), Incident Ticket (\`BG-2026-...\`), Distribution Receipt (\`DIST-...\`), or Volunteer Certificate (\`VOL-...\`) into the **QR Verification Portal** to verify authenticity instantly.`,
        actions: [
          { label: 'Open Kebele Beneficiary Ledger →', type: 'navigate', target: 'beneficiaries' },
          { label: 'Launch QR Verification Portal →', type: 'open-verify', target: '' },
        ],
        followUps: ['Verify a Gumaata payment TX', 'How does Gaaddisa audit distributions?'],
      };

    case 'command_admin':
      return {
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        reply: `**Command & Operations Center (5-Tier RBAC Architecture):**\nBuilt for Regional & Cluster officials with strict permission separation:\n• **Tier 1 — System Administrator (\`super_admin\`):** Full control over every module + **User Account CRUD** (add staff, reset passphrases, suspend/remove accounts, system reset).\n• **Tier 2 — Cluster VP (\`zonal_manager\`) & Gaaddisa Auditor (\`gadisa_auditor\`):** Cluster dispatch, payment confirmations, >= ETB 500,000 budget dual sign-off, quarterly audit certification, and Geo-Alert broadcasts.\n• **Tier 3/4 — Sub-Center Desk (\`woreda_officer\`) & Field Operator (\`field_reporter\`):** Local incident intake, offline 2G Kebele sync, and volunteer coordination.\n\n**Command Modules:** Tactical GIS War Room, AI Incident Triage (with SLA clocks & bulk actions), Fleet & Convoy POD tracking, Cluster Budget Ledger, Kebele Beneficiaries, Volunteer Corps, Gaaddisa Audits, Geo-Alerts, \`Ctrl+K\` Global Command Palette, and Live Print SitRep.`,
        actions: [
          { label: 'Open Command & Operations Login →', type: 'navigate', target: 'rbac-admin' },
          { label: 'Inspect 2026 Governance Tiers →', type: 'navigate', target: 'governance' },
        ],
        followUps: ['Explain Gaaddisa dual sign-off rules', 'How do Fleet Convoy checkpoints work?'],
      };

    case 'live_status':
      return {
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        reply: localizedPick(lang, {
          om: `**Haala Hojii Ammaa (Live Operational Snapshot):**\n• **Iyyannoo Balaa Banaa:** ${openIncidents.length} (${criticalCount} Critical)\n• **Konvooyii Hojii Irra Jiran:** ${activeConvoys}\n• **Kuusaa Midhaanii Mana Kuusaa:** ${totalGrainQtl.toLocaleString()} Qtl (Wiirtuulee 6 keessatti)\n• **Gumaata Mirkanaa'e (Confirmed Paid):** ETB ${totalPaidETB.toLocaleString()}\n• **Maatii Galmaa'e & Deeggaraman:** ${live.beneficiaries.length} Households\n• **Tola Ooltota:** ${live.volunteers.length} Members`,
          am: `**የቡሳ ጎኖፋ ቀጥታ የስራ ሁኔታ (Live Status):**\n• **ክፍት የአደጋ ቲኬቶች:** ${openIncidents.length} (${criticalCount} አስቸኳይ)\n• **በጉዞ ላይ ያሉ ኮንቮዮች:** ${activeConvoys}\n• **የማና ኩሳ እህል ክምችት:** ${totalGrainQtl.toLocaleString()} ኩንታል\n• **የተረጋገጠ ጉማታ:** ETB ${totalPaidETB.toLocaleString()}\n• **የተመዘገቡ ቤተሰቦች:** ${live.beneficiaries.length}\n• **በጎ ፈቃደኞች:** ${live.volunteers.length}`,
          en: `**Busa Gonofaa Oromia — Live Operational Telemetry:**\n• **Open Field Incidents:** ${openIncidents.length} (${criticalCount} Critical)\n• **Active Fleet Convoys in Transit:** ${activeConvoys}\n• **Mana Kuusaa Sovereign Grain Stock:** ${totalGrainQtl.toLocaleString()} Qtl across 6 Mega-Hubs\n• **Confirmed Settled Gumaata:** ETB ${totalPaidETB.toLocaleString()}\n• **Registered Kebele Households:** ${live.beneficiaries.length}\n• **Rostered Volunteer Corps:** ${live.volunteers.length}\n\n*Tip: Paste any ticket (like \`BG-2026-4421\`), TX hash, or convoy code to inspect its live record.*`,
        }),
        actions: [
          { label: 'View Crisis Center →', type: 'navigate', target: 'crisis-center' },
          { label: 'Open Cluster GIS Map →', type: 'navigate', target: 'asset-map' },
          { label: 'Open Command Console →', type: 'navigate', target: 'rbac-admin' },
        ],
        followUps: ['Look up BG-2026-4421', 'Which hubs have the largest grain stock?', 'How do I donate Gumaata?'],
      };

    default:
      return {
        detectedLanguage: lang,
        source: 'busa-trained-kb',
        reply: localizedPick(lang, {
          om: `**Ani Gargaaraa AI Buusaa Gonofaa Oromiyaati!** Waan Buusaa Gonofaa ilaallatu kamiyyuu na gaafadhu — siif nan ibsa, karaas si qajeelcha:\n\n• **Seenaa & Seera:** Maalummaa Buusaa Gonofaa, Labsii 244/2014 & Dambii 235/2015\n• **Caasaa Bara 2026:** Kilaastaroota 6 (CL-01 hanga CL-06) & Godinoota duraanii 21\n• **Gumaata Erguu:** CBE (\`1000309599164\`), Telebirr (\`0919639519\`), Diyaaspooraa & Midhaan\n• **Balaa Gabaasuu:** Crisis Center, Offline Sync & USSD \`*8181#\`\n• **Hordoffii Live:** Ticket \`BG-2026-...\` ykn kuusaa Mana Kuusaa (**${totalGrainQtl.toLocaleString()} Qtl**)\n• **Aadaa & Gaaddisa:** Sirna Gadaa, Siinqee, Irreechaa, Faajjii & Odiitii Gaaddisaa`,
          am: `**እኔ በቡሳ ጎኖፋ ኦሮሚያ የሰለጠንኩ የAI ረዳት ነኝ!** ማንኛውንም ጥያቄ በአማርኛ፣ በአፋን ኦሮሞ ወይም በእንግሊዝኛ ይጠይቁኝ፡\n\n• **ታሪክና ህግ:** አዋጅ 244/2014 እና ደንብ 235/2015\n• **የ2026 ባለ 6 ክላስተር መዋቅር:** ከ CL-01 እስከ CL-06 ዝርዝር መረጃ\n• **ጉማታ መለገስ:** CBE (\`1000309599164\`)፣ ቴሌብር (\`0919639519\`)፣ ዲያስፖራ እና የእህል ድጋፍ\n• **አደጋ ሪፖርትና USSD \`*8181#\`** እንዲሁም የቲኬት \`BG-2026-...\` ክትትል\n• **የኦሮሞ ባህልና ገዳ:** ቦኩ፣ ስንቄ፣ ኢሬቻ፣ የጋዲሳ ኦዲት`,
          en: `**Welcome! I am Busa AI — trained on Busa Gonofaa Oromia.** Ask me anything in **English, Afaan Oromoo, or Amharic**, and I will explain, answer, and guide you directly to the right portal module:\n\n• **Institutional Mandate & Law:** What Busa Gonofaa is, Proclamation 244/2014, Regulation 235/2015, Zero Aid Dependency\n• **2026 6-Cluster Reform:** All 6 Mega-Clusters (\`CL-01\`–\`CL-06\`), 21 legacy zones, hubs & leaders\n• **How to Contribute Gumaata:** Step-by-step CBE (\`1000309599164\`), Telebirr (\`0919639519\`), international rails & Mana Kuusaa grain manifests\n• **Report Crises & USSD \`*8181#\`:** Offline Kebele sync, photo/GPS intake & live ticket lookup (\`BG-2026-4421\`)\n• **Culture, Gaaddisa & Command Ops:** Sirna Gadaa, Siinqee, Irreechaa, Volunteers, Beneficiaries & 5-tier RBAC`,
        }),
        actions: [
          { label: lang === 'om' ? 'Gumaata Godhi →' : 'Donate Gumaata →', type: 'navigate', target: 'mobilization' },
          { label: lang === 'om' ? 'Balaa Gabaasi →' : 'Report Disaster →', type: 'navigate', target: 'crisis-center' },
          { label: lang === 'om' ? 'Caasaa 2026 →' : 'Explore 6 Clusters →', type: 'navigate', target: 'governance' },
        ],
        followUps:
          lang === 'om'
            ? ['Buusaa Gonofaa maali?', 'Gumaata akkamitti ergina?', 'Kilaastaroota 6 naaf ibsi']
            : ['What is Busa Gonofaa Oromia?', 'How do I send Gumaata via CBE or Telebirr?', 'Explain all 6 Administrative Clusters'],
      };
  }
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
          totalPaidETB,
          activeConvoys,
          beneficiariesCount: live.beneficiaries.length,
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
            label: localizedPick(localResult.detectedLanguage, ROUTE_LABELS[r]),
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
