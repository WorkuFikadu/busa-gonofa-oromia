import {
  checkRateLimit,
  isValidClusterId,
  jsonResponse,
  rateLimitResponse,
  safeErrorResponse,
  sanitizeText,
  verifySecretHeader,
} from '../_security.js';

export async function POST(request: Request): Promise<Response> {
  const rl = checkRateLimit(request, 20, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  if (!verifySecretHeader(request, 'ALERT_DISPATCH_SECRET')) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  try {
    const body = (await request.json()) as {
      clusterId?: string;
      targetAanaalee?: string[];
      hazardType?: string;
      severity?: string;
      channel?: string;
      message?: { om?: string; en?: string; am?: string };
    };

    const clusterId = isValidClusterId(body.clusterId) ? body.clusterId : 'central_oromia';
    const targetAanaalee = Array.isArray(body.targetAanaalee)
      ? body.targetAanaalee.slice(0, 50).map((w) => sanitizeText(w, 80)).filter(Boolean)
      : [];
    const alertText = sanitizeText(body.message?.om || body.message?.en || '', 480);

    const atKey = process.env.AFRICASTALKING_API_KEY;
    const atUser = process.env.AFRICASTALKING_USERNAME || 'sandbox';

    if (atKey && process.env.ALERT_BROADCAST_RECIPIENTS) {
      if (!process.env.ALERT_DISPATCH_SECRET) {
        return jsonResponse({ error: 'Live alert dispatch requires ALERT_DISPATCH_SECRET to be configured' }, 503);
      }
      const form = new URLSearchParams({
        username: atUser,
        to: process.env.ALERT_BROADCAST_RECIPIENTS,
        message: `[BUSA GONOFA ${clusterId}] ${alertText}`,
      });
      const res = await fetch('https://api.africastalking.com/version1/messaging', {
        method: 'POST',
        headers: {
          apiKey: atKey,
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
        },
        body: form.toString(),
      });
      const data = await res.json();
      return jsonResponse({ mode: 'live-sms', data }, 200);
    }

    return jsonResponse(
      {
        mode: 'sandbox',
        dispatchedCluster: clusterId,
        targetAanaalee,
        channel: sanitizeText(body.channel, 40) || 'Push + SMS',
        timestamp: new Date().toISOString(),
      },
      200
    );
  } catch (err) {
    return safeErrorResponse(err);
  }
}
