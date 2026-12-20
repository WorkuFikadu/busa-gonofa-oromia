import { DisasterCategory, ClusterId, IncidentReport, WarehouseHub } from '../types';
import { warehouseHubs as DEFAULT_WAREHOUSE_HUBS } from '../data/warehouseHubs';

export interface TriageRecommendation {
  detectedCategory: DisasterCategory;
  recommendedSeverity: IncidentReport['severity'];
  riskScore: number; // 0-100
  confidence: number; // 0-100
  assignedHubName: string;
  assignedHubId: string;
  etaHours: number;
  dispatchPlan: {
    grainQuintals: number;
    waterTankers: number;
    medicalKits: number;
    shelterKits: number;
    fodderBales: number;
  };
  stockWarning?: string;
  suggestedNeeds: string[];
  rationale: {
    om: string;
    en: string;
    am: string;
  };
  source: 'vercel-ai' | 'offline-copilot';
}

const CATEGORY_KEYWORDS: Record<DisasterCategory, string[]> = {
  drought: ['drought', 'water', 'dry', 'borehole', 'hongee', 'bishaan', 'dhabuu', 'goge', 'ድርቅ', 'ውሃ'],
  flood: ['flood', 'river', 'awash', 'rain', 'submerged', 'overflow', 'lolaa', 'rooba', 'ጎርፍ', 'ዝናብ'],
  landslide: ['landslide', 'mudslide', 'slope', 'hill', 'sigiga', 'lafaa', 'መሬት መንሸራተት'],
  fire: ['fire', 'burn', 'smoke', 'wildfire', 'ibidda', 'gubate', 'እሳት'],
  displacement: ['displace', 'idp', 'conflict', 'fled', 'shelter', 'buqqa', 'walitti bu', 'ተፈናቃይ', 'መጠለያ'],
  crop_pest: ['locust', 'pest', 'armyworm', 'crop', 'harvest', 'ilbiisa', 'awwaannis', 'midhaan', 'አንበጣ', 'ተባይ'],
  livestock_disease: ['cattle', 'livestock', 'goat', 'camel', 'disease', 'vaccine', 'beeylada', 'loon', 'dhukkuba', 'ከብት', 'እንስሳት'],
  other: [],
};

const CRITICAL_KEYWORDS = [
  'malnutrition',
  'death',
  'dying',
  'starv',
  'collapse',
  'critical',
  'urgent',
  'children',
  'dryout',
  'daa\'imman',
  'du\'a',
  'hatattama',
  'ህጻናት',
  'አስቸኳይ',
  'ሞት',
];

