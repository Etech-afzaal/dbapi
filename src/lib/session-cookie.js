// Session cookie settings shared by the login route and the middleware.
// Browsers cap cookie lifetime at 400 days, so the middleware re-sets the
// cookie on every visit: users stay signed in until they click "Log out"
// (or don't open the app for 400 days).
export const SESSION_COOKIE_NAME = "dbapi_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 400; // 400 days, in seconds

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  };
}
