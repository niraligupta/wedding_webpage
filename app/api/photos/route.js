import { functions } from "@/lib/wedding";
import { isConfigured, listPhotos } from "@/lib/drive";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const id = params.get("function");
  const ids = id === "all" ? functions.map((f) => f.id) : functions.some((f) => f.id === id) ? [id] : null;
  if (!ids) return Response.json({ error: "Unknown function" }, { status: 400 });
  if (!isConfigured()) return Response.json({ photos: [], connected: false });

  try {
    const result = await listPhotos(ids, id === "all");
    return Response.json({ ...result, connected: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Could not load photos" }, { status: 502 });
  }
}
