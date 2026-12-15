import fs from "fs";
import path from "path";
import { CATALOGUE_RUBRIQUES, CatalogueRubrique } from "@/data/catalogueRubriques";
import { CATEGORIES } from "@/data/products";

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

export function getStoredRubriques(): CatalogueRubrique[] {
  ensureDataDir();
  try {
    if (fs.existsSync(RUBRIQUES_FILE)) {
      const raw = fs.readFileSync(RUBRIQUES_FILE, "utf-8");
      const parsed = JSON.parse(raw) as CatalogueRubrique[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error("Erreur lecture data/rubriques.json:", err);
  }

  // Initialize from default CATALOGUE_RUBRIQUES
  try {
    fs.writeFileSync(RUBRIQUES_FILE, JSON.stringify(CATALOGUE_RUBRIQUES, null, 2), "utf-8");
  } catch (err) {
    console.error("Erreur écriture initiale data/rubriques.json:", err);
  }
  return CATALOGUE_RUBRIQUES;
}

export function saveStoredRubriques(rubriques: CatalogueRubrique[]): boolean {
  ensureDataDir();
  try {
    fs.writeFileSync(RUBRIQUES_FILE, JSON.stringify(rubriques, null, 2), "utf-8");
    return true;
  } catch (err) {
    console.error("Erreur sauvegarde data/rubriques.json:", err);
    return false;
  }
}

export function upsertRubrique(input: Partial<CatalogueRubrique>): CatalogueRubrique {
  const list = getStoredRubriques();
  const name = (input.name || "Nouvelle Rubrique").trim();
  const familyId = input.familyId || "equipements";
  const matchedFamily = CATEGORIES.find((c) => c.id === familyId);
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
        description: input.description !== undefined ? input.description.trim() : list[idx].description,
        subcategories: subcategories.length > 0 ? subcategories : list[idx].subcategories,
        subcategoryDetails:
          input.subcategoryDetails !== undefined ? cleanDetails : list[idx].subcategoryDetails,
      };
      list[idx] = updated;
      saveStoredRubriques(list);
      return updated;
    }
  }

  const baseId = slugifyId(name) || `rubrique-${Date.now()}`;
  const uniqueId = list.some((r) => r.id === baseId) ? `${baseId}-${Date.now().toString().slice(-4)}` : baseId;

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

  list.push(created);
  list.sort((a, b) => a.name.localeCompare(b.name, "fr", { sensitivity: "base" }));
  saveStoredRubriques(list);
  return created;
}

export function deleteRubrique(id: string): boolean {
  const list = getStoredRubriques();
  const filtered = list.filter((r) => r.id !== id);
  if (filtered.length === list.length) return false;
  return saveStoredRubriques(filtered);
}
