import fs from "fs";
import path from "path";
import { ensureNeonSchema, getNeonSql, isNeonConfigured } from "./db";

export interface BrandItem {
  id: string;
  name: string;
  src: string;
}

export const DEFAULT_BRANDS: BrandItem[] = [
  { id: "sartorius", name: "Sartorius", src: "/images/official-brands/sartorius.svg" },
  { id: "merck", name: "Merck", src: "/images/official-brands/merck.svg" },
  { id: "thermo-scientific", name: "Thermo Scientific", src: "/images/official-brands/thermo-scientific.svg" },
  { id: "hach", name: "Hach", src: "/images/official-brands/hach.png" },
  { id: "corning", name: "Corning", src: "/images/official-brands/corning.svg" },
  { id: "bd", name: "BD", src: "/images/official-brands/bd.svg" },
  { id: "brand", name: "Brand", src: "/images/official-brands/brand.svg" },
  { id: "buchi", name: "Büchi", src: "/images/official-brands/buchi.svg" },
  { id: "draeger", name: "Dräger", src: "/images/official-brands/draeger.svg" },
  { id: "miele", name: "Miele", src: "/images/official-brands/miele.svg" },
  { id: "olympus", name: "Olympus", src: "/images/official-brands/olympus.svg" },
  { id: "konica-minolta", name: "Konica Minolta", src: "/images/official-brands/konica-minolta.svg" },
  { id: "ika", name: "IKA", src: "/images/official-brands/ika.svg" },
  { id: "xylem", name: "Xylem", src: "/images/official-brands/xylem.png" },
  { id: "veolia", name: "Veolia", src: "/images/official-brands/veolia.svg" },
  { id: "lauda", name: "Lauda", src: "/images/official-brands/lauda.svg" },
  { id: "duran-group", name: "Duran Group", src: "/images/official-brands/duran-group.png" },
  { id: "memmert", name: "Memmert", src: "/images/official-brands/memmert.svg" },
  { id: "hettich", name: "Hettich", src: "/images/official-brands/hettich.svg" },
  { id: "retsch", name: "Retsch", src: "/images/official-brands/retsch.svg" },
  { id: "nabertherm", name: "Nabertherm", src: "/images/official-brands/nabertherm.svg" },
  { id: "atago", name: "Atago", src: "/images/official-brands/atago.png" },
  { id: "hygiena", name: "Hygiena", src: "/images/official-brands/hygiena.svg" },
  { id: "erlab", name: "Erlab", src: "/images/official-brands/erlab.png" },
  { id: "precisa", name: "Precisa", src: "/images/official-brands/precisa.png" },
  { id: "deltalab", name: "Deltalab", src: "/images/official-brands/deltalab.png" },
  { id: "romer-labs", name: "Romer Labs", src: "/images/official-brands/romer-labs.svg" },
  { id: "bochem", name: "Bochem", src: "/images/official-brands/bochem.png" },
  { id: "filtratech", name: "FiltraTECH", src: "/images/official-brands/filtratech.svg" },
  { id: "labplas", name: "Labplas", src: "/images/official-brands/labplas.png" },
  { id: "trionyx", name: "Trionyx", src: "/images/official-brands/trionyx.png" },
  { id: "decon-labs", name: "Decon Labs", src: "/images/official-brands/decon-labs.svg" },
  { id: "inlabtec", name: "Inlabtec", src: "/images/official-brands/inlabtec.png" },
  { id: "sherwood", name: "Sherwood", src: "/images/official-brands/sherwood.svg" },
  { id: "sodibox", name: "SodiBox", src: "/images/official-brands/sodibox.svg" },
];

const DATA_DIR = path.join(process.cwd(), "data");
const BRANDS_FILE = path.join(DATA_DIR, "brands.json");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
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

