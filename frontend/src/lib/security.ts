/**
 * Request guards for the public form APIs (/api/contact, /api/apply) and the admin upload route.
 * Self-contained on purpose (no imports), so they can be unit-tested with plain `node --test`.
 */

/**
 * Cross-site request (CSRF) check: the request must come from a page on this same site.
 * Browsers always send `Origin` on a cross-origin or POST fetch; `Referer` is the fallback for older ones.
 * A request with neither (curl, a script, some bots) is refused: real visitors always post from the site.
 */
export function isSameOrigin(request: Request): boolean {
  const own = new URL(request.url).host;
  const source = request.headers.get("origin") || request.headers.get("referer");
  if (!source || source === "null") return false;
  try {
    return new URL(source).host === own;
  } catch {
    return false;
  }
}

/** True when the request says it carries JSON (blocks `text/plain` form posts from other sites). */
export function isJsonRequest(request: Request): boolean {
  return (request.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json");
}

/** A JSON object (not null, an array or a primitive). */
export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** The visitor's IP as Cloudflare reports it. */
export function clientIp(request: Request): string {
  return (
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

const hits = new Map<string, number[]>();

/**
 * Sliding-window rate limit: at most `limit` calls per `windowMs` for one key (e.g. "contact:<ip>").
 * Returns true when the call is allowed. Kept in this Worker instance's memory, so it slows a burst from one
 * visitor but is not a global limit: add a Cloudflare rate-limiting rule on /api/* for that.
 */
export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    // Drop the oldest keys so memory stays bounded.
    for (const k of [...hits.keys()].slice(0, 1000)) hits.delete(k);
  }
  return true;
}

/** Clears the rate-limit memory (tests only). */
export function resetRateLimits(): void {
  hits.clear();
}

const startsWith = (bytes: Uint8Array, sig: number[]) => sig.every((b, i) => bytes[i] === b);

/**
 * Checks a résumé by its contents, not just its name, so a renamed program or script can't pass as a document.
 * PDF starts "%PDF-"; DOC is an OLE2 file; DOCX is a ZIP archive.
 */
export function isResumeFile(bytes: Uint8Array, ext: string): boolean {
  switch (ext) {
    case "pdf":
      return startsWith(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d]);
    case "doc":
      return startsWith(bytes, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
    case "docx":
      return startsWith(bytes, [0x50, 0x4b, 0x03, 0x04]);
    default:
      return false;
  }
}

/** Page and item names used in admin URLs: lowercase letters, digits and single hyphens. */
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
