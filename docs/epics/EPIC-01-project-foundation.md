# EPIC-01 — Project Foundation & Setup

**Status:** Ready for Development
**Priority:** P0 — Must Have (Blocks all other epics)
**Effort:** M (Medium)
**Phase:** 1

---

## Goal

Establish a clean, production-ready project skeleton for both frontend (Angular 21) and backend (ASP.NET Core Web API) that all future epics build upon. Every developer must be able to clone and run the project locally within 15 minutes.

---

## Why This Matters

Without a solid foundation — correct folder structure, shared configurations, environment setup, and base scaffolding — every subsequent epic risks inconsistency, tech debt, and rework. This epic is the non-negotiable first step.

---

## User Stories

### US-01-01 — Angular Project Scaffold
**As a** frontend developer,
**I want** an Angular 21 project initialized with the correct structure, routing, and module setup,
**So that** I can immediately start building features without spending time on configuration.

**Acceptance Criteria:**
- [ ] Angular 21 project created using Angular CLI (`ng new creolive-web --standalone`)
- [ ] Standalone component architecture enabled
- [ ] App routing configured with lazy-loaded `AdminModule` at `/admin` route
- [ ] `PublicModule` (eager) handles all landing page routes
- [ ] SCSS set as the default stylesheet preprocessor
- [ ] `environments/` folder set up with `environment.ts` (dev) and `environment.prod.ts`
- [ ] `environment.ts` includes `apiUrl`, `production: false`
- [ ] Strict TypeScript mode enabled in `tsconfig.json`
- [ ] `src/styles/` folder created with `main.scss` as global entry point

---

### US-01-02 — SCSS Token Foundation
**As a** frontend developer,
**I want** the design token SCSS files created and imported globally,
**So that** all components reference shared tokens from day one.

**Acceptance Criteria:**
- [ ] `src/styles/_tokens.scss` created with all CSS custom properties from design-system.md
- [ ] `src/styles/themes/_light.scss` created
- [ ] `src/styles/themes/_dark.scss` created
- [ ] `src/styles/_reset.scss` created (modern CSS reset)
- [ ] `src/styles/layout/_breakpoints.scss` with SCSS mixin `respond-to()`
- [ ] All files imported in `main.scss` in correct order
- [ ] `angular.json` updated to include `main.scss` as global style

---

### US-01-03 — .NET Solution Scaffold
**As a** backend developer,
**I want** an ASP.NET Core solution with Clean Architecture layers scaffolded,
**So that** I can immediately start building API endpoints with correct separation of concerns.

**Acceptance Criteria:**
- [ ] Solution `CreoliveDigital.sln` created
- [ ] Projects created:
  - `CreoliveDigital.API` (ASP.NET Core Web API, .NET 8)
  - `CreoliveDigital.Application` (Class Library)
  - `CreoliveDigital.Domain` (Class Library)
  - `CreoliveDigital.Infrastructure` (Class Library)
- [ ] Project references wired: API → Application → Domain; Infrastructure → Domain
- [ ] `appsettings.json` with placeholder sections: `ConnectionStrings`, `Jwt`, `Smtp`, `FileStorage`
- [ ] `appsettings.Development.json` created (not committed to git)
- [ ] `.gitignore` excludes `appsettings.Development.json` and `appsettings.Production.json`

---

### US-01-04 — Database Setup & Initial Migration
**As a** backend developer,
**I want** Entity Framework Core configured and the initial database migration created,
**So that** the MS SQL database schema is version-controlled from day one.

**Acceptance Criteria:**
- [ ] EF Core 8 installed in `Infrastructure` project
- [ ] `AppDbContext` created in `Infrastructure` with `DbSet<>` for all entities from architecture.md
- [ ] All entities created in `Domain` project (Service, NavItem, PortfolioItem, PortfolioCategory, PortfolioImage, Testimonial, BlogPost, BlogTag, BlogPostTag, ContactSubmission, SocialMedia, SiteSetting, Admin)
- [ ] All database indexes defined in `AppDbContext.OnModelCreating()` per architecture spec
- [ ] Initial migration created: `dotnet ef migrations add InitialCreate`
- [ ] Migration applies cleanly against a local MS SQL instance
- [ ] Seed data migration: default Admin account, default SiteSettings, 5 placeholder NavItems