function readLocalBrands(): BrandItem[] {
  try {
    if (fs.existsSync(BRANDS_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(BRANDS_FILE, "utf-8")) as BrandItem[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.error("Erreur lecture data/brands.json:", err);
  }
  return DEFAULT_BRANDS;
}

export async function getStoredBrands(): Promise<BrandItem[]> {
  if (isNeonConfigured()) {
    await ensureNeonSchema();
    const sql = getNeonSql();
    const rows = await sql`
      SELECT id, name, src FROM brands ORDER BY sort_order ASC, created_at DESC
    `;
    if (rows.length > 0) {
      return rows.map((r) => ({
        id: String(r.id),
        name: String(r.name),
        src: String(r.src),
      }));
    }

    const seed = readLocalBrands();
    for (let i = 0; i < seed.length; i++) {
      const b = seed[i];
      await sql`
        INSERT INTO brands (id, name, src, sort_order)
        VALUES (${b.id}, ${b.name}, ${b.src}, ${i})
        ON CONFLICT (id) DO NOTHING
      `;
    }
    return seed;
  }

  ensureDataDir();
  if (fs.existsSync(BRANDS_FILE)) {
    return readLocalBrands();
  }
  try {
    fs.writeFileSync(BRANDS_FILE, JSON.stringify(DEFAULT_BRANDS, null, 2), "utf-8");
  } catch (err) {
    console.error("Erreur écriture initiale data/brands.json:", err);
  }
  return DEFAULT_BRANDS;
}

export async function saveStoredBrands(brands: BrandItem[]): Promise<boolean> {
  if (isNeonConfigured()) {
    await ensureNeonSchema();
    const sql = getNeonSql();
    await sql`DELETE FROM brands`;
    for (let i = 0; i < brands.length; i++) {
      const b = brands[i];
      await sql`
        INSERT INTO brands (id, name, src, sort_order)
        VALUES (${b.id}, ${b.name}, ${b.src}, ${i})
        ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, src = EXCLUDED.src, sort_order = EXCLUDED.sort_order
      `;
    }
    return true;
  }

  ensureDataDir();
  try {
    const tmpPath = `${BRANDS_FILE}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(brands, null, 2), "utf-8");
    fs.renameSync(tmpPath, BRANDS_FILE);
    return true;
  } catch (err) {
    console.error("Erreur sauvegarde data/brands.json:", err);
    return false;
  }
}

export async function addBrand(input: { name: string; src: string }): Promise<BrandItem> {
  const list = await getStoredBrands();
  const name = input.name.trim();
  const src = input.src.trim();

  const baseId = slugifyId(name) || `brand-${Date.now()}`;
  let id = baseId;
  let counter = 2;
  while (list.some((b) => b.id === id)) {
    id = `${baseId}-${counter}`;
    counter += 1;
  }

  const created: BrandItem = { id, name, src };

  if (isNeonConfigured()) {
    await ensureNeonSchema();
    const sql = getNeonSql();
    await sql`UPDATE brands SET sort_order = sort_order + 1`;
    await sql`
      INSERT INTO brands (id, name, src, sort_order)
      VALUES (${created.id}, ${created.name}, ${created.src}, 0)
    `;
    return created;
  }

  const next = [created, ...list];
  await saveStoredBrands(next);
  return created;
}

export async function updateBrand(
  id: string,
  input: { name: string; src: string }
): Promise<BrandItem | null> {
  const updated: BrandItem = {
    id,
    name: input.name.trim(),
    src: input.src.trim(),
  };

  if (isNeonConfigured()) {
    await ensureNeonSchema();
    const sql = getNeonSql();
    const rows = await sql`
      UPDATE brands SET name = ${updated.name}, src = ${updated.src}
      WHERE id = ${id}
      RETURNING id
    `;
    return rows.length > 0 ? updated : null;
  }

  const list = await getStoredBrands();
  const idx = list.findIndex((b) => b.id === id);
  if (idx === -1) return null;
  list[idx] = updated;
  await saveStoredBrands(list);
  return updated;
}

export async function deleteBrand(id: string): Promise<boolean> {
  if (isNeonConfigured()) {
    await ensureNeonSchema();
    const sql = getNeonSql();
    const rows = await sql`DELETE FROM brands WHERE id = ${id} RETURNING id`;
    return rows.length > 0;
  }

  const list = await getStoredBrands();
  const next = list.filter((b) => b.id !== id);
  if (next.length === list.length) return false;
  return saveStoredBrands(next);
}
