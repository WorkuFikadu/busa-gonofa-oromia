import { createHmac, timingSafeEqual } from 'node:crypto';
import {
  checkRateLimit,
  isValidClusterId,
  jsonResponse,
  rateLimitResponse,
  safeErrorResponse,
  sanitizeText,
} from '../_security';

type RBACRole = 'super_admin' | 'cluster_vp' | 'gadisa_auditor' | 'zonal_manager' | 'woreda_operator';

const ROLE_PASSCODE_ENV: Record<RBACRole, string> = {
  super_admin: 'STAFF_PASSCODE_SUPER_ADMIN',
  cluster_vp: 'STAFF_PASSCODE_CLUSTER_VP',
  gadisa_auditor: 'STAFF_PASSCODE_GADISA',
  zonal_manager: 'STAFF_PASSCODE_ZONAL',
  woreda_operator: 'STAFF_PASSCODE_WOREDA',
};

const DEMO_FALLBACK_PASSCODES: Record<RBACRole, string> = {
  super_admin: 'admin123',
  cluster_vp: 'cluster2026',
  gadisa_auditor: 'gadisa2026',
  zonal_manager: 'zone2026',
  woreda_operator: 'field2026',
};

function constantTimeMatch(input: string, expected: string): boolean {
  const a = Buffer.from(input, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) {
    // Compare against self to keep timing uniform before returning false
    timingSafeEqual(a, a);
    return false;
  }
  return timingSafeEqual(a, b);
}

function signSessionToken(payload: Record<string, unknown>, secret: string): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export async function POST(request: Request): Promise<Response> {
  const rl = checkRateLimit(request, 15, 60_000);
  if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);

  try {
    const body = (await request.json()) as {
      username?: string;
      password?: string;
      role?: string;
      clusterId?: string;
    };

    const username = sanitizeText(body.username, 64);
    const password = typeof body.password === 'string' ? body.password.slice(0, 128) : '';
    const role = body.role as RBACRole;
    const clusterId = isValidClusterId(body.clusterId) ? body.clusterId : 'central_oromia';

    if (!username || !password || !(role in ROLE_PASSCODE_ENV)) {
      return jsonResponse({ authenticated: false, error: 'Missing or invalid credentials' }, 400);
    }

    const envKey = ROLE_PASSCODE_ENV[role];
    const configuredPasscode = process.env[envKey];
    const expectedPasscode = configuredPasscode || DEMO_FALLBACK_PASSCODES[role];

    if (!constantTimeMatch(password, expectedPasscode)) {
      return jsonResponse({ authenticated: false, error: 'Invalid staff username or access passphrase' }, 401);
    }

    const authSecret = process.env.ADMIN_AUTH_SECRET || 'dev-ephemeral-session-secret';
    const expiresAt = Date.now() + 12 * 60 * 60 * 1000;
    const token = signSessionToken({ sub: username, role, clusterId, exp: expiresAt }, authSecret);

    return jsonResponse(
      {
        authenticated: true,
        mode: configuredPasscode ? 'production-env' : 'sandbox-demo',
        user: { username, role, clusterId },
        token,
        expiresAt,
      },
      200
    );
  } catch (err) {
    return safeErrorResponse(err);
  }
}
