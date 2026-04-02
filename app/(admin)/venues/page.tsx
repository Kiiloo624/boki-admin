"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  BadgeCheck,
  Activity,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Eye,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { fetchVenues, updateVenue, type Venue, type VenueListParams } from "@/lib/api";

const CATEGORIES = [
  "Bar",
  "Club",
  "Restaurant",
  "Lounge",
  "Rooftop",
  "Hotel",
  "Cafe",
  "Event Space",
];

const PRICE_LABELS: Record<number, string> = {
  1: "₦",
  2: "₦₦",
  3: "₦₦₦",
  4: "₦₦₦₦",
};

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
}

export default function VenuesPage() {
  const [venues, setVenues] = useState<Venue[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [district, setDistrict] = useState("");
  const [filterVerified, setFilterVerified] = useState<boolean | undefined>();
  const [filterActive, setFilterActive] = useState<boolean | undefined>();
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search, 300);
  const LIMIT = 25;

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const params: VenueListParams = {
      page,
      limit: LIMIT,
      search: debouncedSearch || undefined,
      category: category || undefined,
      district: district || undefined,
      is_verified: filterVerified,
      is_active: filterActive,
    };
    try {
      const res = await fetchVenues(params);
      const rows = Array.isArray(res) ? res : (res.data ?? []);
      const count = Array.isArray(res) ? res.length : (res.total ?? rows.length);
      setVenues(rows);
      setTotal(count);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, category, district, filterVerified, filterActive]);

  useEffect(() => {
    void load();
  }, [load]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, category, district, filterVerified, filterActive]);

  async function toggleField(
    slug: string,
    field: "is_active" | "is_verified",
    current: boolean
  ) {
    try {
      await updateVenue(slug, { [field]: !current });
      setVenues((prev) =>
        prev.map((v) => (v.slug === slug ? { ...v, [field]: !current } : v))
      );
    } catch (err) {
      alert((err as Error).message);
    }
  }

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div className="flex flex-col gap-5">
      {/* Top bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-[#b0b5c8]" />
          <input
            type="text"
            placeholder="Search venues…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9 w-full rounded-lg border border-[#e2e5ef] bg-white pl-9 pr-3 text-[13px] text-[#0E0F52] placeholder:text-[#b0b5c8] outline-none focus:border-[#1035E6] focus:ring-2 focus:ring-[#1035E6]/10"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-9 rounded-lg border border-[#e2e5ef] bg-white px-3 text-[13px] text-[#0E0F52] outline-none focus:border-[#1035E6]"
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="District…"
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
          className="h-9 w-32 rounded-lg border border-[#e2e5ef] bg-white px-3 text-[13px] text-[#0E0F52] placeholder:text-[#b0b5c8] outline-none focus:border-[#1035E6]"
        />

        <select
          value={
            filterVerified === undefined ? "" : String(filterVerified)
          }
          onChange={(e) =>
            setFilterVerified(
              e.target.value === "" ? undefined : e.target.value === "true"
            )
          }
          className="h-9 rounded-lg border border-[#e2e5ef] bg-white px-3 text-[13px] text-[#0E0F52] outline-none focus:border-[#1035E6]"
        >
          <option value="">Verified: All</option>
          <option value="true">Verified</option>
          <option value="false">Unverified</option>
        </select>

        <select
          value={filterActive === undefined ? "" : String(filterActive)}
          onChange={(e) =>
            setFilterActive(
              e.target.value === "" ? undefined : e.target.value === "true"
            )
          }
          className="h-9 rounded-lg border border-[#e2e5ef] bg-white px-3 text-[13px] text-[#0E0F52] outline-none focus:border-[#1035E6]"
        >
          <option value="">Active: All</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>

        <Link
          href="/venues/new"
          className="ml-auto flex h-9 items-center gap-1.5 rounded-lg bg-[#1035E6] px-3.5 text-[13px] font-medium text-white shadow-sm shadow-[#1035E6]/20 hover:bg-[#0d2cc4] transition-colors"
        >
          <Plus className="size-3.5" />
          Add Venue
        </Link>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-[#e8eaf0] bg-white shadow-sm">
        {error ? (
          <div className="p-8 text-center text-sm text-red-500">{error}</div>
        ) : loading ? (
          <div className="flex min-h-[200px] items-center justify-center">
            <div className="size-6 animate-spin rounded-full border-2 border-[#1035E6] border-t-transparent" />
          </div>
        ) : venues.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#5e6278]">
            No venues found
          </div>
        ) : (
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-[#e8eaf0] bg-[#f8f9fa]">
                {[
                  "Name",
                  "Category",
                  "District",
                  "Price",
                  "Rating",
                  "Verified",
                  "Active",
                  "",
                ].map((col) => (
                  <th
                    key={col}
                    className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#5e6278] first:pl-5 last:pr-5"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {venues.map((v) => (
                <tr
                  key={v.id}
                  className="group border-b border-[#f0f1f5] last:border-0 hover:bg-[#f8f9fa] transition-colors"
                >
                  <td className="pl-5 pr-4 py-3">
                    <Link
                      href={`/venues/${v.slug}`}
                      className="font-medium text-[#0E0F52] hover:text-[#1035E6] transition-colors"
                    >
                      {v.name}
                    </Link>
                    {v.address && (
                      <p className="mt-0.5 text-[11px] text-[#b0b5c8] truncate max-w-[180px]">
                        {v.address}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center rounded-md bg-[#f0f1f5] px-2 py-0.5 text-[11px] font-medium text-[#5e6278]">
                      {v.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#5e6278]">
                    {v.district ?? "—"}
                  </td>
                  <td className="px-4 py-3 font-medium text-[#0E0F52]">
                    {v.price_range ? PRICE_LABELS[v.price_range] : "—"}
                  </td>
                  <td className="px-4 py-3 text-[#5e6278]">
                    {v.google_rating ? (
                      <span className="flex items-center gap-1">
                        <span className="text-amber-400">★</span>
                        {v.google_rating.toFixed(1)}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() =>
                        toggleField(v.slug, "is_verified", v.is_verified)
                      }
                      title="Toggle verified"
                      className="flex items-center gap-1.5 rounded-md px-2 py-1 transition-colors hover:bg-[#f0f1f5]"
                    >
                      {v.is_verified ? (
                        <>
                          <BadgeCheck className="size-3.5 text-[#1035E6]" />
                          <span className="text-[11px] text-[#1035E6] font-medium">
                            Yes
                          </span>
                        </>
                      ) : (
                        <>
                          <BadgeCheck className="size-3.5 text-[#b0b5c8]" />
                          <span className="text-[11px] text-[#b0b5c8]">No</span>
                        </>
                      )}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() =>
                        toggleField(v.slug, "is_active", v.is_active)
                      }
                      title="Toggle active"
                      className="flex items-center gap-1.5 rounded-md px-2 py-1 transition-colors hover:bg-[#f0f1f5]"
                    >
                      {v.is_active ? (
                        <>
                          <ToggleRight className="size-4 text-emerald-500" />
                          <span className="text-[11px] text-emerald-600 font-medium">
                            Active
                          </span>
                        </>
                      ) : (
                        <>
                          <ToggleLeft className="size-4 text-[#b0b5c8]" />
                          <span className="text-[11px] text-[#b0b5c8]">
                            Inactive
                          </span>
                        </>
                      )}
                    </button>
                  </td>
                  <td className="pr-5 py-3">
                    <div className="relative">
                      <button
                        onClick={() =>
                          setOpenMenu(openMenu === v.id ? null : v.id)
                        }
                        className="flex size-7 items-center justify-center rounded-md text-[#b0b5c8] hover:bg-[#f0f1f5] hover:text-[#5e6278] transition-colors"
                      >
                        <MoreHorizontal className="size-4" />
                      </button>
                      {openMenu === v.id && (
                        <div className="absolute right-0 top-8 z-10 w-40 rounded-lg border border-[#e8eaf0] bg-white py-1 shadow-lg">
                          <Link
                            href={`/venues/${v.slug}`}
                            className="flex items-center gap-2 px-3 py-2 text-[13px] text-[#0E0F52] hover:bg-[#f8f9fa]"
                            onClick={() => setOpenMenu(null)}
                          >
                            <Eye className="size-3.5" />
                            View / Edit
                          </Link>
                        </div>
                      )}
                    </div>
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
            Showing {(page - 1) * LIMIT + 1}–
            {Math.min(page * LIMIT, total)} of {total.toLocaleString()} venues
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
