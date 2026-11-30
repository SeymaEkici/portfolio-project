# Şeyma Ekici — Full-Stack Portfolio

A production-deployed, bilingual (TR/EN) portfolio built as a real full-stack system: a Next.js frontend, a layered Express API, PostgreSQL via Prisma, and a protected admin panel that manages the site's content.

**Live:** https://portfolio-project-delta-navy.vercel.app

---

## 1. Project Overview & Philosophy

Most developer portfolios are static templates with hard-coded content. This one is a content system: projects, skills, and visitor messages live in a database and are managed through an authenticated admin panel. The public site renders whatever the API returns.

**Design vision: Technical Editorial / Modern Studio.**
The full rationale is documented in [`DESIGN.md`](./DESIGN.md). The key decisions:

- **Warm, not monochrome.** Butter-yellow primary (`#E8C547`) on cream (`#FDF8EC`); dark mode is warm espresso (`#221E19`), not blue-black.
- **Restrained expressiveness.** Structure (nav, footer, grid, forms) stays calm. A secondary "burst" tone is reserved for a few deliberate moments.
- **Typography does the hierarchy.** Geist Sans for content; Geist Mono is reserved for the terminal widget and code-like data. No decorative eyebrow labels or section numbering.
- **Interaction with purpose.** A canvas ripple hero, a drag/flip project carousel, and an interactive terminal. All of them respect `prefers-reduced-motion` and keyboard navigation.

---

## 2. Key Features

### Public site

| Section | Description |
|---|---|
| **Hero** | Introduction with an interactive canvas wave-simulation background (pauses when idle, disabled under reduced motion). |
| **Career** | Animated timeline: horizontal wave on desktop, vertical list on mobile. |
| **Projects** | Featured-projects carousel: infinite loop, drag with momentum, mouse-wheel support, flip-to-details cards, touch-aware (first tap flips, second tap navigates), keyboard accessible. |
| **Experience & Skills** | Role summary and grouped capability tags. |
| **Lab / Terminal** | Interactive terminal (`help`, `skills`, `now`, `projects`, `clear`, `sudo hire-me`). `projects` fetches live data from the API. |
| **Contact** | Validated contact form that persists messages to the database. |
| **Platform** | TR/EN language switch, light/dark theme, persisted in `localStorage` via `useSyncExternalStore`. |

### Admin panel (`/admin`)

| Capability | Status |
|---|---|
| Authentication (httpOnly cookie session) | ✅ |
| Protected dashboard with live counters | ✅ |
| Projects: create, edit, delete (with confirmation) | ✅ |
| Projects: manual reordering, featured toggle | ✅ |
| Projects: image upload to Cloudinary | ✅ |
| Messages: list, delete | ✅ UI · mark-as-read is API-only |
| Skills: create, update, delete | ✅ API · admin UI planned |
| Experience: CRUD | 🗓 Schema exists · API/UI planned |

---

## 3. Tech Stack & Architecture

### Frontend
- **Next.js 16** (App Router) · **React 19** · **TypeScript**
- **Tailwind CSS v4** with CSS-variable design tokens (`oklch`)
- **shadcn/ui** (Base UI primitives) · **lucide-react**
- **TanStack Query** for server state and cache invalidation · **Axios** with credentialed requests

### Backend
- **Node.js** · **Express 5** · **TypeScript** (ESM, `NodeNext`)
- **Zod** request validation (body, query, params) through a single middleware
- **Multer** (memory storage) → **Cloudinary** streaming upload
- **Nodemailer** service for contact notifications

**Layering (separation of concerns):**

```
Route  →  Middleware (validate / protect / restrictTo)  →  Controller  →  Service  →  Prisma
```

- Routes declare access rules and validation only.
- Controllers handle HTTP concerns and contain no business logic.
- Services own business rules and data access.
- A centralized `AppError` + global error handler guarantees a uniform error shape; `asyncHandler` removes try/catch boilerplate.

