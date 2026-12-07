# Eako HomeShop

> **Eako Homes — The Way to Smart Living**
> A full-stack e-commerce storefront and content-managed product catalogue for
> premium **home, hotel, restaurant, office and outdoor furniture** in Kenya.

<p align="center">
  <img src="./eako.png" alt="Eako Homes logo" width="180" />
</p>

<p align="center">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-14-000?logo=next.js&logoColor=white" />
  <img alt="React" src="https://img.shields.io/badge/React-18-149eca?logo=react&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind-3-38bdf8?logo=tailwindcss&logoColor=white" />
  <img alt="Flask" src="https://img.shields.io/badge/Flask-2.3-000?logo=flask&logoColor=white" />
  <img alt="SQLAlchemy" src="https://img.shields.io/badge/SQLAlchemy-3-d71f00?logo=sqlalchemy&logoColor=white" />
  <img alt="License" src="https://img.shields.io/badge/License-Apache%202.0-blue.svg" />
</p>

---

## Overview

**Eako HomeShop** is a two-part monorepo:

| Part | Tech | Role |
|------|------|------|
| **`backend/`** | Flask + SQLAlchemy + JWT | REST API, database models, admin CRUD, image uploads |
| **`frontend-next/`** | Next.js 14 (App Router, static export) | Public storefront + in-browser admin dashboard |

The frontend is a **fully static** Next.js site (`output: 'export'`) that talks to the
Flask REST API over `fetch` at runtime, which keeps hosting simple (static files on
`public_html`, Flask under `/api`).

### Features

- 🏠 **Storefront** — hero slides, promotions, testimonials, curated collections,
  product catalogue with search & filters, project gallery, and click-to-chat WhatsApp.
- 🛍️ **Catalogues** — products organised into categories & subcategories
  (Home, Hotel, Restaurant, Office, Outdoor) with images, specs and pricing.
- 🔐 **Admin dashboard** — JWT-protected CRUD for products, categories, projects,
  services, promotions, hero banners and site settings — all from the browser.
- 🖼️ **Image pipeline** — uploads processed with Pillow and persisted to `/uploads`.
- 🔎 **SEO ready** — server-generated `robots.txt` and `sitemap.xml`, per-page metadata,
  Open Graph tags, responsive images.
- 📱 **Responsive & fast** — Tailwind CSS, client-side data fetching with React Query,
  optimised static delivery.

---

## Tech stack

**Frontend**
- Next.js **14** (App Router, `output: 'export'`, `trailingSlash: true`)
- React **18**, Tailwind CSS **3**
- React Query (`@tanstack/react-query`) for client data fetching & caching
- `fetch`-based API client (`lib/api.js`) + admin client (`lib/admin.js`)

**Backend**
- Flask **2.3**, Flask-SQLAlchemy, Flask-Migrate, Flask-JWT-Extended, Flask-CORS
- Marshmallow serialisation, Bcrypt password hashing, Pillow image processing
- SQLite for development; MySQL/PostgreSQL ready for production

---

## Repository structure

```
Eako-HomeShop/
├── backend/                 # Flask REST API
│   ├── app/
│   │   ├── api/
│   │   │   ├── admin/       # JWT-protected admin endpoints
│   │   │   └── v1/          # public storefront endpoints
│   │   ├── config/          # development / production configs
│   │   ├── models/          # SQLAlchemy models
│   │   └── utils/           # helpers, image processor, validators
│   ├── instance/            # SQLite DB (dev)
│   ├── upload/              # uploaded media (dev)
│   ├── scripts/             # init_db.py, remove_category.py
│   ├── seed.py              # seed categories, settings & admin user
│   ├── run.py               # dev server entry point
│   ├── passenger_wsgi.py    # A2 Hosting / cPanel (Passenger) entry point
│   └── requirements.txt
│
└── frontend-next/           # Next.js static storefront + admin
    ├── app/                 # public pages + /admin routes + robots.js, sitemap.js
    ├── components/          # home, layout, product, admin, ui components
    ├── lib/                 # api.js, admin.js, hooks.js, helpers.js, constants.js
    ├── public/              # static assets (logo, etc.)
    ├── next.config.mjs
    └── package.json
```

---

## Getting started (local development)

### Prerequisites

- **Node.js 18+** and npm
- **Python 3.10+** (3.14 supported via `requirements-local.txt`, see notes below)

### 1. Backend — Flask API

```bash
cd backend

# create & activate a virtual environment
python3 -m venv venv
source venv/bin/activate            # Windows: venv\Scripts\activate

# install dependencies
pip install -r requirements.txt     # on Python 3.14 use: pip install -r requirements-local.txt

# seed the database (creates tables, categories, settings, admin user)
python seed.py

# run the dev server
python run.py                       # http://localhost:5000
```

> ⚠️ `seed.py` **drops and recreates** all tables. Use `scripts/init_db.py` instead to
> only create missing tables (safe to run on an existing database).

