import { NextRequest, NextResponse } from "next/server";
import { isAuthenticatedAdmin } from "@/lib/authServer";
import {
  getStoredBrands,
  addBrand,
  updateBrand,
  deleteBrand,
} from "@/lib/brandsStore";

export async function GET() {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json(
      { success: false, error: "Non autorisé" },
      { status: 401 }
    );
  }
  const brands = await getStoredBrands();
  return NextResponse.json({ success: true, total: brands.length, brands });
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
    const name = String(body?.name || "").trim();
    const src = String(body?.src || "").trim();

    if (!name || !src) {
      return NextResponse.json(
        { success: false, error: "Le nom et le logo du fabricant sont obligatoires." },
        { status: 400 }
      );
    }

    const brand = await addBrand({ name, src });
    return NextResponse.json({ success: true, brand });
  } catch (error) {
    console.error("Erreur POST /api/admin/brands:", error);
    return NextResponse.json(
      { success: false, error: "Impossible d'ajouter le fabricant." },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json(
      { success: false, error: "Non autorisé" },
      { status: 401 }
    );
  }
  try {
    const body = await req.json();
    const id = String(body?.id || "").trim();
    const name = String(body?.name || "").trim();
    const src = String(body?.src || "").trim();

    if (!id || !name || !src) {
      return NextResponse.json(
        { success: false, error: "Identifiant, nom et logo obligatoires." },
        { status: 400 }
      );
    }

    const brand = await updateBrand(id, { name, src });
    if (!brand) {
      return NextResponse.json(
        { success: false, error: "Fabricant introuvable." },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, brand });
  } catch (error) {
    console.error("Erreur PUT /api/admin/brands:", error);
    return NextResponse.json(
      { success: false, error: "Impossible de modifier le fabricant." },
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
        { success: false, error: "Identifiant manquant." },
        { status: 400 }
      );
    }
    const ok = await deleteBrand(id);
    return NextResponse.json({ success: ok });
  } catch (error) {
    console.error("Erreur DELETE /api/admin/brands:", error);
    return NextResponse.json(
      { success: false, error: "Impossible de supprimer le fabricant." },
      { status: 500 }
    );
  }
}
