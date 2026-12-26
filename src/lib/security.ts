import type { NextRequest } from "next/server";

// In-memory sliding-window rate limiter with automatic stale entry cleanup
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function pruneExpiredBuckets(now: number) {
  if (rateBuckets.size < 200) return;
  for (const [key, bucket] of rateBuckets.entries()) {
    if (now >= bucket.resetAt) {
      rateBuckets.delete(key);
    }
  }
}

export function getClientIp(req: NextRequest | Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "local";
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  pruneExpiredBuckets(now);

  const existing = rateBuckets.get(key);
  if (!existing || now >= existing.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

/**
 * Strips CR/LF and null bytes to prevent SMTP header injection.
 */
export function sanitizeHeaderValue(value: unknown, maxLength = 200): string {
  return String(value ?? "")
    .replace(/[\r\n\0]+/g, " ")
    .trim()
    .slice(0, maxLength);
}

/**
 * Verifies real binary file signatures (magic bytes) against the claimed extension.
 */
export function verifyFileMagicBytes(buffer: Buffer, ext: string): boolean {
  if (!buffer || buffer.length === 0) return false;
  const e = ext.toLowerCase();

  switch (e) {
    case ".pdf":
      return buffer.length >= 4 && buffer.subarray(0, 4).toString("ascii") === "%PDF";

    case ".png":
      return (
        buffer.length >= 8 &&
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
      );

    case ".jpg":
    case ".jpeg":
      return (
        buffer.length >= 3 &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff
      );

    case ".gif":
      return (
        buffer.length >= 6 &&
        (buffer.subarray(0, 6).toString("ascii") === "GIF87a" ||
          buffer.subarray(0, 6).toString("ascii") === "GIF89a")
      );

    case ".webp":
      return (
        buffer.length >= 12 &&
        buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WEBP"
      );

    case ".docx":
    case ".xlsx":
      // OOXML documents are ZIP archives (PK\x03\x04)
      return (
        buffer.length >= 4 &&
        buffer[0] === 0x50 &&
        buffer[1] === 0x4b &&
        (buffer[2] === 0x03 || buffer[2] === 0x05 || buffer[2] === 0x07) &&
        (buffer[3] === 0x04 || buffer[3] === 0x06 || buffer[3] === 0x08)
      );

    case ".doc":
    case ".xls":
      // Legacy OLE2 Compound Binary Format (D0 CF 11 E0 A1 B1 1A E1)
      return (
        buffer.length >= 8 &&
        buffer[0] === 0xd0 &&
        buffer[1] === 0xcf &&
        buffer[2] === 0x11 &&
        buffer[3] === 0xe0 &&
        buffer[4] === 0xa1 &&
        buffer[5] === 0xb1 &&
        buffer[6] === 0x1a &&
        buffer[7] === 0xe1
      );

    case ".csv": {
      // Plain text without null bytes
      const sample = buffer.subarray(0, Math.min(buffer.length, 4096));
      for (let i = 0; i < sample.length; i++) {
        if (sample[i] === 0x00) return false;
      }
      return true;
    }

    case ".svg": {
      // Must look like an SVG XML document and contain no <script> or inline event handlers
      const head = buffer.subarray(0, Math.min(buffer.length, 65536)).toString("utf-8");
      const trimmed = head.trim().toLowerCase();
      if (!trimmed.includes("<svg")) return false;
      if (/<script\b|javascript:|on\w+\s*=/i.test(head)) return false;
      return true;
    }

    default:
      return false;
  }
}
