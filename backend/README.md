# Halcer API (FastAPI + MongoDB)

REST backend for the Halcer Next.js site. It stores the site's content in MongoDB (clients, job domains, job openings, articles and case studies), plus images uploaded from the admin panel, and serves them to the website. The team can add, edit or hide items through the admin endpoints.

The Contact and Apply forms are not handled here. They are emailed by the site's own Next.js routes (`frontend/src/app/api/contact`, `frontend/src/app/api/apply`).

## Folder structure

```
backend/
├── app/
│   ├── main.py              # app factory: CORS, error handlers, routers, MongoDB lifecycle
│   ├── core/
│   │   ├── config.py        # settings from environment variables / .env
│   │   └── errors.py        # AppError + handlers → always {"error": "..."}
│   ├── db/mongo.py          # PyMongo client, collection names, indexes
│   ├── schemas/             # Pydantic models for each collection (validation)
│   ├── repositories/        # all PyMongo queries live here (routes never touch the DB directly)
│   ├── api/
│   │   ├── deps.py          # dependency injection (db, repositories, admin key)
│   │   └── routes/          # health, roles, content (clients, domains, articles, case studies), admin
│   └── seed/                # `python -m app.seed` loads the site content (JSON exported from frontend/src/data)
├── scripts/export_content.mjs  # re-exports frontend/src/data/*.ts to app/seed/*.json
├── tests/                   # pytest suite (in-memory MongoDB, no server needed)
├── requirements.txt / requirements-dev.txt
├── .env.example
├── Dockerfile               # the API as a container (also usable for hosting)
└── docker-compose.yml       # local: the API in Docker, plus an optional MongoDB container
```

To add a collection, add a schema, a repository and a route, then register the router in `main.py`.

## Run locally

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate            # macOS/Linux: source .venv/bin/activate
pip install -r requirements-dev.txt
copy .env.example .env            # macOS/Linux: cp .env.example .env  (then edit)

docker compose up -d              # or any MongoDB: local install, Atlas, etc.
python -m app.seed                # load clients, domains, roles, articles, case studies
uvicorn app.main:app --reload --port 8000
```

### With Docker (if Windows blocks the venv)

Windows **Smart App Control** blocks the unsigned compiled libraries Python installs (for example
`DLL load failed while importing _pydantic_core: An Application Control policy has blocked this file`).
Running the API in Docker avoids it. With Docker Desktop running and `.env` filled in:

```bash
cd backend
docker compose up --build api     # API on http://localhost:8000, using MongoDB on this PC
docker compose --profile db up --build   # or: API + a MongoDB container (set DOCKER_MONGODB_URI=mongodb://mongo:27017)
```

Code changes in `app/` reload automatically. Stop with `Ctrl+C`, or `docker compose down` if started with `-d`.

Then set `HALCER_API_URL=http://localhost:8000` in `frontend/.env.local` so the pages read from the database.

Interactive docs: http://localhost:8000/docs (hidden when `ENVIRONMENT=production`).

Tests: `pytest`

## Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `MONGODB_URI` | `mongodb://localhost:27017` | MongoDB connection string (Atlas: `mongodb+srv://…`) |
| `MONGODB_DB` | `halcer` | Database name |
| `CORS_ORIGINS` | `http://localhost:3000` | Comma-separated origins allowed to call the API from a browser |
| `ADMIN_API_KEY` | *(empty)* | Key for `/api/admin/*` (`X-API-Key` header). Empty = admin API off |
| `ENVIRONMENT` | `development` | `production` hides `/docs` |

## Collections

| Collection | Holds | Comes from |
|---|---|---|
| `clients` | Client logos: name, logo file, ratio, website | `frontend/src/data/clients.ts` |
| `job_domains` | Practice domains on the careers page | `DOMAINS` in `frontend/src/data/careers.ts` |
| `roles` | Job openings, with the job-page details (about, responsibilities, requirements, nice to have) | `ROLES` + `JOB_DETAILS` in `frontend/src/data/careers.ts` |
| `articles` | Insights articles, card fields and full body | `frontend/src/data/articles.ts` / `insights.ts` |
| `case_studies` | "Our Case Studies" projects, with sections, flow and result | `frontend/src/data/projects.ts` |
| `media.files` / `media.chunks` | Images uploaded in the admin panel (GridFS; created on the first upload) | admin panel uploads |

Every item is keyed by `slug` and has an `order` (lower is shown first). Items are hidden from the site with `is_published: false`; roles use `is_open: false` instead.

## Endpoints

All responses are JSON. Errors are always `{"error": "<message>"}`; validation errors add `details: [{field, message}]`.

