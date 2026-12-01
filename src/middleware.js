import { NextResponse } from "next/server";

export function middleware(request) {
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

  const session = request.cookies.get("dbapi_session")?.value;
  const isLogin = pathname === "/login";
  if (isLogin && session) return NextResponse.redirect(new URL("/", request.url));
  if (!isLogin && !session) return NextResponse.redirect(new URL("/login", request.url));

  const response = NextResponse.next();
  if (isProtectedData) response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/:path*"],
};
