# Trisha Mishra — portfolio

A React portfolio whose every word and image can be edited from an admin panel, backed by a **Spring Boot + SQL** API.

```
portfolio/
├─ frontend/   Public site: Vite + React 19 + Tailwind + Framer Motion
├─ admin/      Admin panel: Vite + React 19 + React Router + Tailwind (MVC on the client)
├─ backend/    REST API: Spring Boot 3.5 (Java 21), JPA/Hibernate, Flyway, PostgreSQL
├─ shared/     zod schemas the admin forms validate with (@portfolio/shared)
└─ package.json  npm workspaces for the three JavaScript apps
```

## How content flows

1. You edit content in the admin panel. Edits are saved in the SQL database but **are not visible to visitors**.
2. **Publish** (`POST /api/v1/admin/publish`) assembles the whole site into one JSON snapshot, with image URLs resolved, stores it, and calls the Vercel deploy hook.
3. The frontend build runs `scripts/fetch-content.mjs`, which bakes the latest snapshot into `src/content/site.json`, so visitors get content with zero API latency.
4. In the browser, `SiteProvider` paints from that bundled copy and quietly checks `GET /api/v1/site` in case something was published after the build. If the API is down, the site still renders.

Older snapshots are the revision history: `POST /api/v1/admin/revisions/:id/restore` rolls the live site back.

## Getting started

You need **Node 24+** (frontend, admin) and **a JDK 21+** (backend). No database install: development uses an H2 file database in PostgreSQL mode, created and seeded on first start.

```bash
npm install                 # installs frontend, admin, shared

npm run dev:backend         # http://localhost:4000   (first run downloads Maven + dependencies)
npm run dev:frontend        # http://localhost:5173
npm run dev:admin           # http://localhost:5174
```

Sign in to the admin with **admin@example.com / admin-password-123** (development only; it is created on first start from `app.admin` in `backend/src/main/resources/application.yml`).

Without `VITE_API_URL` the public site runs purely on `frontend/src/content/site.json`: editing that file is the no-backend way to change content.

| Command | What it does |
| --- | --- |
| `npm test` | 24 backend integration tests on H2, plus one end-to-end run on a real PostgreSQL |
| `npm run build` | Production builds of the site and the admin (`dist/`) |
| `npm run build:backend` | Packages the API into `backend/target/portfolio-api-1.0.0.jar` |
| `npm run lint` | oxlint over frontend, admin and shared |

The dev database lives in `backend/.devdb`; delete that folder to start from the bundled content again.

## Backend layout (MVC)

```
backend/src/main/java/com/portfolio/
├─ controller/      C: thin HTTP layer (public + admin/): request in, service call, response out
├─ service/         business rules: publishing, section validation, uploads, auth, seeding
├─ repository/      Spring Data JPA interfaces (the queries)
├─ model/           M: JPA entities, one per table, with their validation rules
├─ dto/             V: what the browser may see (requests, and responses that differ from the entity)
├─ security/        JWT cookie filter, origin check, rate limiter, Spring Security config
├─ storage/         StorageDriver interface, database driver (default) + local-disk driver
├─ exception/       ApiException + one handler that shapes every error response
└─ config/          typed, validated configuration (AppProperties), static /uploads
backend/src/main/resources/
├─ application.yml          development defaults (H2)
├─ application-prod.yml     production: PostgreSQL, secrets from the environment, no fallbacks
└─ db/migration/V*.sql      the schema (Flyway); Hibernate never creates or alters tables
```

### Database

PostgreSQL in production, H2 (PostgreSQL mode) in development and most tests. Both run the same Flyway migrations. Tables: `admins`, `media`, `media_files`, `site_settings`, `sections`, `projects`, `services`, `skill_groups`, `steps`, `timeline_items`, `stats`, `messages`, `snapshots`.

- Images are foreign keys to `media` with `ON DELETE RESTRICT`: the database itself refuses to delete a file that is in use (the API checks first and says where it is used).
- Uploaded files live in the database too: `media` describes a file (type, size, alt text), `media_files` holds its bytes, and the API serves them at `/files/{name}`. `STORAGE=local` keeps them in `UPLOAD_DIR` instead. Files uploaded to disk before this are copied in when the API starts; publish once afterwards so the site uses the new links.
- Short lists (a project's tech stack, a section's paragraphs) are stored as JSON text in one column; everything else is a real column.
- To change the schema, add the next `V<n>__something.sql`; never edit one that has already run.

## API

Public: `GET /api/v1/site`, `POST /api/v1/messages`, `GET /files/{name}`, `GET /health`.
Auth: `POST /api/v1/auth/login | refresh | logout`, `GET /api/v1/auth/me`.
Admin (signed in): `settings`, `sections` (+ `/order`), `projects | services | skills | steps | timeline | stats` (CRUD + `/order`), `media` (upload, alt text, usage, delete), `messages`, `preview`, `publish`, `revisions`.

All responses use `{ success, data }` or `{ success: false, message, details? }`, except `GET /site`, which returns the bare site JSON. Ids are numbers in the database and **strings in JSON**.

## Security

- Admin sessions: 15-minute access and 7-day refresh JWTs in `httpOnly`, `SameSite=Strict` cookies (`Secure` in production; `COOKIE_SAME_SITE=None` when the admin and the API are on different sites). Logout revokes every refresh token.
- Passwords are BCrypt (cost 12). Five failed logins lock the account for 15 minutes; unknown emails take the same time as wrong passwords.
- Rate limits per IP: login, contact form, and the API as a whole. A honeypot field on the contact form.
- Every request body is validated (Jakarta Validation). Writes from origins outside `CORS_ORIGINS` are refused.
- Uploads: 5 MB max (videos 25 MB), type checked from the file's bytes (JPEG, PNG, WebP, PDF, MP4, WebM; never SVG). Images are re-encoded to strip EXIF/GPS and capped at 2400 px. WebP uploads are stored as PNG (if transparent) or JPEG.
- The site ships a Content-Security-Policy and other security headers (`frontend/vercel.json`).

## Deploying

- **frontend / admin** → Vercel with Root Directory `frontend` / `admin`. Env: `VITE_API_URL` (the API's public URL); the frontend also takes `CONTENT_API_URL`.
- **backend** → anywhere that runs Java or Docker. Put it on the same registrable domain as the admin (e.g. `api.example.com` + `admin.example.com`) so the strict cookies work, or set `COOKIE_SAME_SITE=None` (e.g. `vercel.app` + `onrender.com`).
  - `docker compose up --build` starts the API and PostgreSQL together (set the secrets listed in `backend/.env.example` in a `.env` file first). The Docker setup is written but not yet run on this machine.
  - Or run the jar: `SPRING_PROFILES_ACTIVE=prod java -jar portfolio-api-1.0.0.jar` with the environment variables from `backend/.env.example`.
- **database** → any PostgreSQL 14+ (Neon, Supabase, RDS, or the compose file).
- **images and clips** → in the database, so the API needs no disk of its own and works on hosts that wipe it on restart. They count towards the database's storage limit.
- Create a Vercel deploy hook and set it as `VERCEL_DEPLOY_HOOK` so Publish rebuilds the site.
- First deploy: set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (10+ characters); the admin is created on start if missing (and its password updated when it changes) and the empty database is filled from the bundled content.
