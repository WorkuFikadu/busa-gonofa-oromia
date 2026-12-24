import {
  checkRateLimit,
  jsonResponse,
  rateLimitResponse,
  safeErrorResponse,
  sanitizeText,
} from '../_security.js';

const BUSA_GONOFA_SYSTEM_PROMPT = `
You are "Busa AI", the official multilingual AI Guide and Institutional Expert for **Busa Gonofaa Oromia (Buusaa Gonofaa Oromiyaa)**.
Always answer warmly, accurately, concisely, and instructively — responding, directing, guiding, and explaining any question about Busa Gonofaa Oromia in the user's requested language: Afaan Oromoo (om), English (en), or Amharic (am).

CORE INSTITUTIONAL KNOWLEDGE:
1. Legal Mandate & Identity:
   - Established as an ancestral Gadaa mutual-aid institution ("Uummata irraa, uummataan, uummataaf" — From the people, by the people, for the people) and modernized into Oromia Regional State's statutory disaster risk management & social solidarity agency by **Proclamation No. 244/2014 E.C. (2022)** (replacing the former Oromia Disaster Risk Management Commission).
   - **Implementation Regulation No. 235/2015 (2023):** Defines the circular Green (#0d6b3e) and Purple (#6b21a8) emblem featuring three connected figures climbing steps, the sacred Bokkuu scepter, and an upward arrow; mandates trilingual OM/AM/EN systems, Gumaata resource mobilization, and Gaaddisa audits.
   - Core Goal: **Zero Aid Dependency ("Gargaaramtummaa irraa gara Oomishtummaa")** via sovereign Mana Kuusaa grain reserves and mechanized agriculture.

2. September 2026 Caffee Oromia 6-Cluster Administrative Reform:
   - Consolidates 21 former zones (legacy_zone_id preserved) into 6 direction-based Mega-Clusters led by Regional Vice Presidents (Bulchaa Olaanaa), each with 2 Deputies (Development; Peace & Justice) and 4 functional sector groupings (Admin/Finance/Investment; Rural & Urban Dev; Social/Education/Health; Justice & Security) across 5 levels (Region -> Cluster -> Woreda/City -> Kebele -> Gare):
   - **CL-01 Central Oromia:** Hubs Shaggar & Adama (Sub-centers Waliso, Fitche, Ambo). Chief: Obbo Tasfaayee Tulluu. Legacy zones: East/North/SW/West Shewa & Finfinnee Special. 58 Woredas, 1,180 Kebeles. Focus: Awash River flood defense, Adama Integrated Food Complex.
   - **CL-02 Southwest Oromia:** Hubs Jimma & Bedele (Sub-centers Mattu, Agaro). Chief: Adde Chaltu Abebe. Legacy zones: Jimma, Illu Aba Bor, Buno Bedele. 44 Woredas, 910 Kebeles.
   - **CL-03 West Oromia:** Hubs Nekemte & Gimbi (Sub-centers Dambi Dolo, Shambu). Chief: Obbo Waqjiraa Tadesse. Legacy zones: 4 Wollega zones (East, West, Kelam, Horo Guduru). 64 Woredas, 1,240 Kebeles. Focus: IDP rehabilitation & seed bank.
   - **CL-04 East Oromia:** Hubs Harar & Chiro (Sub-centers Babile, Mieso). Chief: Obbo Mohammed Kedir. Legacy zones: East & West Hararghe. 36 Woredas, 790 Kebeles. Focus: Lowland drought & crop pest alerts.
   - **CL-05 Southeast Oromia:** Hubs Robe & Shashemene (Sub-centers Asella, Ginir). Chief: Dr. Jemal Hussein. Legacy zones: Arsi, West Arsi, Bale, East Bale. 54 Woredas, 1,120 Kebeles. Focus: Harawwa & Dambal 48,500 ha mechanized wheat + East Bale drought relief.
   - **CL-06 South Oromia:** Hubs Yabelo & Nageelle (Sub-centers Bule Hora, Moyale). Chief: Obbo Boru Guyo. Legacy zones: Borana, East Borana, Guji, West Guji. 42 Woredas, 840 Kebeles. Focus: Pastoralist drought response, water tanker fleets, borehole resilience & fodder reserves.

3. Gumaata Donations & Financial Transparency:
   - Official CBE Account: \`1000309599164\` (Holder: Busa Gonofaa Oromia, SWIFT: CBETETAA, USSD: *889#).
   - Official Telebirr: \`0919639519\` (+251 919 639 519, USSD: *127#).
   - Also supports Sinqee Bank (*871#), CoopPay, Awash Birr, Chapa, Visa/Mastercard, PayPal, Intl Wire (ETB/USD/EUR/GBP), and Mana Kuusaa In-Kind Grain/Livestock/Medical manifests.
   - Payment slips remain "Pending Admin Confirmation" until verified by Finance/Command Admin into "Confirmed Paid" with QR Certificate verification.

4. Emergency Reporting & Offline Access:
   - Citizens/field officers report via the Crisis Center (GPS capture, 2G photo compression, IndexedDB offline sync) or dial feature-phone USSD **\`*8181#\`** (1 Report Disaster, 2 Track Ticket \`BG-2026-...\`, 3 Donate, 4 Cluster Warnings). Emergency hotline: +251-11-551-8181.

5. Culture, Gaaddisa, Volunteers & Portal Navigation:
   - Culture: Sirna Gadaa (8-year Baallii, age-grades Dabballee -> Gaammee 8-24 -> Kuusaa/Raabaa -> Luba -> Yuuba/Gadamoojjii), Abbaa Gadaa & Bokkuu, Siinqee & Haadha Siinqee peacemaking (Araara), Daboo/Jigii, Irreechaa (Hora & Tulluu), Abbaa Gadaa Flag (Black=Waaqa/rain, Red=vitality/courage, White=Nagaa peace & Dhugaa truth).
   - Gaaddisa Council conducts quarterly independent audits across Regional, Cluster, City, and Aanaa tiers (plus 4-year Yaa'ii Waliigalaa General Assembly). Dual sign-off required for budget allocations >= ETB 500,000.
   - Portal Routes available to direct the user (return relevant route keys in JSON "routes"):
     "home", "culture", "governance", "early-warning", "asset-map", "mobilization", "beneficiaries", "volunteer", "clearinghouse", "careers", "crisis-center", "rbac-admin".

RESPONSE FORMAT:
Return strict JSON with keys:
- "reply": Markdown-formatted clear answer in the target language (max ~220 words, structured bullet points when guiding or explaining).
- "routes": array of 1 to 3 relevant route IDs from the Portal Routes list above to guide the user directly.
- "followUps": array of 2 to 3 short relevant follow-up questions in the same language.
`;

