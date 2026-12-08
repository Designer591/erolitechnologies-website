# EROLITECHNOLOGIES Official Full-Stack Platform

Official website, quotation & enquiry system, software catalogue, school solutions showcase, and secure administration dashboard for **EROLITECHNOLOGIES** (founded by **Erol Taonga Mbire**, Harare, Zimbabwe).

> **Legal Status Notice:** EROLITECHNOLOGIES is an independent technology services brand. It is not currently incorporated as a Private Limited Company.

> **Original Project Preserved:** The initial single-page Vite project remains intact in `../erolitechnologies-website/`.

## Architecture & Project Structure

```text
erolitechnologies/
├── client/                     # React + Vite + React Router + Framer Motion frontend
│   ├── public/                 # favicon.svg, robots.txt, sitemap.xml, .htaccess
│   └── src/
│       ├── components/         # BrandLogo, EnquiryForm, ProductMockupModal, StatusBadge, Admin managers
│       ├── hooks/              # SiteContext, AuthContext, usePageMeta SEO hook
│       ├── layouts/            # PublicLayout (header, nav, footer, WhatsApp CTA)
│       ├── pages/              # Home, About, Services, School Solutions, Products, Portfolio, Contact/Quote, Privacy, Admin
│       ├── services/           # REST API client + resilient catalog fallback
│       └── styles/             # Modular CSS design system (tokens, global, layout, pages, admin)
├── server/                     # Node.js + Express + MySQL REST API
│   ├── src/
│   │   ├── config/             # Environment loader & mysql2 prepared-statement pool
│   │   ├── controllers/        # Public, Auth, and Admin controllers
│   │   ├── middleware/         # JWT cookie auth, RBAC, rate limiters, magic-byte image uploads, error handling
│   │   ├── routes/             # /api, /api/auth, /api/admin
│   │   ├── services/           # Customer upsert, activity logging, PDFKit quotation generator
│   │   ├── validators/         # Zod request schemas
│   │   └── scripts/            # migrate.js, seed.js, backup.js
│   └── tests/                  # Node built-in test suite
├── database/
│   ├── migrations/             # 001_initial_schema.sql (11 tables incl. admins, enquiries, quotations, etc.)
│   ├── seeds/                  # 001_seed_data.sql (9 services, 3 products, 5 demo portfolio projects, settings)
│   └── backups/                # Output directory for database backup scripts
├── php-api/                    # Shared-hosting PHP 7.4+/8.x + MySQL PDO drop-in API adapter for erolitechnologies.xo.je
├── .env.example
├── DEPLOYMENT.md
└── README.md
```

## Quick Start (Local Development)

### 1. Prerequisites
- Node.js 20 LTS or newer
- MySQL 5.7+ / 8.0+ or MariaDB 10.4+
- Yarn (via `corepack yarn`) or npm

### 2. Configure Environment Variables
Copy `.env.example` to `.env` (or `server/.env`) and set strong values:

```bash
cp .env.example .env
```

Set at minimum:
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- `JWT_SECRET` (at least 32 random characters; generate with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`)
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`

### 3. Install Dependencies
```bash
corepack yarn --cwd client install
corepack yarn --cwd server install
```

### 4. Run Database Migrations & Seed Initial Data
Ensure MySQL / MariaDB is running, then run:

```bash
corepack yarn db:migrate
corepack yarn db:seed
```

### 5. Start Backend & Frontend
In two terminals:

```bash
# Terminal 1: Express API on http://localhost:5000
corepack yarn server:dev

# Terminal 2: React + Vite dev server on http://localhost:5173
corepack yarn client:dev
```

Vite automatically proxies `/api` and `/uploads` requests to `http://127.0.0.1:5000`.

## Production Build & Tests

```bash
# Run backend unit & validation tests
corepack yarn test:server

# Build optimized frontend bundle to client/dist/
corepack yarn client:build

# Create timestamped SQL database backup in database/backups/
corepack yarn db:backup
```

## Significant Changes from Original Single-Page Site
1. Expanded from a single scrolling landing page (`erolitechnologies-website/src/main.jsx`) into a multi-page React Router architecture covering Home, About Us, Services (all 9 services), School Solutions (11 school modules + dedicated demo form), Products, Portfolio (category-filtered demonstrations), Contact / Quotation Request, Privacy Notice, and Protected Admin Dashboard.
2. Preserved the exact `E.` + `EROLITECHNOLOGIES` navy/electric-blue identity while resolving narrow-viewport hero visual overlap and upgrading contrast and responsiveness.
3. Added a complete Node.js + Express + MySQL backend with prepared statements, Zod validation, `bcryptjs` hashing, `httpOnly` JWT cookies, RBAC, rate limiting, verified raster image uploads, activity logging, and server-side PDF quotation exports (`pdfkit`).
4. Added `php-api/` compatibility adapter so the platform can deploy natively to InfinityFree (`erolitechnologies.xo.je`) where Node.js hosting is unavailable.
