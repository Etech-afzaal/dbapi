import { NextResponse } from "next/server";
import { revokeSessionToken } from "@/lib/postman-session";
import { SESSION_COOKIE_NAME } from "@/lib/session-cookie";

export async function POST(request) {
  // End the session in the database first, so a copy of the cookie stops working.
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (token) await revokeSessionToken(token);

  const response = NextResponse.redirect(new URL("/login", request.url), 303);
  response.cookies.delete(SESSION_COOKIE_NAME);
  return response;
}
