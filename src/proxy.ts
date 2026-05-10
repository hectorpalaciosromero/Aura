import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_NAMES } from "@/lib/config";

const PROTECTED_PATHS = ["/dashboard"];

// Edge Middleware (cero latencia, bypass de Node).
// Protege el /dashboard: si no hay token en la cookie, patea directo a /login.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession =
    request.cookies.has(COOKIE_NAMES.ACCESS_TOKEN) ||
    request.cookies.has(COOKIE_NAMES.REFRESH_TOKEN);

  const isProtected = PROTECTED_PATHS.some((path) =>
    pathname.startsWith(path)
  );

  if (isProtected && !hasSession) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname === "/login" && hasSession) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};
