// Server-side Postman sessions, stored in the database (postman_users):
//   CMN.S.POSTMAN_LOGIN    checks the password and returns a new session token
//   CMN.S.POSTMAN_SESSION  checks a token (called on every request)
//   CMN.U.POSTMAN_LOGOUT   ends the session
// The session cookie holds the token; the database keeps only its SHA2 hash.
//
// Used by the middleware (Edge runtime) and by API routes (Node), so this file
// must only use Web APIs (fetch), no Node modules.

const SESSION_TOKEN_PATTERN = /^[0-9a-f]{64}$/;

// API routes reuse a valid answer for this long, so a page that makes many API
// calls does not ask the database each time. A session revoked directly in the
// database can keep working on API calls for at most this long (logout through
// the app clears it at once).
const VALID_CACHE_MS = 60 * 1000;
const VALID_CACHE_MAX = 1000;
const validCache = new Map(); // token -> { loginId, until }

const CLIENT_IP = "72.255.1.149";

function dbapiEndpoint() {
  return process.env.DBAPI_URL || process.env.NEXT_PUBLIC_DBAPI_DEV_URL;
}

function buildPayload(actionCode, viewName, jData) {
  const endpoint = dbapiEndpoint();
  return {
    ActionCode: actionCode,
    ViewName: viewName,
    ClientIP: CLIENT_IP,
    JsonReq: {
      JHeader: {
        client: "GFT",
        clientIP: CLIENT_IP,
        accessToken: "fad9017e31bd0927a6bc42996df9e22708b736112f3ef801fd30d7213c146a03",
        accessKey: "0f5aac120ac2746e8548dcdb565b06d9772248b51ab669f45c08dc51a4291f16",
        Source: "AZSPostman",
        Target: "GFTADMIN",
        deviceType: "Mobile",
        deviceInfo: "iPhone 14 A2483",
        deviceID: CLIENT_IP,
        viewName,
        clientVersion: "1.0.0",
        APIVersion: "1.0.1",
        requestedURL: "http://domain.com/WebAPI/ProcessRequest",
        debug: "false",
        GPSLatitude: "40.78200",
        GPSLongitude: "-73.97783",
        GPSSpeed: "22",
        GPSBearing: "55",
        ViewName: viewName,
        ActionCode: actionCode,
        RequestedURL: endpoint,
      },
      JMetaData: {},
      // P_IS_WEB marks a web request for customer_app_handler.
      JData: { P_ACTION_CODE: actionCode, ...jData, P_IS_WEB: true },
    },
    Notes: "1",
  };
}

function parseNested(value) {
  let parsed = value;
  for (let i = 0; i < 3 && typeof parsed === "string"; i += 1) {
    try { parsed = JSON.parse(parsed); } catch { break; }
  }
  return parsed;
}

// The DBAPI answer can be JSON wrapped in strings and arrays: find the first
// object stored under one of `keys`.
function findKey(value, keys, depth = 0) {
  if (!value || depth > 5) return null;
  if (typeof value === "string") return findKey(parseNested(value), keys, depth + 1);
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findKey(item, keys, depth + 1);
      if (found) return found;
    }
  } else if (typeof value === "object") {
    for (const key of keys) if (value[key]) return value[key];
    for (const item of Object.values(value)) {
      const found = findKey(item, keys, depth + 1);
      if (found) return found;
    }
  }
  return null;
}

// Calls one action code. Returns { header, data } or throws when the DBAPI
// cannot be reached or answers with an HTTP error.
async function callAction(actionCode, viewName, jData) {
  const endpoint = dbapiEndpoint();
  if (!endpoint) throw new Error("DBAPI endpoint is not configured.");

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: `'${JSON.stringify(buildPayload(actionCode, viewName, jData))}'`,
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`DBAPI answered ${response.status} ${response.statusText}`);

  const parsed = parseNested(await response.text());
  return {
    header: findKey(parsed, ["JHeader", "jHeader"]) || {},
    data: findKey(parsed, ["jData", "JData"]) || {},
  };
}

function responseCodeOf(header) {
  return String(header?.responseCode ?? header?.ResponseCode ?? "").trim();
}

export function isSessionTokenFormat(token) {
  return typeof token === "string" && SESSION_TOKEN_PATTERN.test(token);
}

// Returns { ok: true, token } or { ok: false, status, message }.
// Throws when the sign-in service cannot be reached.
export async function loginWithPassword(email, password) {
  const { header, data } = await callAction("CMN.S.POSTMAN_LOGIN", "LOGIN", {
    P_LOGIN_ID: email,
    P_PASSWORD: password,
  });
  const code = responseCodeOf(header);
  if (code !== "0") {
    const message = header?.message || header?.Message || "Those credentials weren’t recognized. Check them and try again.";
    return { ok: false, status: 401, message: String(message) };
  }
  const token = data?.session_token;
  if (!isSessionTokenFormat(token)) {
    // The password was right but the database did not start a session:
    // the session scripts are not deployed on this database yet.
    return { ok: false, status: 503, message: "Sign-in is not available right now. The session service is not set up on the database." };
  }
  return { ok: true, token };
}

// Returns "valid", "invalid" (unknown, revoked or malformed token) or "error"
// (the database could not answer; the caller must not treat this as logged out).
//
// useCache: only for API routes. They run in the same process as the logout
// route, which clears this cache, so logout still takes effect at once. The
// middleware runs in a separate sandbox that logout cannot reach, so it must
// not use the cache (a copied cookie would keep opening pages after logout).
export async function checkSessionToken(token, { useCache = false } = {}) {
  if (!isSessionTokenFormat(token)) return { status: "invalid" };

  if (useCache) {
    const cached = validCache.get(token);
    if (cached && cached.until > Date.now()) return { status: "valid", loginId: cached.loginId };
  }
  validCache.delete(token);

  let header;
  let data;
  try {
    ({ header, data } = await callAction("CMN.S.POSTMAN_SESSION", "LOGIN", { P_SESSION_TOKEN: token }));
  } catch (error) {
    console.error("Session check failed:", error);
    return { status: "error" };
  }

  const code = responseCodeOf(header);
  const isValid = String(data?.is_valid ?? "").trim();
  if (code === "0" && isValid === "1") {
    if (useCache) {
      if (validCache.size >= VALID_CACHE_MAX) validCache.clear();
      validCache.set(token, { loginId: data?.login_id ?? null, until: Date.now() + VALID_CACHE_MS });
    }
    return { status: "valid", loginId: data?.login_id ?? null };
  }
  // Only an explicit "not valid" answer logs the user out. Any other answer
  // (for example the procedure is missing) is a service error.
  if (code === "1" && isValid === "0") return { status: "invalid" };
  console.error("Unexpected session check answer:", header);
  return { status: "error" };
}

// Ends the session in the database. Never throws: logout must always succeed
// for the user, who loses the cookie either way.
export async function revokeSessionToken(token) {
  validCache.delete(token);
  if (!isSessionTokenFormat(token)) return;
  try {
    await callAction("CMN.U.POSTMAN_LOGOUT", "LOGIN", { P_SESSION_TOKEN: token });
  } catch (error) {
    console.error("Logout request failed:", error);
  }
}
