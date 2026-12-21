import { NextResponse } from "next/server";
import { loginWithPassword } from "@/lib/postman-session";
import { SESSION_COOKIE_NAME, sessionCookieOptions } from "@/lib/session-cookie";

export async function POST(request) {
  try {
    const { email, password } = await request.json();
    if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
      return NextResponse.json({ authenticated: false, message: "Enter your email and password to continue." }, { status: 400 });
    }

    if (!process.env.DBAPI_URL && !process.env.NEXT_PUBLIC_DBAPI_DEV_URL) {
      return NextResponse.json({ authenticated: false, message: "Sign-in is not configured on this server." }, { status: 503 });
    }

    const result = await loginWithPassword(email.trim(), password);
    if (!result.ok) {
      return NextResponse.json({ authenticated: false, message: result.message }, { status: result.status });
    }

    // The cookie holds the session token the database issued; the database
    // checks it on every request (CMN.S.POSTMAN_SESSION).
    const response = NextResponse.json({ authenticated: true });
    response.cookies.set(SESSION_COOKIE_NAME, result.token, sessionCookieOptions());
    return response;
  } catch (error) {
    console.error("Login request failed:", error);
    return NextResponse.json({ authenticated: false, message: "We couldn’t reach the sign-in service. Please try again." }, { status: 502 });
  }
}
