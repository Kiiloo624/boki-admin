# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm run dev      # Start dev server (Next.js 16 + Turbopack)
npm run build    # Production build
npm run lint     # ESLint (no --fix flag needed, eslint v9)
npm run start    # Serve production build
```

No test suite is configured.

## Architecture

### Next.js Version Warning
This project runs **Next.js 16**, which has breaking changes from v14/v15. Middleware has been **renamed to `proxy`** — the file is `proxy.ts` (not `middleware.ts`) and the exported function is `proxy()`. Always read `node_modules/next/dist/docs/` before writing any new Next.js primitives.

### API Proxy Layer
All browser API calls go through Next.js route handlers at `app/api/**` — never directly to FastAPI. The route handlers:
1. Verify the `x-admin-key` header matches `process.env.ADMIN_API_KEY`
2. Forward the request to FastAPI with `X-Admin-Key` header
3. Return the FastAPI response as-is

**Critical path distinction on the FastAPI backend:**
- `GET` requests → `${BACKEND}/venues/...` or `${BACKEND}/reviews/...` (public endpoints, no `/admin` prefix)
- Mutating requests (POST/PATCH/DELETE) → `${BACKEND}/admin/venues/...` or `${BACKEND}/admin/reviews/...`

The scraper routes are an exception — they use `${BACKEND}/scraper/...` without `/admin`.

### Auth Flow
1. `/login` — user enters admin key, stored in `sessionStorage` as `boki_admin_key`
2. `app/(admin)/layout.tsx` — client component reads `sessionStorage`, redirects to `/login` if missing
3. `lib/api.ts` — all `apiFetch` calls read the key from `sessionStorage` and send it as `x-admin-key`
4. Route handlers — check `x-admin-key` header against `process.env.ADMIN_API_KEY`

The browser never sees the real FastAPI key; it only holds the same value as `ADMIN_API_KEY`.

### Photo Upload Flow
`POST /api/venues/[slug]/photos` (route: `app/api/venues/[slug]/photos/route.ts`):
1. Upload file to Supabase Storage bucket `venue-photos` using the service role key (server-side only)
2. Get public URL from Supabase
3. `GET ${BACKEND}/venues/${slug}` — fetch current venue to read existing photos array (use the public endpoint, no admin prefix, no auth key)
4. `PATCH ${BACKEND}/admin/venues/${slug}/photos` with `{ photos: [...existingPhotos, newUrl] }` — backend expects the **full replacement array**, not a single URL

### Client-Side Data Layer (`lib/api.ts`)
Single file for all typed fetch helpers. Key shapes to match the FastAPI responses:
- Venues list: `{ data: Venue[], total, limit, offset }` — note `data`, not `venues`
- Reviews list: `{ items: Review[], total, page, page_size }` — note `items` and `page_size`
- Stats: flat object with `venues_with_website`, `venues_with_price_range`, `venues_with_landmark_directions`, `venues_with_photos` (not nested under `data_quality`)
- `fetchVenues` converts the internal `page` number to `offset` before sending to the backend

### Design Tokens
| Role | Color | Usage |
|---|---|---|
| Primary | `#1035E6` | CTA buttons, active nav, focus rings |
| Secondary | `#0E0F52` | Headings, sidebar background |
| Accent | `#78C2DF` | Highlights |
| Background | `#f8f9fa` | Page background |
| Muted text | `#5e6278` | Labels, metadata |
| Border | `#e2e5ef` | Input/card borders |

Font: Outfit (`--font-outfit`), applied in `app/layout.tsx`. UI components come from shadcn/ui (radix-nova style). Icons are from lucide-react.

### Environment Variables (`.env.local`)
- `BACKEND_URL` — FastAPI base URL (default: `https://boki-backend.onrender.com`)
- `ADMIN_API_KEY` — shared secret verified by proxy routes
- `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` — server-side only, used only in `lib/supabase.ts` and the photos route handler
