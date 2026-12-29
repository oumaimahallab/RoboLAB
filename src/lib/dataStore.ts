import crypto from "crypto";
import fs from "fs";
import path from "path";
import { Product, Category } from "@/types";
import { PRODUCTS, CATEGORIES } from "@/data/products";
import { siteConfig } from "@/config/site";
import { ensureNeonSchema, getKv, getNeonSql, isNeonConfigured, setKv } from "./db";

const DATA_DIR = path.join(process.cwd(), "data");
const PRODUCTS_FILE = path.join(DATA_DIR, "products.json");
const CATEGORIES_FILE = path.join(DATA_DIR, "categories.json");
const CONTENT_FILE = path.join(DATA_DIR, "site-content.json");
const QUOTES_FILE = path.join(DATA_DIR, "quotes.json");
const CONTACTS_FILE = path.join(DATA_DIR, "contacts.json");

const NEON_SETTINGS_KEY = "site_settings";

function ensureDirectoryExists() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function writeJsonAtomic(filePath: string, data: unknown): void {
  ensureDirectoryExists();
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf-8");
  fs.renameSync(tmpPath, filePath);
}

function readLocalJson<T>(filePath: string, fallback: T): T {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, "utf-8")) as T;
    }
  } catch (err) {
    console.error(`Erreur lecture ${filePath}:`, err);
  }
  return fallback;
}

// ============================================================
// PRODUCTS
// ============================================================

export async function getStoredProducts(): Promise<Product[]> {
  if (isNeonConfigured()) {
    await ensureNeonSchema();
    const sql = getNeonSql();
    const rows = await sql`
      SELECT data FROM products ORDER BY sort_order ASC, updated_at DESC
    `;
    if (rows.length > 0) {
      return rows.map((r) => r.data as Product);
    }

    // Seed Neon on first run from local JSON or default PRODUCTS
    const seed = readLocalJson<Product[]>(PRODUCTS_FILE, PRODUCTS);
    for (let i = 0; i < seed.length; i++) {
      const p = seed[i];
      await sql`
        INSERT INTO products (id, data, sort_order, updated_at)
        VALUES (${p.id}, ${JSON.stringify(p)}::jsonb, ${i}, NOW())
        ON CONFLICT (id) DO NOTHING
      `;
    }
    return seed;
  }

  ensureDirectoryExists();
  if (fs.existsSync(PRODUCTS_FILE)) {
    return readLocalJson<Product[]>(PRODUCTS_FILE, PRODUCTS);
  }
  try {
    writeJsonAtomic(PRODUCTS_FILE, PRODUCTS);
  } catch (err) {
    console.error("Erreur écriture initiale data/products.json :", err);
  }
  return PRODUCTS;
}

export async function saveStoredProducts(products: Product[]): Promise<boolean> {
  if (isNeonConfigured()) {
    await ensureNeonSchema();
    const sql = getNeonSql();
    await sql`DELETE FROM products`;
    for (let i = 0; i < products.length; i++) {
      const p = products[i];
      await sql`
        INSERT INTO products (id, data, sort_order, updated_at)
        VALUES (${p.id}, ${JSON.stringify(p)}::jsonb, ${i}, NOW())
        ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, sort_order = EXCLUDED.sort_order, updated_at = NOW()
      `;
    }
    return true;
  }

  try {
    writeJsonAtomic(PRODUCTS_FILE, products);
    return true;
  } catch (error) {
    console.error("Erreur sauvegarde data/products.json :", error);
    return false;
  }
}

