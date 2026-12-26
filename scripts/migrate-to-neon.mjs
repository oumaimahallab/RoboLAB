#!/usr/bin/env node
/**
 * Migrates local JSON files in ./data/ into Neon PostgreSQL.
 * Usage:
 *   1. Put DATABASE_URL="postgresql://..." in .env.local (or export it)
 *   2. Run: npm run db:migrate
 */
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { neon } from "@neondatabase/serverless";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf-8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function readJson(fileName, fallback) {
  const full = path.join(process.cwd(), "data", fileName);
  if (!fs.existsSync(full)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(full, "utf-8"));
  } catch (err) {
    console.warn(`⚠️ Impossible de parser data/${fileName}:`, err.message);
    return fallback;
  }
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

async function main() {
  loadEnvLocal();

  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    console.error("❌ DATABASE_URL est manquant. Ajoutez votre URL Neon dans .env.local.");
    process.exit(1);
  }

  const sql = neon(databaseUrl);
  console.log("🔌 Connexion à Neon PostgreSQL...");

  // 1. Create schema
  await sql`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      sort_order INT NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      sort_order INT NOT NULL DEFAULT 0
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS brands (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      src TEXT NOT NULL,
      sort_order INT NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS rubriques (
      id TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS quotes (
      id TEXT PRIMARY KEY,
      quote_reference TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Nouveau',
      data JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS contacts (
      id TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS site_kv (
      key TEXT PRIMARY KEY,
      value JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS idx_quotes_created_at ON quotes (created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_contacts_created_at ON contacts (created_at DESC)`;
  console.log("✅ Schéma Neon prêt.");

  // 2. Migrate products
  const products = readJson("products.json", []);
  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    if (!p?.id) continue;
    await sql`
      INSERT INTO products (id, data, sort_order, updated_at)
      VALUES (${p.id}, ${JSON.stringify(p)}::jsonb, ${i}, NOW())
      ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, sort_order = EXCLUDED.sort_order, updated_at = NOW()
    `;
  }
  console.log(`✅ Produits migrés : ${products.length}`);

  // 3. Migrate categories
  const categories = readJson("categories.json", []);
  for (let i = 0; i < categories.length; i++) {
    const c = categories[i];
    if (!c?.id) continue;
    await sql`
      INSERT INTO categories (id, data, sort_order)
      VALUES (${c.id}, ${JSON.stringify(c)}::jsonb, ${i})
      ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, sort_order = EXCLUDED.sort_order
    `;
  }
  console.log(`✅ Catégories migrées : ${categories.length}`);

  // 4. Migrate brands
  const brands = readJson("brands.json", []);
  for (let i = 0; i < brands.length; i++) {
    const b = brands[i];
    if (!b?.id) continue;
    await sql`
      INSERT INTO brands (id, name, src, sort_order)
      VALUES (${b.id}, ${b.name || ""}, ${b.src || ""}, ${i})
      ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, src = EXCLUDED.src, sort_order = EXCLUDED.sort_order
    `;
  }
  console.log(`✅ Marques migrées : ${brands.length}`);

  // 5. Migrate rubriques
  const rubriques = readJson("rubriques.json", []);
  for (const r of rubriques) {
    if (!r?.id) continue;
    await sql`
      INSERT INTO rubriques (id, data, updated_at)
      VALUES (${r.id}, ${JSON.stringify(r)}::jsonb, NOW())
      ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
    `;
  }
  console.log(`✅ Rubriques migrées : ${rubriques.length}`);

  // 6. Migrate quotes
  const quotes = readJson("quotes.json", []);
  for (const q of quotes) {
    const id = q?.id || q?.quoteReference;
    if (!id) continue;
    const createdAt = q.createdAt || new Date().toISOString();
    await sql`
      INSERT INTO quotes (id, quote_reference, status, data, created_at)
      VALUES (${id}, ${q.quoteReference || id}, ${q.status || "Nouveau"}, ${JSON.stringify(q)}::jsonb, ${createdAt}::timestamptz)
      ON CONFLICT (id) DO UPDATE SET status = EXCLUDED.status, data = EXCLUDED.data
    `;
  }
  console.log(`✅ Devis migrés : ${quotes.length}`);

  // 7. Migrate contacts
  const contacts = readJson("contacts.json", []);
  for (const c of contacts) {
    if (!c?.id) continue;
    const createdAt = c.createdAt || new Date().toISOString();
    await sql`
      INSERT INTO contacts (id, data, created_at)
      VALUES (${c.id}, ${JSON.stringify(c)}::jsonb, ${createdAt}::timestamptz)
      ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data
    `;
  }
  console.log(`✅ Contacts migrés : ${contacts.length}`);

  // 8. Migrate CMS & Settings (stripping any plaintext adminPassword)
  const siteContent = readJson("site-content.json", null);
  const siteDraft = readJson("site-content-draft.json", null);
  const publishHistory = readJson("publish-history.json", []);
  let legacyPassword = null;

  if (siteContent && typeof siteContent === "object") {
    if (typeof siteContent.adminPassword === "string" && siteContent.adminPassword.length > 0) {
      legacyPassword = siteContent.adminPassword;
    }
    const clean = { ...siteContent };
    delete clean.adminPassword;
    await sql`
      INSERT INTO site_kv (key, value, updated_at)
      VALUES ('cms_published', ${JSON.stringify(clean)}::jsonb, NOW())
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
    `;
    await sql`
      INSERT INTO site_kv (key, value, updated_at)
      VALUES ('site_settings', ${JSON.stringify(clean)}::jsonb, NOW())
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
    `;
  }

  if (siteDraft && typeof siteDraft === "object") {
    const cleanDraft = { ...siteDraft };
    delete cleanDraft.adminPassword;
    await sql`
      INSERT INTO site_kv (key, value, updated_at)
      VALUES ('cms_draft', ${JSON.stringify(cleanDraft)}::jsonb, NOW())
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
    `;
  }

  if (Array.isArray(publishHistory) && publishHistory.length > 0) {
    await sql`
      INSERT INTO site_kv (key, value, updated_at)
      VALUES ('cms_publish_history', ${JSON.stringify(publishHistory)}::jsonb, NOW())
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
    `;
  }

  // 9. Seed hashed admin password into Neon if not already set
  const existingAuth = await sql`SELECT value FROM site_kv WHERE key = 'admin_auth' LIMIT 1`;
  if (existingAuth.length === 0) {
    const localAuth = readJson("admin-auth.json", null);
    const authRecord = localAuth?.passwordHash
      ? localAuth
      : {
          passwordHash: hashPassword(
            process.env.ADMIN_INITIAL_PASSWORD?.trim() || legacyPassword || "robolab2026"
          ),
          isDefault: !process.env.ADMIN_INITIAL_PASSWORD?.trim(),
          updatedAt: new Date().toISOString(),
        };
    await sql`
      INSERT INTO site_kv (key, value, updated_at)
      VALUES ('admin_auth', ${JSON.stringify(authRecord)}::jsonb, NOW())
      ON CONFLICT (key) DO NOTHING
    `;
    console.log("🔐 Mot de passe administrateur haché (scrypt) initialisé dans Neon.");
  }

  console.log("🎉 Migration vers Neon PostgreSQL terminée avec succès !");
}

main().catch((err) => {
  console.error("❌ Erreur migration Neon :", err);
  process.exit(1);
});
