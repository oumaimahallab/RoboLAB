import crypto from "crypto";
import { isNeonConfigured, getKv, setKv } from "./db";

const RATE_LIMIT_KEY = "admin_login_rate_limits";
const SECURITY_LOG_KEY = "admin_security_log";

const MAX_ATTEMPTS = 5;
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const FIRST_LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes
const REPEAT_LOCKOUT_MS = 60 * 60 * 1000; // 60 minutes on repeat offense
const ENTRY_TTL_MS = 24 * 60 * 60 * 1000; // prune after 24 hours
const MAX_LOG_ENTRIES = 25;

interface IpRateRecord {
  count: number;
  windowStart: number;
  strikes: number;
  blockedUntil: number;
  lastAttemptAt: number;
}

export interface SecurityLogEntry {
  timestamp: string;
  ipMasked: string;
  reason: string;
}

// In-memory fallback when Neon is not configured
let memoryLimits: Record<string, IpRateRecord> = {};
let memoryLogs: SecurityLogEntry[] = [];

function hashIp(ip: string): string {
  return crypto.createHash("sha256").update(`robolab-rl:${ip}`).digest("hex").slice(0, 24);
}

function maskIp(ip: string): string {
  if (!ip || ip === "unknown") return "inconnue";
  if (ip.includes(".")) {
    const parts = ip.split(".");
    if (parts.length === 4) return `${parts[0]}.${parts[1]}.*.*`;
  }
  if (ip.includes(":")) {
    return `${ip.split(":").slice(0, 3).join(":")}:*`;
  }
  return ip.slice(0, 8) + "***";
}

async function readLimits(): Promise<Record<string, IpRateRecord>> {
  if (isNeonConfigured()) {
    const stored = await getKv<Record<string, IpRateRecord>>(RATE_LIMIT_KEY);
    return stored && typeof stored === "object" ? stored : {};
  }
  return memoryLimits;
}

async function writeLimits(limits: Record<string, IpRateRecord>): Promise<void> {
  const now = Date.now();
  const pruned: Record<string, IpRateRecord> = {};
  for (const [k, rec] of Object.entries(limits)) {
    if (now - rec.lastAttemptAt < ENTRY_TTL_MS || rec.blockedUntil > now) {
      pruned[k] = rec;
    }
  }
  if (isNeonConfigured()) {
    await setKv(RATE_LIMIT_KEY, pruned);
  } else {
    memoryLimits = pruned;
  }
}

export async function checkLoginRateLimit(ip: string): Promise<{
  blocked: boolean;
  waitMinutes: number;
  attemptsRemaining: number;
}> {
  const now = Date.now();
  const key = hashIp(ip);
  const limits = await readLimits();
  const rec = limits[key];

  if (!rec) {
    return { blocked: false, waitMinutes: 0, attemptsRemaining: MAX_ATTEMPTS };
  }

  if (rec.blockedUntil > now) {
    return {
      blocked: true,
      waitMinutes: Math.max(1, Math.ceil((rec.blockedUntil - now) / 60_000)),
      attemptsRemaining: 0,
    };
  }

  if (now - rec.windowStart > ATTEMPT_WINDOW_MS) {
    return { blocked: false, waitMinutes: 0, attemptsRemaining: MAX_ATTEMPTS };
  }

  return {
    blocked: false,
    waitMinutes: 0,
    attemptsRemaining: Math.max(0, MAX_ATTEMPTS - rec.count),
  };
}

export async function recordFailedLoginAttempt(
  ip: string,
  reason: string
): Promise<{
  blocked: boolean;
  waitMinutes: number;
  attemptsRemaining: number;
}> {
  const now = Date.now();
  const key = hashIp(ip);
  const limits = await readLimits();
  const prev = limits[key];

  let next: IpRateRecord;
  if (!prev || now - prev.windowStart > ATTEMPT_WINDOW_MS) {
    next = {
      count: 1,
      windowStart: now,
      strikes: prev && now - prev.lastAttemptAt < ENTRY_TTL_MS ? prev.strikes : 0,
      blockedUntil: 0,
      lastAttemptAt: now,
    };
  } else {
    next = {
      ...prev,
      count: prev.count + 1,
      lastAttemptAt: now,
    };
  }

  let blocked = false;
  let waitMinutes = 0;

  if (next.count >= MAX_ATTEMPTS) {
    next.strikes += 1;
    const duration = next.strikes >= 2 ? REPEAT_LOCKOUT_MS : FIRST_LOCKOUT_MS;
    next.blockedUntil = now + duration;
    next.count = 0;
    next.windowStart = now;
    blocked = true;
    waitMinutes = Math.ceil(duration / 60_000);
  }

  limits[key] = next;
  await writeLimits(limits);
  await appendSecurityLog(ip, blocked ? `${reason} (IP bloquée ${waitMinutes} min)` : reason);

  return {
    blocked,
    waitMinutes,
    attemptsRemaining: blocked ? 0 : Math.max(0, MAX_ATTEMPTS - next.count),
  };
}

export async function resetLoginRateLimit(ip: string): Promise<void> {
  const key = hashIp(ip);
  const limits = await readLimits();
  if (limits[key]) {
    delete limits[key];
    await writeLimits(limits);
  }
}

export async function appendSecurityLog(ip: string, reason: string): Promise<void> {
  const entry: SecurityLogEntry = {
    timestamp: new Date().toISOString(),
    ipMasked: maskIp(ip),
    reason,
  };

  if (isNeonConfigured()) {
    const existing = (await getKv<SecurityLogEntry[]>(SECURITY_LOG_KEY)) || [];
    const updated = [entry, ...existing].slice(0, MAX_LOG_ENTRIES);
    await setKv(SECURITY_LOG_KEY, updated);
  } else {
    memoryLogs = [entry, ...memoryLogs].slice(0, MAX_LOG_ENTRIES);
  }
}

export async function getRecentSecurityLogs(): Promise<SecurityLogEntry[]> {
  if (isNeonConfigured()) {
    const existing = await getKv<SecurityLogEntry[]>(SECURITY_LOG_KEY);
    return Array.isArray(existing) ? existing : [];
  }
  return memoryLogs;
}

/**
 * Small server-side delay on failed authentication to neutralize automated guessing.
 */
export function delayAntiBruteForce(ms = 750): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
