# DBAPI Postman Client

A Next.js 14 application for signing in to DBAPI and exercising the API payloads used by the Elite, XYZCar, BlinkRide, and GFT applications. Requests are sent through Next.js route handlers, which act as server-side proxies to DBAPI and FlightView.

## Features

- Sign in against DBAPI and protect the application with an HTTP-only session cookie.
- Submit DBAPI requests from the Elite, XYZCar, BlinkRide, and GFT client pages.
- View Elite database request logs by action code, date range, and result limit.
- Search FlightView and display matching flight results.
- Load example request payloads from `public/data`.

## Requirements

- Node.js 18 or newer (Next.js 14 requirement).
- npm.
- Reachable DBAPI endpoint and, if using FlightView, a reachable FlightView endpoint.

## Configuration

Create `.env.local` in the project root:

```dotenv
# Used by server routes for sign-in and DBAPI proxy calls. Prefer this server-only setting.
DBAPI_URL=https://your-dbapi-host/path

# Used by browser-side client pages to select the DBAPI endpoint and to construct
# some request payloads. Set this to the same endpoint when those pages are used.
NEXT_PUBLIC_DBAPI_DEV_URL=https://your-dbapi-host/path

# FlightView endpoint used by the FlightView page and its server route.
NEXT_PUBLIC_API_FLIGHTVIEW_URL_DEVP=https://your-flightview-host/path
```

Restart the development server after changing environment values. Variables prefixed with `NEXT_PUBLIC_` are included in the browser bundle; do not put credentials or other secrets in them. The server-side `DBAPI_URL` takes precedence for login and `/api/dbapi` calls. The database log route uses `NEXT_PUBLIC_DBAPI_DEV_URL`.

## Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The application redirects unauthenticated visitors to `/login`; sign in with credentials accepted by DBAPI.

## Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build (run `npm run build` first) |
| `npm run lint` | Run Next.js lint checks |

## Main pages

| Route | Description |
| --- | --- |
| `/` | Dashboard with links to the API clients |
| `/elite-postman` | Elite DBAPI client |
| `/flights` | FlightView client |
| `/database_logs` | Search and inspect Elite database logs |
| `/xyzcar-res-module` | XYZCar client |
| `/xyzcar-profle-module` | XYZCar profile module |
| `/blinkride/driver-native` | BlinkRide Driver Native client |
| `/blinkride/io-web-portal` | BlinkRide IO Web Portal client |
| `/blinkride/customer-app` | BlinkRide Customer App client |
| `/gft-postman` | GFT client |
| `/gft-postman/admin-app` | GFT Admin App client |
| `/gft-postman/gateway-connector` | GFT Gateway Connector (GWC.*) client |

## API routes

- `POST /api/auth/login` validates credentials against DBAPI and sets the session cookie when DBAPI confirms success.
- `POST /api/auth/logout` clears the session cookie.
- `POST /api/dbapi` forwards a DBAPI request; the login action is allowed without an existing session, while other actions require one.
- `POST /api/dblogs` retrieves database logs and requires a session.
- `POST /api/flightview` forwards a FlightView query and requires a session.

## Project layout

- `src/app/` contains the App Router pages and API route handlers.
- `src/lib/api-auth.js` contains shared session checks for API routes.
- `src/middleware.js` redirects unauthenticated page requests to the login page.
- `public/data/` contains sample payload and action-code JSON files consumed by the clients.

## Notes

- DBAPI credentials are sent to the configured DBAPI endpoint for authentication; this app does not maintain a separate user database.
- The session cookie expires after 30 days. It is HTTP-only, SameSite=Lax, and marked Secure in production.
- The repository includes `prof_test_script.sql` for database-side testing or reference; it is not run by the Next.js app.

git push origin main
git push second main
