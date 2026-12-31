import { NextResponse } from "next/server";
import { getStoredRubriques } from "@/lib/rubriquesStore";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rubriques = await getStoredRubriques();
    return NextResponse.json(
      {
        success: true,
        total: rubriques.length,
        rubriques,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (error) {
    console.error("API /api/rubriques error:", error);
    return NextResponse.json(
      { success: false, error: "Impossible de charger les rubriques" },
      { status: 500 }
    );
  }
}
