import { NextResponse } from "next/server";
import {
  isAuthenticatedAdmin,
  validateAdminPassword,
  updateAdminPassword,
  hasCustomAdminPassword,
} from "@/lib/authServer";

export async function GET() {
  try {
    if (!(await isAuthenticatedAdmin())) {
      return NextResponse.json(
        { success: false, error: "Non autorisé" },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      hasCustomPassword: await hasCustomAdminPassword(),
    });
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
        { success: false, error: "Non autorisé" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const currentPassword =
      typeof body?.currentPassword === "string" ? body.currentPassword : "";
    const newPassword =
      typeof body?.newPassword === "string" ? body.newPassword : "";

    if (!(await validateAdminPassword(currentPassword))) {
      return NextResponse.json(
        { success: false, error: "Le mot de passe actuel est incorrect." },
        { status: 400 }
      );
    }

    if (newPassword.length < 12) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Le nouveau mot de passe doit comporter au moins 12 caractères.",
        },
        { status: 400 }
      );
    }

    await updateAdminPassword(newPassword);

    return NextResponse.json({
      success: true,
      message: "Mot de passe administrateur mis à jour et chiffré avec succès !",
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Erreur modification mot de passe" },
      { status: 500 }
    );
  }
}
