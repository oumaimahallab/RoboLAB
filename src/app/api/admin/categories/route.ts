import { NextRequest, NextResponse } from "next/server";
import { isAuthenticatedAdmin } from "@/lib/authServer";
import {
  getStoredCategories,
  addStoredCategory,
  deleteStoredCategory,
} from "@/lib/dataStore";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json(
      { success: false, error: "Non autorisé" },
      { status: 401 }
    );
  }
  try {
    const categories = await getStoredCategories();
    return NextResponse.json({ success: true, categories });
  } catch (error) {
    console.error("Erreur GET /api/admin/categories:", error);
    return NextResponse.json(
      { success: false, error: "Erreur lecture familles" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json(
      { success: false, error: "Non autorisé" },
      { status: 401 }
    );
  }
  try {
    const body = await req.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const description =
      typeof body?.description === "string" ? body.description.trim() : "";

    if (name.length < 2 || name.length > 80) {
      return NextResponse.json(
        {
          success: false,
          error: "Le nom de la famille doit comporter entre 2 et 80 caractères.",
        },
        { status: 400 }
      );
    }

    const category = await addStoredCategory({ name, description });
    const categories = await getStoredCategories();
    return NextResponse.json({ success: true, category, categories });
  } catch (error) {
    console.error("Erreur POST /api/admin/categories:", error);
    return NextResponse.json(
      { success: false, error: "Impossible d'ajouter la famille." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json(
      { success: false, error: "Non autorisé" },
      { status: 401 }
    );
  }
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Identifiant de famille manquant." },
        { status: 400 }
      );
    }
    const ok = await deleteStoredCategory(id);
    const categories = await getStoredCategories();
    return NextResponse.json({ success: ok, categories });
  } catch (error) {
    console.error("Erreur DELETE /api/admin/categories:", error);
    return NextResponse.json(
      { success: false, error: "Impossible de supprimer la famille." },
      { status: 500 }
    );
  }
}
