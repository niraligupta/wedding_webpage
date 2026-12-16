import { getPhoto, openOriginal, openThumbnail } from "@/lib/drive";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const WIDTHS = [480, 1600];

export async function GET(request, { params }) {
  const { id } = await params;
  const query = new URL(request.url).searchParams;
  try {
    const file = await getPhoto(id);

    if (query.has("download") || (query.has("play") && file.mimeType.startsWith("video/"))) {
      const range = request.headers.get("range");
      if (range && (!/^bytes=(?:\d+-\d*|-\d+)$/.test(range) || Number(range.slice(6).split("-")[0]) >= Number(file.size))) {
        return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${file.size}` } });
      }
      const res = await openOriginal(file, range);
      const ascii = file.name.replace(/[^\x20-\x7e]|["\\]/g, "_");
      const headers = {
        "Content-Type": file.mimeType,
        "Content-Disposition": `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(file.name)}`,
        "Cache-Control": "private, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      };
      if (!query.has("download")) headers["Content-Disposition"] = "inline";
      headers["Accept-Ranges"] = "bytes";
      for (const key of ["Content-Range", "Content-Length"]) {
        if (res.headers.has(key)) headers[key] = res.headers.get(key);
      }
      return new Response(res.body, { headers, status: res.status });
    }

    const asked = Number(query.get("w"));
    const res = await openThumbnail(file, WIDTHS.includes(asked) ? asked : WIDTHS[0]);
    if (res.status === 204) return res;
    return new Response(res.body, {
      headers: {
        "Content-Type": res.headers.get("content-type") || file.mimeType,
        "Cache-Control": "public, max-age=86400, s-maxage=86400",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      },
    });
  } catch (error) {
    if (error.status !== 404) console.error(error);
    return new Response("Photo not available", { status: error.status || 502 });
  }
}
