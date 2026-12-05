import { NextResponse, type NextRequest } from "next/server";

/**
 * Browser API calls go through the `/api/*` rewrite to the Render backend, so
 * the backend only ever sees Vercel's egress IP. When API_PROXY_SECRET is set
 * (same value on Vercel and Render) we forward the real visitor IP with the
 * secret, letting the backend rate-limit per visitor instead of globally.
 * Any client-supplied copies of these headers are always stripped.
 */
export function middleware(request: NextRequest) {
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
  matcher: "/api/:path*",
};
