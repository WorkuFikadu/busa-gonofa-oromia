import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const REQUIRED_HEADERS = [
  'X-Content-Type-Options',
  'X-Frame-Options',
  'X-XSS-Protection',
  'Referrer-Policy',
  'Strict-Transport-Security',
  'Permissions-Policy',
  'Cross-Origin-Opener-Policy',
  'Content-Security-Policy',
];

function assert(condition, message) {
  if (!condition) {
    console.error(`FAIL: ${message}`);
    process.exitCode = 1;
  } else {
    console.log(`PASS: ${message}`);
  }
}

// 1. Verify vercel.json security headers
const vercelConfig = JSON.parse(readFileSync('vercel.json', 'utf8'));
const globalHeaders = vercelConfig.headers?.find((h) => h.source === '/(.*)')?.headers || [];
const headerKeys = new Set(globalHeaders.map((h) => h.key));
for (const key of REQUIRED_HEADERS) {
  assert(headerKeys.has(key), `vercel.json defines global header ${key}`);
}

// 2. Verify all API endpoints enforce rate limiting and avoid raw error leaks
function collectTsFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      out.push(...collectTsFiles(full));
    } else if (entry.endsWith('.ts') && !entry.startsWith('_') && entry !== 'health.ts') {
      out.push(full);
    }
  }
  return out;
}

for (const file of collectTsFiles('api')) {
  const src = readFileSync(file, 'utf8');
  assert(src.includes('checkRateLimit'), `${file} enforces checkRateLimit`);
  assert(!src.includes('String(err)'), `${file} does not leak raw String(err)`);
}

// 3. Optional live URL check: node scripts/security-check.mjs https://your-app.vercel.app
const liveUrl = process.argv[2];
if (liveUrl) {
  const res = await fetch(liveUrl);
  for (const key of REQUIRED_HEADERS) {
    assert(res.headers.has(key.toLowerCase()), `Live URL returns ${key}`);
  }
  const confirmRes = await fetch(`${liveUrl.replace(/\/$/, '')}/api/payments/confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ donationId: 'test', confirmationStatus: 'confirmed_paid' }),
  });
  assert(confirmRes.status === 401, `Live /api/payments/confirm rejects unauthenticated request (got ${confirmRes.status})`);
}