---

### US-01-05 — Core API Infrastructure
**As a** backend developer,
**I want** the core API middleware, CORS, JWT configuration, and response envelope in place,
**So that** all future controllers have a consistent, secure foundation.

**Acceptance Criteria:**
- [ ] CORS policy configured (allow Angular dev `localhost:4200` + production domain)
- [ ] JWT authentication middleware configured (RS256 or HS256, 15 min expiry)
- [ ] Global exception handling middleware created (returns consistent error envelope)
- [ ] API response envelope model created (`ApiResponse<T>` with `success`, `data`, `message`, `errors`, `pagination`)
- [ ] Rate limiting middleware registered (100 req/min general; configurable per endpoint)
- [ ] Swagger/OpenAPI enabled in Development environment
- [ ] API versioning set up: `/api/v1/...`
- [ ] Health check endpoint: `GET /health` returns 200 OK

---

### US-01-06 — Core Angular Services
**As a** frontend developer,
**I want** core Angular services (API, Auth, Theme) scaffolded,
**So that** feature modules can immediately consume them without duplication.

**Acceptance Criteria:**
- [ ] `CoreModule` created with `providedIn: 'root'` services
- [ ] `ApiService` created — wraps `HttpClient`, handles base URL from environment, response envelope unwrapping
- [ ] `ThemeService` created — manages `data-theme` attribute on `:root`, reads/writes `localStorage`, detects `prefers-color-scheme`
- [ ] `AuthService` created — manages JWT token in memory, refresh token logic, `isAuthenticated()` signal
- [ ] `JwtInterceptor` created — attaches `Authorization: Bearer` header to admin requests
- [ ] `ErrorInterceptor` created — handles 401 (redirect to login), 422 (form errors), 500 (toast error)
- [ ] `AuthGuard` created — protects `/admin` route

---

### US-01-07 — Repository Setup & Git Conventions
**As a** team member,
**I want** a Git repository with branching strategy and contribution conventions defined,
**So that** all work is tracked, reviewable, and deployable safely.

**Acceptance Criteria:**
- [ ] Git repository initialized
- [ ] `.gitignore` covers: `node_modules/`, `dist/`, `bin/`, `obj/`, `*.user`, `appsettings.*.json` (except base), `.env`
- [ ] `README.md` created with: project overview, local setup steps, environment variable list, run commands
- [ ] Branch strategy documented:
  - `main` — production-ready only
  - `develop` — integration branch
  - `feature/EPIC-XX-short-description` — feature branches
- [ ] Commit message convention: `[EPIC-XX] type: short description` (type: feat/fix/chore/docs)

---

## Dependencies

| Dependency | Type |
|------------|------|
| PRD v1.0 approved | Prerequisite |
| Architecture v1.0 approved | Prerequisite |
| Design System v1.0 approved | Prerequisite |
| MS SQL Server instance available | Infrastructure |
| Node.js 22 LTS installed | Tool |
| .NET 8 SDK installed | Tool |
| Angular CLI 21 installed | Tool |

---

## Definition of Done

- [ ] Both projects run locally without errors
- [ ] `ng serve` launches Angular app at `localhost:4200`
- [ ] `dotnet run` launches API at `localhost:5000`
- [ ] Database migration applies with `dotnet ef database update`
- [ ] Swagger UI accessible at `localhost:5000/swagger`
- [ ] Theme toggle works (dark/light) with `localStorage` persistence
- [ ] All SCSS tokens load without errors
- [ ] `AuthGuard` redirects unauthenticated requests from `/admin` to `/admin/login`
- [ ] Code reviewed and merged to `develop` branch
