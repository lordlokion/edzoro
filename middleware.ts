import { NextResponse, type NextRequest } from "next/server";

/**
 * Two jobs:
 * 1. Serve the student/teacher app at the root of app.edzoro.com by rewriting
 *    clean paths into the /app route tree (and stripping /app from any URL a
 *    server redirect produces, so the address bar stays clean).
 * 2. Keep unauthenticated visitors out of /app pages (the real session check
 *    happens server-side in the app layout).
 */
export function middleware(req: NextRequest) {
  const host = (req.headers.get("host") || "").toLowerCase();
  const url = req.nextUrl;
  const hasSession = req.cookies.has("edzoro_session");
  const publicClean = [
    "/login",
    "/signup",
    "/forgot-password",
    "/reset-password",
    "/verify-email",
    "/resend-verification",
  ];
  const publicPrefixed = publicClean.map((path) => `/app${path}`);

  if (host.startsWith("app.")) {
    // Route handlers keep their /app/api path on this host (and clean /api
    // URLs are rewritten to it), so uploaded files and downloads resolve.
    if (url.pathname.startsWith("/app/api/")) {
      if (!hasSession) return NextResponse.redirect(new URL("/login", req.url));
      return NextResponse.next();
    }
    if (url.pathname.startsWith("/api/")) {
      if (!hasSession) return NextResponse.redirect(new URL("/login", req.url));
      url.pathname = `/app${url.pathname}`;
      return NextResponse.rewrite(url);
    }

    // Normalise any /app/* URL to its clean equivalent on the subdomain.
    if (url.pathname === "/app" || url.pathname.startsWith("/app/")) {
      const clean = url.pathname.replace(/^\/app/, "") || "/";
      return NextResponse.redirect(new URL(`${clean}${url.search}`, req.url));
    }

    // Static assets and route handlers are served untouched.
    if (
      url.pathname.startsWith("/_next") ||
      url.pathname.startsWith("/api") ||
      url.pathname.startsWith("/favicon") ||
      url.pathname.includes(".")
    ) {
      return NextResponse.next();
    }

    if (!publicClean.includes(url.pathname) && !hasSession) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    url.pathname = `/app${url.pathname === "/" ? "/dashboard" : url.pathname}`;
    return NextResponse.rewrite(url);
  }

  if (
    url.pathname.startsWith("/app") &&
    !publicPrefixed.some((path) => url.pathname === path || url.pathname.startsWith(`${path}/`))
  ) {
    if (!hasSession) {
      const login = new URL("/app/login", req.url);
      login.searchParams.set("next", url.pathname);
      return NextResponse.redirect(login);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
