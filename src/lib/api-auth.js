import { NextResponse } from "next/server";

export function hasSession(request) {
  return Boolean(request.cookies.get("dbapi_session")?.value);
}

export function authenticationRequiredResponse() {
  return NextResponse.json(
    { success: false, message: "Authentication required. Please sign in." },
    { status: 401 },
  );
}
