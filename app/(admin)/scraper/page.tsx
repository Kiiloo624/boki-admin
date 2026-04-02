"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  PlayCircle,
  CheckCircle2,
  XCircle,
  Loader2,
  Clock,
  Globe,
  DollarSign,
  MapPin,
  Database,
} from "lucide-react";
import { runScraperJob, fetchScraperStatus, type ScraperAction } from "@/lib/api";

type JobState = {
  jobId: string | null;
  status: "idle" | "pending" | "running" | "done" | "error";
  message: string;
  lastRun: string | null;
};

const JOBS: Array<{
  action: ScraperAction;
  title: string;
  description: string;
  icon: React.ElementType;
  accent: string;
}> = [
  {
    action: "run",
    title: "Full Scrape",
    description:
      "Scrape 48 Google Maps queries for Abuja venues. Discovers new venues and refreshes existing data.",
    icon: Database,
    accent: "#1035E6",
  },
  {
    action: "enrich",
    title: "Enrich Websites",
    description:
      "Fetch venue websites and extract pricing, policies, and descriptions via Gemini.",
    icon: Globe,
    accent: "#0E0F52",
  },
  {
    action: "infer-prices",
    title: "Infer Prices",
    description:
      "Batch-infer price_range (₦–₦₦₦₦) for venues missing pricing data using Gemini.",
    icon: DollarSign,
    accent: "#78C2DF",
  },
  {
    action: "infer-landmarks",
    title: "Infer Landmarks",
    description:
      "Batch-generate landmark_directions for venues using Gemini and contextual Abuja geography.",
    icon: MapPin,
    accent: "#f59e0b",
  },
];

const STORAGE_KEY = (action: ScraperAction) => `boki_scraper_${action}`;

function ScraperCard({
  action,
  title,
  description,
  icon: Icon,
  accent,
}: (typeof JOBS)[number]) {
  const [state, setState] = useState<JobState>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(STORAGE_KEY(action));
      if (stored) return JSON.parse(stored) as JobState;
    }
    return { jobId: null, status: "idle", message: "", lastRun: null };
  });

  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stateRef = useRef<JobState>(state);
  stateRef.current = state;

  const persist = useCallback((next: JobState) => {
    setState(next);
    stateRef.current = next;
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY(action), JSON.stringify(next));
    }
  }, [action]);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const startPolling = useCallback(
    (jobId: string) => {
      stopPolling();
      pollRef.current = setInterval(async () => {
        try {
          const res = await fetchScraperStatus(jobId);
          if (res.status === "done") {
            persist({
              jobId,
              status: "done",
              message: res.message ?? "Completed",
              lastRun: new Date().toISOString(),
            });
            stopPolling();
          } else if (res.status === "error") {
            persist({
              jobId,
              status: "error",
              message: res.message ?? "Failed",
              lastRun: new Date().toISOString(),
            });
            stopPolling();
          } else {
            persist({
              ...stateRef.current,
              status: res.status as JobState["status"],
              message: res.message ?? "",
            });
          }
        } catch {
          stopPolling();
        }
      }, 3000);
    },
    [stopPolling, persist]
  );

  // Resume polling if page is loaded while job is in progress
  useEffect(() => {
    if ((state.status === "pending" || state.status === "running") && state.jobId) {
      startPolling(state.jobId);
    }
    return stopPolling;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleRun() {
    persist({ ...state, status: "pending", message: "Starting…", jobId: null });
    try {
      const res = await runScraperJob(action);
      persist({
        jobId: res.job_id,
        status: "pending",
        message: "Job queued",
        lastRun: state.lastRun,
      });
      startPolling(res.job_id);
    } catch (err) {
      persist({
        jobId: null,
        status: "error",
        message: (err as Error).message,
        lastRun: new Date().toISOString(),
      });
    }
  }

  const isRunning = state.status === "pending" || state.status === "running";

  const StatusBadge = () => {
    if (state.status === "idle") return null;
    if (isRunning)
      return (
        <span className="flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-600">
          <Loader2 className="size-3 animate-spin" />
          {state.status === "pending" ? "Starting…" : "Running"}
        </span>
      );
    if (state.status === "done")
      return (
        <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-600">
          <CheckCircle2 className="size-3" />
          Done
        </span>
      );
    if (state.status === "error")
      return (
        <span className="flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-medium text-red-500">
          <XCircle className="size-3" />
          Error
        </span>
      );
    return null;
  };

  return (
    <div className="flex flex-col rounded-xl border border-[#e8eaf0] bg-white p-6 shadow-sm">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className="flex size-10 shrink-0 items-center justify-center rounded-xl"
            style={{ backgroundColor: `${accent}18` }}
          >
            <Icon className="size-5" style={{ color: accent }} />
          </div>
          <div>
            <h3 className="text-[14px] font-semibold text-[#0E0F52]">{title}</h3>
            <p className="mt-0.5 text-[12px] text-[#5e6278] leading-relaxed max-w-[320px]">
              {description}
            </p>
          </div>
        </div>
        <StatusBadge />
      </div>

      {/* Message */}
      {state.message && (
        <p className="mt-4 text-[12px] text-[#5e6278] bg-[#f8f9fa] rounded-lg px-3 py-2">
          {state.message}
        </p>
      )}

      {/* Footer */}
      <div className="mt-5 flex items-center justify-between">
        {state.lastRun ? (
          <span className="flex items-center gap-1.5 text-[11px] text-[#b0b5c8]">
            <Clock className="size-3" />
            Last run:{" "}
            {new Date(state.lastRun).toLocaleString("en-NG", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </span>
        ) : (
          <span className="text-[11px] text-[#b0b5c8]">Never run</span>
        )}

        <button
          onClick={handleRun}
          disabled={isRunning}
          className="flex items-center gap-1.5 rounded-lg px-4 py-2 text-[13px] font-medium text-white shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90"
          style={{
            backgroundColor: accent,
            boxShadow: `0 2px 8px ${accent}30`,
          }}
        >
          {isRunning ? (
            <>
              <Loader2 className="size-3.5 animate-spin" />
              Running…
            </>
          ) : (
            <>
              <PlayCircle className="size-3.5" />
              Run
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export default function ScraperPage() {
  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-700">
        <strong>Heads up:</strong> Scraper jobs run server-side and can take
        several minutes. Do not close this tab while a job is running.
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {JOBS.map((job) => (
          <ScraperCard key={job.action} {...job} />
        ))}
      </div>
    </div>
  );
}