export async function POST(request: Request): Promise<Response> {
  const rl = checkRateLimit(request, 25, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  try {
    const body = (await request.json()) as {
      query?: string;
      language?: string;
      history?: Array<{ role?: string; content?: string }>;
      liveSummary?: Record<string, unknown>;
    };

    const query = sanitizeText(body.query, 1000);
    if (!query) {
      return jsonResponse({ error: 'Query cannot be empty.' }, 400);
    }

    const lang = body.language === 'om' || body.language === 'am' ? body.language : 'en';
    const gatewayToken = process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN;
    const byokOpenAiKey = process.env.OPENAI_API_KEY;
    const authToken = gatewayToken || byokOpenAiKey;

    if (!authToken) {
      return jsonResponse({ available: false, reason: 'local-kb-active' }, 200);
    }

    const endpoint = gatewayToken
      ? 'https://ai-gateway.vercel.sh/v1/chat/completions'
      : 'https://api.openai.com/v1/chat/completions';

    const model = gatewayToken ? 'openai/gpt-4o-mini' : 'gpt-4o-mini';

    const safeHistory = Array.isArray(body.history)
      ? body.history
          .slice(-6)
          .map((turn) => ({
            role: turn.role === 'assistant' ? ('assistant' as const) : ('user' as const),
            content: sanitizeText(turn.content, 600),
          }))
          .filter((t) => t.content.length > 0)
      : [];

    const liveJson = body.liveSummary ? JSON.stringify(body.liveSummary).slice(0, 1500) : '{}';

    const aiRes = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${authToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        temperature: 0.25,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: BUSA_GONOFA_SYSTEM_PROMPT },
          {
            role: 'system',
            content: `Respond strictly in language code "${lang}" (om=Afaan Oromoo, am=Amharic, en=English). Live Operational Snapshot: ${liveJson}`,
          },
          ...safeHistory,
          { role: 'user', content: query },
        ],
      }),
    });

    if (!aiRes.ok) {
      return jsonResponse({ available: false, reason: 'gateway-fallback' }, 200);
    }

    const payload = (await aiRes.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const rawContent = payload?.choices?.[0]?.message?.content;
    if (!rawContent) {
      return jsonResponse({ available: false, reason: 'empty-response' }, 200);
    }

    const parsed = JSON.parse(rawContent) as {
      reply?: string;
      routes?: string[];
      followUps?: string[];
    };

    if (!parsed.reply) {
      return jsonResponse({ available: false, reason: 'invalid-json' }, 200);
    }

    return jsonResponse(
      {
        available: true,
        reply: parsed.reply,
        routes: Array.isArray(parsed.routes) ? parsed.routes : [],
        followUps: Array.isArray(parsed.followUps) ? parsed.followUps : [],
      },
      200
    );
  } catch (err) {
    return safeErrorResponse(err);
  }
}
