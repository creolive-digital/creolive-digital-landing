# Solution Architecture Document
## CREOLIVE DIGITAL — Company Landing Website

**Version:** 1.0
**Date:** 2026-03-25
**Status:** Approved for Development
**Architect:** Solution Architecture Review

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [System Context (C4 Level 1)](#2-system-context-c4-level-1)
3. [Container Architecture (C4 Level 2)](#3-container-architecture-c4-level-2)
4. [Frontend Architecture — Angular 21](#4-frontend-architecture--angular-21)
5. [Backend Architecture — ASP.NET Core Web API](#5-backend-architecture--aspnet-core-web-api)
6. [Database Design — MS SQL Server](#6-database-design--ms-sql-server)
7. [API Design](#7-api-design)
8. [Authentication & Authorization Flow](#8-authentication--authorization-flow)
9. [Contact Form Data Flow](#9-contact-form-data-flow)
10. [File Upload Architecture](#10-file-upload-architecture)
11. [Deployment Architecture — Contabo VPS](#11-deployment-architecture--contabo-vps)
12. [Security Architecture](#12-security-architecture)
13. [Performance Strategy](#13-performance-strategy)
14. [Phase 2 Extensibility Design](#14-phase-2-extensibility-design)

---

## 1. Architecture Overview

### Architectural Style
This system follows a **Monolithic Modular Architecture** with clear separation of concerns across three tiers: Presentation, Application, and Data. The design deliberately avoids microservices complexity for Phase 1 while ensuring the architecture can evolve into microservices in Phase 2 without breaking changes.

### Key Architectural Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Frontend Pattern | Single SPA with lazy-loaded modules | One deployment, shared routing, admin isolated via auth guard |
| Backend Pattern | Clean Architecture (layered) | Testability, separation of concerns, future scalability |
| ORM | Entity Framework Core | Type-safe queries, migrations, prevents SQL injection |
| Auth Strategy | JWT + Refresh Token | Stateless, scalable, industry standard |
| File Storage | Local filesystem (Contabo) | Phase 1 simplicity; abstracted for Phase 2 cloud migration |
| Reverse Proxy | Nginx | SSL termination, static file serving, performance |
| Theme System | CSS Custom Properties + localStorage | Zero runtime cost, instant toggle, persistent |

---

## 2. System Context (C4 Level 1)

```mermaid
C4Context
    title System Context — CREOLIVE DIGITAL Website

    Person(visitor, "Website Visitor", "Startup, SME, Enterprise, Solopreneur browsing services")
    Person(admin, "Admin User", "CREOLIVE DIGITAL staff managing site content")

    System(website, "CREOLIVE DIGITAL Website", "Public landing page showcasing services, portfolio, blog. Captures leads via contact form.")
    System(adminPanel, "Admin Panel", "CMS for managing all dynamic content — services, portfolio, blog, leads, settings")

    System_Ext(emailService, "Email Service", "SMTP server for lead notification emails")
    System_Ext(socialMedia, "Social Media Platforms", "FB, YT, LinkedIn, TikTok, X — linked from footer")
    System_Ext(contabo, "Contabo VPS", "Hosting infrastructure — Linux server")

    Rel(visitor, website, "Browses services, views portfolio, submits contact form", "HTTPS")
    Rel(admin, adminPanel, "Manages content, views leads", "HTTPS + JWT")
    Rel(website, emailService, "Sends lead notification on form submit", "SMTP/TLS")
    Rel(website, socialMedia, "Links to company social profiles", "External links")
    Rel(website, contabo, "Hosted on", "")
    Rel(adminPanel, contabo, "Hosted on", "")
```

---

## 3. Container Architecture (C4 Level 2)

```mermaid
C4Container
    title Container Diagram — CREOLIVE DIGITAL System

    Person(visitor, "Visitor", "Public user")
    Person(admin, "Admin", "Content manager")

    Container_Boundary(frontend, "Frontend — Angular 21 SPA") {
        Container(publicSite, "Public Landing App", "Angular 21 Module", "Renders all public sections: Hero, Services, Portfolio, Blog, Contact")
        Container(adminApp, "Admin Panel Module", "Angular 21 Lazy Module", "CMS interface — protected by AuthGuard")
    }

    Container_Boundary(backend, "Backend — ASP.NET Core Web API") {
        Container(api, "REST API", "ASP.NET Core 8 Web API", "Exposes all endpoints. Handles auth, validation, business logic")
        Container(authService, "Auth Service", "JWT + Refresh Token", "Issues and validates JWT tokens for admin access")
        Container(fileService, "File Service", "ASP.NET Core", "Handles media uploads, resizing, and serving")
    }

    Container_Boundary(data, "Data Layer") {
        ContainerDb(sqlDb, "MS SQL Server", "SQL Database", "Stores all content: services, portfolio, blog, leads, settings")
        ContainerDb(fileStorage, "File Storage", "Local Filesystem", "Stores uploaded images, logos, media files")
    }

    Container_Ext(nginx, "Nginx", "Reverse Proxy", "SSL termination, static file serving, API proxying")
    Container_Ext(smtp, "SMTP Server", "Email", "Lead notification emails")

    Rel(visitor, nginx, "HTTPS requests", "443")
    Rel(admin, nginx, "HTTPS requests", "443")
    Rel(nginx, publicSite, "Serves static files", "")
    Rel(nginx, api, "Proxies /api/* requests", "HTTP internal")
    Rel(publicSite, api, "Fetches dynamic content", "REST/JSON")
    Rel(adminApp, api, "CRUD operations + JWT", "REST/JSON")
    Rel(api, authService, "Validates tokens", "")
    Rel(api, fileService, "File operations", "")
    Rel(api, sqlDb, "Reads/Writes data", "EF Core")
    Rel(fileService, fileStorage, "Stores/retrieves files", "")
    Rel(api, smtp, "Sends lead notifications", "SMTP")
```

---

## 4. Frontend Architecture — Angular 21

### Module Structure

```mermaid
graph TD
    APP[AppModule / Bootstrap] --> ROUTER[App Router]
    ROUTER --> PUBLIC[Public Feature Module<br/>Eager Loaded]
    ROUTER --> ADMIN[Admin Feature Module<br/>Lazy Loaded + AuthGuard]

    PUBLIC --> CORE[Core Module<br/>Services, Interceptors, Guards]
    PUBLIC --> SHARED[Shared Module<br/>Components, Pipes, Directives]

    PUBLIC --> SECTIONS[Landing Page Sections]
    SECTIONS --> HERO[HeroComponent]
    SECTIONS --> ABOUT[AboutComponent]
    SECTIONS --> SERVICES[ServicesComponent]
    SECTIONS --> PORTFOLIO[PortfolioComponent]
    SECTIONS --> WHY[WhyChooseUsComponent]
    SECTIONS --> TESTIMONIALS[TestimonialsComponent]
    SECTIONS --> BLOG[BlogComponent]
    SECTIONS --> CONTACT[ContactComponent]
    SECTIONS --> FOOTER[FooterComponent]

    ADMIN --> AUTH_GUARD[AuthGuard]
    ADMIN --> ADMIN_LAYOUT[AdminLayoutComponent]
    ADMIN_LAYOUT --> DASH[DashboardComponent]
    ADMIN_LAYOUT --> ADMIN_NAV[NavManagerComponent]
    ADMIN_LAYOUT --> ADMIN_SERVICES[ServicesManagerComponent]
    ADMIN_LAYOUT --> ADMIN_PORTFOLIO[PortfolioManagerComponent]
    ADMIN_LAYOUT --> ADMIN_BLOG[BlogManagerComponent]
    ADMIN_LAYOUT --> ADMIN_TESTIMONIALS[TestimonialsManagerComponent]
    ADMIN_LAYOUT --> ADMIN_LEADS[LeadsComponent]
    ADMIN_LAYOUT --> ADMIN_SETTINGS[SiteSettingsComponent]

    CORE --> HTTP_INTERCEPTOR[JwtInterceptor]
    CORE --> ERROR_INTERCEPTOR[ErrorInterceptor]
    CORE --> AUTH_SERVICE[AuthService]
    CORE --> THEME_SERVICE[ThemeService]
    CORE --> API_SERVICE[ApiService]

    style APP fill:#0052A5,color:#fff
    style ADMIN fill:#ED1C24,color:#fff
    style PUBLIC fill:#8DC63F,color:#fff
    style CORE fill:#333,color:#fff
```

### Angular 21 Key Patterns

```mermaid
graph LR
    subgraph "State Management — Angular Signals"
        SIG_THEME[themeSignal<br/>dark/light]
        SIG_NAV[navItemsSignal<br/>menu state]
        SIG_SERVICES[servicesSignal<br/>services list]
        COMP_EFFECT[computed + effect<br/>reactive UI updates]
    end

    subgraph "HTTP Layer"
        API[ApiService]
        JWT_INT[JwtInterceptor<br/>attaches Bearer token]
        ERR_INT[ErrorInterceptor<br/>401 → redirect login]
        RETRY[RetryStrategy<br/>3x with backoff]
    end

    subgraph "Routing"
        LAZY[Lazy Loading<br/>/admin → AdminModule]
        GUARD[AuthGuard<br/>canActivate check]
        PRELOAD[PreloadStrategy<br/>public routes]
    end

    SIG_THEME --> COMP_EFFECT
    API --> JWT_INT --> ERR_INT
    LAZY --> GUARD
```

---

## 5. Backend Architecture — ASP.NET Core Web API

### Clean Architecture Layers

```mermaid
graph TB
    subgraph "Presentation Layer"
        CTRL[Controllers<br/>AuthController<br/>ServicesController<br/>PortfolioController<br/>BlogController<br/>ContactController<br/>SettingsController<br/>UploadController]
        MIDW[Middleware<br/>JWT Validation<br/>CORS Policy<br/>Rate Limiter<br/>Exception Handler]
    end

    subgraph "Application Layer"
        SVC[Application Services<br/>IAuthService<br/>IServicesService<br/>IPortfolioService<br/>IBlogService<br/>IContactService<br/>ISettingsService<br/>IFileService]
        DTO[DTOs & Validators<br/>FluentValidation<br/>Request/Response models]
        MAPPER[AutoMapper Profiles<br/>Entity ↔ DTO mapping]
    end

    subgraph "Domain Layer"
        ENTITIES[Domain Entities<br/>Service, PortfolioItem<br/>BlogPost, Testimonial<br/>ContactSubmission<br/>NavItem, SiteSetting<br/>SocialMedia, Admin]
        INTERFACES[Repository Interfaces<br/>IServiceRepository<br/>IPortfolioRepository<br/>IBlogRepository ...]
    end

    subgraph "Infrastructure Layer"
        REPOS[Concrete Repositories<br/>EF Core implementations]
        DBCTX[AppDbContext<br/>Entity Framework Core]
        FILESVC[FileStorageService<br/>Local filesystem]
        EMAILSVC[EmailService<br/>SMTP / MailKit]
        SQLDB[(MS SQL Server)]
        FS[(File System<br/>/uploads)]
    end

    CTRL --> MIDW
    CTRL --> SVC
    SVC --> DTO
    SVC --> MAPPER
    SVC --> INTERFACES
    INTERFACES --> REPOS
    REPOS --> DBCTX
    DBCTX --> SQLDB
    SVC --> FILESVC
    FILESVC --> FS
    SVC --> EMAILSVC

    style CTRL fill:#0052A5,color:#fff
    style SVC fill:#8DC63F,color:#333
    style ENTITIES fill:#ED1C24,color:#fff
    style REPOS fill:#555,color:#fff
```

### Middleware Pipeline

```mermaid
flowchart LR
    REQ[HTTP Request] --> HTTPS[HTTPS Redirect]
    HTTPS --> CORS[CORS Policy]
    CORS --> RATE[Rate Limiter]
    RATE --> STATIC[Static Files<br/>/uploads/*]
    STATIC --> AUTH[JWT Authentication]
    AUTH --> AUTHZ[Authorization]
    AUTHZ --> EXCEPT[Global Exception Handler]
    EXCEPT --> ROUTE[Routing]
    ROUTE --> CTRL[Controller Action]
    CTRL --> RES[HTTP Response]
```

---

## 6. Database Design — MS SQL Server

### Entity Relationship Diagram

```mermaid
erDiagram
    SiteSettings {
        int Id PK
        nvarchar LogoUrl
        nvarchar FaviconUrl
        nvarchar SiteTitle
        nvarchar Tagline
        nvarchar CtaText
        nvarchar ContactEmail
        nvarchar ContactPhone
        nvarchar Address
        nvarchar MapEmbedUrl
        datetime UpdatedAt
    }

    NavItems {
        int Id PK
        nvarchar Label
        nvarchar Href
        int SortOrder
        bit IsVisible
        datetime CreatedAt
    }

    Services {
        int Id PK
        nvarchar Title
        nvarchar Description
        nvarchar IconClass
        nvarchar ImageUrl
        int SortOrder
        bit IsActive
        datetime CreatedAt
    }

    PortfolioCategories {
        int Id PK
        nvarchar Name
        nvarchar Slug
    }

    PortfolioItems {
        int Id PK
        int CategoryId FK
        nvarchar Title
        nvarchar Description
        nvarchar ThumbnailUrl
        nvarchar ProjectUrl
        bit IsActive
        int SortOrder
        datetime CreatedAt
    }

    PortfolioImages {
        int Id PK
        int PortfolioItemId FK
        nvarchar ImageUrl
        int SortOrder
    }

    Testimonials {
        int Id PK
        nvarchar ClientName
        nvarchar Company
        nvarchar Message
        int Rating
        nvarchar ImageUrl
        bit IsActive
        int SortOrder
        datetime CreatedAt
    }

    BlogTags {
        int Id PK
        nvarchar Name
        nvarchar Slug
    }

    BlogPosts {
        int Id PK
        nvarchar Title
        nvarchar Slug
        nvarchar Excerpt
        nvarchar Content
        nvarchar ThumbnailUrl
        bit IsPublished
        datetime PublishedAt
        datetime CreatedAt
        datetime UpdatedAt
    }

    BlogPostTags {
        int BlogPostId FK
        int TagId FK
    }

    ContactSubmissions {
        int Id PK
        int ServiceId FK
        nvarchar FullName
        nvarchar Email
        nvarchar Phone
        nvarchar BudgetRange
        nvarchar Message
        nvarchar PreferredContact
        bit IsRead
        datetime SubmittedAt
    }

    SocialMedia {
        int Id PK
        nvarchar Platform
        nvarchar Url
        nvarchar IconClass
        bit IsActive
        int SortOrder
    }

    Admins {
        int Id PK
        nvarchar Username
        nvarchar Email
        nvarchar PasswordHash
        nvarchar RefreshToken
        datetime RefreshTokenExpiry
        datetime LastLogin
        datetime CreatedAt
    }

    PortfolioItems ||--o{ PortfolioImages : "has"
    PortfolioCategories ||--o{ PortfolioItems : "categorizes"
    BlogPosts ||--o{ BlogPostTags : "tagged with"
    BlogTags ||--o{ BlogPostTags : "applied to"
    Services ||--o{ ContactSubmissions : "referenced in"
```

### Database Indexes Strategy

| Table | Index | Reason |
|-------|-------|--------|
| BlogPosts | `IX_BlogPosts_Slug` (unique) | URL routing, fast lookup |
| BlogPosts | `IX_BlogPosts_IsPublished_PublishedAt` | Public feed query |
| PortfolioItems | `IX_Portfolio_CategoryId_IsActive` | Filtered gallery queries |
| NavItems | `IX_NavItems_IsVisible_SortOrder` | Nav rendering query |
| ContactSubmissions | `IX_Contact_SubmittedAt` | Admin lead listing |
| ContactSubmissions | `IX_Contact_IsRead` | Unread count badge |

---

## 7. API Design

### Endpoint Map

```mermaid
graph LR
    subgraph "Public Endpoints — No Auth"
        P1[GET /api/v1/settings]
        P2[GET /api/v1/navigation]
        P3[GET /api/v1/services]
        P4[GET /api/v1/portfolio]
        P5[GET /api/v1/portfolio/categories]
        P6[GET /api/v1/portfolio/:id]
        P7[GET /api/v1/testimonials]
        P8[GET /api/v1/blog]
        P9[GET /api/v1/blog/:slug]
        P10[POST /api/v1/contact]
        P11[GET /api/v1/social-media]
        P12[POST /api/v1/auth/login]
    end

    subgraph "Admin Endpoints — JWT Required"
        A1[PUT /api/v1/admin/settings]
        A2[POST/PUT/DELETE /api/v1/admin/navigation]
        A3[POST/PUT/DELETE /api/v1/admin/services]
        A4[POST/PUT/DELETE /api/v1/admin/portfolio]
        A5[POST/PUT/DELETE /api/v1/admin/testimonials]
        A6[POST/PUT/DELETE /api/v1/admin/blog]
        A7[GET /api/v1/admin/contact]
        A8[PUT /api/v1/admin/contact/:id/read]
        A9[POST/PUT/DELETE /api/v1/admin/social-media]
        A10[POST /api/v1/admin/upload]
        A11[POST /api/v1/auth/refresh]
        A12[POST /api/v1/auth/logout]
    end

    style P1 fill:#8DC63F,color:#333
    style A1 fill:#ED1C24,color:#fff
```

### API Response Envelope

All API responses follow a consistent envelope pattern:

```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful",
  "errors": null,
  "pagination": {
    "page": 1,
    "pageSize": 10,
    "totalItems": 45,
    "totalPages": 5
  }
}
```

---

## 8. Authentication & Authorization Flow

```mermaid
sequenceDiagram
    actor Admin
    participant Angular as Angular Admin App
    participant API as ASP.NET Core API
    participant DB as MS SQL Server

    Admin->>Angular: Enter username + password
    Angular->>API: POST /api/v1/auth/login {username, password}
    API->>DB: SELECT Admin WHERE Username = @username
    DB-->>API: Admin record
    API->>API: BCrypt.Verify(password, hash)

    alt Invalid credentials
        API-->>Angular: 401 Unauthorized
        Angular-->>Admin: Show error message
    else Valid credentials
        API->>API: Generate JWT (15 min expiry)
        API->>API: Generate RefreshToken (7 days)
        API->>DB: UPDATE Admin SET RefreshToken, RefreshTokenExpiry
        API-->>Angular: 200 OK { accessToken, refreshToken }
        Angular->>Angular: Store tokens in memory (accessToken)<br/>+ HttpOnly Cookie (refreshToken)
        Angular-->>Admin: Redirect to Dashboard
    end

    Note over Angular, API: Subsequent Admin Requests

    Angular->>API: GET /api/v1/admin/... + Bearer {accessToken}
    API->>API: Validate JWT signature + expiry

    alt Token expired
        Angular->>API: POST /api/v1/auth/refresh {refreshToken}
        API->>DB: Validate RefreshToken
        DB-->>API: Token valid
        API->>API: Issue new accessToken
        API-->>Angular: 200 OK { newAccessToken }
        Angular->>API: Retry original request
    end
```

---

## 9. Contact Form Data Flow

```mermaid
sequenceDiagram
    actor Visitor
    participant Angular as Angular Public Site
    participant API as ASP.NET Core API
    participant Validator as FluentValidation
    participant DB as MS SQL Server
    participant Email as SMTP Service

    Visitor->>Angular: Fill & submit contact form
    Angular->>Angular: Client-side validation<br/>(Reactive Forms + validators)

    alt Client validation fails
        Angular-->>Visitor: Show inline field errors
    else Client validation passes
        Angular->>API: POST /api/v1/contact {formData}
        API->>Validator: Validate request DTO
        alt Server validation fails
            Validator-->>API: Validation errors
            API-->>Angular: 422 Unprocessable Entity {errors}
            Angular-->>Visitor: Show error messages
        else Validation passes
            API->>API: Apply rate limiter check<br/>(max 3 submissions / 10 min per IP)
            API->>DB: INSERT ContactSubmission
            DB-->>API: Submission ID
            API->>Email: Send notification to admin<br/>"New lead from {name}"
            Email-->>API: Sent OK
            API-->>Angular: 201 Created { message }
            Angular-->>Visitor: Show success toast<br/>"We'll be in touch soon!"
        end
    end
```

---

## 10. File Upload Architecture

```mermaid
flowchart TD
    ADMIN[Admin uploads image] --> ANGULAR[Angular<br/>File size check < 5MB<br/>Type check image/*]
    ANGULAR --> API[POST /api/v1/admin/upload<br/>multipart/form-data]
    API --> VALIDATE[Server Validation<br/>Extension whitelist: jpg,png,webp,gif<br/>MIME type check<br/>Max 5MB]
    VALIDATE --> RENAME[Generate safe filename<br/>GUID + original extension]
    RENAME --> RESIZE[Image Processing<br/>Resize to max 1920px<br/>Generate thumbnail 400px<br/>Convert to WebP]
    RESIZE --> SAVE[Save to /var/www/creolive/uploads/<br/>Organized: /portfolio, /blog, /services]
    SAVE --> RETURN[Return { originalUrl, thumbnailUrl }]
    RETURN --> DB[Store URLs in MS SQL]

    style VALIDATE fill:#ED1C24,color:#fff
    style RESIZE fill:#8DC63F,color:#333
```

---

## 11. Deployment Architecture — Contabo VPS

### Infrastructure Diagram

```mermaid
graph TB
    INTERNET((Internet)) --> DNS[DNS Resolution<br/>creolive.digital → VPS IP]
    DNS --> NGINX[Nginx<br/>Port 80/443<br/>SSL via Let's Encrypt]

    NGINX --> STATIC[Static Files<br/>/var/www/creolive/browser<br/>Angular build output]
    NGINX --> API_PROXY[Proxy Pass<br/>/api/* → localhost:5000]
    NGINX --> UPLOADS[Static Uploads<br/>/uploads/* → /var/www/creolive/uploads]

    API_PROXY --> DOTNET[.NET 8 Runtime<br/>CreoliveDigital.API<br/>Port 5000<br/>Managed by systemd]

    DOTNET --> MSSQL[MS SQL Server<br/>Port 1433<br/>Local connection only]
    DOTNET --> FS[File System<br/>/var/www/creolive/uploads]

    subgraph "Security Layer"
        UFW[UFW Firewall<br/>Allow: 22, 80, 443 only]
        FAIL2BAN[Fail2Ban<br/>Brute force protection]
        SSL[SSL Certificate<br/>Let's Encrypt / Certbot<br/>Auto-renewal]
    end

    NGINX -.-> UFW
    NGINX -.-> SSL

    style NGINX fill:#0052A5,color:#fff
    style DOTNET fill:#8DC63F,color:#333
    style MSSQL fill:#ED1C24,color:#fff
    style INTERNET fill:#333,color:#fff
```

### Directory Structure on Contabo VPS

```
/var/www/creolive/
├── browser/                  # Angular build (served by Nginx)
│   ├── index.html
│   └── assets/
├── api/                      # .NET published output
│   ├── CreoliveDigital.API.dll
│   └── appsettings.json
└── uploads/                  # User-uploaded media
    ├── services/
    ├── portfolio/
    ├── blog/
    ├── testimonials/
    └── settings/

/etc/nginx/sites-available/
└── creolive.conf             # Nginx virtual host config

/etc/systemd/system/
└── creolive-api.service      # Systemd service for .NET app
```

### Nginx Configuration Strategy

```mermaid
flowchart LR
    REQ[Incoming Request] --> HOST{Host check}
    HOST -->|www.creolive.digital| REDIRECT[301 Redirect to creolive.digital]
    HOST -->|creolive.digital HTTP| SSL_REDIRECT[301 Redirect to HTTPS]
    HOST -->|creolive.digital HTTPS| ROUTE{Route}

    ROUTE -->|/api/*| PROXY[Proxy to :5000<br/>ASP.NET Core API]
    ROUTE -->|/uploads/*| FILES[Static file serve<br/>/var/www/uploads]
    ROUTE -->|Everything else| SPA[Serve index.html<br/>Angular handles routing]

    style SSL_REDIRECT fill:#ED1C24,color:#fff
    style SPA fill:#0052A5,color:#fff
    style PROXY fill:#8DC63F,color:#333
```

---

## 12. Security Architecture

### Security Layers

```mermaid
graph TD
    subgraph "Network Layer"
        FW[UFW Firewall<br/>Only 80, 443, 22 open]
        F2B[Fail2Ban<br/>Auto-block brute force IPs]
    end

    subgraph "Transport Layer"
        TLS[TLS 1.2 / 1.3 only<br/>Let's Encrypt SSL]
        HSTS[HSTS Header<br/>max-age=31536000]
    end

    subgraph "Application Layer"
        CORS[CORS Policy<br/>Whitelist: production domain only]
        RATE[Rate Limiting<br/>100 req/min public<br/>3 form submits/10min per IP]
        JWT[JWT Validation<br/>RS256 signing<br/>15 min access token]
        REFRESH[Refresh Token<br/>7 days, HttpOnly cookie<br/>Rotated on each use]
        INPUT[Input Validation<br/>FluentValidation server-side<br/>Angular Validators client-side]
        XSS[XSS Prevention<br/>Angular auto-escaping<br/>Content-Security-Policy header]
        UPLOAD[File Upload Guard<br/>Whitelist extensions<br/>MIME type verification<br/>Max 5MB<br/>GUID rename - no path traversal]
    end

    subgraph "Data Layer"
        EF[EF Core — Parameterized queries<br/>No raw SQL injection risk]
        HASH[BCrypt password hashing<br/>Work factor 12]
        CONN[DB connection string<br/>Environment variable only<br/>Never in source code]
    end

    FW --> TLS --> CORS --> JWT --> EF
    F2B --> RATE --> INPUT --> HASH
    HSTS --> XSS --> UPLOAD --> CONN
```

### Secrets Management

| Secret | Storage Method |
|--------|---------------|
| DB Connection String | Environment variable / `appsettings.Production.json` (not in git) |
| JWT Secret Key | Environment variable |
| SMTP Credentials | Environment variable |
| Admin initial password | Set via secure first-run migration |

---

## 13. Performance Strategy

```mermaid
graph LR
    subgraph "Frontend Performance"
        LAZY_M[Lazy-loaded Admin Module<br/>~60% initial bundle reduction]
        AOT[Angular AOT Compilation<br/>Faster parse time]
        DEFER[Deferred loading<br/>below-fold sections]
        CACHE[Browser caching<br/>assets hash fingerprinting]
        WEBP[WebP images<br/>40-60% size reduction]
        CSS_VAR[CSS Custom Properties<br/>for theme — no JS overhead]
    end

    subgraph "Backend Performance"
        ASYNC[Async/Await all I/O<br/>non-blocking requests]
        IDX[DB Indexes<br/>on all query columns]
        PROJ[EF Core projections<br/>SELECT only needed columns]
        RESP[Response compression<br/>Brotli + Gzip]
    end

    subgraph "Infrastructure Performance"
        NGINX_CACHE[Nginx static caching<br/>1-year cache for assets]
        GZIP_NGX[Nginx Gzip<br/>for HTML/JSON/CSS/JS]
        HTTP2[HTTP/2<br/>multiplexed connections]
    end

    LAZY_M --> AOT --> DEFER
    ASYNC --> IDX --> PROJ
    NGINX_CACHE --> GZIP_NGX --> HTTP2
```

### Lighthouse Target Checklist

| Category | Target | Strategy |
|----------|--------|----------|
| Performance | 90+ | Lazy loading, WebP, deferred JS |
| Accessibility | 95+ | Semantic HTML, ARIA labels, contrast ratios |
| Best Practices | 95+ | HTTPS, no deprecated APIs |
| SEO | 95+ | Meta tags, OG tags, sitemap.xml, robots.txt |

---

## 14. Phase 2 Extensibility Design

The architecture is intentionally designed so Phase 2 features plug in without structural changes.

```mermaid
graph TD
    subgraph "Phase 1 — Current"
        P1_API[REST API<br/>ASP.NET Core]
        P1_DB[MS SQL Server]
        P1_FRONTEND[Angular SPA]
    end

    subgraph "Phase 2 — Extensions"
        AI_SERVICE[AI Service Module<br/>Chatbot / Cost Estimator<br/>Isolated microservice or<br/>new API controller]
        LEAD_SCORE[Lead Scoring Engine<br/>ML.NET or Azure AI]
        ANALYTICS[Analytics Dashboard<br/>Admin panel extension]
        NEWSLETTER[Newsletter / Email Module<br/>Mailchimp integration]
        MULTILANG[i18n Module<br/>Angular i18n / ngx-translate]
        CLOUD_STORAGE[Cloud File Storage<br/>Azure Blob / S3<br/>IFileService swap — no breaking change]
    end

    P1_API -.->|New controller, no changes to existing| AI_SERVICE
    P1_API -.->|Plugs into ContactSubmission events| LEAD_SCORE
    P1_FRONTEND -.->|New lazy-loaded module| ANALYTICS
    P1_API -.->|New service, existing DI| NEWSLETTER
    P1_FRONTEND -.->|Route-level language param| MULTILANG
    P1_API -.->|Swap IFileService implementation| CLOUD_STORAGE

    style AI_SERVICE fill:#0052A5,color:#fff
    style CLOUD_STORAGE fill:#8DC63F,color:#333
    style LEAD_SCORE fill:#ED1C24,color:#fff
```

### Key Extensibility Principles Applied

| Principle | How Applied |
|-----------|------------|
| **Open/Closed** | New features via new controllers/services, not modifying existing ones |
| **Interface Segregation** | `IFileService`, `IEmailService` — swap implementations in Phase 2 |
| **Dependency Inversion** | All services injected via DI container |
| **Repository Pattern** | Swap EF Core for another ORM or add caching layer without touching business logic |
| **Feature Modules** | Angular lazy modules — add Phase 2 features with zero impact on public bundle |

---

## Appendix A — Solution Folder Structure

### Backend (.NET Solution)

```
CreoliveDigital/
├── src/
│   ├── CreoliveDigital.API/          # Controllers, Middleware, Program.cs
│   ├── CreoliveDigital.Application/  # Services, DTOs, Validators, Interfaces
│   ├── CreoliveDigital.Domain/       # Entities, Domain interfaces
│   └── CreoliveDigital.Infrastructure/ # EF Core, Repos, File/Email services
├── tests/
│   ├── CreoliveDigital.UnitTests/
│   └── CreoliveDigital.IntegrationTests/
└── CreoliveDigital.sln
```

### Frontend (Angular 21)

```
creolive-web/
├── src/
│   ├── app/
│   │   ├── core/                     # Services, interceptors, guards
│   │   ├── shared/                   # Reusable components, pipes, directives
│   │   ├── features/
│   │   │   ├── public/               # Landing page sections
│   │   │   └── admin/                # Admin panel (lazy loaded)
│   │   └── app.routes.ts
│   ├── assets/
│   │   └── images/                   # Static brand assets
│   └── styles/
│       ├── themes/
│       │   ├── _light.scss
│       │   └── _dark.scss
│       └── _variables.scss           # Brand color tokens
├── angular.json
└── package.json
```

---

## Appendix B — Technology Versions

| Technology | Version | Notes |
|-----------|---------|-------|
| Angular | 21.x | Standalone components, Signals |
| ASP.NET Core | 8.0 LTS | Web API, minimal API where appropriate |
| Entity Framework Core | 8.x | Code-first, migrations |
| MS SQL Server | 2022 | Express edition suitable for Phase 1 |
| Nginx | 1.24+ | Reverse proxy + static file server |
| .NET Runtime | 8.0 LTS | Systemd managed service |
| Node.js | 22 LTS | Angular CLI build only |
| Let's Encrypt | Certbot | Auto-renewing SSL |

---

*Architecture designed to be lean for Phase 1, extensible for Phase 2.*
*All design decisions prioritize security, performance, and maintainability.*
