import { NextResponse } from "next/server";
import { getStoredSiteSettings } from "@/lib/dataStore";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = await getStoredSiteSettings();
    return NextResponse.json(
      { success: true, settings },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Erreur lecture contenu public" },
      { status: 500 }
    );
  }
}
