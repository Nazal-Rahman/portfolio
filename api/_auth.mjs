import { createVerify } from 'node:crypto';

const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

let cachedCerts = null;
let cachedAt = 0;
const CACHE_TTL_MS = 60 * 60 * 1000;

function base64UrlDecode(str) {
  const pad = 4 - (str.length % 4 || 4);
  const normalized = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat(pad === 4 ? 0 : pad);
  return Buffer.from(normalized, 'base64');
}

async function getGoogleCerts() {
  const now = Date.now();
  if (cachedCerts && now - cachedAt < CACHE_TTL_MS) {
    return cachedCerts;
  }
  const res = await fetch(GOOGLE_CERTS_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch Firebase public certificates (${res.status})`);
  }
  cachedCerts = await res.json();
  cachedAt = now;
  return cachedCerts;
}

export function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}');

  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? JSON.parse(raw) : {};
}

/**
 * Verifies a Firebase ID token from `Authorization: Bearer <token>` and
 * ensures the caller has the `admin: true` custom claim.
 */
export async function requireAdmin(req) {
  const authHeader = req.headers?.authorization || req.headers?.Authorization || '';
  const match = typeof authHeader === 'string' ? authHeader.match(/^Bearer\s+(.+)$/i) : null;
  if (!match) {
    const err = new Error('Missing Authorization Bearer token.');
    err.statusCode = 401;
    throw err;
  }

  const token = match[1].trim();
  const parts = token.split('.');
  if (parts.length !== 3) {
    const err = new Error('Malformed Firebase ID token.');
    err.statusCode = 401;
    throw err;
  }

  const [headerB64, payloadB64, sigB64] = parts;
  let header;
  let payload;
  try {
    header = JSON.parse(base64UrlDecode(headerB64).toString('utf8'));
    payload = JSON.parse(base64UrlDecode(payloadB64).toString('utf8'));
  } catch {
    const err = new Error('Invalid token encoding.');
    err.statusCode = 401;
    throw err;
  }

  if (header.alg !== 'RS256' || !header.kid) {
    const err = new Error('Unsupported token algorithm.');
    err.statusCode = 401;
    throw err;
  }

  const certs = await getGoogleCerts();
  const certPem = certs[header.kid];
  if (!certPem) {
    const err = new Error('Unknown signing key.');
    err.statusCode = 401;
    throw err;
  }

  const verifier = createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();
  const validSig = verifier.verify(certPem, base64UrlDecode(sigB64));
  if (!validSig) {
    const err = new Error('Invalid token signature.');
    err.statusCode = 401;
    throw err;
  }

  const projectId = process.env.PUBLIC_FIREBASE_PROJECT_ID || process.env.FIREBASE_PROJECT_ID;
  const nowSec = Math.floor(Date.now() / 1000);
  if (
    !projectId ||
    payload.aud !== projectId ||
    payload.iss !== `https://securetoken.google.com/${projectId}` ||
    !payload.sub ||
    typeof payload.exp !== 'number' ||
    payload.exp <= nowSec
  ) {
    const err = new Error('Expired or mismatched Firebase ID token.');
    err.statusCode = 401;
    throw err;
  }

  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const isClaimAdmin = payload.admin === true;
  const isPasswordProvider = payload.firebase?.sign_in_provider === 'password';
  const isEmailAdmin = Boolean(
    adminEmail &&
      payload.email &&
      payload.email.toLowerCase() === adminEmail &&
      (payload.email_verified || isPasswordProvider),
  );

  if (!isClaimAdmin && !isEmailAdmin) {
    const err = new Error('Forbidden: administrator privileges required.');
    err.statusCode = 403;
    throw err;
  }

  return payload;
}
