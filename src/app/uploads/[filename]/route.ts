import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { getMediaUpload, isNeonConfigured } from "@/lib/db";

const MIME_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
};

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await params;
    // Prevent directory traversal
    const safeName = path.basename(filename);
    const filePath = path.join(process.cwd(), "public", "uploads", safeName);

    // 1. Check local public/uploads first (committed static uploads & local dev cache)
    if (fs.existsSync(filePath)) {
      const ext = path.extname(safeName).toLowerCase();
      const contentType = MIME_TYPES[ext] || "application/octet-stream";
      const fileBuffer = fs.readFileSync(filePath);

      return new NextResponse(new Uint8Array(fileBuffer), {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "X-Content-Type-Options": "nosniff",
          "Content-Security-Policy": "default-src 'none'; sandbox",
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }

    // 2. Fall back to Neon PostgreSQL media_uploads table (works across Vercel & localhost)
    if (isNeonConfigured()) {
      const stored = await getMediaUpload(safeName);
      if (stored) {
        return new NextResponse(new Uint8Array(stored.buffer), {
          status: 200,
          headers: {
            "Content-Type": stored.contentType,
            "X-Content-Type-Options": "nosniff",
            "Content-Security-Policy": "default-src 'none'; sandbox",
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      }
    }

    return new NextResponse("Fichier non trouvé", { status: 404 });
  } catch (error) {
    console.error("Erreur service image upload:", error);
    return new NextResponse("Erreur serveur", { status: 500 });
  }
}
