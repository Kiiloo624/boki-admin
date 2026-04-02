"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { createVenue } from "@/lib/api";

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

const inputCls =
  "h-9 w-full rounded-lg border border-[#e2e5ef] bg-white px-3 text-[13px] text-[#0E0F52] outline-none focus:border-[#1035E6] focus:ring-2 focus:ring-[#1035E6]/10 transition-all placeholder:text-[#b0b5c8]";

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="flex items-center gap-1 text-[12px] font-semibold uppercase tracking-wider text-[#5e6278]">
        {label}
        {required && <span className="text-red-400">*</span>}
      </label>
      {children}
    </div>
  );
}

export default function NewVenuePage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    category: "Bar",
    city: "Abuja",
    district: "",
    address: "",
    phone: "",
    website: "",
    whatsapp: "",
    instagram_handle: "",
    price_range: "",
    min_spend: "",
    camera_policy: "",
    age_restriction: "",
    landmark_directions: "",
    is_active: true,
    is_verified: false,
  });

  function set(key: string, value: unknown) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const payload = {
        ...form,
        price_range: form.price_range ? (Number(form.price_range) as 1 | 2 | 3 | 4) : undefined,
        min_spend: form.min_spend ? Number(form.min_spend) : undefined,
      };
      const created = await createVenue(payload);
      router.push(`/venues/${created.slug}`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex size-8 items-center justify-center rounded-lg border border-[#e2e5ef] bg-white text-[#5e6278] hover:bg-[#f8f9fa] transition-colors"
        >
          <ArrowLeft className="size-4" />
        </button>
        <h2 className="text-[15px] font-semibold text-[#0E0F52]">
          Add New Venue
        </h2>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-600">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-[#e8eaf0] bg-white p-6 shadow-sm">
        <h3 className="mb-5 text-[13px] font-semibold text-[#0E0F52]">
          Basic Info
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Name" required>
            <input
              required
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              className={inputCls}
              placeholder="e.g. Sky Bar Abuja"
            />
          </Field>
          <Field label="Category" required>
            <select
              value={form.category}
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
          <Field label="City">
            <input
              value={form.city}
              onChange={(e) => set("city", e.target.value)}
              className={inputCls}
            />
          </Field>
          <Field label="District">
            <input
              value={form.district}
              onChange={(e) => set("district", e.target.value)}
              className={inputCls}
              placeholder="e.g. Wuse 2"
            />
          </Field>
          <div className="col-span-2">
            <Field label="Address">
              <input
                value={form.address}
                onChange={(e) => set("address", e.target.value)}
                className={inputCls}
                placeholder="Full address"
              />
            </Field>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#e8eaf0] bg-white p-6 shadow-sm">
        <h3 className="mb-5 text-[13px] font-semibold text-[#0E0F52]">
          Contact
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Phone">
            <input
              value={form.phone}
              onChange={(e) => set("phone", e.target.value)}
              className={inputCls}
              placeholder="+234…"
            />
          </Field>
          <Field label="Website">
            <input
              value={form.website}
              onChange={(e) => set("website", e.target.value)}
              className={inputCls}
              placeholder="https://…"
            />
          </Field>
          <Field label="WhatsApp">
            <input
              value={form.whatsapp}
              onChange={(e) => set("whatsapp", e.target.value)}
              className={inputCls}
              placeholder="+234…"
            />
          </Field>
          <Field label="Instagram">
            <input
              value={form.instagram_handle}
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
          <Field label="Price Range">
            <select
              value={form.price_range}
              onChange={(e) => set("price_range", e.target.value)}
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
              value={form.min_spend}
              onChange={(e) => set("min_spend", e.target.value)}
              className={inputCls}
              placeholder="e.g. 5000"
            />
          </Field>
          <Field label="Camera Policy">
            <input
              value={form.camera_policy}
              onChange={(e) => set("camera_policy", e.target.value)}
              className={inputCls}
              placeholder="e.g. No professional cameras"
            />
          </Field>
          <Field label="Age Restriction">
            <input
              value={form.age_restriction}
              onChange={(e) => set("age_restriction", e.target.value)}
              className={inputCls}
              placeholder="e.g. 18+"
            />
          </Field>
        </div>
      </div>

      <div className="rounded-xl border border-[#e8eaf0] bg-white p-6 shadow-sm">
        <h3 className="mb-4 text-[13px] font-semibold text-[#0E0F52]">
          Directions
        </h3>
        <textarea
          rows={3}
          value={form.landmark_directions}
          onChange={(e) => set("landmark_directions", e.target.value)}
          placeholder="Describe how to find this venue using local landmarks…"
          className="w-full rounded-lg border border-[#e2e5ef] bg-white px-3 py-2.5 text-[13px] text-[#0E0F52] outline-none focus:border-[#1035E6] focus:ring-2 focus:ring-[#1035E6]/10 resize-none placeholder:text-[#b0b5c8] transition-all"
        />
      </div>

      <div className="flex items-center gap-4">
        <label className="flex cursor-pointer items-center gap-2 text-[13px] text-[#5e6278]">
          <input
            type="checkbox"
            checked={form.is_active}
            onChange={(e) => set("is_active", e.target.checked)}
            className="size-4 accent-[#1035E6]"
          />
          Make active immediately
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-[13px] text-[#5e6278]">
          <input
            type="checkbox"
            checked={form.is_verified}
            onChange={(e) => set("is_verified", e.target.checked)}
            className="size-4 accent-[#1035E6]"
          />
          Mark as verified
        </label>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="flex items-center gap-2 rounded-xl bg-[#1035E6] px-6 py-2.5 text-[13px] font-semibold text-white shadow-lg shadow-[#1035E6]/25 hover:bg-[#0d2cc4] disabled:opacity-50 transition-all"
        >
          <Save className="size-4" />
          {submitting ? "Creating…" : "Create Venue"}
        </button>
      </div>
    </form>
  );
}
