# ResourceHub

Structured learning-resource management & sharing platform.
**Batch → Module → Resources → Resource content**, managed by a single administrator and browsed by students.

**Stack:** React (Vite) + Tailwind · Node/Express · MongoDB (Mongoose) · JWT · Cloudinary

## Features
- One admin account (DB-enforced), seeded once, forced password change on first login, JWT sessions with real logout (token versioning)
- Batch / Module / Resource CRUD, activate/deactivate, publish/draft, drag-and-drop ordering (modules & resources)
- Cascade deletes that also remove Cloudinary assets
- Uploads (drag & drop, browse, multiple) → Cloudinary as **raw** assets, progress bar, extension + MIME validation, size limit, replace file, no DB record on failed upload
- Downloads with original filenames (streamed through the API), inline preview for PDF / images / text-like files
- Rich text editor (headings, lists, tables, code, links, paste from Word/Excel/web); HTML sanitized on server and in browser
- CSV / TSV / XLSX / XLS viewer: server-side pagination, sheet tabs, **Copy All / Copy Selected Rows / Copy Selected Cells** as tab-separated text that pastes straight into Excel / Google Sheets
- Student site: batches → modules → resources, breadcrumbs, search (global + per-module), type filter, sorting, previous/next navigation
- Admin: dashboard, file manager, text resources list, settings

## Quick start
Requirements: Node.js 18.17+ (20+ recommended), a MongoDB database (local or Atlas), a free Cloudinary account.

```bash
# 1. install
npm run install:all          # or: cd backend && npm i ; cd ../frontend && npm i

# 2. configure the backend
cp backend/.env.example backend/.env
#   edit backend/.env: MONGODB_URI, JWT_SECRET, CLOUDINARY_* values

# 3. create the one-time admin (reads ADMIN_USERNAME / ADMIN_PASSWORD from backend/.env)
npm run seed

# 4. run (two terminals)
npm run dev:backend          # http://localhost:5000/api/v1
npm run dev:frontend         # http://localhost:5173
```

Admin login: `http://localhost:5173/admin/login`
Initial credentials (from `.env.example`): **Admin_mansh / Mansh123@321** — you will be forced to change the password immediately. After seeding, delete `ADMIN_PASSWORD` from `.env`.

Student site: `http://localhost:5173/`

## Environment variables (backend/.env)
| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | ≥32 random characters (`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`) |
| `JWT_EXPIRES_IN` | Session length, default `8h` |
| `CLIENT_URL` | Allowed frontend origin(s), comma-separated (CORS) |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | Used only by `npm run seed` |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary credentials (server only) |
| `CLOUDINARY_FOLDER` | Root folder in Cloudinary (default `resourcehub`) |
| `CLOUDINARY_DELIVERY_TYPE` | `upload` (default) or `authenticated` (signed URLs) |
| `MAX_FILE_SIZE_MB` | Per-file limit (default 10 — Cloudinary free plan caps raw files at 10 MB) |
| `PREVIEW_MAX_ROWS` / `PREVIEW_MAX_FILE_MB` | CSV/Excel preview caps (5000 rows / 20 MB) |

Frontend (`frontend/.env`): `VITE_API_URL` — leave empty in dev (Vite proxies `/api`), set to e.g. `https://api.example.com/api/v1` in production.

## API overview (`/api/v1`)
- `auth`: `POST /login`, `POST /logout`, `GET /me`, `POST /change-password`
- `public` (no auth, published content only): `GET /batches`, `/batches/:id`, `/modules/:id`, `/resources/:id`, `/search?q=`
- `batches`, `modules`, `resources` (admin): CRUD, `PATCH /:id/status`, `PUT /reorder` `{parentId, ids}`
- `uploads` (admin): `POST /resources` (multipart `files[]`), `PUT /resources/:id/file`
- `files`: `GET /:id/download|preview|data` (students: published only; admin: everything), `GET /` (admin file manager)
- `admin/dashboard`, `settings` (admin)

Cloudinary public IDs and URLs are never returned by the API; every file is delivered through the API.

## Security notes
bcrypt hashing (via `bcryptjs`, same algorithm, no native build) · JWT + per-admin token version (logout / password change revokes tokens) · single-admin unique index · every admin route behind `authenticate → requireAdmin → requirePasswordChanged` · Helmet, CORS allow-list, rate limiting (10 auth attempts / 15 min) · zod validation · batch/module ownership verified server-side · extension + MIME allow-list (HTML/SVG/EXE are not allowed) · sanitized rich text · drafts/inactive content hidden from public APIs.

## Deployment
1. **Database:** MongoDB Atlas; put the URI in `MONGODB_URI`.
2. **Backend** (Render / Railway / a VPS): root `backend/`, build `npm install`, start `npm start`, set all env vars with `NODE_ENV=production` and `CLIENT_URL=<your frontend URL>`. Run `npm run seed` once (e.g. via the platform's shell), then remove `ADMIN_PASSWORD`.
3. **Frontend** (Netlify / Vercel / Cloudflare Pages): root `frontend/`, build `npm run build`, output `dist`, env `VITE_API_URL=https://<backend>/api/v1`. Add an SPA fallback (Netlify: `/* /index.html 200`; Vercel: rewrite to `/index.html`).
4. HTTPS is required in production (JWT travels in the `Authorization` header).

## Known limitations
- Files go through the server (memory) on upload and download: keep `MAX_FILE_SIZE_MB` modest.
- Cloudinary free plan: 10 MB per raw file.
- Excel preview shows cell display values (formulas show their cached results; charts/images are not rendered). Legacy `.xls` is parsed by SheetJS on a best-effort basis.
- The admin JWT lives in `localStorage`; for higher security move it to an httpOnly cookie.
- No automated test suite is included; verify the workflows below after setup.

## Manual test checklist
Admin login → forced password change → create batch → add modules → drag to reorder → upload PDF/CSV/XLSX/ZIP → create text resource (paste from Word) → publish → open student site → preview, download, copy CSV and paste into Excel → unpublish and confirm the student view hides it → delete module/batch and confirm Cloudinary assets are removed.
