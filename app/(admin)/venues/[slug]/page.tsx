"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  ToggleRight,
  ToggleLeft,
  Save,
  Globe,
  Phone,
  AtSign,
  MessageCircle,
  MapPin,
  DollarSign,
  Camera,
  Users,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import { fetchVenue, updateVenue, type Venue } from "@/lib/api";
import { PhotoUploader } from "@/components/venues/photo-uploader";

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

type EditableFields = Partial<
  Pick<
    Venue,
    | "name"
    | "category"
    | "district"
    | "address"
    | "phone"
    | "website"
    | "whatsapp"
    | "instagram_handle"
    | "price_range"
    | "min_spend"
    | "camera_policy"
    | "age_restriction"
    | "landmark_directions"
    | "is_verified"
    | "is_active"
  >
>;

function Field({
  label,
  icon: Icon,
  children,
}: {
  label: string;
  icon?: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wider text-[#5e6278]">
        {Icon && <Icon className="size-3" />}
        {label}
      </label>
      {children}
    </div>
  );
}

const inputCls =
  "h-9 rounded-lg border border-[#e2e5ef] bg-white px-3 text-[13px] text-[#0E0F52] outline-none focus:border-[#1035E6] focus:ring-2 focus:ring-[#1035E6]/10 transition-all";

export default function VenueDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();

  const [venue, setVenue] = useState<Venue | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [edits, setEdits] = useState<EditableFields>({});
  const [saving, setSaving] = useState(false);
  const [saveOk, setSaveOk] = useState(false);

  useEffect(() => {
    fetchVenue(slug)
      .then((v) => {
        setVenue(v);
        setPhotos(v.photos ?? []);
        setEdits({
          name: v.name,
          category: v.category,
          district: v.district ?? "",
          address: v.address ?? "",
          phone: v.phone ?? "",
          website: v.website ?? "",
          whatsapp: v.whatsapp ?? "",
          instagram_handle: v.instagram_handle ?? "",
          price_range: v.price_range ?? undefined,
          min_spend: v.min_spend ?? undefined,
          camera_policy: v.camera_policy ?? "",
          age_restriction: v.age_restriction ?? "",
          landmark_directions: v.landmark_directions ?? "",
          is_verified: v.is_verified,
          is_active: v.is_active,
        });
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  function set<K extends keyof EditableFields>(key: K, value: EditableFields[K]) {
    setEdits((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave() {
    setSaving(true);
    try {
      const updated = await updateVenue(slug, edits);
      setVenue(updated);
      setSaveOk(true);
      setTimeout(() => setSaveOk(false), 2000);
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="size-6 animate-spin rounded-full border-2 border-[#1035E6] border-t-transparent" />
      </div>
    );
  }

  if (error || !venue) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 text-sm text-[#5e6278]">
        <p className="text-red-500">{error || "Venue not found"}</p>
        <Link
          href="/venues"
          className="text-[#1035E6] hover:underline"
        >
          Back to venues
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      {/* Back + title */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="flex size-8 items-center justify-center rounded-lg border border-[#e2e5ef] bg-white text-[#5e6278] hover:bg-[#f8f9fa] transition-colors"
        >
          <ArrowLeft className="size-4" />
        </button>
        <div>
          <h2 className="text-[15px] font-semibold text-[#0E0F52]">
            {venue.name}
          </h2>
          <p className="text-[12px] text-[#5e6278]">{venue.slug}</p>
        </div>
        {venue.website && (
          <a
            href={venue.website}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto flex items-center gap-1 text-[12px] text-[#1035E6] hover:underline"
          >
            <ExternalLink className="size-3" />
            Website
          </a>
        )}
      </div>

      {/* Status toggles */}
      <div className="flex gap-3">
        <button
          onClick={() => set("is_verified", !edits.is_verified)}
          className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-[13px] font-medium transition-all ${
            edits.is_verified
              ? "border-[#1035E6]/20 bg-[#1035E6]/5 text-[#1035E6]"
              : "border-[#e2e5ef] bg-white text-[#5e6278]"
          }`}
        >
          <BadgeCheck className="size-4" />
          {edits.is_verified ? "Verified" : "Not Verified"}
        </button>
        <button
          onClick={() => set("is_active", !edits.is_active)}
          className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-[13px] font-medium transition-all ${
            edits.is_active
              ? "border-emerald-200 bg-emerald-50 text-emerald-600"
              : "border-[#e2e5ef] bg-white text-[#5e6278]"
          }`}
        >
          {edits.is_active ? (
            <ToggleRight className="size-4" />
          ) : (
            <ToggleLeft className="size-4" />
          )}
          {edits.is_active ? "Active" : "Inactive"}
        </button>
      </div>

      {/* Form grid */}
      <div className="rounded-xl border border-[#e8eaf0] bg-white p-6 shadow-sm">
        <h3 className="mb-5 text-[13px] font-semibold text-[#0E0F52]">
          Basic Info
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Name">
            <input
              value={edits.name ?? ""}
              onChange={(e) => set("name", e.target.value)}
              className={inputCls}
            />
          </Field>
          <Field label="Category">
            <select
              value={edits.category ?? ""}
              onChange={(e) => set("category", e.target.value)}
              className={inputCls}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
          <Field label="District" icon={MapPin}>
            <input
              value={edits.district ?? ""}
              onChange={(e) => set("district", e.target.value)}
              className={inputCls}
            />
          </Field>
          <Field label="Address">
            <input
              value={edits.address ?? ""}
              onChange={(e) => set("address", e.target.value)}
              className={inputCls}
            />
          </Field>
        </div>
      </div>

      <div className="rounded-xl border border-[#e8eaf0] bg-white p-6 shadow-sm">
        <h3 className="mb-5 text-[13px] font-semibold text-[#0E0F52]">
          Contact
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Phone" icon={Phone}>
            <input
              value={edits.phone ?? ""}
              onChange={(e) => set("phone", e.target.value)}
              className={inputCls}
              placeholder="+234…"
            />
          </Field>
          <Field label="Website" icon={Globe}>
            <input
              value={edits.website ?? ""}
              onChange={(e) => set("website", e.target.value)}
              className={inputCls}
              placeholder="https://…"
            />
          </Field>
          <Field label="WhatsApp" icon={MessageCircle}>
            <input
              value={edits.whatsapp ?? ""}
              onChange={(e) => set("whatsapp", e.target.value)}
              className={inputCls}
              placeholder="+234…"
            />
          </Field>
          <Field label="Instagram" icon={AtSign}>
            <input
              value={edits.instagram_handle ?? ""}
              onChange={(e) => set("instagram_handle", e.target.value)}
              className={inputCls}
              placeholder="@handle"
            />
          </Field>
        </div>
      </div>

      <div className="rounded-xl border border-[#e8eaf0] bg-white p-6 shadow-sm">
        <h3 className="mb-5 text-[13px] font-semibold text-[#0E0F52]">
          Pricing & Policy
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Price Range" icon={DollarSign}>
            <select
              value={edits.price_range ?? ""}
              onChange={(e) =>
                set(
                  "price_range",
                  e.target.value ? (Number(e.target.value) as 1 | 2 | 3 | 4) : undefined
                )
              }
              className={inputCls}
            >
              <option value="">Not set</option>
              <option value="1">₦ — Budget</option>
              <option value="2">₦₦ — Moderate</option>
              <option value="3">₦₦₦ — Premium</option>
              <option value="4">₦₦₦₦ — Luxury</option>
            </select>
          </Field>
          <Field label="Min Spend (₦)">
            <input
              type="number"
              value={edits.min_spend ?? ""}
              onChange={(e) =>
                set(
                  "min_spend",
                  e.target.value ? Number(e.target.value) : undefined
                )
              }
              className={inputCls}
              placeholder="e.g. 5000"
            />
          </Field>
          <Field label="Camera Policy" icon={Camera}>
            <input
              value={edits.camera_policy ?? ""}
              onChange={(e) => set("camera_policy", e.target.value)}
              className={inputCls}
              placeholder="e.g. No professional cameras"
            />
          </Field>
          <Field label="Age Restriction" icon={Users}>
            <input
              value={edits.age_restriction ?? ""}
              onChange={(e) => set("age_restriction", e.target.value)}
              className={inputCls}
              placeholder="e.g. 18+"
            />
          </Field>
        </div>
      </div>

      <div className="rounded-xl border border-[#e8eaf0] bg-white p-6 shadow-sm">
        <h3 className="mb-5 text-[13px] font-semibold text-[#0E0F52]">
          Directions
        </h3>
        <textarea
          value={edits.landmark_directions ?? ""}
          onChange={(e) => set("landmark_directions", e.target.value)}
          rows={4}
          placeholder="Describe how to get here using local landmarks…"
          className="w-full rounded-lg border border-[#e2e5ef] bg-white px-3 py-2.5 text-[13px] text-[#0E0F52] outline-none focus:border-[#1035E6] focus:ring-2 focus:ring-[#1035E6]/10 resize-none transition-all"
        />
      </div>

      {/* Photos */}
      <div className="rounded-xl border border-[#e8eaf0] bg-white p-6 shadow-sm">
        <h3 className="mb-5 text-[13px] font-semibold text-[#0E0F52]">
          Photos
        </h3>
        <PhotoUploader
          slug={slug}
          existingPhotos={photos}
          onPhotosChange={setPhotos}
        />
      </div>

      {/* Read-only metadata */}
      <div className="rounded-xl border border-[#e8eaf0] bg-[#f8f9fa] p-5">
        <h3 className="mb-3 text-[12px] font-semibold uppercase tracking-wider text-[#5e6278]">
          Metadata
        </h3>
        <div className="grid grid-cols-3 gap-3 text-[12px] text-[#5e6278]">
          <div>
            <span className="block text-[#b0b5c8]">Google Rating</span>
            <span className="font-medium text-[#0E0F52]">
              {venue.google_rating ? `${venue.google_rating} ★` : "—"}
            </span>
          </div>
          <div>
            <span className="block text-[#b0b5c8]">Google Reviews</span>
            <span className="font-medium text-[#0E0F52]">
              {venue.google_reviews_count?.toLocaleString() ?? "—"}
            </span>
          </div>
          <div>
            <span className="block text-[#b0b5c8]">Photos</span>
            <span className="font-medium text-[#0E0F52]">
              {venue.photos?.length ?? 0}
            </span>
          </div>
          <div>
            <span className="block text-[#b0b5c8]">Created</span>
            <span className="font-medium text-[#0E0F52]">
              {new Date(venue.created_at).toLocaleDateString("en-NG")}
            </span>
          </div>
          <div>
            <span className="block text-[#b0b5c8]">Updated</span>
            <span className="font-medium text-[#0E0F52]">
              {new Date(venue.updated_at).toLocaleDateString("en-NG")}
            </span>
          </div>
          <div>
            <span className="block text-[#b0b5c8]">Place ID</span>
            <span className="font-medium text-[#0E0F52] truncate block">
              {venue.google_place_id ?? "—"}
            </span>
          </div>
        </div>
      </div>

      {/* Save */}
      <div className="sticky bottom-4 flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-[13px] font-semibold text-white shadow-lg transition-all disabled:opacity-50 ${
            saveOk
              ? "bg-emerald-500 shadow-emerald-200"
              : "bg-[#1035E6] shadow-[#1035E6]/25 hover:bg-[#0d2cc4]"
          }`}
        >
          <Save className="size-4" />
          {saving ? "Saving…" : saveOk ? "Saved!" : "Save Changes"}
        </button>
      </div>
    </div>
  );
}
