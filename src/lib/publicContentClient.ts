let pendingPromise: Promise<Record<string, string>> | null = null;
let cachedSettings: Record<string, string> | null = null;
let cachedAt = 0;

const CLIENT_CACHE_TTL_MS = 60_000;

/**
 * Deduplicates and briefly caches GET /api/content across Footer, WhatsAppButton,
 * and other public components so each page load fires at most one request.
 */
export function fetchPublicSiteSettings(): Promise<Record<string, string>> {
  const now = Date.now();
  if (cachedSettings && now - cachedAt < CLIENT_CACHE_TTL_MS) {
    return Promise.resolve(cachedSettings);
  }
  if (pendingPromise) {
    return pendingPromise;
  }

  pendingPromise = fetch("/api/content")
    .then((r) => r.json())
    .then((data) => {
      const settings =
        data?.success && data.settings && typeof data.settings === "object"
          ? (data.settings as Record<string, string>)
          : {};
      cachedSettings = settings;
      cachedAt = Date.now();
      return settings;
    })
    .catch(() => ({}))
    .finally(() => {
      pendingPromise = null;
    });

  return pendingPromise;
}
