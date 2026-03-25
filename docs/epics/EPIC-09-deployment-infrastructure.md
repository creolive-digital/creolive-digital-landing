# EPIC-09 — Deployment & Infrastructure

**Status:** Ready for Development
**Priority:** P0 — Must Have (Final Epic before Go-Live)
**Effort:** M (Medium)
**Phase:** 1
**Depends On:** All previous epics (EPIC-01 through EPIC-08)

---

## Goal

Deploy the complete CREOLIVE DIGITAL website and admin panel to the Contabo VPS — fully configured with Nginx, SSL, systemd process management, and environment variables — so the site goes live securely, reliably, and maintainably.

---

## Why This Matters

A product that lives only on a developer's laptop is not a product. Deployment is the moment all the work becomes real. Done right, it establishes a repeatable, low-risk deployment process. Done wrong, it creates fragile, undocumented infrastructure that breaks at 2 AM.

---

## User Stories

### US-09-01 — Contabo VPS Server Setup
**As a** system administrator,
**I want** the Contabo VPS configured with all required software and security hardening,
**So that** it is a stable, secure foundation for the application.

**Acceptance Criteria:**
- [ ] OS: Ubuntu 22.04 LTS (or latest Ubuntu LTS available)
- [ ] System updated: `apt update && apt upgrade -y`
- [ ] Packages installed: `nginx`, `dotnet-sdk-8.0`, `mssql-server`, `certbot`, `python3-certbot-nginx`, `ufw`, `fail2ban`, `git`, `curl`, `unzip`
- [ ] UFW firewall configured:
  - Allow SSH (port 22)
  - Allow HTTP (port 80)
  - Allow HTTPS (port 443)
  - Deny all other inbound
  - Enable UFW
- [ ] Fail2Ban configured: protects SSH and Nginx (blocks IPs after 5 failed attempts within 10 minutes)
- [ ] Non-root deploy user created: `creolive-deploy` (no sudo)
- [ ] SSH key authentication enforced (password auth disabled in `/etc/ssh/sshd_config`)
- [ ] `root` SSH login disabled
- [ ] Automatic security updates enabled (`unattended-upgrades`)
- [ ] Swap file created: 2GB (protects against OOM on low-RAM VPS)

---

### US-09-02 — MS SQL Server Setup
**As a** system administrator,
**I want** MS SQL Server installed, configured, and secured on the VPS,
**So that** the application database is available and protected.

**Acceptance Criteria:**
- [ ] MS SQL Server 2022 Express (or Standard) installed via Microsoft repository
- [ ] SQL Server service enabled and started: `systemctl enable mssql-server`
- [ ] SA password set via `mssql-conf` (strong password, stored in password manager)
- [ ] MS SQL Server bound to `127.0.0.1` only (not exposed to public internet — port 1433 not in UFW allow list)
- [ ] `CreoliveDigital` database created
- [ ] Dedicated application DB user created with least privilege (SELECT, INSERT, UPDATE, DELETE on CreoliveDigital only — no DROP TABLE, no sysadmin)
- [ ] Application connection string uses application DB user (never SA)
- [ ] EF Core migrations applied: `dotnet ef database update`
- [ ] Seed data applied: default admin account, default SiteSettings, default NavItems, default SocialMedia
- [ ] Database automated backup script created: daily backup to `/var/backups/creolive/db/`, retains last 7 days
- [ ] Backup cron job scheduled: `0 2 * * * /usr/local/bin/backup-creolive-db.sh`

---

### US-09-03 — ASP.NET Core API Deployment
**As a** system administrator,
**I want** the .NET API published and running as a systemd service,
**So that** it starts automatically on boot and restarts on crash.

**Acceptance Criteria:**
- [ ] Application published: `dotnet publish -c Release -o /var/www/creolive/api`
- [ ] `appsettings.Production.json` created on server (not in git) with:
  - Connection string (application user credentials)
  - JWT secret key (32+ character random string)
  - SMTP credentials
  - Allowed origins (production domain)
  - File storage path
