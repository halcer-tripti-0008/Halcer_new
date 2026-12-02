# Halcer website

```
new_design/
├── frontend/            # the website: Next.js 16 + React 19 + TypeScript, deployed to Cloudflare Workers
│   ├── src/app/         #   pages, API routes (contact / apply emails) and the /admin panel
│   ├── src/components/  #   UI components (admin/ holds the admin panel's)
│   ├── src/data/        #   built-in content, used when the backend isn't configured
│   ├── src/lib/         #   helpers: content loaders, backend client, admin session
│   └── public/          #   images, logos, videos
├── backend/             # content API: FastAPI + MongoDB (PyMongo), see backend/README.md
└── design-references/   # design videos and screenshots (local only, not in git)
```

## Run locally

Two terminals:

```bash
# 1. Backend (needs MongoDB running on localhost:27017)
cd backend
.venv\Scripts\activate          # first time: python -m venv .venv && pip install -r requirements-dev.txt
uvicorn app.main:app --reload --port 8000
#    If Windows blocks it ("Application Control policy has blocked this file"), use Docker instead:
#    docker compose up --build api

# 2. Website
cd frontend
npm install                     # first time only
npm run dev                     # http://localhost:3000, admin panel at /admin
```

`frontend/.env.local` points the site at the backend (`HALCER_API_URL`) and holds the admin sign-in key (`HALCER_ADMIN_KEY`). Without them the site still runs, using the built-in content in `frontend/src/data`. See `frontend/.env.example` and `backend/.env.example`.

## Deploying

- **Website:** Cloudflare Workers builds and deploys `frontend/` on every push to `main`. It builds from the repo root: the root `package.json` builds `frontend/`, and the root `wrangler.jsonc` deploys it (keep it in sync with `frontend/wrangler.jsonc`). Setting the Worker's build root directory to `frontend` also works; the root files are then ignored.
- **Backend:** not deployed yet. It needs a Python host (for example Render or Railway) and MongoDB Atlas; see `backend/README.md`.
