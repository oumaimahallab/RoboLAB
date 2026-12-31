import { NextRequest, NextResponse } from "next/server";
import {
  getPublishedCmsContent,
  getDraftCmsContent,
  saveDraftCmsContent
} from "@/lib/cmsStore";
import { isAuthenticatedAdmin } from "@/lib/authServer";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const mode = searchParams.get("mode") || "published";

    if (mode === "draft") {
      const isAuth = await isAuthenticatedAdmin();
      if (isAuth) {
        return NextResponse.json({
          success: true,
          content: await getDraftCmsContent(),
          isDraft: true
        });
      }
    }

    // Default: serve published version to public visitors with short edge cache
    return NextResponse.json(
      {
        success: true,
        content: await getPublishedCmsContent(),
        isDraft: false,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (error) {
    console.error("Erreur API CMS GET :", error);
    return NextResponse.json(
      { success: false, error: "Erreur lecture CMS" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!(await isAuthenticatedAdmin())) {
      return NextResponse.json(
        { success: false, error: "Non autorisé. Session administrateur requise." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const updated = await saveDraftCmsContent(body);

    return NextResponse.json({
      success: true,
      message: "Brouillon enregistré avec succès.",
      content: updated
    });
  } catch (error) {
    console.error("Erreur API CMS POST :", error);
    return NextResponse.json(
      { success: false, error: "Erreur enregistrement brouillon" },
      { status: 500 }
    );
  }
}