- [ ] Environment variables set via systemd service file (no secrets in appsettings in git)
- [ ] Systemd service file created: `/etc/systemd/system/creolive-api.service`
  ```ini
  [Unit]
  Description=CREOLIVE DIGITAL API
  After=network.target

  [Service]
  User=creolive-deploy
  WorkingDirectory=/var/www/creolive/api
  ExecStart=/usr/bin/dotnet /var/www/creolive/api/CreoliveDigital.API.dll
  Restart=always
  RestartSec=10
  Environment=ASPNETCORE_ENVIRONMENT=Production
  Environment=ASPNETCORE_URLS=http://localhost:5000

  [Install]
  WantedBy=multi-user.target
  ```
- [ ] Service enabled and started: `systemctl enable creolive-api && systemctl start creolive-api`
- [ ] Health check verified: `curl http://localhost:5000/health` returns 200
- [ ] API logs accessible: `journalctl -u creolive-api -f`
- [ ] File storage directory created: `/var/www/creolive/uploads/` with correct ownership (`creolive-deploy`)

---

### US-09-04 — Angular Frontend Build & Deployment
**As a** system administrator,
**I want** the Angular app built for production and deployed to the correct directory,
**So that** Nginx can serve it as static files.

**Acceptance Criteria:**
- [ ] Production build command: `ng build --configuration=production`
- [ ] Build output deployed to: `/var/www/creolive/browser/`
- [ ] All files owned by `creolive-deploy` user
- [ ] `index.html` present at `/var/www/creolive/browser/index.html`
- [ ] All asset filenames are content-hashed (confirmed by build output)
- [ ] `favicon.ico` present in browser root
- [ ] Build size verified: initial bundle ≤ 200KB gzipped (check with `ng build --stats-json`)

---

### US-09-05 — Nginx Configuration
**As a** system administrator,
**I want** Nginx configured to serve the Angular SPA, proxy API requests, and serve uploaded files,
**So that** all three concerns are handled correctly with a single entry point.

