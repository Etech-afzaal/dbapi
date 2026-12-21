import { NextResponse } from "next/server";
import { checkSessionToken } from "@/lib/postman-session";
import { SESSION_COOKIE_NAME, sessionCookieOptions } from "@/lib/session-cookie";

function sessionUnavailableResponse() {
  return new NextResponse(
    "We couldn’t check your session because the sign-in service is not responding. Please reload the page in a moment.",
    { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } },
  );
}

export async function middleware(request) {
  const pathname = request.nextUrl.pathname;
  const isProtectedData = pathname === "/data" || pathname.startsWith("/data/");
  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    pathname === "/favicon.ico" ||
    (!isProtectedData && /\.[^/]+$/.test(pathname))
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const isLogin = pathname === "/login";

  if (!token) {
    return isLogin ? NextResponse.next() : NextResponse.redirect(new URL("/login", request.url));
  }

  // The cookie is only a key: the database decides whether the session is active.
  const { status } = await checkSessionToken(token);

  if (status === "invalid") {
    const response = isLogin ? NextResponse.next() : NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete(SESSION_COOKIE_NAME);
    return response;
  }

  if (status === "error") {
    // Keep the cookie: a database outage must not log everyone out.
    return isLogin ? NextResponse.next() : sessionUnavailableResponse();
  }

  // Valid session. Sliding cookie: restart its 400-day clock on every visit.
  const response = isLogin ? NextResponse.redirect(new URL("/", request.url)) : NextResponse.next();
  if (isProtectedData) response.headers.set("Cache-Control", "private, no-store");
  response.cookies.set(SESSION_COOKIE_NAME, token, sessionCookieOptions());
  return response;
}

export const config = {
  matcher: ["/:path*"],
};
