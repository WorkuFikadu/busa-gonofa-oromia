// Shared security utilities for Busa Gonofaa Oromia API routes

const RATE_LIMIT_STORE = new Map<string, { count: number; resetAt: number }>();

const VALID_CLUSTERS = new Set([
  'central_oromia',
  'southwest_oromia',
  'west_oromia',
  'east_oromia',
  'southeast_oromia',
  'south_oromia',
]);

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return request.headers.get('x-real-ip') || 'unknown';
}

export function checkRateLimit(
  request: Request,
  limit = 60,
  windowMs = 60_000
): { allowed: boolean; retryAfterSec?: number } {
  const ip = getClientIp(request);
  const now = Date.now();
  const entry = RATE_LIMIT_STORE.get(ip);

  if (!entry || now >= entry.resetAt) {
    RATE_LIMIT_STORE.set(ip, { count: 1, resetAt: now + windowMs });
    return { allowed: true };
  }

  if (entry.count >= limit) {
    const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    return { allowed: false, retryAfterSec };
  }

  entry.count += 1;
  return { allowed: true };
}

export function rateLimitResponse(retryAfterSec = 60): Response {
  return new Response(JSON.stringify({ error: 'Too many requests. Please try again later.' }), {
    status: 429,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Retry-After': String(retryAfterSec),
    },
  });
}

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export function safeErrorResponse(err: unknown, status = 500): Response {
  console.error('[API Security Error]', err);
  return jsonResponse({ error: 'An unexpected error occurred.' }, status);
}

export function sanitizeText(value: unknown, maxLen = 500): string {
  if (typeof value !== 'string') return '';
  // Strip ASCII control characters (except space) and bound length
  return value.replace(/[\x00-\x1F\x7F]/g, ' ').trim().slice(0, maxLen);
}

export function isValidClusterId(clusterId: unknown): clusterId is string {
  return typeof clusterId === 'string' && VALID_CLUSTERS.has(clusterId);
}

export function verifySecretHeader(request: Request, envVarName: string): boolean {
  const expected = process.env[envVarName];
  if (!expected) return true; // Not configured in dev/sandbox
  const auth = request.headers.get('authorization') || '';
  const bearer = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const apiKey = request.headers.get('x-api-key')?.trim() || '';
  return bearer === expected || apiKey === expected;
}
