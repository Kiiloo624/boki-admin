import type { NextRequest } from "next/server";

const BACKEND = process.env.BACKEND_URL ?? "https://boki-backend.onrender.com";
const ADMIN_API_KEY = process.env.ADMIN_API_KEY ?? "";

const VALID_ACTIONS = new Set(["run", "enrich", "infer-prices", "infer-landmarks"]);

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ action: string }> }
) {
  const clientKey = request.headers.get("x-admin-key") ?? "";
  if (!ADMIN_API_KEY || clientKey !== ADMIN_API_KEY) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { action } = await params;
  if (!VALID_ACTIONS.has(action)) {
    return Response.json({ error: "Invalid action" }, { status: 400 });
  }

  const res = await fetch(`${BACKEND}/scraper/${action}`, {
    method: "POST",
    headers: { "X-Admin-Key": ADMIN_API_KEY },
  });

  const data = await res.json();
  return Response.json(data, { status: res.status });
}
