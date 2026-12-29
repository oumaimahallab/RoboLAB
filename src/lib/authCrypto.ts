// Portable Web Crypto helper for token generation and verification
// Works in Next.js Edge Middleware, Node.js Server Components, and API Route Handlers

export const SESSION_COOKIE_NAME = "robolab_admin_session";
export const GATE_COOKIE_NAME = "robolab_admin_gate";

const DEV_FALLBACK_SECRET = "robolab_dev_only_secret_do_not_use_in_production";

function getSessionSecret(): string {
  const configured = process.env.ADMIN_SESSION_SECRET?.trim();
  if (configured && configured.length >= 32) {
    return configured;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "ADMIN_SESSION_SECRET must be set (>= 32 characters) in production."
    );
  }

  return configured || DEV_FALLBACK_SECRET;
}

function buf2hex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let hex = "";
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, "0");
  }
  return hex;
}

function hex2bytes(hex: string): Uint8Array<ArrayBuffer> | null {
  if (!hex || hex.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(hex)) {
    return null;
  }
  const buffer = new ArrayBuffer(hex.length / 2);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

async function getHmacKey(): Promise<CryptoKey> {
  const enc = new TextEncoder();
  return crypto.subtle.importKey(
    "raw",
    enc.encode(getSessionSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

/**
 * Creates an HMAC-SHA256 signed admin session token: `${timestamp}:${random}.${signature}`
 */
export async function createAdminSessionToken(): Promise<string> {
  const timestamp = Date.now();
  const randomBytes = new Uint8Array(16);
  crypto.getRandomValues(randomBytes);
  const randomHex = buf2hex(randomBytes.buffer);

  const payload = `${timestamp}:${randomHex}`;
  const enc = new TextEncoder();
  const key = await getHmacKey();
  const signatureBuffer = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  const signatureHex = buf2hex(signatureBuffer);

  return `${payload}.${signatureHex}`;
}

/**
 * Verifies an HMAC-SHA256 signed admin session token using constant-time Web Crypto verify().
 * Checks format, signature, clock skew, and expiration (7 days).
 */
export async function verifyAdminSessionToken(
  token: string | undefined | null
): Promise<boolean> {
  if (!token || typeof token !== "string") return false;
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return false;
    const [payload, signatureHex] = parts;

    const [timestampStr, randomHex] = payload.split(":");
    if (!timestampStr || !randomHex || randomHex.length !== 32) return false;

    const timestamp = Number.parseInt(timestampStr, 10);
    if (!Number.isFinite(timestamp)) return false;

    const now = Date.now();
    // Reject tokens from the future (> 60s skew) or older than 7 days
    if (timestamp > now + 60_000) return false;
    const maxAgeMs = 7 * 24 * 60 * 60 * 1000;
    if (now - timestamp > maxAgeMs) return false;

    const signatureBytes = hex2bytes(signatureHex);
    if (!signatureBytes || signatureBytes.length !== 32) return false;

    const enc = new TextEncoder();
    const key = await getHmacKey();
    return await crypto.subtle.verify("HMAC", key, signatureBytes, enc.encode(payload));
  } catch {
    return false;
  }
}

/**
 * Constant-time string comparison safe for Edge Runtime and Node.js.
 */
export function constantTimeEqual(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Returns the configured secret access key (if any) used to hide /admin/login behind ?k=...
 */
export function getAdminAccessKey(): string {
  return process.env.ADMIN_ACCESS_KEY?.trim() || "";
}

/**
 * Creates a short-lived HMAC-signed gate token (valid 15 minutes) proving the visitor
 * arrived with the secret ADMIN_ACCESS_KEY query parameter.
 */
export async function createAdminGateToken(): Promise<string> {
  const timestamp = Date.now();
  const payload = `gate:${timestamp}`;
  const enc = new TextEncoder();
  const key = await getHmacKey();
  const signatureBuffer = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return `${payload}.${buf2hex(signatureBuffer)}`;
}

/**
 * Verifies the short-lived admin gate token (15 minutes max age).
 */
export async function verifyAdminGateToken(
  token: string | undefined | null
): Promise<boolean> {
  if (!token || typeof token !== "string") return false;
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return false;
    const [payload, signatureHex] = parts;
    if (!payload.startsWith("gate:")) return false;

    const timestamp = Number.parseInt(payload.slice(5), 10);
    if (!Number.isFinite(timestamp)) return false;

    const now = Date.now();
    if (timestamp > now + 60_000) return false;
    if (now - timestamp > 15 * 60 * 1000) return false;

    const signatureBytes = hex2bytes(signatureHex);
    if (!signatureBytes || signatureBytes.length !== 32) return false;

    const enc = new TextEncoder();
    const key = await getHmacKey();
    return await crypto.subtle.verify("HMAC", key, signatureBytes, enc.encode(payload));
  } catch {
    return false;
  }
}
