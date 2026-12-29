import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import {
  isAuthenticatedAdmin,
  getAdminSecurityStatus,
  beginAdmin2FASetup,
  confirmAdmin2FASetup,
  disableAdmin2FA,
} from "@/lib/authServer";
import { getRecentSecurityLogs } from "@/lib/adminSecurity";

export async function GET() {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json(
      { success: false, error: "Non autorisé." },
      { status: 401 }
    );
  }

  try {
    const [status, logs] = await Promise.all([
      getAdminSecurityStatus(),
      getRecentSecurityLogs(),
    ]);
    return NextResponse.json({
      success: true,
      status,
      logs,
    });
  } catch (error) {
    console.error("Erreur GET /api/admin/auth/2fa:", error);
    return NextResponse.json(
      { success: false, error: "Erreur serveur." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json(
      { success: false, error: "Non autorisé." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const action = typeof body?.action === "string" ? body.action : "";

    if (action === "setup") {
      const { secret, otpAuthUri } = await beginAdmin2FASetup();
      const qrDataUrl = await QRCode.toDataURL(otpAuthUri, {
        width: 220,
        margin: 2,
        color: {
          dark: "#0B1220",
          light: "#FFFFFF",
        },
      });
      return NextResponse.json({
        success: true,
        secret,
        qrDataUrl,
      });
    }

    if (action === "confirm") {
      const code = typeof body?.code === "string" ? body.code : "";
      const result = await confirmAdmin2FASetup(code);
      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error },
          { status: 400 }
        );
      }
      return NextResponse.json({
        success: true,
        backupCodes: result.backupCodes,
      });
    }

    if (action === "disable") {
      const currentPassword =
        typeof body?.currentPassword === "string" ? body.currentPassword : "";
      const result = await disableAdmin2FA(currentPassword);
      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error },
          { status: 400 }
        );
      }
      return NextResponse.json({ success: true });
    }

    return NextResponse.json(
      { success: false, error: "Action invalide." },
      { status: 400 }
    );
  } catch (error) {
    console.error("Erreur POST /api/admin/auth/2fa:", error);
    return NextResponse.json(
      { success: false, error: "Erreur serveur lors de la configuration 2FA." },
      { status: 500 }
    );
  }
}