export async function addOrUpdateProduct(product: Partial<Product>): Promise<Product> {
  const products = await getStoredProducts();
  const now = Date.now();

  if (product.id) {
    const index = products.findIndex((p) => p.id === product.id);
    if (index !== -1) {
      const updated: Product = {
        ...products[index],
        ...product,
        specifications: product.specifications || products[index].specifications || [],
        features: product.features || products[index].features || [],
        applications: product.applications || products[index].applications || [],
      } as Product;

      if (isNeonConfigured()) {
        await ensureNeonSchema();
        const sql = getNeonSql();
        await sql`
          INSERT INTO products (id, data, sort_order, updated_at)
          VALUES (${updated.id}, ${JSON.stringify(updated)}::jsonb, ${index}, NOW())
          ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
        `;
      } else {
        products[index] = updated;
        await saveStoredProducts(products);
      }
      return updated;
    }
  }

  const newId = product.id || `prod_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;
  const slug =
    product.slug ||
    (product.name || `produit-${now}`)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  const newProduct: Product = {
    id: newId,
    name: product.name || "Nouveau Produit",
    slug,
    brand: product.brand?.trim() || "",
    category: product.category || "equipements",
    categoryLabel: product.categoryLabel || "Équipements",
    ...(product.rubriqueId ? { rubriqueId: product.rubriqueId } : {}),
    subcategory: product.subcategory || "Général",
    reference: product.reference || `REF-${Math.floor(1000 + Math.random() * 9000)}`,
    image: product.image || "/images/placeholder-lab.jpg",
    shortDescription: product.shortDescription || "",
    description: product.description || "",
    price: product.price || "Sur devis",
    inStock: product.inStock !== undefined ? product.inStock : true,
    isPopular: product.isPopular || false,
    isNew: product.isNew !== undefined ? product.isNew : true,
    specifications: product.specifications || [],
    features: product.features || [],
    applications: product.applications || ["Contrôle Qualité", "Recherche"],
  };

  if (isNeonConfigured()) {
    await ensureNeonSchema();
    const sql = getNeonSql();
    await sql`UPDATE products SET sort_order = sort_order + 1`;
    await sql`
      INSERT INTO products (id, data, sort_order, updated_at)
      VALUES (${newProduct.id}, ${JSON.stringify(newProduct)}::jsonb, 0, NOW())
      ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, sort_order = 0, updated_at = NOW()
    `;
  } else {
    products.unshift(newProduct);
    await saveStoredProducts(products);
  }
  return newProduct;
}

export async function deleteStoredProduct(id: string): Promise<boolean> {
  if (isNeonConfigured()) {
    await ensureNeonSchema();
    const sql = getNeonSql();
    const rows = await sql`DELETE FROM products WHERE id = ${id} RETURNING id`;
    return rows.length > 0;
  }

  const products = await getStoredProducts();
  const filtered = products.filter((p) => p.id !== id);
  if (filtered.length !== products.length) {
    return saveStoredProducts(filtered);
  }
  return false;
}

// ============================================================
// CATEGORIES
// ============================================================

export async function getStoredCategories(): Promise<Category[]> {
  if (isNeonConfigured()) {
    await ensureNeonSchema();
    const sql = getNeonSql();
    const rows = await sql`SELECT data FROM categories ORDER BY sort_order ASC`;
    if (rows.length > 0) {
      return rows.map((r) => r.data as Category);
    }

    const seed = readLocalJson<Category[]>(CATEGORIES_FILE, CATEGORIES);
    for (let i = 0; i < seed.length; i++) {
      const c = seed[i];
      await sql`
        INSERT INTO categories (id, data, sort_order)
        VALUES (${c.id}, ${JSON.stringify(c)}::jsonb, ${i})
        ON CONFLICT (id) DO NOTHING
      `;
    }
    return seed;
  }

  ensureDirectoryExists();
  if (fs.existsSync(CATEGORIES_FILE)) {
    return readLocalJson<Category[]>(CATEGORIES_FILE, CATEGORIES);
  }
  try {
    writeJsonAtomic(CATEGORIES_FILE, CATEGORIES);
  } catch (err) {
    console.error("Erreur initialisation categories.json :", err);
  }
  return CATEGORIES;
}

function slugifyCategoryId(text: string): string {
  return text
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function addStoredCategory(input: {
  name: string;
  description?: string;
}): Promise<Category> {
  const existing = await getStoredCategories();
  const cleanName = input.name.trim();
  const baseSlug = slugifyCategoryId(cleanName) || `famille-${Date.now()}`;
  let uniqueId = baseSlug;
  let counter = 2;
  while (existing.some((c) => c.id === uniqueId || c.slug === uniqueId)) {
    uniqueId = `${baseSlug}-${counter}`;
    counter += 1;
  }

  const created: Category = {
    id: uniqueId,
    name: cleanName,
    slug: uniqueId,
    description:
      input.description?.trim() ||
      `Gamme complète ${cleanName} pour laboratoires scientifiques et industriels.`,
    image: "/images/hero-lab-modern.jpg",
    iconName: "Layers",
    itemCount: 0,
    subcategories: [],
  };

  if (isNeonConfigured()) {
    await ensureNeonSchema();
    const sql = getNeonSql();
    await sql`
      INSERT INTO categories (id, data, sort_order)
      VALUES (${created.id}, ${JSON.stringify(created)}::jsonb, ${existing.length})
      ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data
    `;
    return created;
  }

  const next = [...existing, created];
  writeJsonAtomic(CATEGORIES_FILE, next);
  return created;
}

export async function updateStoredCategory(
  id: string,
  input: { name?: string; description?: string }
): Promise<Category | null> {
  const existing = await getStoredCategories();
  const idx = existing.findIndex((c) => c.id === id);
  if (idx === -1) return null;

  const updated: Category = {
    ...existing[idx],
    name: input.name !== undefined && input.name.trim() ? input.name.trim() : existing[idx].name,
    description:
      input.description !== undefined ? input.description.trim() : existing[idx].description,
  };

  if (isNeonConfigured()) {
    await ensureNeonSchema();
    const sql = getNeonSql();
    await sql`
      UPDATE categories
      SET data = ${JSON.stringify(updated)}::jsonb
      WHERE id = ${id}
    `;
    return updated;
  }

  existing[idx] = updated;
  writeJsonAtomic(CATEGORIES_FILE, existing);
  return updated;
}

export async function deleteStoredCategory(id: string): Promise<boolean> {
  if (isNeonConfigured()) {
    await ensureNeonSchema();
    const sql = getNeonSql();
    const rows = await sql`DELETE FROM categories WHERE id = ${id} RETURNING id`;
    return rows.length > 0;
  }

  const existing = await getStoredCategories();
  const filtered = existing.filter((c) => c.id !== id);
  if (filtered.length === existing.length) return false;
  writeJsonAtomic(CATEGORIES_FILE, filtered);
  return true;
}

// ============================================================
// SITE SETTINGS (no adminPassword stored here!)
// ============================================================

export interface SiteSettings {
  contactPhone: string;
  contactMobile: string;
  contactWhatsApp: string;
  contactEmail: string;
  phoneCasablanca: string;
  hours: string;
  heroHeadline: string;
  heroHighlight: string;
  heroSubheadline: string;
  statReferences: string;
  statDelivery: string;
  aboutTitle: string;
  aboutHighlight: string;
  aboutIntro: string;
  aboutMissionTitle: string;
  aboutMissionText: string;
  aboutStatClients: string;
  aboutStatBrands: string;
  addressSiege: string;
  addressCasablanca: string;
  footerAbout: string;
  footerCopyright: string;
}

const ALLOWED_SITE_SETTINGS_KEYS: ReadonlyArray<keyof SiteSettings> = [
  "contactPhone",
  "contactMobile",
  "contactWhatsApp",
  "contactEmail",
  "phoneCasablanca",
  "hours",
  "heroHeadline",
  "heroHighlight",
  "heroSubheadline",
  "statReferences",
  "statDelivery",
  "aboutTitle",
  "aboutHighlight",
  "aboutIntro",
  "aboutMissionTitle",
  "aboutMissionText",
  "aboutStatClients",
  "aboutStatBrands",
  "addressSiege",
  "addressCasablanca",
  "footerAbout",
  "footerCopyright",
];

function getDefaultSiteSettings(): SiteSettings {
  return {
    contactPhone: siteConfig.contact.phoneDisplay,
    contactMobile: siteConfig.contact.mobile,
    contactWhatsApp: siteConfig.contact.whatsapp,
    contactEmail: siteConfig.contact.recipientEmail,
    phoneCasablanca: siteConfig.contact.phoneCasablanca,
    hours: siteConfig.hours,
    heroHeadline: "Matériel, Consommables & Équipements de",
    heroHighlight: "Laboratoire",
    heroSubheadline:
      "Distribution d'instruments scientifiques de haute précision, balances d'analyse, verrerie technique, réactifs et consommables. Devis officiel sous 24h ouvrées et livraison partout au Maroc.",
    statReferences: "2 500+",
    statDelivery: "24 / 48h",
    aboutTitle: "L'excellence analytique et logistique au service des",
    aboutHighlight: "laboratoires",
    aboutIntro:
      "Acteur de référence au Maroc en équipements scientifiques, métrologie de précision et réactifs analytiques, ROBOLAB accompagne les laboratoires industriels, pharmaceutiques et de recherche avec rigueur.",
    aboutMissionTitle: "Des standards internationaux pour la fiabilité de vos analyses",
    aboutMissionText:
      "Face aux exigences strictes des référentiels internationaux (ISO 17025, BPF, HACCP, ONSSA) dans l'agroalimentaire, la pharmacie, les mines et la chimie, ROBOLAB garantit à chaque laboratoire des instruments certifiés, pérennes et immédiatement opérationnels.",
    aboutStatClients: "450+",
    aboutStatBrands: "85+",
    addressSiege:
      siteConfig.siegeAddress ||
      "RES AL FATH 217 BD BRAHIM ROUDANI PROLONGE, 1er Etage N°3 - Casablanca",
    addressCasablanca:
      siteConfig.branches[0]?.address ||
      "86 LT RIAD BERNOUSSI 2 ETG MG RIAD BERNOUSSI N 5, Casablanca 20390",
    footerAbout:
      "Votre partenaire au Maroc en équipements de laboratoire, métrologie de précision, verrerie certifiée et réactifs analytiques.",
    footerCopyright: "© 2026 ROBOLAB TECHNOLOGY SARL. Tous droits réservés.",
  };
}

export function pickSafeSiteSettings(raw: Record<string, unknown>): Partial<SiteSettings> {
  const safe: Partial<SiteSettings> = {};
  for (const key of ALLOWED_SITE_SETTINGS_KEYS) {
    if (typeof raw[key] === "string") {
      safe[key] = raw[key] as string;
    }
  }
  return safe;
}

export async function getStoredSiteSettings(): Promise<SiteSettings> {
  const defaults = getDefaultSiteSettings();

  if (isNeonConfigured()) {
    const existing = await getKv<Partial<SiteSettings>>(NEON_SETTINGS_KEY);
    if (existing) {
      return { ...defaults, ...pickSafeSiteSettings(existing as Record<string, unknown>) };
    }
    const localRaw = readLocalJson<Record<string, unknown>>(CONTENT_FILE, {});
    const merged = { ...defaults, ...pickSafeSiteSettings(localRaw) };
    await setKv(NEON_SETTINGS_KEY, merged);
    return merged;
  }

  ensureDirectoryExists();
  if (fs.existsSync(CONTENT_FILE)) {
    const raw = readLocalJson<Record<string, unknown>>(CONTENT_FILE, {});
    return { ...defaults, ...pickSafeSiteSettings(raw) };
  }
  try {
    writeJsonAtomic(CONTENT_FILE, defaults);
  } catch (err) {
    console.error("Erreur initialisation site-content.json :", err);
  }
  return defaults;
}

export async function saveStoredSiteSettings(
  settings: Partial<SiteSettings>
): Promise<SiteSettings> {
  const safePatch = pickSafeSiteSettings(settings as Record<string, unknown>);
  const current = await getStoredSiteSettings();
  const updated: SiteSettings = { ...current, ...safePatch };

  if (isNeonConfigured()) {
    await setKv(NEON_SETTINGS_KEY, updated);
    return updated;
  }

  try {
    // Preserve any CMS fields in local site-content.json while stripping adminPassword
    const existingRaw = readLocalJson<Record<string, unknown>>(CONTENT_FILE, {});
    delete existingRaw.adminPassword;
    writeJsonAtomic(CONTENT_FILE, { ...existingRaw, ...updated });
  } catch (error) {
    console.error("Erreur sauvegarde site-content.json :", error);
  }
  return updated;
}

// ============================================================
// QUOTES & CONTACTS
// ============================================================

export interface StoredQuote {
  id: string;
  quoteReference: string;
  fullName: string;
  company: string;
  clientIce?: string;
  paymentMethod?: string;
  phone: string;
  email: string;
  city: string;
  sector: string;
  notes: string;
  items: unknown[];
  attachmentUrl?: string;
  attachmentName?: string;
  totalItems: number;
  status: string;
  createdAt: string;
  recipientEmail: string;
}

export interface StoredContact {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  city: string;
  subject: string;
  message: string;
  status?: string;
  createdAt: string;
  recipientEmail: string;
}

export async function getStoredQuotes(): Promise<StoredQuote[]> {
  if (isNeonConfigured()) {
    await ensureNeonSchema();
    const sql = getNeonSql();
    const rows = await sql`
      SELECT data FROM quotes ORDER BY created_at DESC
    `;
    return rows
      .map((r) => r.data as StoredQuote)
      .filter((q) => !String(q?.id || "").startsWith("CT-"));
  }
  return readLocalJson<StoredQuote[]>(QUOTES_FILE, []).filter(
    (q) => !String(q?.id || "").startsWith("CT-")
  );
}

export async function saveStoredQuote(quote: StoredQuote): Promise<void> {
  if (isNeonConfigured()) {
    await ensureNeonSchema();
    const sql = getNeonSql();
    await sql`
      INSERT INTO quotes (id, quote_reference, status, data, created_at)
      VALUES (
        ${quote.id},
        ${quote.quoteReference},
        ${quote.status},
        ${JSON.stringify(quote)}::jsonb,
        ${quote.createdAt}::timestamptz
      )
      ON CONFLICT (id) DO UPDATE SET status = EXCLUDED.status, data = EXCLUDED.data
    `;
    return;
  }

  const quotes = readLocalJson<StoredQuote[]>(QUOTES_FILE, []);
  quotes.unshift(quote);
  writeJsonAtomic(QUOTES_FILE, quotes);
}

export async function updateStoredQuoteStatus(
  id: string,
  status: string
): Promise<StoredQuote | null> {
  return updateStoredQuote(id, { status });
}

export async function updateStoredQuote(
  id: string,
  patch: {
    status?: string;
    items?: unknown[];
    clientIce?: string;
    paymentMethod?: string;
  }
): Promise<StoredQuote | null> {
  if (isNeonConfigured()) {
    await ensureNeonSchema();
    const sql = getNeonSql();

    if (!id.startsWith("CT-")) {
      const rows = await sql`
        SELECT id, data FROM quotes WHERE id = ${id} OR quote_reference = ${id} LIMIT 1
      `;
      if (rows.length > 0) {
        const current = rows[0].data as StoredQuote;
        const nextStatus = patch.status !== undefined ? patch.status : current.status;
        const updated: StoredQuote = {
          ...current,
          status: nextStatus,
          ...(patch.items !== undefined ? { items: patch.items } : {}),
          ...(patch.clientIce !== undefined ? { clientIce: patch.clientIce } : {}),
          ...(patch.paymentMethod !== undefined
            ? { paymentMethod: patch.paymentMethod }
            : {}),
        };
        await sql`
          UPDATE quotes
          SET status = ${nextStatus}, data = ${JSON.stringify(updated)}::jsonb
          WHERE id = ${rows[0].id as string}
        `;
        return updated;
      }
    }

    // Contact record status update (CT-*)
    const contactRows = await sql`
      SELECT id, data FROM contacts WHERE id = ${id} LIMIT 1
    `;
    if (contactRows.length === 0) return null;
    const currentContact = contactRows[0].data as StoredContact;
    const nextContactStatus =
      patch.status !== undefined
        ? patch.status
        : currentContact.status || "Nouveau";
    const updatedContact: StoredContact = {
      ...currentContact,
      status: nextContactStatus,
    };
    await sql`
      UPDATE contacts
      SET data = ${JSON.stringify(updatedContact)}::jsonb
      WHERE id = ${contactRows[0].id as string}
    `;
    // Clean up any legacy mirrored row in quotes table
    await sql`DELETE FROM quotes WHERE id = ${id}`;

    return {
      id: updatedContact.id,
      quoteReference: updatedContact.id,
      fullName: updatedContact.name,
      company: updatedContact.company || "Particulier",
      phone: updatedContact.phone,
      email: updatedContact.email,
      city: updatedContact.city,
      sector: updatedContact.subject,
      notes: updatedContact.message,
      items: [],
      totalItems: 0,
      status: nextContactStatus,
      createdAt: updatedContact.createdAt,
      recipientEmail: updatedContact.recipientEmail,
    };
  }

  if (!id.startsWith("CT-")) {
    const quotes = readLocalJson<StoredQuote[]>(QUOTES_FILE, []);
    const idx = quotes.findIndex((q) => q.id === id || q.quoteReference === id);
    if (idx !== -1) {
      const current = quotes[idx];
      quotes[idx] = {
        ...current,
        ...(patch.status !== undefined ? { status: patch.status } : {}),
        ...(patch.items !== undefined ? { items: patch.items } : {}),
        ...(patch.clientIce !== undefined ? { clientIce: patch.clientIce } : {}),
        ...(patch.paymentMethod !== undefined
          ? { paymentMethod: patch.paymentMethod }
          : {}),
      };
      writeJsonAtomic(QUOTES_FILE, quotes);
      return quotes[idx];
    }
  }

  const contacts = readLocalJson<StoredContact[]>(CONTACTS_FILE, []);
  const cIdx = contacts.findIndex((c) => c.id === id);
  if (cIdx === -1) return null;
  const nextStatus =
    patch.status !== undefined
      ? patch.status
      : contacts[cIdx].status || "Nouveau";
  contacts[cIdx] = { ...contacts[cIdx], status: nextStatus };
  writeJsonAtomic(CONTACTS_FILE, contacts);
  return {
    id: contacts[cIdx].id,
    quoteReference: contacts[cIdx].id,
    fullName: contacts[cIdx].name,
    company: contacts[cIdx].company || "Particulier",
    phone: contacts[cIdx].phone,
    email: contacts[cIdx].email,
    city: contacts[cIdx].city,
    sector: contacts[cIdx].subject,
    notes: contacts[cIdx].message,
    items: [],
    totalItems: 0,
    status: nextStatus,
    createdAt: contacts[cIdx].createdAt,
    recipientEmail: contacts[cIdx].recipientEmail,
  };
}

export async function getStoredContacts(): Promise<StoredContact[]> {
  if (isNeonConfigured()) {
    await ensureNeonSchema();
    const sql = getNeonSql();
    const rows = await sql`
      SELECT data FROM contacts ORDER BY created_at DESC
    `;
    return rows.map((r) => {
      const c = r.data as StoredContact;
      return { ...c, status: c.status || "Nouveau" };
    });
  }
  return readLocalJson<StoredContact[]>(CONTACTS_FILE, []).map((c) => ({
    ...c,
    status: c.status || "Nouveau",
  }));
}

export async function saveStoredContact(contact: StoredContact): Promise<void> {
  const normalized: StoredContact = {
    ...contact,
    status: contact.status || "Nouveau",
  };
  if (isNeonConfigured()) {
    await ensureNeonSchema();
    const sql = getNeonSql();
    await sql`
      INSERT INTO contacts (id, data, created_at)
      VALUES (${normalized.id}, ${JSON.stringify(normalized)}::jsonb, ${normalized.createdAt}::timestamptz)
      ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data
    `;
  } else {
    const list = readLocalJson<StoredContact[]>(CONTACTS_FILE, []);
    list.unshift(normalized);
    writeJsonAtomic(CONTACTS_FILE, list);
  }
}

export async function deleteStoredRequest(id: string): Promise<void> {
  if (isNeonConfigured()) {
    await ensureNeonSchema();
    const sql = getNeonSql();
    await sql`DELETE FROM quotes WHERE id = ${id} OR quote_reference = ${id}`;
    await sql`DELETE FROM contacts WHERE id = ${id}`;
    return;
  }

  const quotes = readLocalJson<StoredQuote[]>(QUOTES_FILE, []);
  writeJsonAtomic(
    QUOTES_FILE,
    quotes.filter((q) => q.id !== id && q.quoteReference !== id)
  );
  const contacts = readLocalJson<StoredContact[]>(CONTACTS_FILE, []);
  writeJsonAtomic(
    CONTACTS_FILE,
    contacts.filter((c) => c.id !== id)
  );
}
