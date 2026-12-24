// Ethio Telecom / Africa's Talking USSD *8181# Webhook Handler (6-Cluster Oromia 2026)
import { checkRateLimit, rateLimitResponse, sanitizeText, verifySecretHeader } from './_security.js';

export async function POST(request: Request): Promise<Response> {
  const rl = checkRateLimit(request, 120, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  if (!verifySecretHeader(request, 'USSD_WEBHOOK_SECRET')) {
    return new Response('END Unauthorized', {
      status: 401,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Content-Type-Options': 'nosniff' },
    });
  }

  const rawBody = await request.text();
  if (rawBody.length > 4096) {
    return new Response('END Invalid request', {
      status: 400,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Content-Type-Options': 'nosniff' },
    });
  }

  const params = new URLSearchParams(rawBody);
  const text = (params.get('text') || '').trim();
  const parts = text === '' ? [] : text.split('*');

  let responseText = 'END Galatoomaa! Tajaajila Buusaa Gonofaa *8181#.';

  if (parts.length === 0) {
    responseText = [
      'CON Buusaa Gonofaa Oromiyaa (*8181#)',
      '1. Gabaasa Balaa (Report Hazard)',
      '2. Haala Kilaastaroota 6 (Clusters)',
      '3. Mana Kuusaa Midhaanii (6 Hubs)',
      '4. Gumaata & Tola-Ooltummaa',
    ].join('\n');
  } else if (parts[0] === '1' && parts.length === 1) {
    responseText = [
      'CON Gosa Balaa Filadhaa:',
      '1. Hongee / Bishaan Dhabuu',
      '2. Lolaa / Rooba Cimaa',
      '3. Sigiga Lafaa / Ibidda',
    ].join('\n');
  } else if (parts[0] === '1' && parts.length === 2) {
    responseText = 'CON Maqaa Kilaastaraa fi Aanaa barreessaa (fkn. Kibba - Dillo):';
  } else if (parts[0] === '1' && parts.length >= 3) {
    const tkt = `BG-USSD-${Math.floor(1000 + Math.random() * 8999)}`;
    const safeLocation = sanitizeText(parts[2], 80);
    const hazardMap: Record<string, string> = { '1': 'drought', '2': 'flood', '3': 'landslide' };
    const category = hazardMap[parts[1]] || 'other';
    const phone = sanitizeText(params.get('phoneNumber') || 'USSD-*8181#', 32);

    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (supabaseUrl && serviceRoleKey) {
      try {
        await fetch(`${supabaseUrl}/rest/v1/incidents`, {
          method: 'POST',
          headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            id: `ussd-${Date.now()}`,
            ticket_number: tkt,
            category,
            severity: 'high',
            cluster_id: 'central_oromia',
            legacy_zone_id: 'ussd_field',
            woreda: safeLocation || 'USSD Field Node',
            kebele: 'USSD *8181#',
            description: `USSD *8181# field hazard report (${category}) from ${safeLocation}`,
            reporter_name: 'USSD Caller (*8181#)',
            reporter_phone: phone,
            reporter_role: 'citizen_ussd',
            status: 'pending',
          }),
        });
      } catch {
        // Non-blocking: always return valid USSD END response to telecom gateway
      }
    }

    responseText = `END Galatoomaa! Gabaasni keessan (${safeLocation}) lakk. ${tkt}n gara Wiirtuu Kilaastaraa darbeera.`;
  } else if (parts[0] === '2') {
    responseText = [
      'END Haala Kilaastaroota 6:',
      'CL-01 Giddugaleessa: Lolaa Awaash',
      'CL-02 Kibba-Dhihaa: Nagaa',
      'CL-03 Dhiha: Deebisanii Dhaabuu',
      'CL-04 Baha: Hongee/Ilbiisota',
      'CL-05 Kibba-Baha: Birmannaa Baalee',
      'CL-06 Kibba: Hongee Cimaa (72 Fleet)',
    ].join('\n');
  } else if (parts[0] === '3') {
    responseText = [
      'END Mana Kuusaa Midhaanii (6 Hubs):',
      'Shaggar/Adaamaa: 485K Qtl',
      'Roobee/Shaashamannee: 380K Qtl',
      'Naqamtee/Giimbii: 265K Qtl',
      'Yaabeelloo/Nageellee: 240K Qtl',
    ].join('\n');
  } else if (parts[0] === '4') {
    responseText =
      'END Galatoomaa! Gumaata maallaqaa Telebirr/CBE/Sinqee irratti *8181# ykn busagonofa.gov.et fayyadamaa.';
  }

  return new Response(responseText, {
    status: 200,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
