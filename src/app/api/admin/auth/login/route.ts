import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  createAdminSessionToken,
  validateAdminPassword,
} from "@/lib/authServer";
import { getClientIp } from "@/lib/security";

// Brute-force protection: max 6 failed attempts per 15 min per IP
const MAX_ATTEMPTS = 6;
const WINDOW_MS = 15 * 60 * 1000;
const failedAttempts = new Map<string, { count: number; resetAt: number }>();

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const now = Date.now();
    const record = failedAttempts.get(ip);

    if (record && now < record.resetAt && record.count >= MAX_ATTEMPTS) {
      const waitMin = Math.ceil((record.resetAt - now) / 60000);
      return NextResponse.json(
        {
          success: false,
          error: `Trop de tentatives échouées. Réessayez dans ${waitMin} minute(s).`,
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const password = typeof body?.password === "string" ? body.password : "";

    if (!password || !(await validateAdminPassword(password))) {
      if (!record || now >= record.resetAt) {
        failedAttempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
      } else {
        failedAttempts.set(ip, {
          count: record.count + 1,
          resetAt: record.resetAt,
        });
      }
      return NextResponse.json(
        { success: false, error: "Mot de passe administrateur incorrect." },
        { status: 401 }
      );
    }

    // Reset rate limit on successful login
    failedAttempts.delete(ip);

    const token = await createAdminSessionToken();

    const response = NextResponse.json({
      success: true,
      message: "Connexion réussie.",
    });

    // Set secure, HttpOnly cookie for server-side middleware validation
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    return response;
  } catch (error) {
    console.error("Erreur login admin:", error);
    return NextResponse.json(
      { success: false, error: "Erreur serveur lors de la connexion." },
      { status: 500 }
    );
  }
}
