import { NextResponse } from "next/server";
import {
  getStoredSiteSettings,
  pickSafeSiteSettings,
  saveStoredSiteSettings,
} from "@/lib/dataStore";
import { isAuthenticatedAdmin } from "@/lib/authServer";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    if (!(await isAuthenticatedAdmin())) {
      return NextResponse.json(
        { success: false, error: "Non autorisé. Authentification admin requise." },
        { status: 401 }
      );
    }

    const settings = await getStoredSiteSettings();
    return NextResponse.json(
      { success: true, settings },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Erreur lecture paramètres" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    if (!(await isAuthenticatedAdmin())) {
      return NextResponse.json(
        { success: false, error: "Non autorisé. Authentification admin requise." },
        { status: 401 }
      );
    }

    const body = (await req.json()) as Record<string, unknown>;
    // Explicit whitelist prevents mass-assignment (e.g. injecting adminPassword)
    const safePatch = pickSafeSiteSettings(body);
    const updated = await saveStoredSiteSettings(safePatch);

    return NextResponse.json({ success: true, settings: updated });
  } catch {
    return NextResponse.json(
      { success: false, error: "Erreur enregistrement paramètres" },
      { status: 500 }
    );
  }
}
