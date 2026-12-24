import {
  checkRateLimit,
  isValidClusterId,
  jsonResponse,
  rateLimitResponse,
  safeErrorResponse,
  sanitizeText,
} from '../_security.js';

const OFFICIAL_ACCOUNTS = {
  cbeAccount: '1000309599164',
  cbeSwift: 'CBETETAA',
  telebirrNumber: '0919639519',
  telebirrIntl: '+251919639519',
};

const VALID_CURRENCIES = new Set(['ETB', 'USD', 'EUR', 'GBP']);

export async function POST(request: Request): Promise<Response> {
  const rl = checkRateLimit(request, 20, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  try {
    const body = (await request.json()) as {
      amountETB?: number;
      amountUSD?: number;
      currency?: 'ETB' | 'USD' | 'EUR' | 'GBP';
      gateway?: string;
      clusterId?: string;
      donorName?: string;
      donorContact?: string;
      campaignTitle?: string;
      externalReference?: string;
    };

    const amountETB = Number(body.amountETB || 0);
    const currency = VALID_CURRENCIES.has(body.currency || '') ? (body.currency as 'ETB' | 'USD' | 'EUR' | 'GBP') : 'ETB';
    const chargeAmount = currency !== 'ETB' && body.amountUSD ? Number(body.amountUSD) : amountETB;

    if (!Number.isFinite(amountETB) || amountETB < 10 || amountETB > 100_000_000) {
      return jsonResponse({ error: 'Invalid contribution amount' }, 400);
    }

    const clusterId = isValidClusterId(body.clusterId) ? body.clusterId : 'central_oromia';
    const donorName = sanitizeText(body.donorName, 80) || 'Gumaata';
    const campaignTitle = sanitizeText(body.campaignTitle, 100) || 'Gumaata';
    const safeExtRef = sanitizeText(body.externalReference, 80).replace(/[^a-zA-Z0-9_-]/g, '');
    const txRef = safeExtRef || `BG-GUMAATA-${Date.now()}`;
    const chapaKey = process.env.CHAPA_SECRET_KEY;
    const isBankRail =
      body.gateway === 'cbe_birr' ||
      body.gateway === 'international_wire' ||
      body.gateway === 'sinqee' ||
      body.gateway === 'cooppay' ||
      body.gateway === 'awash_birr';

    const targetAccount = isBankRail
      ? OFFICIAL_ACCOUNTS.cbeAccount
      : body.gateway === 'telebirr'
      ? OFFICIAL_ACCOUNTS.telebirrNumber
      : OFFICIAL_ACCOUNTS.cbeAccount;

    // Live Chapa Payment Initialization if configured on Vercel (supports local ETB & international cards/USD)
    if (
      (body.gateway === 'chapa' || body.gateway === 'card_visa' || body.gateway === 'card_mastercard') &&
      chapaKey
    ) {
      const chapaRes = await fetch('https://api.chapa.co/v1/transaction/initialize', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${chapaKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: String(chargeAmount),
          currency: currency === 'USD' ? 'USD' : 'ETB',
          email: body.donorContact?.includes('@') ? body.donorContact : 'donor@busagonofa.gov.et',
          first_name: body.donorName || 'Gumaata',
          last_name: 'Donor',
          tx_ref: txRef,
          customization: {
            title: 'Busa Gonofaa Oromia',
            description: `${body.campaignTitle || 'Gumaata'} (${body.clusterId || 'central_oromia'})`,
          },
        }),
      });
      const chapaData = await chapaRes.json();
      return new Response(
        JSON.stringify({
          mode: 'live',
          gateway: body.gateway,
          txRef,
          targetAccount,
          accounts: OFFICIAL_ACCOUNTS,
          checkoutUrl: chapaData?.data?.checkout_url,
          data: chapaData,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        mode: 'sandbox',
        gateway: body.gateway || 'telebirr',
        txRef,
        targetAccount,
        accounts: OFFICIAL_ACCOUNTS,
        message: 'Processed via Busa Gonofaa official account settlement & verification ledger.',
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return safeErrorResponse(err);
  }
}
