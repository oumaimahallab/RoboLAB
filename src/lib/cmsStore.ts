import fs from "fs";
import path from "path";
import {
  CmsContent,
  DEFAULT_CMS_CONTENT,
  ReassuranceMetric,
  CategoryCardItem,
  EngagementPillar,
} from "@/types/cms";
import { getKv, isNeonConfigured, setKv } from "./db";

export type {
  CmsContent,
  ReassuranceMetric,
  CategoryCardItem,
  EngagementPillar,
};
export { DEFAULT_CMS_CONTENT };

const DATA_DIR = path.join(process.cwd(), "data");
const PUBLISHED_CONTENT_FILE = path.join(DATA_DIR, "site-content.json");
const DRAFT_CONTENT_FILE = path.join(DATA_DIR, "site-content-draft.json");
const PUBLISH_HISTORY_FILE = path.join(DATA_DIR, "publish-history.json");

const NEON_PUBLISHED_KEY = "cms_published";
const NEON_DRAFT_KEY = "cms_draft";
const NEON_HISTORY_KEY = "cms_publish_history";

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function stripSensitiveFields(obj: Record<string, unknown>): Record<string, unknown> {
  const copy = { ...obj };
  delete copy.adminPassword;
  return copy;
}

function readLocalPublished(): CmsContent {
  try {
    if (fs.existsSync(PUBLISHED_CONTENT_FILE)) {
      const parsed = JSON.parse(
        fs.readFileSync(PUBLISHED_CONTENT_FILE, "utf-8")
      ) as Record<string, unknown>;
      return { ...DEFAULT_CMS_CONTENT, ...stripSensitiveFields(parsed) } as CmsContent;
    }
  } catch (err) {
    console.error("Erreur lecture site-content.json :", err);
  }
  return DEFAULT_CMS_CONTENT;
}

function readLocalDraft(): CmsContent | null {
  try {
    if (fs.existsSync(DRAFT_CONTENT_FILE)) {
      const parsed = JSON.parse(
        fs.readFileSync(DRAFT_CONTENT_FILE, "utf-8")
      ) as Record<string, unknown>;
      return { ...DEFAULT_CMS_CONTENT, ...stripSensitiveFields(parsed) } as CmsContent;
    }
  } catch (err) {
    console.error("Erreur lecture site-content-draft.json :", err);
  }
  return null;
}

function writeJsonAtomic(filePath: string, data: unknown) {
  ensureDir();
  const tmp = `${filePath}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf-8");
  fs.renameSync(tmp, filePath);
}

/**
 * Returns published CMS content (served to public visitors)
 */
export async function getPublishedCmsContent(): Promise<CmsContent> {
  if (isNeonConfigured()) {
    const stored = await getKv<Record<string, unknown>>(NEON_PUBLISHED_KEY);
    if (stored) {
      return { ...DEFAULT_CMS_CONTENT, ...stripSensitiveFields(stored) } as CmsContent;
    }
    const seed = readLocalPublished();
    await setKv(NEON_PUBLISHED_KEY, seed);
    return seed;
  }

  ensureDir();
  if (fs.existsSync(PUBLISHED_CONTENT_FILE)) {
    return readLocalPublished();
  }
  try {
    writeJsonAtomic(PUBLISHED_CONTENT_FILE, DEFAULT_CMS_CONTENT);
  } catch {}
  return DEFAULT_CMS_CONTENT;
}

/**
 * Returns draft CMS content (served to authenticated Admin in visual edit mode)
 */
export async function getDraftCmsContent(): Promise<CmsContent> {
  if (isNeonConfigured()) {
    const stored = await getKv<Record<string, unknown>>(NEON_DRAFT_KEY);
    if (stored) {
      return { ...DEFAULT_CMS_CONTENT, ...stripSensitiveFields(stored) } as CmsContent;
    }
    const localDraft = readLocalDraft();
    const seed = localDraft || (await getPublishedCmsContent());
    await setKv(NEON_DRAFT_KEY, seed);
    return seed;
  }

  ensureDir();
  const localDraft = readLocalDraft();
  if (localDraft) return localDraft;

  const published = await getPublishedCmsContent();
  try {
    writeJsonAtomic(DRAFT_CONTENT_FILE, published);
  } catch {}
  return published;
}

/**
 * Saves changes to draft store
 */
export async function saveDraftCmsContent(
  partial: Partial<CmsContent>
): Promise<CmsContent> {
  const current = await getDraftCmsContent();
  const safePartial = stripSensitiveFields(partial as Record<string, unknown>);
  const updated: CmsContent = {
    ...current,
    ...safePartial,
    lastUpdated: new Date().toISOString(),
    hasUnpublishedChanges: true,
  } as CmsContent;

  if (isNeonConfigured()) {
    await setKv(NEON_DRAFT_KEY, updated);
    return updated;
  }

  try {
    writeJsonAtomic(DRAFT_CONTENT_FILE, updated);
  } catch (err) {
    console.error("Erreur sauvegarde draft CMS :", err);
  }
  return updated;
}

/**
 * Publishes draft changes to the live site
 */
export async function publishCmsContent(): Promise<CmsContent> {
  const draft = await getDraftCmsContent();
  const now = new Date().toISOString();

  const published: CmsContent = {
    ...draft,
    publishedAt: now,
    lastUpdated: now,
    hasUnpublishedChanges: false,
  };

  if (isNeonConfigured()) {
    await setKv(NEON_PUBLISHED_KEY, published);
    await setKv(NEON_DRAFT_KEY, published);

    try {
      const history = (await getKv<Array<{ publishedAt: string; summary: string }>>(NEON_HISTORY_KEY)) || [];
      history.unshift({ publishedAt: now, summary: "Publication des modifications CMS" });
      await setKv(NEON_HISTORY_KEY, history.slice(0, 30));
    } catch {}

    return published;
  }

  try {
    writeJsonAtomic(PUBLISHED_CONTENT_FILE, published);
    writeJsonAtomic(DRAFT_CONTENT_FILE, published);

    let history: Array<{ publishedAt: string; summary: string }> = [];
    if (fs.existsSync(PUBLISH_HISTORY_FILE)) {
      try {
        history = JSON.parse(fs.readFileSync(PUBLISH_HISTORY_FILE, "utf-8"));
      } catch {
        history = [];
      }
    }
    history.unshift({ publishedAt: now, summary: "Publication des modifications CMS" });
    writeJsonAtomic(PUBLISH_HISTORY_FILE, history.slice(0, 30));
  } catch (err) {
    console.error("Erreur publication CMS :", err);
  }

  return published;
}
