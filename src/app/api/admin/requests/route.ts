import { NextResponse } from "next/server";
import { isAuthenticatedAdmin } from "@/lib/authServer";
import {
  getStoredQuotes,
  getStoredContacts,
  updateStoredQuoteStatus,
  deleteStoredRequest,
} from "@/lib/dataStore";

export async function GET() {
  try {
    if (!(await isAuthenticatedAdmin())) {
      return NextResponse.json(
        { success: false, error: "Non autorisé" },
        { status: 401 }
      );
    }

    const [quotes, contacts] = await Promise.all([
      getStoredQuotes(),
      getStoredContacts(),
    ]);

    return NextResponse.json({
      success: true,
      quotes,
      contacts,
    });
  } catch (error) {
    console.error("Erreur GET /api/admin/requests:", error);
    return NextResponse.json(
      { success: false, error: "Erreur lecture des demandes" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    if (!(await isAuthenticatedAdmin())) {
      return NextResponse.json(
        { success: false, error: "Non autorisé" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const id = typeof body?.id === "string" ? body.id.trim() : "";
    const status = typeof body?.status === "string" ? body.status.trim() : "";

    if (!id || !status) {
      return NextResponse.json(
        { success: false, error: "ID et status requis" },
        { status: 400 }
      );
    }

    const updated = await updateStoredQuoteStatus(id, status);
    if (updated) {
      return NextResponse.json({ success: true, item: updated });
    }

    return NextResponse.json(
      { success: false, error: "Demande non trouvée" },
      { status: 404 }
    );
  } catch (error) {
    console.error("Erreur PATCH /api/admin/requests:", error);
    return NextResponse.json(
      { success: false, error: "Erreur mise à jour statut" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    if (!(await isAuthenticatedAdmin())) {
      return NextResponse.json(
        { success: false, error: "Non autorisé" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "ID manquant" },
        { status: 400 }
      );
    }

    await deleteStoredRequest(id);
    return NextResponse.json({ success: true, id });
  } catch (error) {
    console.error("Erreur DELETE /api/admin/requests:", error);
    return NextResponse.json(
      { success: false, error: "Erreur suppression demande" },
      { status: 500 }
    );
  }
}
