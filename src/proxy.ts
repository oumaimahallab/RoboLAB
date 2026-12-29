import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  GATE_COOKIE_NAME,
  verifyAdminSessionToken,
  getAdminAccessKey,
  constantTimeEqual,
  createAdminGateToken,
  verifyAdminGateToken,
} from "./lib/authCrypto";

function withNoIndex(res: NextResponse): NextResponse {
  res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  return res;
}

export async function proxy(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;

  // Protect /api/admin/* endpoints
  if (pathname.startsWith("/api/admin")) {
    // Allow public auth endpoints
    if (
      pathname === "/api/admin/auth/login" ||
      pathname === "/api/admin/auth/logout" ||
      pathname === "/api/admin/auth/me"
    ) {
      return withNoIndex(NextResponse.next());
    }

    const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
    const isValid = await verifyAdminSessionToken(token);

    if (!isValid) {
      return withNoIndex(
        NextResponse.json(
          {
            success: false,
            error: "Accès refusé. Session administrateur requise.",
          },
          { status: 401 }
        )
      );
    }

    return withNoIndex(NextResponse.next());
  }

  // Protect /admin/* UI routes
  if (pathname.startsWith("/admin")) {
    const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
    const isValid = await verifyAdminSessionToken(token);
    const accessKey = getAdminAccessKey();

    // Already authenticated admin
    if (isValid) {
      if (pathname === "/admin/login" || pathname === "/admin" || pathname === "/admin/") {
        return withNoIndex(NextResponse.redirect(new URL("/admin/dashboard", req.url)));
      }
      return withNoIndex(NextResponse.next());
    }

    // Unauthenticated visitor — enforce secret access gate when ADMIN_ACCESS_KEY is configured
    if (accessKey) {
      const providedKey = searchParams.get("k") || "";
      const gateCookie = req.cookies.get(GATE_COOKIE_NAME)?.value;
      const hasValidGate = await verifyAdminGateToken(gateCookie);

      // Visitor arrived with the valid secret key ?k=... -> issue HttpOnly gate cookie & clean URL
      if (providedKey && constantTimeEqual(providedKey, accessKey)) {
        const gateToken = await createAdminGateToken();
        const cleanLoginUrl = new URL("/admin/login", req.url);
        const res = NextResponse.redirect(cleanLoginUrl);
        res.cookies.set(GATE_COOKIE_NAME, gateToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "strict",
          path: "/",
          maxAge: 15 * 60, // 15 minutes
        });
        return withNoIndex(res);
      }

      // Allow /admin/login ONLY if the short-lived signed gate cookie is valid
      if (pathname === "/admin/login" && hasValidGate) {
        return withNoIndex(NextResponse.next());
      }

      // Stealth 404: hide the existence of /admin completely from unauthorized visitors
      return withNoIndex(NextResponse.rewrite(new URL("/not-found", req.url)));
    }

    // Default behavior when ADMIN_ACCESS_KEY is not configured yet
    if (pathname === "/admin/login") {
      return withNoIndex(NextResponse.next());
    }

    const loginUrl = new URL("/admin/login", req.url);
    return withNoIndex(NextResponse.redirect(loginUrl));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
