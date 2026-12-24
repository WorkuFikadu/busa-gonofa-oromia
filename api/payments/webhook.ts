import { createHmac } from 'node:crypto';
import {
  checkRateLimit,
  constantTimeMatch,
  jsonResponse,
  rateLimitResponse,
  safeErrorResponse,
  sanitizeText,
} from '../_security.js';

export async function POST(request: Request): Promise<Response> {
  const rl = checkRateLimit(request, 60, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  try {
    const rawBody = await request.text();
    if (rawBody.length > 32_768) {
      return jsonResponse({ error: 'Payload too large' }, 413);
    }

    const webhookSecret = process.env.CHAPA_WEBHOOK_SECRET || process.env.CHAPA_SECRET_KEY;
    const signature =
      request.headers.get('chapa-signature')?.trim() ||
      request.headers.get('x-chapa-signature')?.trim() ||
      '';

    if (webhookSecret) {
      const expectedSig = createHmac('sha256', webhookSecret).update(rawBody).digest('hex');
      if (!signature || !constantTimeMatch(signature, expectedSig)) {
        return jsonResponse({ error: 'Invalid webhook signature' }, 401);
      }
    }

    const payload = JSON.parse(rawBody) as {
      tx_ref?: string;
      status?: string;
      reference?: string;
    };

    const txRef = sanitizeText(payload.tx_ref, 100).replace(/[^a-zA-Z0-9_-]/g, '');
    const status = sanitizeText(payload.status, 32).toLowerCase();

    if (!txRef) {
      return jsonResponse({ error: 'Missing tx_ref' }, 400);
    }

    const isSuccess = status === 'success';
    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (supabaseUrl && serviceRoleKey && isSuccess) {
      await fetch(
        `${supabaseUrl}/rest/v1/gumaata_donations?transaction_hash=eq.${encodeURIComponent(txRef)}`,
        {
          method: 'PATCH',
          headers: {
            apikey: serviceRoleKey,
            Authorization: `Bearer ${serviceRoleKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            verified_by_gateway: true,
            status: 'settled',
          }),
        }
      );
    }

    return jsonResponse(
      {
        received: true,
        verifiedSignature: Boolean(webhookSecret),
        txRef,
        settled: isSuccess,
      },
      200
    );
  } catch (err) {
    return safeErrorResponse(err);
  }
}
