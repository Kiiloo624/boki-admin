import type { NextRequest } from "next/server";

const BACKEND = process.env.BACKEND_URL ?? "https://boki-backend.onrender.com";
const ADMIN_API_KEY = process.env.ADMIN_API_KEY ?? "";

function unauthorized() {
  return Response.json({ error: "Unauthorized" }, { status: 401 });
}

export async function GET(request: NextRequest) {
  const clientKey = request.headers.get("x-admin-key") ?? "";
  if (!ADMIN_API_KEY || clientKey !== ADMIN_API_KEY) return unauthorized();

  const { searchParams } = request.nextUrl;
  const qs = searchParams.toString();

  const res = await fetch(
    `${BACKEND}/admin/reviews${qs ? `?${qs}` : ""}`,
    { headers: { "X-Admin-Key": ADMIN_API_KEY }, cache: "no-store" }
  );

  const data = await res.json();
  return Response.json(data, { status: res.status });
}

export async function POST(request: NextRequest) {
  const clientKey = request.headers.get("x-admin-key") ?? "";
  if (!ADMIN_API_KEY || clientKey !== ADMIN_API_KEY) return unauthorized();

  const body = await request.json();
  const res = await fetch(`${BACKEND}/admin/reviews`, {
    method: "POST",
    headers: {
      "X-Admin-Key": ADMIN_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  return Response.json(data, { status: res.status });
}