**Acceptance Criteria:**
- [ ] Nginx config file: `/etc/nginx/sites-available/creolive.conf`
- [ ] Symlinked: `ln -s /etc/nginx/sites-available/creolive.conf /etc/nginx/sites-enabled/`
- [ ] Default site disabled: `rm /etc/nginx/sites-enabled/default`
- [ ] Configuration covers:
  - Port 80 → redirect to HTTPS 301
  - `www.creolive.digital` → redirect to `creolive.digital` (canonical domain)
  - HTTPS (443) server block:
    - SSL certificates (Let's Encrypt paths)
    - `root /var/www/creolive/browser`
    - `location /api/` → proxy_pass `http://localhost:5000`
    - `location /uploads/` → alias `/var/www/creolive/uploads/`, caching headers
    - `location /` → `try_files $uri $uri/ /index.html` (SPA fallback)
    - Gzip enabled for text types
    - HTTP/2 enabled (`listen 443 ssl http2`)
    - Security headers (X-Frame-Options, X-Content-Type-Options, HSTS, CSP)
    - Static asset cache: `Cache-Control: public, max-age=31536000, immutable`
    - HTML cache: `Cache-Control: no-cache`
- [ ] `nginx -t` passes (configuration valid)
- [ ] Nginx reloaded: `systemctl reload nginx`

---

### US-09-06 — SSL Certificate (Let's Encrypt)
**As a** website visitor,
**I want** the site to be served over HTTPS,
**So that** my connection is encrypted and my browser shows the padlock.

**Acceptance Criteria:**
- [ ] Certbot installed
- [ ] Certificate obtained: `certbot --nginx -d creolive.digital -d www.creolive.digital`
- [ ] Certificate auto-renewal configured: `certbot renew --dry-run` passes
- [ ] Cron job or systemd timer for auto-renewal active (certbot installs this automatically)
- [ ] HTTPS works: `https://creolive.digital` loads correctly
- [ ] HTTP redirects to HTTPS: `curl -I http://creolive.digital` returns 301 to HTTPS
- [ ] SSL rating: A or A+ on SSL Labs (`ssllabs.com/ssltest`)
- [ ] HSTS header present: `Strict-Transport-Security: max-age=31536000; includeSubDomains`

---

### US-09-07 — Deployment Process Documentation
**As a** developer,
**I want** a documented deployment process for future updates,
**So that** any team member can deploy a new version without needing to reverse-engineer the setup.

**Acceptance Criteria:**
- [ ] `docs/deployment-guide.md` created with:
  - Prerequisites checklist
  - Step-by-step: deploy backend update
  - Step-by-step: deploy frontend update
  - How to check API logs: `journalctl -u creolive-api`
  - How to restart API: `systemctl restart creolive-api`
  - How to run DB migrations on server
  - How to renew SSL manually if auto-renewal fails
  - How to restore database from backup
  - Environment variables reference (names, not values)
- [ ] Deployment script created: `scripts/deploy-api.sh` (pull, build, publish, restart service)
- [ ] Deployment script created: `scripts/deploy-web.sh` (pull, build, copy to browser dir)
- [ ] Scripts tested and working

---

### US-09-08 — Smoke Test & Go-Live Checklist
**As a** product owner,
**I want** a final pre-launch verification of all critical functionality,
**So that** we go live with full confidence the site works end-to-end in production.

**Acceptance Criteria:**
- [ ] **Public Landing Page**
  - [ ] Homepage loads at `https://creolive.digital`
  - [ ] All 9 sections render with live data
  - [ ] Theme toggle works (dark/light)
  - [ ] Smooth scroll navigation works
  - [ ] Contact form submits and admin receives email
  - [ ] Portfolio modal opens correctly
  - [ ] Blog section shows posts
  - [ ] Footer social links work
- [ ] **Blog**
  - [ ] `/blog` page loads
  - [ ] Individual blog post page loads
  - [ ] SEO meta tags visible in page source
- [ ] **Admin Panel**
  - [ ] `/admin/login` page loads
  - [ ] Login with correct credentials succeeds
  - [ ] Login with wrong credentials shows error
  - [ ] Dashboard loads with stats
  - [ ] Add a test service → appears on public site
  - [ ] Add a test portfolio item with image → appears on public site
  - [ ] Delete test items after verification
  - [ ] Logout works
- [ ] **Security**
  - [ ] `https://creolive.digital` — SSL padlock green
  - [ ] `http://creolive.digital` — redirects to HTTPS
  - [ ] `/admin/*` without login — redirects to `/admin/login`
  - [ ] `/api/v1/admin/*` without JWT — returns 401
  - [ ] `/api/v1/admin/*` with expired JWT — returns 401
  - [ ] Security headers present (checked via `securityheaders.com`)
- [ ] **Performance**
  - [ ] Lighthouse score ≥ 90 in all categories
  - [ ] No console errors in production

---

## Deployment Architecture Diagram

```mermaid
flowchart TD
    DEV[Developer Machine] -->|git push to main| REPO[Git Repository]
    REPO -->|Manual or script trigger| VPS[Contabo VPS]

    subgraph VPS[Contabo VPS — Ubuntu 22.04]
        NGINX[Nginx :80/:443]
        API[.NET 8 API :5000<br/>systemd service]
        MSSQL[MS SQL Server<br/>:1433 local only]
        FILES[/var/www/creolive/uploads/]
        STATIC[/var/www/creolive/browser/<br/>Angular static files]

        NGINX -->|/api/* proxy| API
        NGINX -->|/* static| STATIC
        NGINX -->|/uploads/* static| FILES
        API --> MSSQL
        API --> FILES
    end

    INTERNET((Internet :443)) --> NGINX
    CERTBOT[Certbot<br/>Let's Encrypt] -.->|renews SSL| NGINX

    style NGINX fill:#0052A5,color:#fff
    style API fill:#8DC63F,color:#333
    style MSSQL fill:#ED1C24,color:#fff
```

---

## Dependencies

| Dependency | Type |
|------------|------|
| All EPIC-01 through EPIC-08 complete and merged | Prerequisite |
| Contabo VPS access (SSH credentials) | Infrastructure |
| Domain `creolive.digital` DNS pointed to VPS IP | Infrastructure |
| Production SMTP credentials available | Config |
| Strong JWT secret key generated | Config |

---

## Definition of Done

- [ ] Website live at `https://creolive.digital`
- [ ] All smoke tests pass
- [ ] Admin can log in and manage content in production
- [ ] Contact form submissions received in email
- [ ] SSL A+ rating on SSL Labs
- [ ] Security headers score A on `securityheaders.com`
- [ ] Lighthouse ≥ 90 in production
- [ ] API service auto-restarts after simulated crash (`systemctl kill creolive-api` test)
- [ ] Database backup runs and produces valid backup file
- [ ] Deployment guide document complete and reviewed
- [ ] Go-live sign-off obtained from Product Owner