### Database & ORM
- **PostgreSQL** with **Prisma 6**
- Schema-first, versioned migrations (`prisma migrate dev` locally, `prisma migrate deploy` in production)
- `Project ↔ Technology` modeled as an explicit many-to-many join table with cascading deletes
- Deterministic ordering: `order ASC, createdAt ASC`; new projects are always appended server-side (`max(order) + 1`), never trusting client-supplied order

### Security
- **JWT in an httpOnly cookie**: not readable from JavaScript, which removes token theft via XSS
- Cookie flags: `secure`, `sameSite: none` (cross-origin Vercel ↔ Render deployment)
- **Role-based access** (`protect` + `restrictTo('ADMIN')`); the user is re-fetched from the DB on every protected request, so deleted users lose access immediately
- **bcrypt** password hashing (`bcryptjs`, cost 10)
- **CORS allowlist** with credentials
- Upload hardening: MIME allowlist, 5 MB limit, memory-only handling
- Generic auth errors (`Geçersiz email veya şifre.`) to avoid user enumeration

---

## 4. Project Structure

```
.
├── DESIGN.md                      # Design system & rationale
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma          # Data model
│   │   ├── migrations/            # Versioned SQL migrations
│   │   └── seed.ts                # Admin user + sample data
│   └── src/
│       ├── server.ts              # Bootstrap (DB connect, listen)
│       ├── app.ts                 # Express app, CORS, middleware, routes
│       ├── config/db.ts           # Prisma client
│       ├── routes/                # auth · projects · skills · messages · upload
│       ├── controllers/           # HTTP layer
│       ├── services/              # Business logic & data access
│       ├── schemas/               # Zod schemas
│       ├── middlewares/           # auth · validate · upload · error
│       └── utils/                 # AppError · asyncHandler · jwt
└── frontend/
    └── src/
        ├── app/
        │   ├── page.tsx           # Single-page public site
        │   ├── layout.tsx
        │   ├── providers.tsx      # Query · Theme · Language
        │   └── admin/             # login · dashboard · projects (new / [id]/edit)
        ├── components/            # Feature components + providers + ui/
        ├── services/              # API client modules (auth, project, message, upload, contact)
        ├── lib/                   # axios instance, translations, utils
        └── types/                 # Shared TypeScript types
```

---

## 5. Getting Started

**Prerequisites:** Node.js ≥ 20.9, PostgreSQL ≥ 14, a Cloudinary account (for image uploads).

```bash
# 1. Clone
git clone https://github.com/SeymaEkici/<repo-name>.git
cd <repo-name>

# 2. Backend
cd backend
npm install
cp .env.example .env            # fill in values (see section 6)
npx prisma migrate dev          # create schema
npx prisma db seed              # create admin user + sample data
npm run dev                     # http://localhost:5000

# 3. Frontend (new terminal)
cd frontend
npm install
cp .env.example .env.local      # set NEXT_PUBLIC_API_URL
npm run dev                     # http://localhost:3000
```

The admin panel is at `http://localhost:3000/admin/login`.

> **Seed warning:** `prisma/seed.ts` **deletes** existing users, projects, technologies, and skills before inserting sample data, and creates `admin@portfolio.dev` with a known default password. Never run it against a production database, and change the password immediately in any shared environment.

### Scripts

| Location | Command | Purpose |
|---|---|---|
| backend | `npm run dev` | Watch mode via `tsx` |
| backend | `npm run build && npm start` | Compile and run production build |
| backend | `npx prisma migrate deploy` | Apply migrations in production |
| frontend | `npm run dev` / `build` / `start` | Next.js lifecycle |
| frontend | `npm run lint` | ESLint |

---

## 6. Environment Variables

**`backend/.env.example`**

```env
# Server
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# Database
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/portfolio?schema=public"

# Auth
JWT_SECRET=replace-with-a-long-random-string
JWT_EXPIRES_IN=1d

# Cloudinary (image uploads)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Email (contact notifications, Gmail app password)
EMAIL_USER=
EMAIL_PASS=
```

**`frontend/.env.example`**

