import crypto from "crypto";
import fs from "fs";
import path from "path";
import { cookies } from "next/headers";
import { isNeonConfigured, getKv, setKv } from "./db";
import {
  SESSION_COOKIE_NAME,
  createAdminSessionToken,
  verifyAdminSessionToken,
  getAdminAccessKey,
} from "./authCrypto";
import {
  generateTotpSecret,
  verifyTotpCode,
  buildOtpAuthUri,
  generateBackupCodes,
} from "./totp";

export { SESSION_COOKIE_NAME, createAdminSessionToken, verifyAdminSessionToken };

const DATA_DIR = path.join(process.cwd(), "data");
const AUTH_FILE = path.join(DATA_DIR, "admin-auth.json");
const LEGACY_CONTENT_FILE = path.join(DATA_DIR, "site-content.json");
const NEON_AUTH_KEY = "admin_auth";

interface AdminAuthRecord {
  passwordHash: string;
  isDefault: boolean;
  updatedAt: string;
  totpEnabled?: boolean;
  totpSecret?: string;
  totpPendingSecret?: string;
  backupCodeHashes?: string[];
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

async function saveAuthRecord(record: AdminAuthRecord): Promise<void> {
  if (isNeonConfigured()) {
    await setKv(NEON_AUTH_KEY, record);
  } else {
    writeLocalAuthRecord(record);
  }
}

/**
 * Updates the admin password using scrypt hashing (preserves 2FA configuration).
 */
export async function updateAdminPassword(newPassword: string): Promise<void> {
  const existing = await getOrInitAuthRecord();
  const record: AdminAuthRecord = {
    ...existing,
    passwordHash: hashPassword(newPassword),
    isDefault: false,
    updatedAt: new Date().toISOString(),
  };

  await saveAuthRecord(record);
}

export async function hasCustomAdminPassword(): Promise<boolean> {
  const record = await getOrInitAuthRecord();
  return !record.isDefault;
}

export async function isAdmin2FAEnabled(): Promise<boolean> {
  const record = await getOrInitAuthRecord();
  return Boolean(record.totpEnabled && record.totpSecret);
}

export async function getAdminSecurityStatus(): Promise<{
  totpEnabled: boolean;
  backupCodesRemaining: number;
  accessGateConfigured: boolean;
  hasCustomPassword: boolean;
}> {
  const record = await getOrInitAuthRecord();
  return {
    totpEnabled: Boolean(record.totpEnabled && record.totpSecret),
    backupCodesRemaining: Array.isArray(record.backupCodeHashes)
      ? record.backupCodeHashes.length
      : 0,
    accessGateConfigured: Boolean(getAdminAccessKey()),
    hasCustomPassword: !record.isDefault,
  };
}

/**
 * Starts 2FA enrollment by generating and saving a pending Base32 TOTP secret.
 */
export async function beginAdmin2FASetup(): Promise<{
  secret: string;
  otpAuthUri: string;
}> {
  const record = await getOrInitAuthRecord();
  const secret = generateTotpSecret();
  const updated: AdminAuthRecord = {
    ...record,
    totpPendingSecret: secret,
    updatedAt: new Date().toISOString(),
  };
  await saveAuthRecord(updated);
  return {
    secret,
    otpAuthUri: buildOtpAuthUri(secret, "admin@robolab-tech.com", "ROBOLAB Admin"),
  };
}

/**
 * Confirms 2FA enrollment by verifying the first 6-digit code from Google Authenticator,
 * then enables 2FA and returns 8 single-use plaintext backup codes (shown once).
 */
export async function confirmAdmin2FASetup(code: string): Promise<{
  success: boolean;
  backupCodes?: string[];
  error?: string;
}> {
  const record = await getOrInitAuthRecord();
  const pendingSecret = record.totpPendingSecret;
  if (!pendingSecret) {
    return {
      success: false,
      error: "Aucune configuration 2FA en cours. Cliquez d'abord sur Activer la 2FA.",
    };
  }

  if (!verifyTotpCode(pendingSecret, code)) {
    return {
      success: false,
      error: "Code à 6 chiffres invalide. Vérifiez l'heure de votre téléphone et réessayez.",
    };
  }

  const backupCodes = generateBackupCodes(8);
  const backupCodeHashes = backupCodes.map((c) => hashPassword(c.replace(/-/g, "").toUpperCase()));

  const updated: AdminAuthRecord = {
    ...record,
    totpEnabled: true,
    totpSecret: pendingSecret,
    totpPendingSecret: undefined,
    backupCodeHashes,
    updatedAt: new Date().toISOString(),
  };
  await saveAuthRecord(updated);

  return { success: true, backupCodes };
}

/**
 * Disables 2FA after verifying the current admin password.
 */
export async function disableAdmin2FA(currentPassword: string): Promise<{
  success: boolean;
  error?: string;
}> {
  const valid = await validateAdminPassword(currentPassword);
  if (!valid) {
    return { success: false, error: "Mot de passe administrateur incorrect." };
  }

  const record = await getOrInitAuthRecord();
  const updated: AdminAuthRecord = {
    ...record,
    totpEnabled: false,
    totpSecret: undefined,
    totpPendingSecret: undefined,
    backupCodeHashes: [],
    updatedAt: new Date().toISOString(),
  };
  await saveAuthRecord(updated);
  return { success: true };
}

/**
 * Verifies a 6-digit TOTP code OR consumes a single-use recovery code.
 */
export async function verifyAdmin2FACode(code: string): Promise<{
  valid: boolean;
  usedBackupCode?: boolean;
}> {
  if (!code || typeof code !== "string") return { valid: false };
  const record = await getOrInitAuthRecord();
  if (!record.totpEnabled || !record.totpSecret) return { valid: true };

  // 1. Try 6-digit TOTP code first
  if (verifyTotpCode(record.totpSecret, code)) {
    return { valid: true, usedBackupCode: false };
  }

  // 2. Try single-use backup codes (format XXXX-XXXX or XXXXXXXX)
  const normalizedBackup = code.replace(/[\s-]+/g, "").toUpperCase();
  if (normalizedBackup.length === 8 && Array.isArray(record.backupCodeHashes)) {
    for (let i = 0; i < record.backupCodeHashes.length; i++) {
      if (verifyPasswordHash(normalizedBackup, record.backupCodeHashes[i])) {
        const remaining = record.backupCodeHashes.filter((_, idx) => idx !== i);
        await saveAuthRecord({
          ...record,
          backupCodeHashes: remaining,
          updatedAt: new Date().toISOString(),
        });
        return { valid: true, usedBackupCode: true };
      }
    }
  }

  return { valid: false };
}
