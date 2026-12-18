# Trisha Mishra — portfolio

A React portfolio whose every word and image can be edited from an admin panel, backed by an Express + MongoDB API in MVC layers.

```
portfolio/
├─ frontend/   Public site: Vite + React 19 + Tailwind + Framer Motion
├─ backend/    REST API: Express 5 + Mongoose, MVC (routes → controllers → services → models → views)
├─ admin/      Admin panel: Vite + React 19 + React Router + Tailwind (MVC on the client)
├─ shared/     zod schemas used by the API and the admin forms (@portfolio/shared)
└─ package.json  npm workspaces
```

The whole project is plain JavaScript (ES modules): MongoDB, Express, React and Node, with no TypeScript.

## How content flows

1. You edit content through the admin API. Edits are saved in MongoDB but **not visible to visitors**.
2. **Publish** (`POST /api/v1/admin/publish`) assembles the whole site into one JSON snapshot, with image URLs resolved, and calls the Vercel deploy hook.
3. The frontend build runs `scripts/fetch-content.mjs`, which bakes the latest snapshot into `src/content/site.json`, so visitors get content with zero API latency.
4. In the browser, `SiteProvider` paints from that bundled copy and quietly checks `GET /api/v1/site` in case something was published after the build. If the API is down, the site still renders.

Older snapshots are revision history: `POST /api/v1/admin/revisions/:id/restore` rolls the live site back.

## Getting started

Needs Node 24+ and MongoDB (local, Docker, or a free Atlas cluster).

```bash
npm install                                   # installs all workspaces

cp backend/.env.example backend/.env          # fill MONGO_URI and the three secrets
cp frontend/.env.example frontend/.env.local
cp admin/.env.example admin/.env.local

npm run seed                                  # loads frontend/src/content/site.json into MongoDB and publishes it
npm run create-admin -- --email you@example.com --password "a long passphrase"

npm run dev:backend                           # http://localhost:4000
# no MongoDB installed? this starts a local one (data kept in backend/.devdb), seeds it and creates
# admin@example.com / admin-password-123. For development only.
npm run dev:backend:local
npm run dev:frontend                          # http://localhost:5173
npm run dev:admin                             # http://localhost:5174  (sign in with the admin you created)
```

Without `VITE_API_URL` the site runs purely on `frontend/src/content/site.json`: editing that file is the no-backend way to change content.

| Command | What it does |
| --- | --- |
| `npm run lint` | oxlint over frontend, admin, backend and shared |
| `npm test` | End-to-end API tests against an in-memory MongoDB |
| `npm run build` | Production builds: `frontend/dist` and `admin/dist` |
| `npm run seed -- --force` | Resets content collections from `site.json` (keeps uploads, messages, admins) |

## Backend layout (MVC)

```
backend/src/
├─ config/        env (validated with zod at startup), db
├─ models/        M: Settings, Section, Project, Service, SkillGroup, Step, TimelineItem, Stat, Media, Snapshot, Message, Admin
├─ views/         V: public response shapes (internal fields never leave the API)
├─ controllers/   C: thin request → service → response
├─ services/      business rules: publishing, section validation, uploads, auth, storage drivers
├─ routes/        public, auth, admin (one generic router serves all six list collections)
├─ middlewares/   requireAdmin, checkOrigin, validate, rate limits, upload, errorHandler
├─ scripts/       seed, createAdmin
├─ app.js         helmet, CORS allowlist, compression, routes
└─ server.js      connect, listen, graceful shutdown
```

## Admin panel layout (MVC on the client)

```
admin/src/
├─ models/        M: the only code that talks to the API (http.js with cookie auth + silent refresh, one model per resource) and forms.js, which describes every editable field
├─ controllers/   C: React hooks that hold state and actions (auth, media library, forms, lists, publishing)
├─ views/         V: layouts, pages and presentational components; no fetching, no business rules
├─ App.jsx        routes; everything except /login requires a session
└─ main.jsx
```

Pages: Dashboard, Site settings, Sections (show/hide/reorder/edit), Projects, Expertise, Skills, Process, Timeline, Stats, Media library, Messages, Publish history. The **Publish** button in the header makes saved edits live; saving alone only changes the draft.

Forms are validated in the browser with the same zod schemas the API enforces (`@portfolio/shared`).

## API

Public: `GET /api/v1/site`, `POST /api/v1/messages`, `GET /health`.
Auth: `POST /api/v1/auth/login | refresh | logout`, `GET /api/v1/auth/me`.
Admin (signed in): `settings`, `sections` (+ `/order`), `projects | services | skills | steps | timeline | stats` (CRUD + `/order`), `media` (upload, alt text, usage, delete), `messages`, `preview`, `publish`, `revisions`.

All responses use `{ success, data }` or `{ success: false, message, details? }`, except `GET /site`, which returns the bare site JSON.

## Security

- Admin sessions: 15-minute access and 7-day refresh cookies, `httpOnly`, `SameSite=Strict`, `Secure` in production. Logout revokes all refresh tokens.
- Lockout after 5 failed logins, rate limits on login and the contact form, honeypot field on the form.
- Every request body is validated with the shared zod schemas. Writes from origins outside `CORS_ORIGINS` are refused.
- Uploads: 5 MB max, type checked from the file's bytes (JPEG, PNG, WebP, PDF; never SVG), re-encoded to strip EXIF/GPS, capped at 2400 px. Files in use can't be deleted.
- The site ships a Content-Security-Policy and other security headers (`frontend/vercel.json`).

## Deploying

- **admin** → Vercel (or any static host) with Root Directory `admin`. Env: `VITE_API_URL` (the API's public URL). Add its origin to the backend's `CORS_ORIGINS`.
- **frontend** → Vercel with Root Directory `frontend`. Env: `VITE_API_URL`, `CONTENT_API_URL`.
- **backend** → Docker (`backend/Dockerfile`, build from repo root) on Coolify, Render or a VPS. Put it on the same registrable domain as the admin panel (e.g. `api.example.com` + `admin.example.com`) so the strict cookies work.
- **database** → MongoDB Atlas. **images** → local disk by default; set `CLOUDINARY_URL` for Cloudinary.
- Create a Vercel deploy hook and set it as `VERCEL_DEPLOY_HOOK` so Publish rebuilds the site.
