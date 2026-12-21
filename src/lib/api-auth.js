import { NextResponse } from "next/server";
import { checkSessionToken } from "@/lib/postman-session";
import { SESSION_COOKIE_NAME } from "@/lib/session-cookie";

// Checks the session cookie against the database. Returns null when the
// session is valid, otherwise the response the API route should send.
export async function requireSession(request) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return authenticationRequiredResponse();

  const { status } = await checkSessionToken(token, { useCache: true });
  if (status === "valid") return null;
  if (status === "error") {
    return NextResponse.json(
      { success: false, message: "We couldn’t check your session. Please try again." },
      { status: 503 },
    );
  }
  const response = authenticationRequiredResponse();
  response.cookies.delete(SESSION_COOKIE_NAME);
  return response;
}

export function authenticationRequiredResponse() {
  return NextResponse.json(
    { success: false, message: "Authentication required. Please sign in." },
    { status: 401 },
  );
}
