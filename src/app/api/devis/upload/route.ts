import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import {
  checkRateLimit,
  getClientIp,
  verifyFileMagicBytes,
} from "@/lib/security";

const ALLOWED_EXTENSIONS = new Set([
  ".pdf",
  ".xlsx",
  ".xls",
  ".csv",
  ".doc",
  ".docx",
  ".png",
  ".jpg",
  ".jpeg",
]);

const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(req: NextRequest) {
  try {
    // Rate limit: max 10 quote file uploads per 15 minutes per IP
    const ip = getClientIp(req);
    const limit = checkRateLimit(`devis-upload:${ip}`, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: "Trop d'envois de fichiers. Veuillez patienter quelques minutes.",
        },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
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

    if (file.size === 0 || file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, error: "Fichier vide ou trop volumineux (maximum 10 Mo)." },
        { status: 400 }
      );
    }

    const ext = path.extname(file.name || "").toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Format non accepté. Formats autorisés : PDF, Excel, Word, CSV, PNG, JPG.",
        },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    if (!verifyFileMagicBytes(buffer, ext)) {
      return NextResponse.json(
        {
          success: false,
          error: "Le contenu du fichier ne correspond pas au format déclaré.",
        },
        { status: 400 }
      );
    }

    // Store outside public/ so client quote attachments are never publicly downloadable
    const privateUploadsDir = path.join(process.cwd(), "storage", "private", "devis");
    if (!fs.existsSync(privateUploadsDir)) {
      fs.mkdirSync(privateUploadsDir, { recursive: true });
    }

    const safeBase =
      path
        .basename(file.name, ext)
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, "-")
        .slice(0, 40) || "cahier-des-charges";
    const randomSuffix = crypto.randomBytes(6).toString("hex");
    const fileName = `${safeBase}-${Date.now()}-${randomSuffix}${ext}`;
    const filePath = path.join(privateUploadsDir, fileName);

    fs.writeFileSync(filePath, buffer);

    return NextResponse.json({
      success: true,
      url: `/api/admin/devis-files/${fileName}`,
      fileName: file.name,
    });
  } catch (error) {
    console.error("Erreur upload devis:", error);
    return NextResponse.json(
      { success: false, error: "Impossible d'enregistrer le fichier." },
      { status: 500 }
    );
  }
}
