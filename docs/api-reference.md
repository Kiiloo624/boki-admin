# Boki Admin — API Reference

All requests go through the Next.js proxy layer (`/api/**`), which attaches `X-Admin-Key` server-side before forwarding to FastAPI. The browser must send `x-admin-key` on every request so the proxy can verify it.

**Base (proxy):** `http://localhost:3000/api`  
**Base (FastAPI direct):** `https://boki-backend.onrender.com`  
**Auth header (browser → proxy):** `x-admin-key: <ADMIN_API_KEY>`  
**Auth header (proxy → FastAPI):** `X-Admin-Key: <ADMIN_API_KEY>`

---

## Stats

### `GET /api/stats`
Aggregate counts for the dashboard.

**Response `200`**
```json
{
  "total_venues": 469,
  "verified_venues": 12,
  "active_venues": 460,
  "inactive_venues": 9,
  "total_reviews": 2840,
  "venues_with_website": 24,
  "venues_with_price_range": 180,
  "venues_with_landmark_directions": 454,
  "venues_with_photos": 390,
  "venues_by_category": [
    { "category": "bar", "count": 120 }
  ],
  "venues_by_district": [
    { "district": "Wuse 2", "count": 85 }
  ]
}
```

---

## Venues

### `GET /api/venues`
List venues with optional filters and pagination.

**Query params**
| Param | Type | Default | Description |
|---|---|---|---|
| `category` | string | — | Filter by category |
| `district` | string | — | Filter by district |
| `price_range` | int (1–4) | — | Filter by price range |
| `search` | string | — | Partial name match |
| `is_verified` | bool | — | Filter by verified status |
| `is_active` | bool | — | Filter by active status |
| `sort_by` | string | `google_rating` | `google_rating` \| `google_reviews_count` \| `name` \| `created_at` |
| `order` | string | `desc` | `asc` \| `desc` |
| `limit` | int | `20` | Max 100 |
| `offset` | int | `0` | Pagination offset |

