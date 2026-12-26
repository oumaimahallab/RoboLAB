import { NextResponse } from "next/server";
import { isAuthenticatedAdmin } from "@/lib/authServer";
import {
  getStoredProducts,
  getStoredCategories,
  getStoredSiteSettings,
  getStoredQuotes,
  getStoredContacts,
} from "@/lib/dataStore";
import { getStoredBrands } from "@/lib/brandsStore";
import { getStoredRubriques } from "@/lib/rubriquesStore";
import { getDraftCmsContent, getPublishedCmsContent } from "@/lib/cmsStore";
import { isNeonConfigured } from "@/lib/db";

export async function GET() {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json(
      { success: false, error: "Non autorisé" },
      { status: 401 }
    );
  }

  const [
    products,
    categories,
    brands,
    rubriques,
    quotes,
    contacts,
    siteSettings,
    cmsPublished,
    cmsDraft,
  ] = await Promise.all([
    getStoredProducts(),
    getStoredCategories(),
    getStoredBrands(),
    getStoredRubriques(),
    getStoredQuotes(),
    getStoredContacts(),
    getStoredSiteSettings(),
    getPublishedCmsContent(),
    getDraftCmsContent(),
  ]);

  const backup = {
    exportedAt: new Date().toISOString(),
    app: "ROBOLAB TECHNOLOGY",
    storage: isNeonConfigured() ? "neon-postgres" : "local-json",
    data: {
      products,
      categories,
      brands,
      rubriques,
      quotes,
      contacts,
      siteSettings,
      cmsPublished,
      cmsDraft,
    },
  };

  const dateTag = new Date().toISOString().slice(0, 10);
  return new NextResponse(JSON.stringify(backup, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="robolab-backup-${dateTag}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
