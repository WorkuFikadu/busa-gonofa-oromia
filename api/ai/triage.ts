import {
  checkRateLimit,
  isValidClusterId,
  jsonResponse,
  rateLimitResponse,
  safeErrorResponse,
  sanitizeText,
} from '../_security.js';

export async function POST(request: Request): Promise<Response> {
  const rl = checkRateLimit(request, 30, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  try {
    const body = (await request.json()) as {
      description?: string;
      category?: string;
      affectedPeople?: number;
      clusterId?: string;
      woreda?: string;
    };

    const description = sanitizeText(body.description, 1500);
    const woreda = sanitizeText(body.woreda, 100);
    const rawAffected = Number(body.affectedPeople || 0);
    const affected = Number.isFinite(rawAffected) ? Math.min(10_000_000, Math.max(0, rawAffected)) : 0;
    const clusterId = isValidClusterId(body.clusterId) ? body.clusterId : 'central_oromia';
    const lower = `${description} ${woreda}`.toLowerCase();

    const hubByCluster: Record<string, { id: string; name: string }> = {
      central_oromia: { id: 'hub-adama', name: 'Adama & Shaggar Central Hub' },
      southwest_oromia: { id: 'hub-jimma', name: 'Jimma Southwest Hub' },
      west_oromia: { id: 'hub-nekemte', name: 'Nekemte West Oromia Hub' },
      east_oromia: { id: 'hub-chiro', name: 'Chiro & Harar East Hub' },
      southeast_oromia: { id: 'hub-robe', name: 'Robe & Shashemene Agro-Hub' },
      south_oromia: { id: 'hub-yabelo', name: 'Yabelo & Nageelle South Hub' },
    };

    const hub = hubByCluster[body.clusterId || 'central_oromia'] || hubByCluster.central_oromia;

    // Optional Vercel AI Gateway / OpenAI enhancement when AI_GATEWAY_API_KEY or OPENAI_API_KEY is configured
    const aiKey = process.env.AI_GATEWAY_API_KEY || process.env.OPENAI_API_KEY;
    if (aiKey && description.length >= 12) {
      try {
        const endpoint = process.env.AI_GATEWAY_API_KEY
          ? 'https://ai-gateway.vercel.sh/v1/chat/completions'
          : 'https://api.openai.com/v1/chat/completions';

        const aiRes = await fetch(endpoint, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${aiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: process.env.AI_GATEWAY_API_KEY ? 'openai/gpt-4o-mini' : 'gpt-4o-mini',
            response_format: { type: 'json_object' },
            messages: [
              {
                role: 'system',
                content:
                  'You are the Busa Gonofaa Oromia Disaster Triage Copilot. Return strict JSON with keys: detectedCategory (drought|flood|landslide|fire|displacement|crop_pest|livestock_disease|other), recommendedSeverity (low|medium|high|critical), riskScore (1-99), grainQuintals (int), waterTankers (int), medicalKits (int), shelterKits (int), fodderBales (int), summaryEn (1 sentence).',
              },
              {
                role: 'user',
                content: `Cluster: ${body.clusterId}, Woreda: ${body.woreda || 'N/A'}, Affected: ${affected}, Report: ${description}`,
              },
            ],
          }),
        });

        if (aiRes.ok) {
          const data = await aiRes.json();
          const parsed = JSON.parse(data?.choices?.[0]?.message?.content || '{}');
          return new Response(
            JSON.stringify({
              source: 'vercel-ai',
              detectedCategory: parsed.detectedCategory || body.category || 'other',
              recommendedSeverity: parsed.recommendedSeverity || 'high',
              riskScore: Number(parsed.riskScore || 75),
              confidence: 94,
              assignedHubId: hub.id,
              assignedHubName: hub.name,
              etaHours: parsed.recommendedSeverity === 'critical' ? 4 : 8,
              dispatchPlan: {
                grainQuintals: Number(parsed.grainQuintals || 120),
                waterTankers: Number(parsed.waterTankers || 2),
                medicalKits: Number(parsed.medicalKits || 15),
                shelterKits: Number(parsed.shelterKits || 25),
                fodderBales: Number(parsed.fodderBales || 0),
              },
              rationale: parsed.summaryEn
                ? { en: parsed.summaryEn, om: parsed.summaryEn, am: parsed.summaryEn }
                : undefined,
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }
      } catch {
        // Fall through to deterministic server triage
      }
    }

    // Deterministic fast server triage
    const isCritical =
      affected >= 4000 ||
      ['malnutrition', 'dryout', 'collapse', 'death', 'children', 'critical'].some((w) => lower.includes(w));
    const severity = isCritical ? 'critical' : affected >= 1000 ? 'high' : 'medium';
    const scale = Math.max(1, Math.ceil((affected || 600) / 500));

    return new Response(
      JSON.stringify({
        source: 'offline-copilot',
        recommendedSeverity: severity,
        riskScore: isCritical ? 88 : affected >= 1000 ? 68 : 48,
        assignedHubId: hub.id,
        assignedHubName: hub.name,
        etaHours: severity === 'critical' ? 4 : 8,
        dispatchPlan: {
          grainQuintals: scale * 55,
          waterTankers: lower.includes('drought') || lower.includes('water') || lower.includes('hongee') ? Math.max(2, scale) : 0,
          medicalKits: scale * 10,
          shelterKits: scale * 25,
          fodderBales: lower.includes('cattle') || lower.includes('drought') ? scale * 60 : 0,
        },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return safeErrorResponse(err);
  }
}
