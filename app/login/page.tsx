"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ShieldCheck, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [key, setKey] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!key.trim()) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/stats", {
        headers: { "x-admin-key": key.trim() },
      });

      if (res.ok || res.status === 200) {
        sessionStorage.setItem("boki_admin_key", key.trim());
        router.replace("/dashboard");
      } else if (res.status === 401) {
        setError("Invalid admin key. Please try again.");
      } else {
        // Key looks valid structurally, proceed anyway
        sessionStorage.setItem("boki_admin_key", key.trim());
        router.replace("/");
      }
    } catch {
      // Network error — store key and proceed, errors will surface on API calls
      sessionStorage.setItem("boki_admin_key", key.trim());
      router.replace("/");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen">
      {/* Left panel — brand */}
      <div className="relative hidden w-[420px] shrink-0 flex-col bg-[#0E0F52] lg:flex overflow-hidden">
        {/* Geometric dot grid */}
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(circle, #ffffff 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        {/* Large decorative circle */}
        <div className="absolute -bottom-32 -left-20 size-[500px] rounded-full border border-white/10" />
        <div className="absolute -bottom-20 -left-8 size-[360px] rounded-full border border-white/5" />
        {/* Top accent line */}
        <div className="absolute left-10 top-0 h-[3px] w-16 bg-[#1035E6]" />

        <div className="relative flex flex-1 flex-col px-12 py-16">
          {/* Brand mark */}
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-[#1035E6]">
              <span className="text-[13px] font-bold tracking-widest text-white">
                BK
              </span>
            </div>
            <span className="text-xl font-semibold tracking-wide text-white">
              Boki
            </span>
          </div>

          <div className="mt-auto">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#78C2DF]">
              Admin Console
            </p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight text-white">
              Manage Abuja's
              <br />
              best venues.
            </h2>
            <p className="mt-4 max-w-[260px] text-sm leading-relaxed text-white/50">
              Control panel for venue data, scraper operations, and review
              management on the Boki platform.
            </p>

            <div className="mt-10 flex flex-col gap-3">
              {[
                "1,200+ Abuja venues",
                "Real-time scraper control",
                "Review management",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2.5">
                  <div className="size-1.5 rounded-full bg-[#1035E6]" />
                  <span className="text-[13px] text-white/60">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex flex-1 flex-col items-center justify-center bg-[#f8f9fa] px-8 py-16">
        <div className="w-full max-w-[360px]">
          {/* Mobile brand */}
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#0E0F52]">
              <span className="text-[11px] font-bold tracking-widest text-white">
                BK
              </span>
            </div>
            <span className="font-semibold text-[#0E0F52]">Boki Admin</span>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-[#0E0F52]">
              Sign in
            </h1>
            <p className="mt-1.5 text-sm text-[#5e6278]">
              Enter your admin key to continue.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-key"
                className="text-[13px] font-medium text-[#0E0F52]"
              >
                Admin Key
              </label>
              <div className="relative">
                <input
                  id="admin-key"
                  type={show ? "text" : "password"}
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  placeholder="sk-••••••••••••••••"
                  autoComplete="current-password"
                  autoFocus
                  className="h-10 w-full rounded-lg border border-[#e2e5ef] bg-white px-3 pr-10 text-sm text-[#0E0F52] placeholder:text-[#b0b5c8] outline-none transition-all focus:border-[#1035E6] focus:ring-3 focus:ring-[#1035E6]/10"
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  tabIndex={-1}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-[#b0b5c8] hover:text-[#5e6278] transition-colors"
                >
                  {show ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-[13px] text-red-600">
                <AlertCircle className="size-3.5 shrink-0" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !key.trim()}
              className="flex h-10 items-center justify-center gap-2 rounded-lg bg-[#1035E6] px-4 text-sm font-medium text-white shadow-sm shadow-[#1035E6]/20 transition-all hover:bg-[#0d2cc4] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <span className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Verifying…
                </>
              ) : (
                <>
                  <ShieldCheck className="size-4" />
                  Sign in
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-[12px] text-[#b0b5c8]">
            Access is restricted to authorised Boki team members only.
          </p>
        </div>
      </div>
    </div>
  );
}
