import {
  checkRateLimit,
  jsonResponse,
  rateLimitResponse,
  safeErrorResponse,
  sanitizeText,
  verifySessionToken,
} from '../_security.js';

const AUTHORIZED_ROLES = new Set(['super_admin', 'gadisa_auditor', 'cluster_vp', 'zonal_manager']);
const VALID_STATUSES = new Set(['confirmed_paid', 'not_paid', 'pending_confirmation']);

export async function POST(request: Request): Promise<Response> {
  const rl = checkRateLimit(request, 30, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  const session = verifySessionToken(request);
  if (!session || !AUTHORIZED_ROLES.has(session.role)) {
    return jsonResponse({ error: 'Unauthorized: valid staff session token required' }, 401);
  }

  try {
    const body = (await request.json()) as {
      donationId?: string;
      confirmationStatus?: string;
      note?: string;
    };

    const donationId = sanitizeText(body.donationId, 100).replace(/[^a-zA-Z0-9_-]/g, '');
    const confirmationStatus = sanitizeText(body.confirmationStatus, 40);
    const note = sanitizeText(body.note, 300);

    if (!donationId || !VALID_STATUSES.has(confirmationStatus)) {
      return jsonResponse({ error: 'Invalid donationId or confirmationStatus' }, 400);
    }

    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const confirmedAt = new Date().toISOString();

    if (supabaseUrl && serviceRoleKey) {
      const updateRes = await fetch(
        `${supabaseUrl}/rest/v1/gumaata_donations?id=eq.${encodeURIComponent(donationId)}`,
        {
          method: 'PATCH',
          headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
            'Content-Type': 'application/json',
            Prefer: 'return=representation',
          },
          body: JSON.stringify({
            admin_confirmation_status: confirmationStatus,
            status: confirmationStatus === 'confirmed_paid' ? 'settled' : confirmationStatus === 'not_paid' ? 'failed' : 'pending',
            confirmed_by: session.sub,
            confirmed_at: confirmedAt,
            confirmation_note: note || null,
          }),
        }
      );

      if (!updateRes.ok) {
        return jsonResponse({ error: 'Failed to update donation confirmation in ledger' }, 502);
      }

      return jsonResponse(
        {
          mode: 'supabase-service-role',
          confirmed: true,
          donationId,
          confirmationStatus,
          confirmedBy: session.sub,
          confirmedAt,
        },
        200
      );
    }

    return jsonResponse(
      {
        mode: 'sandbox',
        confirmed: true,
        donationId,
        confirmationStatus,
        confirmedBy: session.sub,
        confirmedAt,
      },
      200
    );
  } catch (err) {
    return safeErrorResponse(err);
  }
}