| Method | Path | Used by | Notes |
|---|---|---|---|
| GET | `/api/health` | monitoring | `200 {status: ok}` or `503` if MongoDB is down |
| GET | `/api/clients` | home, services | Client logos, in display order |
| GET | `/api/domains?practice=ai` | careers page | Same fields as `Domain` (returns `id` = slug) |
| GET | `/api/roles?practice=ai` | careers pages | Open roles, same fields as `Role` plus job details |
| GET | `/api/roles/{slug}` | job page | `404` if closed |
| GET | `/api/articles?topic=` | insights page | Article cards (no body) |
| GET | `/api/articles/{slug}` | article page | Full article |
| GET | `/api/case-studies` | home page | Case study tiles (no body) |
| GET | `/api/case-studies/{slug}` | case study page | Full case study |
| GET | `/api/media/{id}.{ext}` | website | An uploaded image (the site serves it at `/media/{id}.{ext}`), cached for a year |
| POST | `/api/admin/media` | team | Upload an image (multipart `file`: JPG, PNG, WebP or GIF, up to 5 MB) → `{id, url}` |
| GET | `/api/admin/{collection}` | team | All items, including hidden ones |
| GET | `/api/admin/{collection}/{slug}` | team | One item, including hidden ones |
| PUT | `/api/admin/{collection}/{slug}` | team | Create/update an item (JSON body) |
| PUT | `/api/admin/{collection}/{slug}/visible` | team | `{"visible": true}` shows it on the site, `false` hides it |
| POST | `/api/admin/{collection}/reorder` | team | `{"slugs": [...]}` sets the display order |
| DELETE | `/api/admin/{collection}/{slug}` | team | Hide it; `?permanent=true` deletes it |

`{collection}` is `clients`, `domains`, `roles`, `articles` or `case-studies`. The website's admin panel (`/admin`) uses these endpoints; see below.

## Admin panel

The website has a signed-in admin panel at `/admin` for managing all five collections without touching code or JSON:

- **Dashboard:** counts per collection and the most recent changes.
- **Lists:** reorder with the arrows, publish/hide, view on the site, edit or delete.
- **Editors:** forms for every field, including article and case study sections. Article images can be uploaded directly (Upload tab) or given as an address (URL tab). Changes go live on the site as soon as they're saved.

Sign in with the admin key. Set the same value in two places: `ADMIN_API_KEY` here (`backend/.env`) and `HALCER_ADMIN_KEY` in `frontend/.env.local` (or Cloudflare for the live site). The key stays on the server; the browser only gets a signed, 8-hour session cookie.

## How the website uses it

The site's server components load content through `frontend/src/lib/content.ts`:
- With `HALCER_API_URL` set, pages read from this API and refresh at most every 60 seconds.
- Without it, or if the API is unreachable, pages use the built-in content in `frontend/src/data`, so the site never breaks because the backend is down.

After editing `frontend/src/data`, run `node scripts/export_content.mjs` and then `python -m app.seed` to update the database.

## Deploying

The frontend runs on Cloudflare Workers. This API is a standard Python service, so it needs its own host, for example Render, Railway, Fly.io, or a VM/container:

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 2
```

Use a managed MongoDB such as Atlas. Set `ENVIRONMENT=production`, `CORS_ORIGINS` to the live site URL, and a long random `ADMIN_API_KEY`. Then set `HALCER_API_URL` in Cloudflare to the API's URL.

## Hosting (Render + MongoDB Atlas)

- **Database:** MongoDB Atlas free cluster. Allow access from anywhere (0.0.0.0/0), because Render's free plan has
  no fixed IP. Copy the `mongodb+srv://` address.
- **API:** Render → New → Blueprint → this repo. `render.yaml` (repo root) creates the `halcer-api` web service from
  `backend/Dockerfile`; set `MONGODB_URI` and `ADMIN_API_KEY` when asked. Health check: `/api/health`.
  The container listens on Render's `PORT`.
- **Website (Cloudflare Worker `halcer-new`):** pages are pre-rendered when Cloudflare builds the site, so the backend
  address is needed in two places:
  - Settings → Build → Variables and secrets: `HALCER_API_URL` = the Render URL (build time: content for the pages).
  - Settings → Variables and Secrets: `HALCER_API_URL` (text) and `HALCER_ADMIN_KEY` (secret, same value as
    `ADMIN_API_KEY`) for the admin panel and uploaded images.
  `npm run build` runs `scripts/wake-backend.mjs` first, which wakes a sleeping free Render service so the build
  gets the database content instead of falling back to the built-in copy.
- **After editing content in the admin panel,** redeploy the website (Cloudflare → halcer-new → Deployments, or
  push to main) to publish it: pages are served from the build's cache.