```env
# Must include the /api prefix
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

> **Never commit `.env` files.** They contain database credentials, the JWT signing secret, and third-party API keys. A leaked `JWT_SECRET` lets anyone forge admin sessions. A leaked Cloudinary secret exposes your media account. Both `.gitignore` files already exclude `.env*`; commit only `.env.example` with empty placeholders. If a secret is ever pushed, rotate it. Deleting the commit is not enough.

---

## 7. Git Workflow & Commit Conventions

### Commit messages: [Conventional Commits](https://www.conventionalcommits.org/)

```
<type>(<optional scope>): <imperative summary>
```

| Type | Use for |
|---|---|
| `feat` | A new user-facing capability |
| `fix` | A bug fix |
| `refactor` | Code change with no behavior change |
| `perf` | Performance improvement |
| `style` | Formatting / visual-only changes |
| `docs` | Documentation only |
| `chore` | Tooling, dependencies, config |
| `test` | Adding or fixing tests |

Examples: `feat(projects): add manual reordering`, `fix(auth): clear cookie with matching attributes`.

### Branching

- `main` is always deployable and protected from direct pushes.
- Work happens in short-lived branches: `feat/<topic>`, `fix/<topic>`, `refactor/<topic>`, `docs/<topic>`.
- Changes merge to `main` via pull request; keep PRs small and single-purpose.
- Vercel (frontend) and Render (backend) deploy from `main`.

---

## 8. API Documentation

Base URL: `/api` · Responses follow `{ status, data | message }`.

### Public

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Service health check |
| `POST` | `/auth/login` | Authenticate; sets the `jwt` httpOnly cookie |
| `POST` | `/auth/logout` | Clear the session cookie |
| `GET` | `/projects` | List projects (`?featured=true` to filter), includes technologies |
| `GET` | `/projects/:slug` | Get a single project |
| `GET` | `/skills` | List skills ordered by `order` |
| `POST` | `/messages` | Submit a contact message |

### Protected (valid session cookie)

| Method | Endpoint | Role | Description |
|---|---|---|---|
| `GET` | `/auth/me` | any | Current user |
| `POST` | `/projects` | ADMIN | Create project (order assigned server-side) |
| `PATCH` | `/projects/reorder` | ADMIN | Bulk reorder (atomic transaction) |
| `PATCH` | `/projects/:id` | ADMIN | Update project |
| `DELETE` | `/projects/:id` | ADMIN | Delete project |
| `POST` | `/skills` | ADMIN | Create skill |
| `PATCH` | `/skills/:id` | ADMIN | Update skill |
| `DELETE` | `/skills/:id` | ADMIN | Delete skill |
| `GET` | `/messages` | ADMIN | List messages (newest first) |
| `PATCH` | `/messages/:id/read` | ADMIN | Mark message as read |
| `DELETE` | `/messages/:id` | ADMIN | Delete message |
| `POST` | `/upload` | ADMIN | Upload image (`multipart/form-data`, field `image`; JPEG/PNG/WebP, ≤ 5 MB) → `{ imageUrl }` |

---

## Roadmap

- [ ] Rate limiting on `/auth/login` and `/messages`
- [ ] Argon2id password hashing (migration path from bcrypt)
- [ ] Security headers (`helmet`)
- [ ] Experience CRUD (schema already in place) and admin UI for skills
- [ ] Wire the Nodemailer notification into message creation
- [ ] Automated tests (service layer + API)

---

## 9. Author

**Şeyma Ekici** — Full-Stack Engineer. B.Sc. in Computer Engineering (Ostim Technical University, 2025), with internship experience in backend and desktop development at İnnova Bilişim Çözümleri, DGH R&D, and the Information and Communication Technologies Authority (BTK). Currently building freelance web products with TypeScript, React/Next.js, Node.js, and PostgreSQL, with an emphasis on clean architecture and type safety.

- GitHub: [@SeymaEkici](https://github.com/SeymaEkici)
- LinkedIn: [Şeyma Ekici](https://www.linkedin.com/in/%C5%9Feyma-ekici-b2679a244/)
- Portfolio: https://portfolio-project-delta-navy.vercel.app

---

<sub>© 2026 Şeyma Ekici.</sub>