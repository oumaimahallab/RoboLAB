import fs from "fs";
import path from "path";
import { CATALOGUE_RUBRIQUES, CatalogueRubrique } from "@/data/catalogueRubriques";
import { CATEGORIES } from "@/data/products";
import { getStoredCategories } from "./dataStore";
import { ensureNeonSchema, getNeonSql, isNeonConfigured } from "./db";

const DATA_DIR = path.join(process.cwd(), "data");
const RUBRIQUES_FILE = path.join(DATA_DIR, "rubriques.json");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function getNormalizedFirstLetter(text: string): string {
  const clean = text
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();
  const match = clean.match(/[A-Z]/);
  return match ? match[0] : "A";
}

function slugifyId(text: string): string {
  return text
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function readLocalRubriques(): CatalogueRubrique[] {
  try {
    if (fs.existsSync(RUBRIQUES_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(RUBRIQUES_FILE, "utf-8")) as CatalogueRubrique[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {
    console.error("Erreur lecture data/rubriques.json:", err);
  }
  return CATALOGUE_RUBRIQUES;
}

export async function getStoredRubriques(): Promise<CatalogueRubrique[]> {
  if (isNeonConfigured()) {
    await ensureNeonSchema();
    const sql = getNeonSql();
    const rows = await sql`SELECT data FROM rubriques`;
    if (rows.length > 0) {
      const list = rows.map((r) => r.data as CatalogueRubrique);
      list.sort((a, b) => a.name.localeCompare(b.name, "fr", { sensitivity: "base" }));
      return list;
    }

    const seed = readLocalRubriques();
    for (const r of seed) {
      await sql`
        INSERT INTO rubriques (id, data, updated_at)
        VALUES (${r.id}, ${JSON.stringify(r)}::jsonb, NOW())
        ON CONFLICT (id) DO NOTHING
      `;
    }
    return seed;
  }

  ensureDataDir();
  if (fs.existsSync(RUBRIQUES_FILE)) {
    return readLocalRubriques();
  }
  try {
    fs.writeFileSync(RUBRIQUES_FILE, JSON.stringify(CATALOGUE_RUBRIQUES, null, 2), "utf-8");
  } catch (err) {
    console.error("Erreur écriture initiale data/rubriques.json:", err);
  }
  return CATALOGUE_RUBRIQUES;
}

export async function saveStoredRubriques(rubriques: CatalogueRubrique[]): Promise<boolean> {
  if (isNeonConfigured()) {
    await ensureNeonSchema();
    const sql = getNeonSql();
    await sql`DELETE FROM rubriques`;
    for (const r of rubriques) {
      await sql`
        INSERT INTO rubriques (id, data, updated_at)
        VALUES (${r.id}, ${JSON.stringify(r)}::jsonb, NOW())
        ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
      `;
    }
    return true;
  }

  ensureDataDir();
  try {
    const tmpPath = `${RUBRIQUES_FILE}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(rubriques, null, 2), "utf-8");
    fs.renameSync(tmpPath, RUBRIQUES_FILE);
    return true;
  } catch (err) {
    console.error("Erreur sauvegarde data/rubriques.json:", err);
    return false;
  }
}

export async function upsertRubrique(
  input: Partial<CatalogueRubrique>
): Promise<CatalogueRubrique> {
  const [list, storedCategories] = await Promise.all([
    getStoredRubriques(),
    getStoredCategories(),
  ]);
  const name = (input.name || "Nouvelle Rubrique").trim();
  const familyId = input.familyId || storedCategories[0]?.id || "equipements";
  const matchedFamily =
    storedCategories.find((c) => c.id === familyId) ||
    CATEGORIES.find((c) => c.id === familyId);
  const familyLabel = input.familyLabel || matchedFamily?.name || "Équipements";
  const letter = (input.letter || getNormalizedFirstLetter(name)).toUpperCase();
  const subcategories = Array.isArray(input.subcategories)
    ? input.subcategories.map((s) => s.trim()).filter(Boolean)
    : [];
  const rawDetails = input.subcategoryDetails || {};
  const cleanDetails: Record<string, { image?: string; description?: string }> = {};
  Object.entries(rawDetails).forEach(([key, val]) => {
    const k = key.trim();
    if (!k || !val) return;
    const img = val.image?.trim() || "";
    const desc = val.description?.trim() || "";
    if (img || desc) {
      cleanDetails[k] = {
        ...(img ? { image: img } : {}),
        ...(desc ? { description: desc } : {}),
      };
    }
  });

  if (input.id) {
    const idx = list.findIndex((r) => r.id === input.id);
    if (idx !== -1) {
      const updated: CatalogueRubrique = {
        ...list[idx],
        name,
        letter,
        familyId,
        familyLabel,
        image: input.image?.trim() || list[idx].image,
        description:
          input.description !== undefined ? input.description.trim() : list[idx].description,
        subcategories: subcategories.length > 0 ? subcategories : list[idx].subcategories,
        subcategoryDetails:
          input.subcategoryDetails !== undefined ? cleanDetails : list[idx].subcategoryDetails,
      };
      if (isNeonConfigured()) {
        await ensureNeonSchema();
        const sql = getNeonSql();
        await sql`
          INSERT INTO rubriques (id, data, updated_at)
          VALUES (${updated.id}, ${JSON.stringify(updated)}::jsonb, NOW())
          ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
        `;
      } else {
        list[idx] = updated;
        await saveStoredRubriques(list);
      }
      return updated;
    }
  }

  const baseId = slugifyId(name) || `rubrique-${Date.now()}`;
  const uniqueId = list.some((r) => r.id === baseId)
    ? `${baseId}-${Date.now().toString().slice(-4)}`
    : baseId;

  const created: CatalogueRubrique = {
    id: uniqueId,
    letter,
    name,
    familyId,
    familyLabel,
    image: input.image?.trim() || "/images/hero-lab-modern.jpg",
    description: (input.description || "").trim(),
    subcategories: subcategories.length > 0 ? subcategories : [name],
    ...(Object.keys(cleanDetails).length > 0 ? { subcategoryDetails: cleanDetails } : {}),
  };

  if (isNeonConfigured()) {
    await ensureNeonSchema();
    const sql = getNeonSql();
    await sql`
      INSERT INTO rubriques (id, data, updated_at)
      VALUES (${created.id}, ${JSON.stringify(created)}::jsonb, NOW())
      ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
    `;
  } else {
    list.push(created);
    list.sort((a, b) => a.name.localeCompare(b.name, "fr", { sensitivity: "base" }));
    await saveStoredRubriques(list);
  }
  return created;
}

export async function deleteRubrique(id: string): Promise<boolean> {
  if (isNeonConfigured()) {
    await ensureNeonSchema();
    const sql = getNeonSql();
    const rows = await sql`DELETE FROM rubriques WHERE id = ${id} RETURNING id`;
    return rows.length > 0;
  }

  const list = await getStoredRubriques();
  const filtered = list.filter((r) => r.id !== id);
  if (filtered.length === list.length) return false;
  return saveStoredRubriques(filtered);
}
