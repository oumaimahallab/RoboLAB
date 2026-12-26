import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { isAuthenticatedAdmin } from "@/lib/authServer";
import { verifyFileMagicBytes } from "@/lib/security";

export async function POST(req: Request) {
  try {
    if (!(await isAuthenticatedAdmin())) {
      return NextResponse.json(
        { success: false, error: "Non autorisé. Authentification admin requise." },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "Aucun fichier reçu." },
        { status: 400 }
      );
    }

    const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 Mo
    if (file.size === 0 || file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, error: "Fichier vide ou trop volumineux (maximum 10 Mo)." },
        { status: 400 }
      );
    }

    const allowedExtensions = new Set([
      ".jpg",
      ".jpeg",
      ".png",
      ".webp",
      ".gif",
      ".svg",
      ".pdf",
    ]);
    const rawExt = (path.extname(file.name) || ".jpg").toLowerCase();
    if (!allowedExtensions.has(rawExt)) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Format de fichier non autorisé (PNG, JPG, WebP, GIF, SVG, PDF uniquement).",
        },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    if (!verifyFileMagicBytes(buffer, rawExt)) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Le fichier est invalide ou contient du contenu non autorisé (ex. script dans un SVG).",
        },
        { status: 400 }
      );
    }

    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const extension = rawExt;
    const baseName =
      path
        .basename(file.name, extension)
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, "-")
        .slice(0, 40) || "media";
    const fileName = `${baseName}-${Date.now()}${extension}`;
    const filePath = path.join(uploadsDir, fileName);

    fs.writeFileSync(filePath, buffer);

    const publicUrl = `/uploads/${fileName}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
      fileName,
    });
  } catch (error) {
    console.error("Erreur upload photo:", error);
    return NextResponse.json(
      { success: false, error: "Échec de l'enregistrement de l'image." },
      { status: 500 }
    );
  }
}
