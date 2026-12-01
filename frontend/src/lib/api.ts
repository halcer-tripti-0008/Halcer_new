/**
 * Connection to the Halcer backend (FastAPI + MongoDB, in the repo's backend/ folder). Server-side only.
 *
 * Set HALCER_API_URL (e.g. http://localhost:8000) to read the site content from the database. Without it, or
 * whenever the API can't be reached, the site uses the content in src/data, so it never breaks because the
 * backend is down.
 */

const API_URL = process.env.HALCER_API_URL?.replace(/\/+$/, "") || "";

/** How long a page may show cached database content before fetching it again (seconds). */
const REVALIDATE = 60;
/** Cache tag on every content request, so the admin panel can refresh the site right after a change. */
export const CONTENT_TAG = "content";
const TIMEOUT_MS = 4000;

export const apiUrl = (path: string) => `${API_URL}/api${path}`;

/**
 * GET a JSON resource from the backend.
 * Returns `undefined` when the API is off or unreachable (use the built-in content),
 * and `null` when the API answers 404 (the item doesn't exist or is hidden).
 */
export async function apiGet<T>(path: string): Promise<T | null | undefined> {
  if (!API_URL) return undefined;
  try {
    const res = await fetch(apiUrl(path), {
      next: { revalidate: REVALIDATE, tags: [CONTENT_TAG] },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { Accept: "application/json" },
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } catch (err) {
    console.error(`Halcer API ${path} failed; using built-in content.`, err);
    return undefined;
  }
}
