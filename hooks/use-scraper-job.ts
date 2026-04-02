"use client";

import useSWR from "swr";
import { fetchScraperStatus, type ScraperStatusResponse } from "@/lib/api";

/**
 * Polls /api/scraper/status/{jobId} every 3 s while the job is in progress.
 * Stops polling automatically when the job reaches "done" or "error".
 */
export function useScraperJob(jobId: string | null) {
  const { data, error } = useSWR<ScraperStatusResponse>(
    jobId ? `/api/scraper/status/${jobId}` : null,
    () => fetchScraperStatus(jobId!),
    {
      refreshInterval: (data) =>
        data?.status === "done" || data?.status === "error" ? 0 : 3000,
      revalidateOnFocus: false,
    }
  );

  return {
    status: data?.status ?? "pending",
    message: data?.message,
    progress: data?.progress,
    error: error as Error | undefined,
    isRunning: !data || (data.status !== "done" && data.status !== "error"),
  };
}
