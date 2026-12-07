# Eako Homes — Next.js frontend

A brand-new **static Next.js 14 (App Router)** storefront for **Eako Homes / Eako Holdings Ltd**
("The Way to Smart Living"), reusing the existing **Flask REST API** in `../backend`.

## Architecture (follows the A2 Hosting static + Flask rule)

- `output: 'export'` → builds a fully static site into `out/`.
- `trailingSlash: true` + `images: { unoptimized: true }`.
- **No** API routes, server actions, middleware, `cookies()/headers()`, or SSR data fetching.
- All data is fetched **client-side** with `fetch` to `process.env.NEXT_PUBLIC_API_URL`.
- Detail pages use query routes (`/product?slug=…`, `/project?slug=…`, `/category?slug=…`)
  so every route is statically exportable without `generateStaticParams`.
- Images are referenced as static/external URLs (WebP). The API's relative
  `/uploads/...` paths are resolved against the API origin in `lib/api.js`.

## Branding

- Logo: `public/eako.png`.
- Phone / WhatsApp: `+254 725 647 647` (`254725647647`).
- Palette: deep forest green + leaf green + mint + warm sand (distinct from Speranka).
- Collections: Home, Hotel, Restaurant, Office, Outdoor furniture.

## Local development

```bash
cd frontend-next
cp .env.example .env.local        # NEXT_PUBLIC_API_URL=http://localhost:5000/api
npm install
npm run dev                       # http://localhost:3000
```

`npm run dev` prints `Environments: .env.local`, so the browser talks to
`http://localhost:5000/api` (CORS already allows `http://localhost:3000`).

Run the Flask API separately (in a second terminal):

```bash
cd ../backend
python3 -m venv venv
./venv/bin/python -m pip install -r requirements.txt
./venv/bin/python seed.py          # drops+recreates tables, creates Eako categories + settings
./venv/bin/python run.py           # http://localhost:5000
```

Then open <http://localhost:3000>. Routes (all `trailingSlash`): `/`,
`/about/`, `/category/?slug=…`, `/contact/`, `/product/?slug=…`,
`/project/?slug=…`, `/projects/`, `/search/`.

> **Python 3.14 note:** the pinned `requirements.txt` (Pillow 10, bcrypt 4)
> predates Python 3.14 and has no wheels for it. On a 3.14 PC use
> `requirements-local.txt` instead, which relaxes only those two packages:
>
> ```bash
> ./venv/bin/python -m pip install -r requirements-local.txt
> ```
>
> Production on A2 Hosting keeps using `requirements.txt`.

## Build the static site

```bash
cd frontend-next
npm run build                     # emits ./out
```

`NEXT_PUBLIC_API_URL` is compiled into the bundle at build time. Set it in
`.env.production` (or the shell) **before** building:

```bash
NEXT_PUBLIC_API_URL=https://eakohomes.co.ke/api npm run build
```

## Deploy to A2 Hosting (cPanel)

1. Build locally → upload the contents of `out/` to the site's `public_html`
   (this includes the `.htaccess` and `404.html`).
2. Deploy the Flask app via **Setup Python App**, with the app root at `../backend`
   and the application entry file `passenger_wsgi.py` (callable `application`).
3. In the Python app's environment variables set:
   - `CORS_ORIGINS=https://eakohomes.co.ke,https://www.eakohomes.co.ke`
   - `DATABASE_URL`, `SECRET_KEY`, `JWT_SECRET_KEY`, `UPLOAD_FOLDER`
   - `PASSENGER_PYTHON` (path shown by cPanel) — optional.
4. Ensure the API base the frontend calls (`NEXT_PUBLIC_API_URL`, e.g.
   `https://eakohomes.co.ke/api`) points at the Flask deployment under `/api`.
5. Serve uploaded media from static storage / a WebP pipeline, not through Flask
   (the existing `/uploads` static route is only a fallback for local dev).
