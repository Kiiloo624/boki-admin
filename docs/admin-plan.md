# Boki Admin Dashboard — Feature Spec & Architecture

> Reference document for frontend implementation sessions.  
> Backend: `https://boki-backend.onrender.com` (FastAPI + Supabase)

> **Backend status: ALL admin API endpoints implemented and ready.** ✅  
> `GET /admin/stats`, `POST/PATCH/DELETE /admin/venues/{slug}`, `PATCH /admin/venues/{slug}/photos`, `GET/POST/PATCH/DELETE /admin/reviews/{id}` — all protected by `X-Admin-Key` header.

---

## Design System

| Token | Value | Tailwind class | Role |
|---|---|---|---|
| Primary | `#1035E6` | `boki-primary` | CTA buttons, links, active nav |
| Secondary | `#0E0F52` | `boki-secondary` | Headings, sidebar background |
| Accent | `#78C2DF` | `boki-accent` | Highlights, badges |
| Background | `#f8f9fa` | `boki-bg` | Page background |
| Surface | `#ffffff` | `boki-surface` | Cards, panels |
| Muted text | `#5e6278` | `boki-muted-text` | Secondary labels, metadata |

- **Font**: Outfit (`--font-outfit`, applied globally via `layout.tsx`)
- **Component library**: shadcn/ui (radix-nova style, CSS variables enabled)
- **Icons**: Lucide React
- **Charts**: Recharts (bundled with shadcn)

---

## Layout

```
┌──────────────────────────────────────────────────┐
│  Sidebar (#0E0F52)  │  Top header                │
│                     │────────────────────────────│
│  BOKI Admin         │  Main content (#f8f9fa)    │
│  ─────────────────  │                            │
│  🏠 Dashboard       │                            │
│  🏢 Venues          │                            │
│  🔧 Scraper         │                            │
│  ⭐ Reviews         │                            │
└─────────────────────┴────────────────────────────┘
```

- Fixed left sidebar, `#0E0F52` bg, white text, `#1035E6` active highlight
- Sidebar collapses to icon-only on mobile
- Top header: page title + logged-in indicator (admin key masked)

---

## File Structure

```
app/
├── (admin)/                    # Route group — shares sidebar+header layout
│   ├── layout.tsx              # Admin shell: sidebar + header + auth guard
│   ├── page.tsx                # /  → Dashboard
│   ├── venues/
│   │   ├── page.tsx            # /venues → Venues table
│   │   ├── new/page.tsx        # /venues/new → Add venue form
│   │   └── [slug]/page.tsx     # /venues/[slug] → Venue detail/edit
│   ├── scraper/
│   │   └── page.tsx            # /scraper → Scraper control panel
│   └── reviews/
│       └── page.tsx            # /reviews → Reviews management
├── login/
│   └── page.tsx                # /login → Admin key login
├── api/                        # Next.js route handlers (proxy layer)
│   ├── venues/
│   │   ├── route.ts            # GET /api/venues, POST /api/venues
│   │   └── [slug]/
│   │       └── route.ts        # GET/PATCH/DELETE /api/venues/[slug]
│   ├── venues/[slug]/
│   │   └── photos/
│   │       └── route.ts        # POST /api/venues/[slug]/photos (upload)
│   ├── scraper/
│   │   ├── [action]/route.ts   # POST /api/scraper/[action] (run|enrich|infer-prices|infer-landmarks)
│   │   └── status/
│   │       └── [job_id]/route.ts  # GET /api/scraper/status/[job_id]
│   ├── reviews/
│   │   └── route.ts            # GET /api/reviews, POST /api/reviews
│   ├── reviews/[id]/
│   │   └── route.ts            # PATCH/DELETE /api/reviews/[id]
│   └── stats/
│       └── route.ts            # GET /api/stats
├── globals.css                 # Boki color tokens + shadcn theme
└── layout.tsx                  # Root layout — Outfit font

components/
├── ui/                         # shadcn/ui generated components
├── layout/
│   ├── sidebar.tsx             # Nav sidebar
│   └── header.tsx              # Top header
├── venues/
│   ├── venues-table.tsx        # Paginated, filterable venue list
│   ├── venue-form.tsx          # Create/edit venue form (shared)
│   └── photo-uploader.tsx      # Drag-drop photo upload + reorder
├── scraper/
│   └── scraper-card.tsx        # Single job card with trigger + status
└── reviews/
    └── reviews-table.tsx       # Reviews list with actions

lib/
├── utils.ts                    # cn() helper (shadcn)
├── api.ts                      # Typed fetch helpers for /api/* routes
└── supabase.ts                 # Supabase client (server-side, service role)

hooks/
└── use-scraper-job.ts          # SWR polling hook for job status
```

---

## Pages

### `/login`
- Input field for admin key
- On submit: POST to `/api/auth/verify` (or validate locally against a known pattern)
- Stores key in `sessionStorage` as `boki_admin_key`
- Redirect to `/` on success
- All `(admin)` routes check for key in `sessionStorage`; redirect to `/login` if missing

### `/` — Dashboard
- **Stats row**: Total venues · Verified · Active · Total reviews
- **Chart row**:
  - Venues by category (bar chart)
  - Venues by district (horizontal bar, top 10)
