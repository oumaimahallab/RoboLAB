import crypto from "crypto";
import fs from "fs";
import path from "path";
import { cookies } from "next/headers";
import { isNeonConfigured, getKv, setKv } from "./db";
import {
  SESSION_COOKIE_NAME,
  createAdminSessionToken,
  verifyAdminSessionToken,
} from "./authCrypto";

export { SESSION_COOKIE_NAME, createAdminSessionToken, verifyAdminSessionToken };

const DATA_DIR = path.join(process.cwd(), "data");
const AUTH_FILE = path.join(DATA_DIR, "admin-auth.json");
const LEGACY_CONTENT_FILE = path.join(DATA_DIR, "site-content.json");
const NEON_AUTH_KEY = "admin_auth";

interface AdminAuthRecord {
  passwordHash: string;
  isDefault: boolean;
  updatedAt: string;
}

/**
 * Hashes a password with Node.js scrypt and a 16-byte random salt.
 * Format: scrypt:<saltHex>:<derivedKeyHex>
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

/**
 * Constant-time verification of a password against a scrypt hash.
 */
export function verifyPasswordHash(password: string, storedHash: string): boolean {
  if (!password || !storedHash) return false;
  const parts = storedHash.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, keyHex] = parts;
  if (!salt || !keyHex) return false;

  try {
    const keyBuf = Buffer.from(keyHex, "hex");
    const derivedBuf = crypto.scryptSync(password, salt, keyBuf.length);
    if (keyBuf.length !== derivedBuf.length) return false;
    return crypto.timingSafeEqual(keyBuf, derivedBuf);
  } catch {
    return false;
  }
}

function readLocalAuthRecord(): AdminAuthRecord | null {
  try {
    if (fs.existsSync(AUTH_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(AUTH_FILE, "utf-8")) as AdminAuthRecord;
      if (parsed?.passwordHash) return parsed;
    }
  } catch (err) {
    console.error("Erreur lecture data/admin-auth.json:", err);
  }
  return null;
}

function writeLocalAuthRecord(record: AdminAuthRecord): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${AUTH_FILE}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(record, null, 2), "utf-8");
  fs.renameSync(tmpPath, AUTH_FILE);
}

/**
 * Reads any legacy plaintext password from site-content.json and strips it immediately.
 */
function consumeLegacyPlaintextPassword(): string | null {
  try {
    if (!fs.existsSync(LEGACY_CONTENT_FILE)) return null;
    const raw = fs.readFileSync(LEGACY_CONTENT_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (typeof parsed.adminPassword === "string" && parsed.adminPassword.length > 0) {
      const legacy = parsed.adminPassword;
      delete parsed.adminPassword;
      const tmpPath = `${LEGACY_CONTENT_FILE}.tmp`;
      fs.writeFileSync(tmpPath, JSON.stringify(parsed, null, 2), "utf-8");
      fs.renameSync(tmpPath, LEGACY_CONTENT_FILE);
      return legacy;
    }
  } catch {
    // Ignore read/parse errors
  }
  return null;
}

async function getOrInitAuthRecord(): Promise<AdminAuthRecord> {
  // 1. Environment variable override (recommended for production)
  const envHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (envHash && envHash.startsWith("scrypt:")) {
    return {
      passwordHash: envHash,
      isDefault: false,
      updatedAt: new Date(0).toISOString(),
    };
  }

  // 2. Neon PostgreSQL store when configured
  if (isNeonConfigured()) {
    const existing = await getKv<AdminAuthRecord>(NEON_AUTH_KEY);
    if (existing?.passwordHash) return existing;

    // Seed from local auth record, legacy plaintext, or ADMIN_INITIAL_PASSWORD
    const localRecord = readLocalAuthRecord();
    if (localRecord) {
      await setKv(NEON_AUTH_KEY, localRecord);
      return localRecord;
    }

    const legacy = consumeLegacyPlaintextPassword();
    const initialPassword =
      process.env.ADMIN_INITIAL_PASSWORD?.trim() || legacy || "robolab2026";
    const created: AdminAuthRecord = {
      passwordHash: hashPassword(initialPassword),
      isDefault: !process.env.ADMIN_INITIAL_PASSWORD?.trim() && (!legacy || legacy === "admin" || legacy === "robolab2026"),
      updatedAt: new Date().toISOString(),
    };
    await setKv(NEON_AUTH_KEY, created);
    return created;
  }

  // 3. Local file store (dev fallback)
  const localRecord = readLocalAuthRecord();
  if (localRecord) {
    // Still strip any lingering legacy plaintext field from site-content.json
    consumeLegacyPlaintextPassword();
    return localRecord;
  }

  const legacy = consumeLegacyPlaintextPassword();
  const initialPassword =
    process.env.ADMIN_INITIAL_PASSWORD?.trim() || legacy || "robolab2026";
  const created: AdminAuthRecord = {
    passwordHash: hashPassword(initialPassword),
    isDefault: !process.env.ADMIN_INITIAL_PASSWORD?.trim() && (!legacy || legacy === "admin" || legacy === "robolab2026"),
    updatedAt: new Date().toISOString(),
  };
  writeLocalAuthRecord(created);
  return created;
}

/**
 * Checks whether the current admin request is authenticated (Server Components & Route Handlers)
 */
export async function isAuthenticatedAdmin(): Promise<boolean> {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(sessionToken);
}

/**
 * Validates password against the hashed admin credential (constant-time).
 */
export async function validateAdminPassword(password: string): Promise<boolean> {
  if (!password || typeof password !== "string") return false;
  const record = await getOrInitAuthRecord();
  return verifyPasswordHash(password, record.passwordHash);
}

/**
 * Updates the admin password using scrypt hashing.
 */
export async function updateAdminPassword(newPassword: string): Promise<void> {
  const record: AdminAuthRecord = {
    passwordHash: hashPassword(newPassword),
    isDefault: false,
    updatedAt: new Date().toISOString(),
  };

  if (isNeonConfigured()) {
    await setKv(NEON_AUTH_KEY, record);
  } else {
    writeLocalAuthRecord(record);
  }
}

export async function hasCustomAdminPassword(): Promise<boolean> {
  const record = await getOrInitAuthRecord();
  return !record.isDefault;
}
