import { clustersData } from '../data/clustersData';
import { WeatherTelemetrySnapshot } from '../types';

const WEATHER_CACHE_KEY = 'bg_weather_telemetry_v1';
const CACHE_TTL_MS = 30 * 60 * 1000;

function computeRisks(
  rain24hMm: number,
  rain7dMm: number,
  soilMoisturePct: number,
  tempMaxC: number,
  hubLabel: string
): Pick<WeatherTelemetrySnapshot, 'floodRisk' | 'droughtStress' | 'advisoryEn' | 'advisoryOm'> {
  const floodRisk: WeatherTelemetrySnapshot['floodRisk'] =
    rain24hMm >= 35 || rain7dMm >= 110 ? 'severe' : rain24hMm >= 15 || rain7dMm >= 55 ? 'watch' : 'normal';

  const droughtStress: WeatherTelemetrySnapshot['droughtStress'] =
    rain7dMm < 5 && soilMoisturePct < 18 ? 'severe' : rain7dMm < 14 && soilMoisturePct < 26 ? 'watch' : 'normal';

  if (floodRisk !== 'normal') {
    return {
      floodRisk,
      droughtStress,
      advisoryEn: `${hubLabel}: Elevated 7-day rainfall (${rain7dMm.toFixed(1)} mm) — monitor river basins & pre-position shelter kits.`,
      advisoryOm: `${hubLabel}: Roobni guyyoota 7 (${rain7dMm.toFixed(1)} mm) olka'aa dha — lolaa qarqara lagaa hordofaa.`,
    };
  }
  if (droughtStress !== 'normal') {
    return {
      floodRisk,
      droughtStress,
      advisoryEn: `${hubLabel}: Low soil moisture (${soilMoisturePct}%) & ${tempMaxC.toFixed(1)}°C peak — sustain water-tanker & fodder readiness.`,
      advisoryOm: `${hubLabel}: Jiidhiinsi lafaa gadi bu'aa (${soilMoisturePct}%) — qophii bishaanii fi nyaata beeyladaa cimsa.`,
    };
  }
  return {
    floodRisk,
    droughtStress,
    advisoryEn: `${hubLabel}: Stable conditions (${rain7dMm.toFixed(1)} mm / 7d, ${soilMoisturePct}% soil moisture).`,
    advisoryOm: `${hubLabel}: Haalli qilleensaa tasgabbaa'aa dha (jiidhiinsa lafaa ${soilMoisturePct}%).`,
  };
}

function buildOfflineBaseline(): WeatherTelemetrySnapshot[] {
  const baselines: Record<string, { temp: number; r24: number; r7: number; soil: number; wind: number }> = {
    central_oromia: { temp: 27.4, r24: 18.2, r7: 62.5, soil: 31, wind: 16 },
    southwest_oromia: { temp: 25.1, r24: 9.4, r7: 44.0, soil: 34, wind: 12 },
    west_oromia: { temp: 26.8, r24: 7.2, r7: 38.6, soil: 29, wind: 14 },
    east_oromia: { temp: 29.6, r24: 1.5, r7: 11.4, soil: 21, wind: 19 },
    southeast_oromia: { temp: 24.3, r24: 4.8, r7: 27.2, soil: 28, wind: 15 },
    south_oromia: { temp: 32.8, r24: 0.0, r7: 2.1, soil: 14, wind: 22 },
  };
  const now = new Date().toISOString();
  return clustersData.map((c) => {
    const b = baselines[c.id] || baselines.central_oromia;
    const hubLabel = c.primaryHubs.join(' & ');
    return {
      clusterId: c.id,
      hubName: hubLabel,
      lat: c.coordinates.lat,
      lng: c.coordinates.lng,
      tempMaxC: b.temp,
      rain24hMm: b.r24,
      rain7dMm: b.r7,
      soilMoisturePct: b.soil,
      windKmh: b.wind,
      ...computeRisks(b.r24, b.r7, b.soil, b.temp, hubLabel),
      fetchedAt: now,
      source: 'cached-offline',
    };
  });
}

export function getCachedWeatherSnapshots(): WeatherTelemetrySnapshot[] | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(WEATHER_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { savedAt: number; data: WeatherTelemetrySnapshot[] };
    if (!Array.isArray(parsed.data) || parsed.data.length === 0) return null;
    if (Date.now() - parsed.savedAt > CACHE_TTL_MS) {
      return parsed.data.map((d) => ({ ...d, source: 'cached-offline' }));
    }
    return parsed.data;
  } catch {
    return null;
  }
}

export async function fetchClusterWeatherTelemetry(
  forceRefresh: boolean = false
): Promise<WeatherTelemetrySnapshot[]> {
  if (!forceRefresh) {
    const cached = getCachedWeatherSnapshots();
    if (cached && cached[0]?.source === 'open-meteo-live') {
      return cached;
    }
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return getCachedWeatherSnapshots() || buildOfflineBaseline();
  }

  try {
    const lats = clustersData.map((c) => c.coordinates.lat).join(',');
    const lngs = clustersData.map((c) => c.coordinates.lng).join(',');
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}` +
      `&daily=temperature_2m_max,precipitation_sum,wind_speed_10m_max` +
      `&hourly=soil_moisture_0_to_7cm&forecast_days=7&timezone=Africa%2FAddis_Ababa`;

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 7000);
    const res = await fetch(url, { signal: controller.signal });
    window.clearTimeout(timer);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const raw = (await res.json()) as unknown;
    const list = Array.isArray(raw) ? raw : [raw];
    const now = new Date().toISOString();

    const snapshots: WeatherTelemetrySnapshot[] = clustersData.map((cluster, idx) => {
      const item = (list[idx] || {}) as {
        daily?: {
          temperature_2m_max?: number[];
          precipitation_sum?: number[];
          wind_speed_10m_max?: number[];
        };
        hourly?: {
          soil_moisture_0_to_7cm?: number[];
        };
      };
      const temps = item.daily?.temperature_2m_max || [];
      const rains = item.daily?.precipitation_sum || [];
      const winds = item.daily?.wind_speed_10m_max || [];
      const soils = item.hourly?.soil_moisture_0_to_7cm || [];

      const tempMaxC = Number(temps[0] ?? 26);
      const rain24hMm = Number(rains[0] ?? 0);
      const rain7dMm = rains.reduce((sum, v) => sum + Number(v || 0), 0);
      const windKmh = Number(winds[0] ?? 14);
      const rawSoil = Number(soils[0] ?? 0.24);
      const soilMoisturePct = Math.min(100, Math.max(4, Math.round(rawSoil * 100)));
      const hubLabel = cluster.primaryHubs.join(' & ');

      return {
        clusterId: cluster.id,
        hubName: hubLabel,
        lat: cluster.coordinates.lat,
        lng: cluster.coordinates.lng,
        tempMaxC: Number(tempMaxC.toFixed(1)),
        rain24hMm: Number(rain24hMm.toFixed(1)),
        rain7dMm: Number(rain7dMm.toFixed(1)),
        soilMoisturePct,
        windKmh: Math.round(windKmh),
        ...computeRisks(rain24hMm, rain7dMm, soilMoisturePct, tempMaxC, hubLabel),
        fetchedAt: now,
        source: 'open-meteo-live',
      };
    });

    try {
      localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), data: snapshots }));
    } catch {
      // Ignore quota issues
    }
    return snapshots;
  } catch {
    return getCachedWeatherSnapshots() || buildOfflineBaseline();
  }
}