### 2. Frontend — Next.js

```bash
cd frontend-next

# configure the API base URL (must include /api)
cp .env.example .env.local           # default: NEXT_PUBLIC_API_URL=http://localhost:5000/api

npm install
npm run dev                          # http://localhost:3000
```

Run both servers at once (two terminals). The frontend browser client fetches from
`http://localhost:5000/api`, and CORS already allows `http://localhost:3000`.

---

## Environment variables

### Backend (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `FLASK_ENV` | `development` or `production` |
| `SECRET_KEY` | Flask session secret |
| `JWT_SECRET_KEY` | Secret used to sign JWT tokens |
| `DATABASE_URL` | SQLAlchemy URL (defaults to local SQLite) |
| `CORS_ORIGINS` | Comma-separated allowed origins |
| `UPLOAD_FOLDER` | Directory for uploaded media |

### Frontend (`frontend-next/.env.local` / `.env.production`)

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Base URL of the Flask API **including `/api`** (compiled in at build time) |

---

## Admin dashboard

The admin UI lives at **`/admin`** in the frontend and is protected by JWT auth.

1. Visit `http://localhost:3000/admin/login`.
2. Log in with the seeded credentials:

   ```
   Username: admin
   Password: admin123
   ```

> 🔒 **Change the default password before going live** and rotate `JWT_SECRET_KEY`.

From the dashboard you can manage **products, categories, projects, services,
promotions, hero banners and site settings**, including image uploads.

---

## API reference

Base URLs:

- Public: `GET {API_URL}/v1/...`
- Admin: `{API_URL}/admin/...` (requires `Authorization: Bearer <token>`)

### Public endpoints (sample)

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/v1/products` | Paginated products. Filters: `page`, `per_page`, `category_id`, `search`, `featured`, `new`, `bestseller`, `order_by` (`price_asc` / `price_desc`) |
| `GET` | `/v1/categories` | Active categories (with `image_url`) |
| `GET` | `/v1/projects` | Completed projects |
| `GET` | `/v1/services` | Interior design services |
| `GET` | `/v1/homepage/hero` | Active hero slides |
| `GET` | `/v1/promotions` | Active promotions |
| `GET` | `/v1/settings` | Public site settings |

### Admin endpoints (sample)

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/admin/login` | Obtain a JWT (`data.token`) |
| `GET/POST/PUT/DELETE` | `/admin/categories[/:id]` | Category CRUD |
| `POST/DELETE` | `/admin/categories/:id/image` | Upload / remove category image |
| `GET/POST/PUT/DELETE` | `/admin/products[/:id]` | Product CRUD |
| `GET/POST/PUT/DELETE` | `/admin/projects[/:id]` | Project CRUD |
| `GET/POST/PUT/DELETE` | `/admin/services[/:id]` | Service CRUD |
| `GET/POST/PUT/DELETE` | `/admin/promotions[/:id]` | Promotion CRUD |
| `GET/POST/PUT/DELETE` | `/admin/hero[/:id]` | Hero banner CRUD |
| `GET/PUT` | `/admin/settings` | Site settings |

All admin request bodies are nested under a `data` key, e.g.:

```json
{ "data": { "name": "Sofas", "slug": "sofas", "is_active": true } }
```

---

## Build & deployment (A2 Hosting / cPanel)

The site is designed for **static frontend + Flask API** under `/api`.

### 1. Build the static frontend

```bash
cd frontend-next
NEXT_PUBLIC_API_URL=https://eakohomes.co.ke/api npm run build   # emits ./out
```

Upload the **contents of `out/`** (including `.htaccess` and `404.html`) to the site's
`public_html`.

### 2. Deploy the Flask API

- Use cPanel **Setup Python App** with the app root at `backend/` and the entry file
  `passenger_wsgi.py` (callable `application`).
- Set environment variables in the Python app panel:
  `CORS_ORIGINS`, `DATABASE_URL`, `SECRET_KEY`, `JWT_SECRET_KEY`, `UPLOAD_FOLDER`,
  and optionally `PASSENGER_PYTHON`.
- Ensure the public API is reachable at `https://eakohomes.co.ke/api`.

> `NEXT_PUBLIC_API_URL` is **baked into the bundle at build time** — set it before
> running `npm run build`.

---

## Python 3.14 note

The pinned `requirements.txt` (Pillow 10, bcrypt 4) has no wheels for Python 3.14.
On a 3.14 machine, install `requirements-local.txt` instead (it relaxes only those two
packages). Production on A2 Hosting keeps using `requirements.txt` with a supported
Python version.

---

## License

Licensed under the **Apache License 2.0** — see [`LICENSE`](./LICENSE).

---

## Contact

**Eako Homes / Eako Holdings Ltd**
📞 +254 725 647 647 · 💬 WhatsApp `254725647647` · 🌐 https://eakohomes.co.ke

