# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Creolive Digital — a full-stack landing page + admin panel. Angular 21 frontend + ASP.NET Core 9 backend.

## Commands

### Frontend (`creolive-web/`)

```bash
npm start          # Dev server on http://localhost:4200
npm run build      # Production build
npm test           # Run tests (Vitest)
npm run watch      # Watch mode build
```

### Backend (`CreoliveDigital/`)

```bash
# Run API (listens on http://localhost:8011 in dev)
cd CreoliveDigital/src/CreoliveDigital.API && dotnet run

# Apply EF Core migrations
dotnet ef database update \
  --project src/CreoliveDigital.Infrastructure \
  --startup-project src/CreoliveDigital.API

# Add new migration
dotnet ef migrations add <MigrationName> \
  --project src/CreoliveDigital.Infrastructure \
  --startup-project src/CreoliveDigital.API

# Run all tests
cd CreoliveDigital && dotnet test
```

## Architecture

### Backend — Clean Architecture (4 layers)

| Layer | Project | Responsibility |
|-------|---------|---------------|
| API | `CreoliveDigital.API` | Controllers, middleware, Program.cs |
| Application | `CreoliveDigital.Application` | Services, DTOs, FluentValidation validators, interfaces |
| Domain | `CreoliveDigital.Domain` | Entities, domain exceptions |
| Infrastructure | `CreoliveDigital.Infrastructure` | EF Core DbContext, repositories, FileService, EmailService |

**API Response Envelope** — all endpoints return:
```json
{ "success": bool, "data": {}, "message": "", "errors": null, "pagination": {} }
```

**Auth:** JWT with refresh tokens (HS256). `AuthController` issues tokens; `JwtInterceptor` in the frontend attaches Bearer headers. Role-based access — only `Admin` role.

**Database:** MS SQL Server 2022, 12 tables: SiteSettings, NavItems, Services, PortfolioCategories, PortfolioItems, PortfolioImages, Testimonials, BlogTags, BlogPosts, BlogPostTags, ContactSubmissions, SocialMedia, Admins.

### Frontend — Angular 21

- **Standalone components** everywhere (no NgModules)
- **Signals** for state management (no NgRx/Redux)
- **Lazy-loading:** `/admin` routes lazy-loaded; public routes eager
- **Guards:** `AuthGuard` protects `/admin/**`
- **Interceptors:** `JwtInterceptor` (token attach), `ErrorInterceptor` (401 → redirect)
- **Reactive Forms** for all form validation

Feature layout:
- `src/app/features/public/` — Landing page sections (hero, about, services, portfolio, blog, contact)
- `src/app/features/admin/` — 10+ admin management modules
- `src/app/core/` — Guards, interceptors, services, models
- `src/app/shared/` — Reusable components, pipes, directives
- `src/styles/` — Global SCSS and CSS custom-property theme system

### Environment / Config

- **Frontend:** `environment.ts` (dev) → `apiUrl: http://localhost:8011/api/v1`; `environment.prod.ts` → `apiUrl: /api/v1`
- **Backend:** `appsettings.json` (base) + `appsettings.Development.json` (gitignored, local secrets) + `appsettings.Production.json` (gitignored)
- JWT secret, SMTP credentials, and DB connection strings are **not** committed — use environment variables or `appsettings.Development.json` locally.

### Deployment

Manual scripts in `deploy/` (no CI/CD):
- `03-api-deploy.sh` / `04-frontend-deploy.sh` — publish to Contabo VPS (Ubuntu 22.04)
- `07-deploy-update.sh` — routine update (pull → migrate → publish → restart)
- `08-smoke-test.sh` — post-deploy health checks
- Nginx terminates SSL (Let's Encrypt), proxies `/api/` to `localhost:5000`, serves SPA from `/var/www/creolive/browser`

## Key Constraints

- **Rate limiting:** 100 req/min global; 3 contact submissions / 10 min per IP
- **File uploads:** Max 5 MB, whitelist `.jpg .jpeg .png .webp .gif`, server converts to WebP + thumbnail
- **Dev admin credentials:** `admin` / `Admin@123!` (change in production)
