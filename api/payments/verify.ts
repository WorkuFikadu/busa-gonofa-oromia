import { checkRateLimit, jsonResponse, rateLimitResponse, safeErrorResponse, sanitizeText } from '../_security.js';

export async function POST(request: Request): Promise<Response> {
  const rl = checkRateLimit(request, 30, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  try {
    const body = (await request.json()) as {
      txRef?: string;
      gateway?: string;
      externalReference?: string;
      targetAccount?: string;
      amountETB?: number;
    };

    const txRef = sanitizeText(body.txRef, 100).replace(/[^a-zA-Z0-9_-]/g, '');
    const extRef = sanitizeText(body.externalReference, 100).replace(/[^a-zA-Z0-9_-]/g, '');
    const chapaKey = process.env.CHAPA_SECRET_KEY;

    // Live Chapa transaction verification if CHAPA_SECRET_KEY is configured
    if (body.gateway === 'chapa' || body.gateway === 'card_visa' || body.gateway === 'card_mastercard') {
      if (chapaKey && txRef) {
        const res = await fetch(`https://api.chapa.co/v1/transaction/verify/${encodeURIComponent(txRef)}`, {
          headers: { Authorization: `Bearer ${chapaKey}` },
        });
        const data = await res.json();
        const verified = res.ok && data?.status === 'success';
        return new Response(
          JSON.stringify({
            verified,
            mode: 'live',
            txRef,
            status: verified ? 'verified' : 'pending',
            data,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }

    // Format validation for direct CBE (1000309599164) & Telebirr (0919639519) transfers
    const hasValidRef = extRef.length >= 5 || txRef.startsWith('BG-');
    return new Response(
      JSON.stringify({
        verified: hasValidRef,
        mode: 'account-reconciliation',
        txRef: txRef || extRef,
        targetAccount: body.targetAccount || (body.gateway === 'telebirr' ? '0919639519' : '1000309599164'),
        status: hasValidRef ? 'verified' : 'pending_review',
        auditedAt: new Date().toISOString(),
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return safeErrorResponse(err);
  }
}
