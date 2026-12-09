import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";

function parseResponse(value) {
  let parsed = value;
  for (let i = 0; i < 3 && typeof parsed === "string"; i += 1) {
    try { parsed = JSON.parse(parsed); } catch { break; }
  }
  return parsed;
}

function findHeader(value, depth = 0) {
  if (!value || depth > 5) return null;
  if (typeof value === "string") return findHeader(parseResponse(value), depth + 1);
  if (Array.isArray(value)) {
    for (const item of value) { const found = findHeader(item, depth + 1); if (found) return found; }
  } else if (typeof value === "object") {
    if (value.JHeader || value.jHeader) return value.JHeader || value.jHeader;
    for (const item of Object.values(value)) { const found = findHeader(item, depth + 1); if (found) return found; }
  }
  return null;
}

export async function POST(request) {
  try {
    const { email, password } = await request.json();
    if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
      return NextResponse.json({ authenticated: false, message: "Enter your email and password to continue." }, { status: 400 });
    }

    const endpoint = process.env.DBAPI_URL || process.env.NEXT_PUBLIC_DBAPI_DEV_URL;
    if (!endpoint) return NextResponse.json({ authenticated: false, message: "Sign-in is not configured on this server." }, { status: 503 });

    const payload = {
      ActionCode: "CMN.S.POSTMAN_LOGIN",
      ViewName: "LOGIN",
      ClientIP: "72.255.1.149",
      JsonReq: {
        JHeader: {
          client: "GFT",
          clientIP: "72.255.1.149",
          accessToken: "fad9017e31bd0927a6bc42996df9e22708b736112f3ef801fd30d7213c146a03",
          accessKey: "0f5aac120ac2746e8548dcdb565b06d9772248b51ab669f45c08dc51a4291f16",
          Source: "AZSPostman",
          Target: "GFTAPI",
          deviceType: "Mobile",
          deviceInfo: "iPhone 14 A2483",
          deviceID: "72.255.1.149",
          viewName: "LOGIN",
          clientVersion: "1.0.0",
          APIVersion: "1.0.1",
          requestedURL: "http://domain.com/WebAPI/ProcessRequest",
          debug: "false",
          GPSLatitude: "40.78200",
          GPSLongitude: "-73.97783",
          GPSSpeed: "22",
          GPSBearing: "55",
          ViewName: "LOGIN",
          ActionCode: "CMN.S.POSTMAN_LOGIN",
          RequestedURL: endpoint,
        },
        JMetaData: {},
        JData: {
          P_ACTION_CODE: "CMN.S.POSTMAN_LOGIN",
          P_LOGIN_ID: email.trim(),
          P_PASSWORD: password,
          P_IS_WEB: true,
        },
      },
      Notes: "1",
    };

    const proxyResponse = await fetch(new URL("/api/dbapi", request.url), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    const proxyResult = await proxyResponse.json();
    const parsed = parseResponse(proxyResult?.text);
    const header = findHeader(parsed);
    const responseCode = String(header?.responseCode ?? header?.ResponseCode ?? "").trim();
    const authenticated = proxyResponse.ok && proxyResult?.success === true && responseCode === "0";
    if (!authenticated) {
      const message = header?.message || header?.Message || "Those credentials weren’t recognized. Check them and try again.";
      return NextResponse.json({ authenticated: false, message: String(message) }, { status: 401 });
    }

    const response = NextResponse.json({ authenticated: true });
    response.cookies.set("dbapi_session", randomBytes(32).toString("hex"), {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30,
    });
    return response;
  } catch (error) {
    console.error("Login request failed:", error);
    return NextResponse.json({ authenticated: false, message: "We couldn’t reach the sign-in service. Please try again." }, { status: 502 });
  }
}
