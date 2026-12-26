import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { isAuthenticatedAdmin } from "@/lib/authServer";

const MIME_TYPES: Record<string, string> = {
  ".pdf": "application/pdf",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".xls": "application/vnd.ms-excel",
  ".csv": "text/csv; charset=utf-8",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
};

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json(
      { success: false, error: "Accès refusé. Session administrateur requise." },
      { status: 401 }
    );
  }

  try {
    const { filename } = await params;
    const safeName = path.basename(filename);

    const privatePath = path.join(
      process.cwd(),
      "storage",
      "private",
      "devis",
      safeName
    );
    const legacyPath = path.join(
      process.cwd(),
      "public",
      "uploads",
      "devis",
      safeName
    );

    const resolvedPath = fs.existsSync(privatePath)
      ? privatePath
      : fs.existsSync(legacyPath)
      ? legacyPath
      : null;

    if (!resolvedPath) {
      return new NextResponse("Fichier introuvable", { status: 404 });
    }

    const ext = path.extname(safeName).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    const fileBuffer = fs.readFileSync(resolvedPath);

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${safeName.replace(/"/g, "")}"`,
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("Erreur téléchargement pièce jointe devis:", error);
    return new NextResponse("Erreur serveur", { status: 500 });
  }
}
