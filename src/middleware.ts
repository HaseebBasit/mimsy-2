import { NextResponse, type NextRequest } from "next/server";

/**
 * Browser API calls go through the `/api/*` rewrite to the Render backend, so
 * the backend only ever sees Vercel's egress IP. When API_PROXY_SECRET is set
 * (same value on Vercel and Render) we forward the real visitor IP with the
 * secret, letting the backend rate-limit per visitor instead of globally.
 * Any client-supplied copies of these headers are always stripped.
 */
/**
 * While SITE_DOWN is true every public page answers with the custom 404
 * (/site-down, status 404). The admin portal and the API stay reachable.
 * Set it to false to bring the website back.
 */
const SITE_DOWN = false;

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (!pathname.startsWith("/api/")) {
    if (SITE_DOWN && pathname !== "/site-down" && !pathname.startsWith("/admin")) {
      return NextResponse.rewrite(new URL("/site-down", request.url), { status: 404 });
    }
    return NextResponse.next();
  }

  const headers = new Headers(request.headers);
  headers.delete("x-mimsy-client-ip");
  headers.delete("x-mimsy-proxy-secret");

  const secret = process.env.API_PROXY_SECRET;
  if (secret) {
    const visitorIp =
      request.headers.get("x-real-ip") ||
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "";
    if (visitorIp) {
      headers.set("x-mimsy-client-ip", visitorIp);
      headers.set("x-mimsy-proxy-secret", secret);
    }
  }

  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/((?!_next/|design/|favicon\\.ico|icon\\.svg|robots\\.txt).*)"],
};
