import type { NextRequest } from "next/server";

const BACKEND = process.env.BACKEND_URL ?? "https://boki-backend.onrender.com";
const ADMIN_API_KEY = process.env.ADMIN_API_KEY ?? "";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ job_id: string }> }
) {
  const clientKey = request.headers.get("x-admin-key") ?? "";
  if (!ADMIN_API_KEY || clientKey !== ADMIN_API_KEY) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { job_id } = await params;
  const res = await fetch(`${BACKEND}/scraper/status/${job_id}`, {
    headers: { "X-Admin-Key": ADMIN_API_KEY },
    cache: "no-store",
  });

  const data = await res.json();
  return Response.json(data, { status: res.status });
}
