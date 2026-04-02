const BASE = "/api";

function getAdminKey(): string {
  if (typeof window !== "undefined") {
    return sessionStorage.getItem("boki_admin_key") ?? "";
  }
  return "";
}

async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const key = getAdminKey();
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(key ? { "x-admin-key": key } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`${res.status}: ${text}`);
  }

  return res.json() as Promise<T>;
}

// ─── Stats ────────────────────────────────────────────────────────────────────
export type Stats = {
  total_venues: number;
  verified_venues: number;
  active_venues: number;
  inactive_venues: number;
  total_reviews: number;
  venues_with_website: number;
  venues_with_price_range: number;
  venues_with_landmark_directions: number;
  venues_with_photos: number;
  venues_by_category?: Array<{ category: string; count: number }>;
  venues_by_district?: Array<{ district: string; count: number }>;
};

export const fetchStats = () => apiFetch<Stats>("/stats");

// ─── Venues ───────────────────────────────────────────────────────────────────
export type Venue = {
  id: string;
  name: string;
  slug: string;
  category: string;
  city: string;
  district: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  landmark_directions: string | null;
  google_place_id: string | null;
  google_rating: number | null;
  google_reviews_count: number | null;
  price_range: 1 | 2 | 3 | 4 | null;
  min_spend: number | null;
  camera_policy: string | null;
  age_restriction: string | null;
  photos: string[];
  opening_hours: Record<string, unknown> | null;
  phone: string | null;
  website: string | null;
  whatsapp: string | null;
  instagram_handle: string | null;
  is_verified: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type VenueListParams = {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  district?: string;
  is_verified?: boolean;
  is_active?: boolean;
};

export type VenueListResponse = {
  data: Venue[];
  total: number;
  limit: number;
  offset: number;
};

export const fetchVenues = (params: VenueListParams = {}) => {
  const qs = new URLSearchParams();
  const limit = params.limit ?? 20;
  const offset = params.page != null ? (params.page - 1) * limit : 0;
  qs.set("limit", String(limit));
  qs.set("offset", String(offset));
  if (params.search) qs.set("search", params.search);
  if (params.category) qs.set("category", params.category);
  if (params.district) qs.set("district", params.district);
  if (params.is_verified != null)
    qs.set("is_verified", String(params.is_verified));
  if (params.is_active != null) qs.set("is_active", String(params.is_active));
  const query = qs.toString();
  return apiFetch<VenueListResponse>(`/venues${query ? `?${query}` : ""}`);
};

export const fetchVenue = (slug: string) =>
  apiFetch<Venue>(`/venues/${slug}`);

export const createVenue = (data: Partial<Venue>) =>
  apiFetch<Venue>("/venues", { method: "POST", body: JSON.stringify(data) });

export const updateVenue = (slug: string, data: Partial<Venue>) =>
  apiFetch<Venue>(`/venues/${slug}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const deleteVenue = (slug: string) =>
  apiFetch<void>(`/venues/${slug}`, { method: "DELETE" });

// ─── Scraper ──────────────────────────────────────────────────────────────────
export type ScraperAction = "run" | "enrich" | "infer-prices" | "infer-landmarks";

export type ScraperJobResponse = {
  job_id: string;
  status: string;
  message?: string;
};

export type ScraperStatusResponse = {
  job_id: string;
  status: "pending" | "running" | "done" | "error";
  progress?: number;
  message?: string;
  result?: unknown;
};

export const runScraperJob = (action: ScraperAction) =>
  apiFetch<ScraperJobResponse>(`/scraper/${action}`, { method: "POST" });

export const fetchScraperStatus = (jobId: string) =>
  apiFetch<ScraperStatusResponse>(`/scraper/status/${jobId}`);

// ─── Reviews ─────────────────────────────────────────────────────────────────
export type Review = {
  id: string;
  venue_id: string;
  venue_name?: string;
  venue_slug?: string;
  author_name: string;
  rating: number;
  body: string;
  source: "google" | "tripadvisor" | "curated";
  is_featured: boolean;
  created_at: string;
};

export type ReviewListParams = {
  page?: number;
  page_size?: number;
  venue_slug?: string;
  source?: string;
  rating?: number;
  is_featured?: boolean;
};

export type ReviewListResponse = {
  items: Review[];
  total: number;
  page: number;
  page_size: number;
};

export const fetchReviews = (params: ReviewListParams = {}) => {
  const qs = new URLSearchParams();
  if (params.page != null) qs.set("page", String(params.page));
  if (params.page_size != null) qs.set("page_size", String(params.page_size));
  if (params.venue_slug) qs.set("venue_slug", params.venue_slug);
  if (params.source) qs.set("source", params.source);
  if (params.rating != null) qs.set("rating", String(params.rating));
  if (params.is_featured != null)
    qs.set("is_featured", String(params.is_featured));
  const query = qs.toString();
  return apiFetch<ReviewListResponse>(`/reviews${query ? `?${query}` : ""}`);
};

export const createReview = (data: Partial<Review>) =>
  apiFetch<Review>("/reviews", { method: "POST", body: JSON.stringify(data) });

export const updateReview = (id: string, data: Partial<Review>) =>
  apiFetch<Review>(`/reviews/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

export const deleteReview = (id: string) =>
  apiFetch<void>(`/reviews/${id}`, { method: "DELETE" });
