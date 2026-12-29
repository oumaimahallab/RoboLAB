import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  createAdminSessionToken,
  validateAdminPassword,
  isAdmin2FAEnabled,
  verifyAdmin2FACode,
} from "@/lib/authServer";
import {
  GATE_COOKIE_NAME,
  getAdminAccessKey,
  verifyAdminGateToken,
} from "@/lib/authCrypto";
import {
  checkLoginRateLimit,
  recordFailedLoginAttempt,
  resetLoginRateLimit,
  delayAntiBruteForce,
} from "@/lib/adminSecurity";
import { getClientIp } from "@/lib/security";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);

    // 1. Enforce secret access gate if ADMIN_ACCESS_KEY is configured
    const accessKey = getAdminAccessKey();
    if (accessKey) {
      const gateCookie = req.cookies.get(GATE_COOKIE_NAME)?.value;
      const hasValidGate = await verifyAdminGateToken(gateCookie);
      if (!hasValidGate) {
        await delayAntiBruteForce(500);
        return NextResponse.json(
          { success: false, error: "Ressource introuvable." },
          { status: 404 }
        );
      }
    }

    // 2. Persistent brute-force protection (Neon PostgreSQL)
    const rateStatus = await checkLoginRateLimit(ip);
    if (rateStatus.blocked) {
      return NextResponse.json(
        {
          success: false,
          error: `Trop de tentatives échouées. Réessayez dans ${rateStatus.waitMinutes} minute(s).`,
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const password = typeof body?.password === "string" ? body.password : "";
    const totpCode = typeof body?.totpCode === "string" ? body.totpCode.trim() : "";

    // 3. Validate password
    if (!password || !(await validateAdminPassword(password))) {
      await delayAntiBruteForce(750);
      const result = await recordFailedLoginAttempt(ip, "Mot de passe incorrect");
      if (result.blocked) {
        return NextResponse.json(
          {
            success: false,
            error: `Trop de tentatives échouées. Accès bloqué pendant ${result.waitMinutes} minute(s).`,
          },
          { status: 429 }
        );
      }
      return NextResponse.json(
        {
          success: false,
          error: `Mot de passe administrateur incorrect (${result.attemptsRemaining} tentative(s) restante(s)).`,
        },
        { status: 401 }
      );
    }

    // 4. Two-Factor Authentication (TOTP / Backup Code) when enabled
    const has2FA = await isAdmin2FAEnabled();
    if (has2FA) {
      if (!totpCode) {
        return NextResponse.json({
          success: false,
          requires2FA: true,
          message: "Veuillez saisir votre code Google Authenticator (6 chiffres).",
        });
      }

      const verification = await verifyAdmin2FACode(totpCode);
      if (!verification.valid) {
        await delayAntiBruteForce(750);
        const result = await recordFailedLoginAttempt(ip, "Code 2FA invalide");
        if (result.blocked) {
          return NextResponse.json(
            {
              success: false,
              error: `Trop de tentatives échouées. Accès bloqué pendant ${result.waitMinutes} minute(s).`,
            },
            { status: 429 }
          );
        }
        return NextResponse.json(
          {
            success: false,
            requires2FA: true,
            error: `Code 2FA ou code de secours invalide (${result.attemptsRemaining} tentative(s) restante(s)).`,
          },
          { status: 401 }
        );
      }
    }

    // 5. Success: reset rate limit, issue signed HttpOnly SameSite=Strict cookie
    await resetLoginRateLimit(ip);
    const token = await createAdminSessionToken();

    const response = NextResponse.json({
      success: true,
      message: "Connexion réussie.",
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    // Clear temporary gate cookie once logged in
    response.cookies.set(GATE_COOKIE_NAME, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 0,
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
