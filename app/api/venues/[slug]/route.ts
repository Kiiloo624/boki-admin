import type { NextRequest } from "next/server";

const BACKEND = process.env.BACKEND_URL ?? "https://boki-backend.onrender.com";
const ADMIN_API_KEY = process.env.ADMIN_API_KEY ?? "";

function unauthorized() {
  return Response.json({ error: "Unauthorized" }, { status: 401 });
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const clientKey = request.headers.get("x-admin-key") ?? "";
  if (!ADMIN_API_KEY || clientKey !== ADMIN_API_KEY) return unauthorized();

  const { slug } = await params;
  const res = await fetch(`${BACKEND}/venues/${slug}`, {
    headers: { "X-Admin-Key": ADMIN_API_KEY },
    cache: "no-store",
  });

  const data = await res.json();
  return Response.json(data, { status: res.status });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const clientKey = request.headers.get("x-admin-key") ?? "";
  if (!ADMIN_API_KEY || clientKey !== ADMIN_API_KEY) return unauthorized();

  const { slug } = await params;
  const body = await request.json();

  const res = await fetch(`${BACKEND}/admin/venues/${slug}`, {
    method: "PATCH",
    headers: {
      "X-Admin-Key": ADMIN_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  return Response.json(data, { status: res.status });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const clientKey = request.headers.get("x-admin-key") ?? "";
  if (!ADMIN_API_KEY || clientKey !== ADMIN_API_KEY) return unauthorized();

  const { slug } = await params;
  const res = await fetch(`${BACKEND}/admin/venues/${slug}`, {
    method: "DELETE",
    headers: { "X-Admin-Key": ADMIN_API_KEY },
  });

  if (res.status === 204) return new Response(null, { status: 204 });
  const data = await res.json();
  return Response.json(data, { status: res.status });
}
