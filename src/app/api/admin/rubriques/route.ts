import { NextRequest, NextResponse } from "next/server";
import { isAuthenticatedAdmin } from "@/lib/authServer";
import {
  getStoredRubriques,
  upsertRubrique,
  deleteRubrique,
} from "@/lib/rubriquesStore";

export async function GET() {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
  }
  const rubriques = await getStoredRubriques();
  return NextResponse.json({ success: true, total: rubriques.length, rubriques });
}

export async function POST(req: NextRequest) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const saved = await upsertRubrique(body);
    return NextResponse.json({ success: true, rubrique: saved });
  } catch (error) {
    console.error("Erreur POST /api/admin/rubriques:", error);
    return NextResponse.json(
      { success: false, error: "Impossible d'enregistrer la rubrique" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const saved = await upsertRubrique(body);
    return NextResponse.json({ success: true, rubrique: saved });
  } catch (error) {
    console.error("Erreur PUT /api/admin/rubriques:", error);
    return NextResponse.json(
      { success: false, error: "Impossible de mettre à jour la rubrique" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ success: false, error: "Non autorisé" }, { status: 401 });
  }
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: "ID manquant" }, { status: 400 });
    }
    const ok = await deleteRubrique(id);
    return NextResponse.json({ success: ok });
  } catch (error) {
    console.error("Erreur DELETE /api/admin/rubriques:", error);
    return NextResponse.json(
      { success: false, error: "Impossible de supprimer la rubrique" },
      { status: 500 }
    );
  }
}
