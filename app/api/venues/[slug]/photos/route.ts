import type { NextRequest } from "next/server";
import { supabase } from "@/lib/supabase";

const BACKEND = process.env.BACKEND_URL ?? "https://boki-backend.onrender.com";
const ADMIN_API_KEY = process.env.ADMIN_API_KEY ?? "";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const clientKey = request.headers.get("x-admin-key") ?? "";
  if (!ADMIN_API_KEY || clientKey !== ADMIN_API_KEY) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { slug } = await params;
  const formData = await request.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return Response.json({ error: "No file provided" }, { status: 400 });
  }

  const ext = file.name.split(".").pop() ?? "jpg";
  const fileName = `${slug}/${Date.now()}.${ext}`;

  const arrayBuffer = await file.arrayBuffer();
  const { error: uploadError } = await supabase.storage
    .from("venue-photos")
    .upload(fileName, arrayBuffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return Response.json({ error: uploadError.message }, { status: 500 });
  }

  const { data: publicData } = supabase.storage
    .from("venue-photos")
    .getPublicUrl(fileName);

  const photoUrl = publicData.publicUrl;

  // Fetch existing photos so we can append (backend expects full array)
  // Use the public venue endpoint — the admin namespace doesn't support GET
  const venueRes = await fetch(`${BACKEND}/venues/${slug}`);
  const venueData = await venueRes.json();
  const existingPhotos: string[] = Array.isArray(venueData.photos)
    ? venueData.photos.map((p: unknown) =>
        typeof p === "string" ? p : (p as { url: string }).url
      )
    : [];

  const patchRes = await fetch(`${BACKEND}/admin/venues/${slug}/photos`, {
    method: "PATCH",
    headers: {
      "X-Admin-Key": ADMIN_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ photos: [...existingPhotos, photoUrl] }),
  });

  const data = await patchRes.json();
  return Response.json(data, { status: patchRes.status });
}
