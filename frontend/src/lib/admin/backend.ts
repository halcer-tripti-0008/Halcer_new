/** Calls to the backend's admin endpoints (/api/admin/*). Server-side only: the admin key never reaches the browser. */
import { apiUrl } from "@/lib/api";

export interface FieldError {
  field: string | null;
  message: string;
}

export type AdminResult<T> = { ok: true; data: T } | { ok: false; status: number; error: string; details?: FieldError[] };

/** A stored item as the admin API returns it (all fields, plus bookkeeping). */
export type AdminItem = Record<string, unknown> & {
  slug: string;
  order?: number;
  updated_at?: string;
  created_at?: string;
};

export const apiConfigured = () => Boolean(process.env.HALCER_API_URL);

export async function adminApi<T = unknown>(method: "GET" | "PUT" | "POST" | "DELETE", path: string, body?: unknown): Promise<AdminResult<T>> {
  if (!apiConfigured()) {
    return { ok: false, status: 0, error: "HALCER_API_URL is not set, so the admin panel can't reach the database." };
  }
  try {
    const res = await fetch(apiUrl(`/admin${path}`), {
      method,
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
      headers: {
        "X-API-Key": process.env.HALCER_ADMIN_KEY ?? "",
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok) return { ok: true, data: json as T };
    return { ok: false, status: res.status, error: json.error ?? `Request failed (${res.status}).`, details: json.details };
  } catch {
    return { ok: false, status: 0, error: "The content service isn't responding. Check that the backend is running." };
  }
}

/** Upload an image to the backend (multipart). Returns its id and site path, e.g. /media/<id>.jpg. */
export async function adminUpload(file: File): Promise<AdminResult<{ id: string; url: string }>> {
  if (!apiConfigured()) return { ok: false, status: 0, error: "HALCER_API_URL is not set, so images can't be uploaded." };
  const body = new FormData();
  body.append("file", file, file.name);
  try {
    const res = await fetch(apiUrl("/admin/media"), {
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.timeout(30000),
      headers: { "X-API-Key": process.env.HALCER_ADMIN_KEY ?? "" },
      body,
    });
    const json = await res.json().catch(() => ({}));
    return res.ok ? { ok: true, data: json } : { ok: false, status: res.status, error: json.error ?? `Upload failed (${res.status}).` };
  } catch {
    return { ok: false, status: 0, error: "The content service isn't responding. Check that the backend is running." };
  }
}