- **Data quality**: % venues with website, price_range, landmark_directions, photos
- Data from: `GET /api/stats` → `GET /admin/stats` on FastAPI

### `/venues` — Venue List
- Table columns: Name, Category, District, Price (₦), Rating, Verified, Active
- Filters: category dropdown, district dropdown, verified toggle, active toggle
- Search: name text input (debounced)
- Pagination: 25 per page
- Row actions: toggle `is_active`, toggle `is_verified`
- "Add Venue" button → `/venues/new`

### `/venues/new` — Add Venue
- Full form for all venue fields (see field list below)
- Photo upload via drag-and-drop (goes to Supabase Storage)
- On submit: `POST /api/venues` → `POST /admin/venues` on FastAPI

### `/venues/[slug]` — Venue Detail & Edit
- Display all 26 fields
- Inline edit mode for:
  - `name`, `category`, `district`, `address`
  - `phone`, `website`, `whatsapp`, `instagram_handle`
  - `price_range` (1–4 selector), `min_spend`
  - `camera_policy`, `age_restriction`
  - `landmark_directions` (textarea)
  - `opening_hours` (JSON editor or structured time picker)
  - `is_verified`, `is_active`
- Photo management: upload, reorder (drag), delete
- Reviews section: list of venue reviews with feature/delete actions

#### All venue fields
```
id, name, slug, category, city, district,
address, latitude, longitude, landmark_directions,
google_place_id, google_rating, google_reviews_count,
price_range (1-4), min_spend,
camera_policy, age_restriction,
photos (array), opening_hours (JSON),
phone, website, whatsapp, instagram_handle,
is_verified, is_active,
created_at, updated_at
```

### `/scraper` — Scraper Control Panel
Four job cards:

| Card | Endpoint | Description |
|------|----------|-------------|
| Full Scrape | `POST /scraper/run` | Scrape 48 Google Maps queries for Abuja venues |
| Enrich Websites | `POST /scraper/enrich` | Fetch venue websites + extract pricing/policies via Gemini |
| Infer Prices | `POST /scraper/infer-prices` | Batch-infer `price_range` (1–4) using Gemini |
| Infer Landmarks | `POST /scraper/infer-landmarks` | Batch-infer `landmark_directions` using Gemini |

Each card shows:
- Description of what the job does
- Last run status + timestamp (stored in localStorage)
- "Run" button → triggers job → returns `job_id`
- Live status poll: `GET /scraper/status/{job_id}` every 3s via SWR
- Progress indicator (spinner → done/error badge)

### `/reviews` — Reviews Management
- Table: Venue, Author, Rating (stars), Source, Body (truncated), Featured
- Filters: venue search, source (google/tripadvisor/curated), rating, featured
- Row actions: toggle `is_featured`, delete
- Bulk select + bulk delete
- "Add Review" button → inline form (manual curated reviews)

---

## Technical Architecture

### API Proxy Pattern
All browser requests go through Next.js Route Handlers. This keeps sensitive keys server-side.

```
Browser  →  /api/**  (Next.js Route Handler)  →  FastAPI backend
```

Route handlers:
- Read `ADMIN_API_KEY` from `process.env` (server-only)
- Forward it as `X-Admin-Key` header to FastAPI
- Return the FastAPI response as-is

### Photo Upload Flow
```
Browser  →  POST /api/venues/[slug]/photos  →  Supabase Storage (service role)
                                             →  PATCH /admin/venues/[slug]/photos on FastAPI (update photos array)
```

1. Client sends `multipart/form-data` to Next.js route handler
2. Route handler uploads to Supabase Storage bucket `venue-photos`
3. Gets public URL back from Supabase
4. Calls FastAPI `PATCH /admin/venues/{slug}/photos` with updated photos array

### Auth Flow
```
/login  →  sessionStorage.setItem('boki_admin_key', key)
(admin)/layout.tsx  →  reads key from sessionStorage, redirects to /login if missing
/api/**  →  reads key from request header, verifies it matches process.env.ADMIN_API_KEY
```

Note: The key in `sessionStorage` is sent by the browser to `/api/**` routes, which verify it matches `ADMIN_API_KEY` env var before proxying. The actual FastAPI key never reaches the browser.

### Data Fetching Strategy
- **Server Components**: initial venue list, stats, reviews list (cached, SSR)
- **Client Components + SWR**: scraper job status polling (real-time)
- **Server Actions**: mutations (toggle verified, feature review, etc.)
- **`use cache` + `revalidateTag()`**: cache venue/review data, invalidate on mutation

### Environment Variables
See `.env.local.example` at project root.

---

## Dependencies

| Package | Purpose |
|---|---|
| `shadcn/ui` | UI component library |
| `lucide-react` | Icons |
| `swr` | Scraper status polling |
| `@supabase/supabase-js` | Direct photo uploads to Supabase Storage |

---

## Build Order (Future Sessions)

> **Backend is complete — all endpoints ready.** Start here on the frontend:

1. Auth: `/login` page + session guard in `(admin)/layout.tsx`
2. Layout shell: sidebar (`#0E0F52`) + header
3. Dashboard: stats cards + recharts bar charts
4. Venues list: table + filters + search
5. Venue detail/edit: form + photo uploader
6. Add venue: creation form
7. Scraper panel: job cards + SWR polling
8. Reviews: table + add review form
