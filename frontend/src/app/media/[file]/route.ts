/**
 * Uploaded images (/media/<id>.<ext>), stored by the backend in MongoDB. Served from the site's own address so
 * pages don't depend on where the backend is hosted. Image ids never change, so browsers cache them for a year.
 */
import { apiUrl } from "@/lib/api";

const NAME = /^[a-f0-9]{24}\.(jpg|png|gif|webp|svg)$/;

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!process.env.HALCER_API_URL || !NAME.test(file)) return new Response("Not found", { status: 404 });

  try {
    const res = await fetch(apiUrl(`/media/${file}`), { cache: "no-store", signal: AbortSignal.timeout(10000) });
    if (!res.ok || !res.body) return new Response("Not found", { status: res.status === 404 ? 404 : 502 });
    return new Response(res.body, {
      headers: {
        "Content-Type": res.headers.get("Content-Type") ?? "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        // SVGs can contain scripts: if opened directly, block them (the backend sends the same policy).
        ...(file.endsWith(".svg") ? { "Content-Security-Policy": res.headers.get("Content-Security-Policy") ?? "default-src 'none'; style-src 'unsafe-inline'; sandbox" } : {}),
      },
    });
  } catch {
    return new Response("Image unavailable", { status: 502 });
  }
}
