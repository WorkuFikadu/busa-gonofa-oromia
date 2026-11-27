export async function GET(): Promise<Response> {
  const supabaseConfigured = Boolean(
    process.env.VITE_SUPABASE_URL && process.env.VITE_SUPABASE_ANON_KEY
  );
  const chapaConfigured = Boolean(process.env.CHAPA_SECRET_KEY);
  const telebirrConfigured = Boolean(process.env.TELEBIRR_APP_ID);
  const smsConfigured = Boolean(process.env.AFRICASTALKING_API_KEY || process.env.ETHIO_SMS_GATEWAY_URL);

  return new Response(
    JSON.stringify({
      status: 'operational',
      service: 'Busa Gonofaa Oromia 2026 6-Cluster API',
      clusters: 6,
      legacyZonesPreserved: 21,
      supabaseConfigured,
      gateways: {
        chapa: chapaConfigured,
        telebirr: telebirrConfigured,
        smsUssd: smsConfigured,
      },
      timestamp: new Date().toISOString(),
    }),
    {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }
  );
}
