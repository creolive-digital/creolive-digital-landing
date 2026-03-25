# CREOLIVE DIGITAL — Company Website

> **Where Imagination Becomes Real**
>
> Full-stack company landing page & admin CMS built with Angular 21 + ASP.NET Core 9.

---

## Overview

| Layer | Technology | Location |
|-------|-----------|----------|
| Frontend | Angular 21 (Standalone, Signals) | `creolive-web/` |
| Backend | ASP.NET Core 9 Web API (Clean Architecture) | `CreoliveDigital/` |
| Database | MS SQL Server 2022 | EF Core migrations |
| Deployment | Nginx + Let's Encrypt on Contabo VPS | `deploy/` |

---

## Features

### Public Site
- **Landing page** — Hero, Services, Portfolio, Testimonials, Blog preview, Contact form
- **Blog** — Tag filtering, load-more pagination, full post detail with related articles
- **SEO** — Meta tags, Open Graph, Twitter Cards, JSON-LD structured data, sitemap.xml

### Admin Panel (`/admin`)
- Dashboard with lead stats and quick actions
- Navigation Manager — drag-and-drop reorder, visibility toggles
- Services Manager — full CRUD with drag-and-drop sort
- Portfolio Manager — items + categories + gallery images
- Testimonials Manager — interactive star ratings, drag-and-drop sort
- Social Media Manager — bulk URL updates per platform
- Site Settings — 4-tab form (General, Hero, Contact Info, Stats)
- Blog Manager — post editor, draft/publish toggle, tag management
- Leads Manager — filter, search, bulk actions, CSV export, email notifications
- File Upload — drag-and-drop, progress bar, server-side WebP conversion

---

## Prerequisites

| Tool | Version |
|------|---------|
| Node.js | 22 LTS |
| Angular CLI | `npm i -g @angular/cli@21` |
| .NET SDK | 9.0+ |
| MS SQL Server | 2022 / Express |
| dotnet-ef | `dotnet tool install -g dotnet-ef` |

---

## Local Development

### Backend

```bash
cd CreoliveDigital

# Apply migrations
dotnet ef database update \
  --project src/CreoliveDigital.Infrastructure \
  --startup-project src/CreoliveDigital.API

# Run API — http://localhost:5000
# Swagger UI — http://localhost:5000/swagger
cd src/CreoliveDigital.API && dotnet run
```

### Frontend

```bash
cd creolive-web
npm install
ng serve        # http://localhost:4200
```

---

## Configuration

Create `CreoliveDigital/src/CreoliveDigital.API/appsettings.Development.json` (gitignored):

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=CreoliveDigital;Trusted_Connection=True;Encrypt=False;"
  },
  "Jwt": {
    "Key": "YOUR_MIN_32_CHAR_SECRET_KEY_HERE",
    "Issuer": "https://localhost:5000",
    "Audience": "https://localhost:4200"
  },
  "Smtp": {
    "Host": "localhost",
    "Port": 587,
    "Username": "",
    "Password": "",
    "From": "noreply@creolive.digital"
  },
  "Cors": {
    "AllowedOrigins": ["http://localhost:4200"]
  }
}
```

---

## Default Admin Credentials (Development Only)

> **Change these immediately in production.**

| Field | Value |
|-------|-------|
| Username | `admin` |
| Password | `Admin@123!` |

---

## Deployment

See `deploy/` for step-by-step scripts:

| Script | Purpose |
|--------|---------|
| `01-vps-setup.sh` | Ubuntu 22.04 VPS hardening + .NET / Nginx install |
| `02-mssql-setup.sh` | MS SQL Server 2022 install and database creation |
| `03-api-deploy.sh` | Publish API + register systemd service |
| `04-frontend-deploy.sh` | Production Angular build + rsync to server |
| `05-nginx.conf` | Nginx site config — HTTP/2, Gzip, SSL, SPA routing |
| `06-ssl-setup.sh` | Let's Encrypt SSL certificate via Certbot |
| `07-deploy-update.sh` | Routine update (pull → migrate → publish → restart) |
| `08-smoke-test.sh` | Post-deploy health checks against production URL |

---

## Project Structure

```
creolive-digital-landing/
├── creolive-web/                   # Angular 21 frontend
│   └── src/app/
│       ├── core/                   # Guards, interceptors, services
│       ├── features/
│       │   ├── admin/              # Admin panel (lazy loaded)
│       │   └── public/             # Public landing page & blog
│       └── shared/                 # Reusable UI components
├── CreoliveDigital/                # ASP.NET Core 9 backend
│   └── src/
│       ├── CreoliveDigital.Domain/         # Entities, exceptions
│       ├── CreoliveDigital.Application/    # DTOs, interfaces, validators
│       ├── CreoliveDigital.Infrastructure/ # EF Core, services, migrations
│       └── CreoliveDigital.API/            # Controllers, middleware
├── deploy/                         # Server setup & deployment scripts
└── docs/                           # Progress tracker, user stories, design docs
```

---

## Tech Stack

- **Angular 21** — Standalone components, Signals, CDK DragDrop, Reactive Forms
- **ASP.NET Core 9** — Clean Architecture, JWT auth, FluentValidation, Rate limiting
- **Entity Framework Core 9** — Code-first migrations, MS SQL Server provider
- **SixLabors.ImageSharp** — WebP image conversion and thumbnail generation
- **MailKit** — SMTP email notifications for new leads
- **CsvHelper** — Lead data export to CSV
- **Nginx** — Reverse proxy, Gzip/Brotli compression, HTTP/2, SSL termination
- **Let's Encrypt** — Free auto-renewing SSL certificates via Certbot

---

## License

See [LICENSE.md](LICENSE.md) — MIT License

---

*Built by [CREOLIVE DIGITAL](https://creolive.digital)*
