import { NextResponse } from "next/server";
import { getStoredSiteSettings } from "@/lib/dataStore";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = await getStoredSiteSettings();
    return NextResponse.json(
      { success: true, settings },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Erreur lecture contenu public" },
      { status: 500 }
    );
  }
}
