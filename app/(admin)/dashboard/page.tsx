"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { Building2, BadgeCheck, Activity, Star, TrendingUp } from "lucide-react";
import { fetchStats, type Stats } from "@/lib/api";

// ─── Stat card ────────────────────────────────────────────────────────────────
function StatCard({
  label,
  value,
  icon: Icon,
  accent,
  sub,
}: {
  label: string;
  value: number | string;
  icon: React.ElementType;
  accent: string;
  sub?: string;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[#e8eaf0] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-medium text-[#5e6278]">{label}</span>
        <div
          className="flex size-8 items-center justify-center rounded-lg"
          style={{ backgroundColor: `${accent}18` }}
        >
          <Icon className="size-4" style={{ color: accent }} />
        </div>
      </div>
      <div>
        <p className="text-2xl font-semibold tabular-nums text-[#0E0F52]">
          {typeof value === "number" ? value.toLocaleString() : value}
        </p>
        {sub && (
          <p className="mt-0.5 text-[12px] text-[#5e6278]">{sub}</p>
        )}
      </div>
      <div
        className="h-0.5 w-8 rounded-full"
        style={{ backgroundColor: accent }}
      />
    </div>
  );
}

// ─── Custom tooltip ───────────────────────────────────────────────────────────
function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-[#e8eaf0] bg-white px-3 py-2 shadow-lg text-[13px]">
      <p className="font-medium text-[#0E0F52]">{label}</p>
      <p className="text-[#5e6278]">{payload[0].value} venues</p>
    </div>
  );
}

// ─── Quality bar ──────────────────────────────────────────────────────────────
function QualityBar({
  label,
  count,
  total,
  accent,
}: {
  label: string;
  count: number;
  total: number;
  accent: string;
}) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-[13px]">
        <span className="text-[#5e6278]">{label}</span>
        <span className="font-medium tabular-nums text-[#0E0F52]">
          {pct}% <span className="text-[#b0b5c8]">({count.toLocaleString()})</span>
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#f0f1f5]">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, backgroundColor: accent }}
        />
      </div>
    </div>
  );
}

// ─── Main page ─────────────────────────────────────────────────────────────────
const CHART_COLORS = [
  "#1035E6",
  "#78C2DF",
  "#0E0F52",
  "#3a5af8",
  "#5e8ef9",
  "#a0c4f9",
];

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchStats()
      .then(setStats)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="size-7 animate-spin rounded-full border-2 border-[#1035E6] border-t-transparent" />
          <span className="text-[13px] text-[#5e6278]">Loading stats…</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="rounded-xl border border-red-200 bg-red-50 px-6 py-5 text-center text-sm text-red-600">
          <p className="font-medium">Failed to load stats</p>
          <p className="mt-1 text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  const s = stats!;
  const topDistricts = (s.venues_by_district ?? []).slice(0, 10);
  const hasQuality =
    s.venues_with_website != null ||
    s.venues_with_price_range != null ||
    s.venues_with_landmark_directions != null ||
    s.venues_with_photos != null;

  return (
    <div className="flex flex-col gap-6">
      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total Venues"
          value={s.total_venues}
          icon={Building2}
          accent="#1035E6"
          sub="In database"
        />
        <StatCard
          label="Verified"
          value={s.verified_venues}
          icon={BadgeCheck}
          accent="#0E0F52"
          sub={s.total_venues ? `${Math.round((s.verified_venues / s.total_venues) * 100)}% of total` : undefined}
        />
        <StatCard
          label="Active"
          value={s.active_venues}
          icon={Activity}
          accent="#78C2DF"
          sub="Publicly visible"
        />
        <StatCard
          label="Reviews"
          value={s.total_reviews}
          icon={Star}
          accent="#f59e0b"
          sub="Across all venues"
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {/* Venues by category */}
        <div className="rounded-xl border border-[#e8eaf0] bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-[14px] font-semibold text-[#0E0F52]">
                Venues by Category
              </h3>
              <p className="mt-0.5 text-[12px] text-[#5e6278]">
                Distribution across all categories
              </p>
            </div>
            <TrendingUp className="size-4 text-[#b0b5c8]" />
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={s.venues_by_category}
              margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
            >
              <XAxis
                dataKey="category"
                tick={{ fontSize: 11, fill: "#5e6278" }}
                tickLine={false}
                axisLine={false}
                interval={0}
                angle={-30}
                textAnchor="end"
                height={48}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#5e6278" }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "#f0f1f5" }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {(s.venues_by_category ?? []).map((_, i) => (
                  <Cell
                    key={i}
                    fill={CHART_COLORS[i % CHART_COLORS.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top districts */}
        <div className="rounded-xl border border-[#e8eaf0] bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-[14px] font-semibold text-[#0E0F52]">
                Top Districts
              </h3>
              <p className="mt-0.5 text-[12px] text-[#5e6278]">
                Top 10 by venue count
              </p>
            </div>
            <TrendingUp className="size-4 text-[#b0b5c8]" />
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={topDistricts}
              layout="vertical"
              margin={{ top: 4, right: 4, left: 0, bottom: 0 }}
            >
              <XAxis
                type="number"
                tick={{ fontSize: 11, fill: "#5e6278" }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                type="category"
                dataKey="district"
                tick={{ fontSize: 11, fill: "#5e6278" }}
                tickLine={false}
                axisLine={false}
                width={90}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "#f0f1f5" }} />
              <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                {topDistricts.map((_, i) => (
                  <Cell
                    key={i}
                    fill={i % 2 === 0 ? "#1035E6" : "#78C2DF"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Data quality — only shown when backend returns the fields */}
      {hasQuality && (
        <div className="rounded-xl border border-[#e8eaf0] bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-[14px] font-semibold text-[#0E0F52]">
                Data Quality
              </h3>
              <p className="mt-0.5 text-[12px] text-[#5e6278]">
                Field completion across {s.total_venues.toLocaleString()} venues
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <QualityBar
              label="Has Website"
              count={s.venues_with_website ?? 0}
              total={s.total_venues}
              accent="#1035E6"
            />
            <QualityBar
              label="Has Price Range"
              count={s.venues_with_price_range ?? 0}
              total={s.total_venues}
              accent="#0E0F52"
            />
            <QualityBar
              label="Has Landmark Directions"
              count={s.venues_with_landmark_directions ?? 0}
              total={s.total_venues}
              accent="#78C2DF"
            />
            <QualityBar
              label="Has Photos"
              count={s.venues_with_photos ?? 0}
              total={s.total_venues}
              accent="#f59e0b"
            />
          </div>
        </div>
      )}
    </div>
  );
}