export function runLocalTriageCopilot(input: {
  description: string;
  category?: DisasterCategory;
  affectedPeople?: number;
  clusterId: ClusterId;
  woreda?: string;
  availableHubs?: WarehouseHub[];
}): TriageRecommendation {
  const text = `${input.description} ${input.woreda || ''}`.toLowerCase();
  const affected = Math.max(0, Number(input.affectedPeople || 0));
  const hubsPool = input.availableHubs && input.availableHubs.length > 0 ? input.availableHubs : DEFAULT_WAREHOUSE_HUBS;

  // Detect best matching disaster category from trilingual text
  let detectedCategory: DisasterCategory = input.category || 'other';
  let bestMatches = 0;
  (Object.keys(CATEGORY_KEYWORDS) as DisasterCategory[]).forEach((cat) => {
    const matches = CATEGORY_KEYWORDS[cat].filter((kw) => text.includes(kw)).length;
    if (matches > bestMatches) {
      bestMatches = matches;
      detectedCategory = cat;
    }
  });

  // Risk score computation (0-100)
  const criticalHits = CRITICAL_KEYWORDS.filter((kw) => text.includes(kw)).length;
  let riskScore = 34;
  if (affected >= 5000) riskScore += 34;
  else if (affected >= 1500) riskScore += 24;
  else if (affected >= 400) riskScore += 14;
  else if (affected > 0) riskScore += 7;

  riskScore += Math.min(28, criticalHits * 11);
  if (detectedCategory === 'drought' || detectedCategory === 'flood' || detectedCategory === 'displacement') {
    riskScore += 8;
  }
  riskScore = Math.min(99, Math.max(18, riskScore));

  const recommendedSeverity: IncidentReport['severity'] =
    riskScore >= 78 ? 'critical' : riskScore >= 56 ? 'high' : riskScore >= 36 ? 'medium' : 'low';

  let hub = hubsPool.find((h) => h.clusterId === input.clusterId) || hubsPool[0];
  const baseScale = Math.max(1, Math.ceil((affected || 600) / 500));

  let grainQuintals =
    detectedCategory === 'livestock_disease' ? baseScale * 15 : baseScale * (recommendedSeverity === 'critical' ? 65 : 40);
  const waterTankers =
    detectedCategory === 'drought' ? Math.max(2, Math.ceil(baseScale * 0.8)) : detectedCategory === 'flood' ? 1 : 0;
  let medicalKits = Math.max(4, baseScale * (criticalHits > 0 ? 12 : 6));
  let shelterKits =
    detectedCategory === 'flood' || detectedCategory === 'displacement' || detectedCategory === 'fire' || detectedCategory === 'landslide'
      ? Math.max(15, baseScale * 35)
      : Math.max(5, baseScale * 8);
  const fodderBales =
    detectedCategory === 'drought' || detectedCategory === 'livestock_disease' ? Math.max(40, baseScale * 80) : 0;

  let stockWarning: string | undefined;
  let etaHours = recommendedSeverity === 'critical' ? 4 : recommendedSeverity === 'high' ? 8 : 14;

  // Check real stateful hub reserves; reroute or warn if hub stock is constrained
  if (hub.grainStockQtl < grainQuintals || hub.medicalKitsCount < medicalKits || hub.shelterKitsCount < shelterKits) {
    const fallback = [...hubsPool]
      .filter((h) => h.id !== hub.id && h.grainStockQtl >= grainQuintals && h.medicalKitsCount >= medicalKits)
      .sort((a, b) => b.grainStockQtl - a.grainStockQtl)[0];
    if (fallback) {
      stockWarning = `Primary hub ${hub.name.en.split('—')[0].trim()} low on requested stock; rerouted to ${fallback.name.en}.`;
      hub = fallback;
      etaHours += 4;
    } else {
      grainQuintals = Math.min(grainQuintals, hub.grainStockQtl);
      medicalKits = Math.min(medicalKits, hub.medicalKitsCount);
      shelterKits = Math.min(shelterKits, hub.shelterKitsCount);
      stockWarning = `Hub reserve capped dispatch to remaining stock (${hub.grainStockQtl.toLocaleString()} Qtl). Trigger Inter-Cluster Rebalance.`;
    }
  }

  const needsSet = new Set<string>();
  if (waterTankers > 0) needsSet.add('Emergency Water Tankers');
  if (grainQuintals > 0) needsSet.add('Mana Kuusaa Grain Rations');
  if (medicalKits > 0) needsSet.add('CMAM Nutrition & Medical Kits');
  if (shelterKits > 15) needsSet.add('Emergency Shelter & Tarpaulins');
  if (fodderBales > 0) needsSet.add('Livestock Fodder & Vaccines');

  return {
    detectedCategory,
    recommendedSeverity,
    riskScore,
    confidence: bestMatches > 0 ? Math.min(96, 74 + bestMatches * 7) : 72,
    assignedHubName: hub.name.en,
    assignedHubId: hub.id,
    etaHours,
    stockWarning,
    dispatchPlan: {
      grainQuintals,
      waterTankers,
      medicalKits,
      shelterKits,
      fodderBales,
    },
    suggestedNeeds: Array.from(needsSet),
    rationale: {
      om: `Kilaastara ${hub.location} irraa kuntaala midhaanii ${grainQuintals.toLocaleString()}, meeshaa fayyaa ${medicalKits}${
        waterTankers > 0 ? ` fi boote bishaanii ${waterTankers}` : ''
      } sa'aatii ${etaHours} keessatti erguun ni gorfama.`,
      en: `Recommended dispatch from ${hub.name.en}: ${grainQuintals.toLocaleString()} Qtl grain, ${medicalKits} medical/CMAM kits${
        waterTankers > 0 ? `, ${waterTankers} water tankers` : ''
      }${shelterKits > 15 ? `, ${shelterKits} shelter kits` : ''} within ${etaHours}h.`,
      am: `ከ${hub.location} ማዕከል ${grainQuintals.toLocaleString()} ኩንታል እህል፣ ${medicalKits} የህክምና ፓኬጅ${
        waterTankers > 0 ? ` እና ${waterTankers} የውሃ ቦቴ` : ''
      } በ${etaHours} ሰዓት ውስጥ እንዲላክ ይመከራል።`,
    },
    source: 'offline-copilot',
  };
}

export async function analyzeHazardWithCopilot(input: {
  description: string;
  category?: DisasterCategory;
  affectedPeople?: number;
  clusterId: ClusterId;
  woreda?: string;
  availableHubs?: WarehouseHub[];
}): Promise<TriageRecommendation> {
  const localResult = runLocalTriageCopilot(input);
  try {
    const res = await fetch('/api/ai/triage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (res.ok) {
      const serverData = (await res.json()) as Partial<TriageRecommendation>;
      if (serverData && typeof serverData.riskScore === 'number') {
        return { ...localResult, ...serverData };
      }
    }
  } catch {
    // Offline rural fallback uses local copilot seamlessly
  }
  return localResult;
}
