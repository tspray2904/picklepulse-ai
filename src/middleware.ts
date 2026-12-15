import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow static files, api auth, and public routes
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon.ico") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/api/auth")
  ) {
    return NextResponse.next();
  }

  // Retrieve session cookie
  const sessionCookie = request.cookies.get("auth_session")?.value;
  let userRole = "ADMIN"; // Default dev fallback

  if (sessionCookie) {
    try {
      const parsed = JSON.parse(decodeURIComponent(sessionCookie));
      if (parsed?.role) {
        userRole = parsed.role;
      }
    } catch {
      // ignore
    }
  }

  // 1. Admin-Only Strict Routes (Analytics, System Settings, Billing)
  if (
    pathname.startsWith("/analytics") ||
    pathname.startsWith("/settings") ||
    pathname.startsWith("/api/analytics/financials")
  ) {
    if (userRole !== "ADMIN") {
      const url = request.nextUrl.clone();
      url.pathname = "/";
      url.searchParams.set("error", "unauthorized_admin_only");
      return NextResponse.redirect(url);
    }
  }

  // 2. Staff / Manager / Admin Routes (Pro Shop Inventory, POS Cashier)
  if (pathname.startsWith("/inventory") || pathname.startsWith("/pos")) {
    if (userRole === "CUSTOMER") {
      const url = request.nextUrl.clone();
      url.pathname = "/";
      url.searchParams.set("error", "unauthorized_staff_only");
      return NextResponse.redirect(url);
    }
  }

  // Pass user role as response header for downstream components
  const response = NextResponse.next();
  response.headers.set("x-user-role", userRole);
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
