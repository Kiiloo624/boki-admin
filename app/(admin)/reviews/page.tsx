"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Search,
  Star,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
  BookmarkCheck,
  Bookmark,
} from "lucide-react";
import {
  fetchReviews,
  updateReview,
  deleteReview,
  createReview,
  type Review,
  type ReviewListParams,
} from "@/lib/api";

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`size-3 ${i <= rating ? "fill-amber-400 text-amber-400" : "text-[#e2e5ef]"}`}
        />
      ))}
    </span>
  );
}

const SOURCE_LABELS: Record<string, string> = {
  google: "Google",
  tripadvisor: "TripAdvisor",
  curated: "Curated",
};

const SOURCE_COLORS: Record<string, string> = {
  google: "#1a73e8",
  tripadvisor: "#00af87",
  curated: "#1035E6",
};

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [source, setSource] = useState("");
  const [ratingFilter, setRatingFilter] = useState("");
  const [featuredFilter, setFeaturedFilter] = useState("");

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [showAddForm, setShowAddForm] = useState(false);
  const [newReview, setNewReview] = useState({
    venue_slug: "",
    author_name: "",
    rating: 5,
    body: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const debouncedSearch = useDebounce(search, 300);
  const LIMIT = 25;

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const params: ReviewListParams = {
      page,
      page_size: LIMIT,
      venue_slug: debouncedSearch || undefined,
      source: source || undefined,
      rating: ratingFilter ? Number(ratingFilter) : undefined,
      is_featured: featuredFilter === "" ? undefined : featuredFilter === "true",
    };
    try {
      const res = await fetchReviews(params);
      const rows = Array.isArray(res) ? res : (res.items ?? []);
      const count = Array.isArray(res) ? res.length : (res.total ?? rows.length);
      setReviews(rows);
      setTotal(count);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, source, ratingFilter, featuredFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, source, ratingFilter, featuredFilter]);

  async function toggleFeatured(id: string, current: boolean) {
    try {
      await updateReview(id, { is_featured: !current });
      setReviews((prev) =>
        prev.map((r) => (r.id === id ? { ...r, is_featured: !current } : r))
      );
    } catch (err) {
      alert((err as Error).message);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this review?")) return;
    try {
      await deleteReview(id);
      setReviews((prev) => prev.filter((r) => r.id !== id));
      setTotal((t) => t - 1);
    } catch (err) {
      alert((err as Error).message);
    }
  }

  async function handleBulkDelete() {
    if (!confirm(`Delete ${selected.size} selected reviews?`)) return;
    for (const id of selected) {
      try {
        await deleteReview(id);
      } catch {
        // continue
      }
    }
    setSelected(new Set());
    void load();
  }

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSelectAll() {
    if (selected.size === reviews.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(reviews.map((r) => r.id)));
    }
  }

  async function handleAddReview(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const created = await createReview({
        ...newReview,
        source: "curated",
        is_featured: false,
      });
      setReviews((prev) => [created, ...prev]);
      setTotal((t) => t + 1);
      setShowAddForm(false);
      setNewReview({ venue_slug: "", author_name: "", rating: 5, body: "" });
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div className="flex flex-col gap-5">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-[#b0b5c8]" />
          <input
            type="text"
            placeholder="Search by venue…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9 w-full rounded-lg border border-[#e2e5ef] bg-white pl-9 pr-3 text-[13px] text-[#0E0F52] placeholder:text-[#b0b5c8] outline-none focus:border-[#1035E6] focus:ring-2 focus:ring-[#1035E6]/10"
          />
        </div>

        <select
          value={source}
          onChange={(e) => setSource(e.target.value)}
          className="h-9 rounded-lg border border-[#e2e5ef] bg-white px-3 text-[13px] text-[#0E0F52] outline-none focus:border-[#1035E6]"
        >
          <option value="">All sources</option>
          <option value="google">Google</option>
          <option value="tripadvisor">TripAdvisor</option>
          <option value="curated">Curated</option>
        </select>

        <select
          value={ratingFilter}
          onChange={(e) => setRatingFilter(e.target.value)}
          className="h-9 rounded-lg border border-[#e2e5ef] bg-white px-3 text-[13px] text-[#0E0F52] outline-none focus:border-[#1035E6]"
        >
          <option value="">Rating: All</option>
          {[5, 4, 3, 2, 1].map((r) => (
            <option key={r} value={r}>
              {r} stars
            </option>
          ))}
        </select>

        <select
          value={featuredFilter}
          onChange={(e) => setFeaturedFilter(e.target.value)}
          className="h-9 rounded-lg border border-[#e2e5ef] bg-white px-3 text-[13px] text-[#0E0F52] outline-none focus:border-[#1035E6]"
        >
          <option value="">Featured: All</option>
          <option value="true">Featured</option>
          <option value="false">Not featured</option>
        </select>

        {selected.size > 0 && (
          <button
            onClick={handleBulkDelete}
            className="flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 text-[13px] font-medium text-red-600 hover:bg-red-100 transition-colors"
          >
            <Trash2 className="size-3.5" />
            Delete {selected.size}
          </button>
        )}

        <button
          onClick={() => setShowAddForm(true)}
          className="ml-auto flex h-9 items-center gap-1.5 rounded-lg bg-[#1035E6] px-3.5 text-[13px] font-medium text-white shadow-sm shadow-[#1035E6]/20 hover:bg-[#0d2cc4] transition-colors"
        >
          <Plus className="size-3.5" />
          Add Review
        </button>
      </div>

      {/* Add review form */}
      {showAddForm && (
        <div className="rounded-xl border border-[#e8eaf0] bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-[14px] font-semibold text-[#0E0F52]">
              Add Curated Review
            </h3>
            <button
              onClick={() => setShowAddForm(false)}
              className="flex size-7 items-center justify-center rounded-md text-[#b0b5c8] hover:bg-[#f0f1f5]"
            >
              <X className="size-4" />
            </button>
          </div>
          <form onSubmit={handleAddReview} className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-medium text-[#5e6278]">
                Venue Slug
              </label>
              <input
                required
                value={newReview.venue_slug}
                onChange={(e) =>
                  setNewReview((p) => ({ ...p, venue_slug: e.target.value }))
                }
                className="h-9 rounded-lg border border-[#e2e5ef] bg-white px-3 text-[13px] text-[#0E0F52] outline-none focus:border-[#1035E6]"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-medium text-[#5e6278]">
                Author Name
              </label>
              <input
                required
                value={newReview.author_name}
                onChange={(e) =>
                  setNewReview((p) => ({ ...p, author_name: e.target.value }))
                }
                className="h-9 rounded-lg border border-[#e2e5ef] bg-white px-3 text-[13px] text-[#0E0F52] outline-none focus:border-[#1035E6]"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-medium text-[#5e6278]">
                Rating
              </label>
              <select
                value={newReview.rating}
                onChange={(e) =>
                  setNewReview((p) => ({
                    ...p,
                    rating: Number(e.target.value),
                  }))
                }
                className="h-9 rounded-lg border border-[#e2e5ef] bg-white px-3 text-[13px] text-[#0E0F52] outline-none focus:border-[#1035E6]"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} stars
                  </option>
                ))}
              </select>
            </div>
            <div className="col-span-2 flex flex-col gap-1.5">
              <label className="text-[12px] font-medium text-[#5e6278]">
                Review Body
              </label>
              <textarea
                required
                rows={3}
                value={newReview.body}
                onChange={(e) =>
                  setNewReview((p) => ({ ...p, body: e.target.value }))
                }
                className="rounded-lg border border-[#e2e5ef] bg-white px-3 py-2 text-[13px] text-[#0E0F52] outline-none focus:border-[#1035E6] resize-none"
              />
            </div>
            <div className="col-span-2 flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="flex h-9 items-center gap-1.5 rounded-lg bg-[#1035E6] px-4 text-[13px] font-medium text-white disabled:opacity-50 hover:bg-[#0d2cc4] transition-colors"
              >
                {submitting ? "Saving…" : "Save Review"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-[#e8eaf0] bg-white shadow-sm">
        {error ? (
          <div className="p-8 text-center text-sm text-red-500">{error}</div>
        ) : loading ? (
          <div className="flex min-h-[200px] items-center justify-center">
            <div className="size-6 animate-spin rounded-full border-2 border-[#1035E6] border-t-transparent" />
          </div>
        ) : reviews.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#5e6278]">
            No reviews found
          </div>
        ) : (
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-[#e8eaf0] bg-[#f8f9fa]">
                <th className="pl-5 py-3">
                  <input
                    type="checkbox"
                    checked={selected.size === reviews.length && reviews.length > 0}
                    onChange={toggleSelectAll}
                    className="size-3.5 accent-[#1035E6]"
                  />
                </th>
                {["Venue", "Author", "Rating", "Source", "Review", "Featured", ""].map(
                  (col) => (
                    <th
                      key={col}
                      className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#5e6278] last:pr-5"
                    >
                      {col}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {reviews.map((r) => (
                <tr
                  key={r.id}
                  className="group border-b border-[#f0f1f5] last:border-0 hover:bg-[#f8f9fa] transition-colors"
                >
                  <td className="pl-5 py-3">
                    <input
                      type="checkbox"
                      checked={selected.has(r.id)}
                      onChange={() => toggleSelect(r.id)}
                      className="size-3.5 accent-[#1035E6]"
                    />
                  </td>
                  <td className="px-4 py-3 font-medium text-[#0E0F52]">
                    {r.venue_name ?? r.venue_id}
                  </td>
                  <td className="px-4 py-3 text-[#5e6278]">{r.author_name}</td>
                  <td className="px-4 py-3">
                    <StarRating rating={r.rating} />
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium text-white"
                      style={{
                        backgroundColor: SOURCE_COLORS[r.source] ?? "#5e6278",
                      }}
                    >
                      {SOURCE_LABELS[r.source] ?? r.source}
                    </span>
                  </td>
                  <td className="px-4 py-3 max-w-[260px]">
                    <p className="truncate text-[#5e6278]">{r.body}</p>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleFeatured(r.id, r.is_featured)}
                      title="Toggle featured"
                      className="flex items-center gap-1.5 rounded-md px-2 py-1 hover:bg-[#f0f1f5] transition-colors"
                    >
                      {r.is_featured ? (
                        <>
                          <BookmarkCheck className="size-3.5 text-[#1035E6]" />
                          <span className="text-[11px] text-[#1035E6] font-medium">
                            Featured
                          </span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="size-3.5 text-[#b0b5c8]" />
                          <span className="text-[11px] text-[#b0b5c8]">
                            Feature
                          </span>
                        </>
                      )}
                    </button>
                  </td>
                  <td className="pr-5 py-3">
                    <button
                      onClick={() => handleDelete(r.id)}
                      className="flex size-7 items-center justify-center rounded-md text-[#b0b5c8] hover:bg-red-50 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-[13px] text-[#5e6278]">
          <span>
            Showing {(page - 1) * LIMIT + 1}–{Math.min(page * LIMIT, total)}{" "}
            of {total.toLocaleString()} reviews
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="flex size-8 items-center justify-center rounded-lg border border-[#e2e5ef] bg-white hover:bg-[#f8f9fa] disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="size-4" />
            </button>
            <span className="px-3 font-medium text-[#0E0F52]">
              {page} / {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="flex size-8 items-center justify-center rounded-lg border border-[#e2e5ef] bg-white hover:bg-[#f8f9fa] disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
