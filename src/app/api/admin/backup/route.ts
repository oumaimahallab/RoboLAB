import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { isAuthenticatedAdmin } from "@/lib/authServer";

export async function GET() {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json(
      { success: false, error: "Non autorisé" },
      { status: 401 }
    );
  }

  const dataDir = path.join(process.cwd(), "data");
  const files = [
    "products.json",
    "brands.json",
    "rubriques.json",
    "quotes.json",
    "contacts.json",
    "settings.json",
    "cms.json",
  ];

  const backup: Record<string, unknown> = {
    exportedAt: new Date().toISOString(),
    app: "ROBOLAB TECHNOLOGY",
    data: {},
  };

  const payload: Record<string, unknown> = {};
  for (const file of files) {
    const fullPath = path.join(dataDir, file);
    if (fs.existsSync(fullPath)) {
      try {
        payload[file] = JSON.parse(fs.readFileSync(fullPath, "utf-8"));
      } catch {
        // Skip malformed file
      }
    }
  }
  backup.data = payload;

  const dateTag = new Date().toISOString().slice(0, 10);
  return new NextResponse(JSON.stringify(backup, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="robolab-backup-${dateTag}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
