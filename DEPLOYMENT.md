# Deployment Guide — erolitechnologies.xo.je

## Hosting Provider Assessment (`erolitechnologies.xo.je`)

The `.xo.je` subdomain is provided by **InfinityFree** (iFastNet shared infrastructure):
- **Supported natively:** Static HTML/JS/CSS, **PHP 8.x**, **MySQL / MariaDB databases** (via phpMyAdmin), `.htaccess` URL rewrites, and free SSL certificates.
- **Not supported:** Persistent Node.js server processes (`node server.js`), SSH shells, and external remote MySQL connections from external servers.

Because of this hosting constraint, two verified deployment paths are provided below.

---

## Option A: Native InfinityFree Deployment (`erolitechnologies.xo.je`) — PHP + MySQL

Use this option if hosting everything directly on your InfinityFree `erolitechnologies.xo.je` account with zero extra hosting cost.

### 1. Create MySQL Database in InfinityFree Control Panel
1. Log in to InfinityFree Client Area → Control Panel → **MySQL Databases**.
2. Create a database (e.g. `epiz_XXXX_eroli`) and note the **MySQL Hostname** (e.g. `sqlXXX.infinityfree.com`), **Username**, **Password**, and **Database Name**.
3. Open **phpMyAdmin** for that database and import in order:
   - `database/migrations/001_initial_schema.sql`
   - `database/migrations/002_search_indexes.sql`
   - `database/seeds/001_seed_data.sql`
4. Create your initial admin account by generating a bcrypt hash locally with Node or PHP:
   ```bash
   node -e "const b=require('./server/node_modules/bcryptjs'); console.log(b.hashSync('YOUR_STRONG_PASSWORD', 12))"
   ```
   Then run in phpMyAdmin SQL tab:
   ```sql
   INSERT INTO admins (full_name, email, password_hash, role, is_active)
   VALUES ('Erol Taonga Mbire', 'eroltafs@gmail.com', '<PASTE_BCRYPT_HASH>', 'super_admin', 1);
   ```

### 2. Build Frontend & Prepare `htdocs/`
```bash
corepack yarn --cwd client build
```
Upload to your domain's `htdocs/` folder on InfinityFree:
1. All contents of `client/dist/` directly into `htdocs/` (includes `.htaccess`, `robots.txt`, `sitemap.xml`, `index.html`, `assets/`).
2. Create `htdocs/api/` and upload the contents of `php-api/` into `htdocs/api/`.
3. Inside `htdocs/api/`, copy `config.example.php` to `config.local.php`, update `db_host`, `db_name`, `db_user`, `db_pass`, and set a 64-character random `app_secret`.
4. Create an empty writable directory `htdocs/uploads/`.

### 3. HTTPS / SSL & Domain DNS
1. In InfinityFree Client Area → **Free SSL Certificates**, issue a Let's Encrypt / ZeroSSL certificate for `erolitechnologies.xo.je` and install it in Control Panel → **SSL/TLS**.
2. Once SSL is active, uncomment or add HTTPS redirect rules in `htdocs/.htaccess`:
   ```apache
   RewriteCond %{HTTPS} off
   RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
   ```
3. `.xo.je` subdomains automatically use InfinityFree nameservers; if connecting a custom `.co.zw` / `.com` domain later, point its nameservers or `A` / `CNAME` records to the exact values shown in your hosting control panel.

---

## Option B: Full Node.js + Express + MySQL Deployment (VPS / Railway / Render)

Use this option when hosting on a Node.js-capable server (Ubuntu VPS, Railway, Render, or Fly.io) with managed MySQL:

1. Provision a MySQL 8+ / MariaDB 10.4+ database.
2. Clone the repository and configure `server/.env` from `.env.example` with `NODE_ENV=production`, `COOKIE_SECURE=true`, strong `JWT_SECRET`, and `CLIENT_ORIGIN=https://your-domain`.
3. Install dependencies and run migrations + seed:
   ```bash
   corepack yarn --cwd client install && corepack yarn --cwd client build
   corepack yarn --cwd server install --production
   corepack yarn db:migrate
   corepack yarn db:seed
   ```
4. Start the Express server (which serves both `/api/*` and the built `client/dist/` SPA when present):
   ```bash
   pm2 start server/src/index.js --name erolitechnologies
   ```
5. Put Nginx or Caddy in front with HTTPS (Let's Encrypt) and `proxy_pass http://127.0.0.1:5000`, setting `TRUST_PROXY=true` in `.env`.

---

## Database Backups & Security Maintenance

### Scheduled Backups
Run manually or via cron / Windows Task Scheduler:
```bash
corepack yarn db:backup
```
Backups are written to `database/backups/<db>-<timestamp>.sql`. On InfinityFree, export periodic `.sql` backups directly via **phpMyAdmin → Export**.

### Security Checklist Before Launch
- Replace `JWT_SECRET` / `app_secret` with a fresh random 64-character secret.
- Change the initial seeded `ADMIN_PASSWORD` immediately after first sign-in via **Admin → Content & Security**.
- Verify `COOKIE_SECURE=true` once HTTPS is active.
- Ensure `php-api/config.local.php` and `.env` are never publicly committed.