**Response `200`**
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "Zinc Lounge",
      "slug": "zinc-lounge",
      "category": "lounge",
      "city": "Abuja",
      "district": "Maitama",
      "price_range": 3,
      "google_rating": 4.5,
      "google_reviews_count": 312,
      "is_verified": true,
      "cover_photo": { "url": "https://...", "caption": null }
    }
  ],
  "total": 469,
  "limit": 20,
  "offset": 0
}
```

---

### `POST /api/venues`
Create a venue manually. Slug is auto-generated from the name.

**Request body**
```json
{
  "name": "Zinc Lounge",
  "category": "lounge",
  "city": "Abuja",
  "district": "Maitama",
  "address": "Plot 1234, Adetokunbo Ademola Crescent",
  "latitude": 9.0765,
  "longitude": 7.3986,
  "landmark_directions": "Opposite Transcorp Hilton, Maitama",
  "phone": "+2348012345678",
  "website": "https://zinclounge.com",
  "whatsapp": "+2348012345678",
  "instagram_handle": "zincloungeabuja",
  "price_range": 3,
  "min_spend": 10000,
  "camera_policy": "allowed",
  "age_restriction": "18+",
  "photos": [],
  "opening_hours": {
    "monday": "closed",
    "tuesday": "5pm–2am"
  },
  "is_verified": false,
  "is_active": true
}
```

**Required:** `name`, `category`, `city`, `district`  
All other fields are optional.

**Response `201`** — full `VenueDetail` object (see schema below)

---

### `GET /api/venues/[slug]`
Get full detail for a single venue (admin view — includes inactive venues).

**Response `200`** — `VenueDetail` object  
**Response `404`** `{ "detail": "Venue not found" }`

---

### `PATCH /api/venues/[slug]`
Partial update — only send fields you want to change.

**Request body** (all fields optional)
```json
{
  "name": "Zinc Lounge & Bar",
  "is_verified": true,
  "price_range": 4,
  "instagram_handle": "zinclounge_abuja",
  "landmark_directions": "Next to Hilton Hotel, Maitama",
  "is_active": true
}
```

**Response `200`** — updated `VenueDetail`  
**Response `404`** `{ "detail": "Venue not found" }`  
**Response `422`** `{ "detail": "No fields to update" }`

---

### `DELETE /api/venues/[slug]`
Soft-delete by default (sets `is_active = false`). Pass `?permanent=true` to hard-delete.

**Query params**
| Param | Type | Default | Description |
|---|---|---|---|
| `permanent` | bool | `false` | If true, removes the row entirely |

**Response `204`** — no body  
**Response `404`** `{ "detail": "Venue not found" }`

---

### `POST /api/venues/[slug]/photos`
Upload a photo to Supabase Storage, then update the venue's photos array.

> ⚠️ **Bug in current implementation** (`app/api/venues/[slug]/photos/route.ts` line 53):  
> The route currently sends `{ photo_url: photoUrl }` to FastAPI, but the backend expects `{ "photos": ["url1", "url2"] }` — a full array replacing the existing one. The route must first `GET /api/venues/[slug]` to fetch the current photos, append the new URL, then `PATCH /admin/venues/{slug}/photos` with the complete array.

**Request** — `multipart/form-data`
| Field | Type | Description |
|---|---|---|
| `file` | File | Image file (jpg, png, webp) |

**FastAPI endpoint expects** `PATCH /admin/venues/{slug}/photos`
```json
{ "photos": ["https://cdn.../existing.jpg", "https://cdn.../new.jpg"] }
```

**Response `200`**
```json
{ "photos": ["https://cdn.supabase.co/..."] }
```

---

## Reviews

### `GET /api/reviews`
List all reviews across venues with filters and pagination.

**Query params**
| Param | Type | Description |
|---|---|---|
| `venue_slug` | string | Filter to one venue |
| `source` | string | `google` \| `tripadvisor` \| `curated` |
| `is_featured` | bool | Filter featured only |
| `rating` | int (1–5) | Filter by rating |
| `page` | int | Default `1` |
| `page_size` | int | Default `25`, max `100` |

**Response `200`**
```json
{
  "items": [
    {
      "id": "uuid",
      "author_name": "Amaka O.",
      "rating": 5,
      "body": "Best spot in Abuja!",
      "source": "google",
      "source_url": "https://maps.google.com/...",
      "reviewed_at": "2024-11-14T00:00:00",
      "is_featured": true
    }
  ],
  "total": 2840,
  "page": 1,
  "page_size": 25
}
```

---

### `POST /api/reviews`
Add a manually curated review.

**Request body**
```json
{
  "venue_slug": "zinc-lounge",
  "author_name": "Tunde B.",
  "rating": 5,
  "body": "Great vibes and amazing cocktails.",
  "source": "curated",
  "source_url": null,
  "reviewed_at": "2025-03-15",
  "is_featured": false
}
```

**Required:** `venue_slug`, `author_name`, `rating`, `body`

**Response `201`**
```json
{
  "id": "uuid",
  "author_name": "Tunde B.",
  "rating": 5,
  "body": "Great vibes and amazing cocktails.",
  "source": "curated",
  "source_url": null,
  "reviewed_at": "2025-03-15T00:00:00",
  "is_featured": false
}
```

**Response `404`** `{ "detail": "Venue not found" }`

---

### `PATCH /api/reviews/[id]`
Update a review — typically used to toggle `is_featured` or fix body text.

**Request body** (all fields optional)
```json
{
  "is_featured": true,
  "body": "Updated review text.",
  "rating": 4,
  "author_name": "Tunde B."
}
```

**Response `200`** — updated `ReviewOut`  
**Response `404`** `{ "detail": "Review not found" }`

---

### `DELETE /api/reviews/[id]`
Permanently delete a review.

**Response `204`** — no body

---

## Scraper

### `POST /api/scraper/[action]`
Trigger a background scraper job. Returns immediately with a `job_id` to poll.

**Valid actions:** `run` | `enrich` | `infer-prices` | `infer-landmarks`

**Response `200`**
```json
{ "job_id": "abc123", "status": "started" }
```

---

### `GET /api/scraper/status/[job_id]`
Poll a running scraper job.

**Response `200`**
```json
{
  "job_id": "abc123",
  "status": "running",
  "message": "Processed 120/469 venues"
}
```

**`status` values:** `running` | `done` | `error`

---

## VenueDetail schema (full)

```ts
{
  id: string             // UUID
  name: string
  slug: string
  category: string       // bar | club | lounge | restaurant | rooftop | ...
  city: string
  district: string | null
  address: string | null
  latitude: number | null
  longitude: number | null
  landmark_directions: string | null
  phone: string | null
  website: string | null
  whatsapp: string | null
  instagram_handle: string | null
  price_range: 1 | 2 | 3 | 4 | null   // ₦ to ₦₦₦₦
  min_spend: string | null
  camera_policy: string | null
  age_restriction: string | null
  photos: object[]
  cover_photo: object | null           // photos[0], computed
  opening_hours: object | null
  google_rating: number | null
  google_reviews_count: number | null
  is_verified: boolean
  is_active: boolean
  created_at: string                   // ISO datetime
  updated_at: string                   // ISO datetime
}
```
