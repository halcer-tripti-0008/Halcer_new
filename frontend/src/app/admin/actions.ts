"use server";

/**
 * Admin panel actions. Server Actions can be called with a direct POST, so every one checks the session first.
 */
import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { CONTENT_TAG } from "@/lib/api";
import { adminApi, type AdminItem, type FieldError } from "@/lib/admin/backend";
import { getCollection, type Collection } from "@/lib/admin/collections";
import { checkAdminKey, endSession, requireAdmin, startSession } from "@/lib/admin/session";

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/* ---------- sign in / out ---------- */

export async function signIn(_prev: { error?: string }, form: FormData): Promise<{ error?: string }> {
  const key = String(form.get("key") ?? "");
  if (!(await checkAdminKey(key))) {
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return { error: "That key isn't right." };
  }
  await startSession();
  redirect("/admin");
}

export async function signOut(): Promise<void> {
  await endSession();
  redirect("/admin/login");
}

/* ---------- helpers ---------- */

async function collectionOrThrow(key: string): Promise<Collection> {
  await requireAdmin();
  const c = getCollection(key);
  if (!c) throw new Error("Unknown collection.");
  return c;
}

/** Refresh the public site and the admin screens after a change. */
function changed() {
  updateTag(CONTENT_TAG);
  refresh();
}

/** Turn the backend's validation messages into plain ones for the team. */
function friendly(message: string): string {
  if (/^Value error, /.test(message)) return message.replace(/^Value error, /, "") + ".";
  if (/at least 1 character|Field required|valid string/i.test(message)) return "Required.";
  if (/valid number|valid integer|parse/i.test(message)) return "Enter a number.";
  if (/greater than or equal to 1/i.test(message)) return "Must be 1 or more.";
  if (/greater than 0/i.test(message)) return "Must be more than 0.";
  if (/at most (\d+) characters/i.test(message)) return `Too long: keep it under ${message.match(/at most (\d+)/i)![1]} characters.`;
  if (/match pattern/i.test(message)) return "Use a full web address, starting with https://";
  if (/Input should be/i.test(message)) return "Choose one of the options.";
  return message;
}

export type ActionResult = { ok: true } | { ok: false; error: string; details?: FieldError[] };

/* ---------- create / edit ---------- */

export async function saveItem(
  collectionKey: string,
  mode: "create" | "edit",
  slug: string,
  data: Record<string, unknown>,
): Promise<ActionResult> {
  const c = await collectionOrThrow(collectionKey);
  if (!slug) {
    return { ok: false, error: "Add a URL name (it fills in from the title).", details: [{ field: "slug", message: "Required." }] };
  }
  if (!SLUG_RE.test(slug)) {
    return { ok: false, error: "The URL name can only use lowercase letters, numbers and hyphens.", details: [{ field: "slug", message: "Use lowercase letters, numbers and hyphens." }] };
  }

  const body = { ...data };
  if (mode === "create") {
    const existing = await adminApi(`GET`, `/${c.key}/${slug}`);
    if (existing.ok) {
      return { ok: false, error: `There is already a ${c.singular} with the URL name “${slug}”.`, details: [{ field: "slug", message: "Already in use." }] };
    }
    // New items go to the end of the list.
    const all = await adminApi<AdminItem[]>("GET", `/${c.key}`);
    body.order = all.ok ? all.data.length : 100;
  }

  const res = await adminApi("PUT", `/${c.key}/${slug}`, body);
  if (!res.ok) {
    if (!res.details?.length) return { ok: false, error: res.error };
    const details = res.details.map((d) => ({ ...d, message: friendly(d.message) }));
    const n = details.length;
    return { ok: false, error: `${n} field${n === 1 ? " needs" : "s need"} attention.`, details };
  }

  updateTag(CONTENT_TAG);
  // A new item opens in its editor; an edited one stays put (the page refreshes to show "last changed").
  if (mode === "create") redirect(`/admin/${c.key}/${slug}?created=1`);
  refresh();
  return { ok: true };
}

/* ---------- list actions ---------- */

export async function setVisible(collectionKey: string, slug: string, visible: boolean): Promise<ActionResult> {
  const c = await collectionOrThrow(collectionKey);
  if (!SLUG_RE.test(slug)) return { ok: false, error: "Invalid item." };
  const res = await adminApi("PUT", `/${c.key}/${slug}/visible`, { visible });
  if (!res.ok) return { ok: false, error: res.error };
  changed();
  return { ok: true };
}

export async function deleteItem(collectionKey: string, slug: string): Promise<ActionResult> {
  const c = await collectionOrThrow(collectionKey);
  // A name like "../roles/x" or "x?y" would otherwise reach a different backend URL.
  if (!SLUG_RE.test(slug)) return { ok: false, error: "Invalid item." };
  const res = await adminApi("DELETE", `/${c.key}/${slug}?permanent=true`);
  if (!res.ok) return { ok: false, error: res.error };
  changed();
  return { ok: true };
}

/** Save a new display order (the full list of slugs, top first). */
export async function reorderItems(collectionKey: string, slugs: string[]): Promise<ActionResult> {
  const c = await collectionOrThrow(collectionKey);
  if (!Array.isArray(slugs) || slugs.some((s) => typeof s !== "string" || !SLUG_RE.test(s))) {
    return { ok: false, error: "Invalid order." };
  }
  const res = await adminApi("POST", `/${c.key}/reorder`, { slugs });
  if (!res.ok) return { ok: false, error: res.error };
  changed();
  return { ok: true };
}

/* ---------- contact page details ---------- */

export interface ContactInput {
  phone: string;
  email: string;
  address: string;
  map_query: string;
  socials: { discord: string; instagram: string; facebook: string; x: string; linkedin: string };
}

export async function saveContact(data: ContactInput): Promise<ActionResult> {
  await requireAdmin();
  const body = {
    phone: String(data.phone ?? "").trim(),
    email: String(data.email ?? "").trim(),
    address: String(data.address ?? "").trim(),
    map_query: String(data.map_query ?? "").trim(),
    socials: {
      discord: String(data.socials?.discord ?? "").trim(),
      instagram: String(data.socials?.instagram ?? "").trim(),
      facebook: String(data.socials?.facebook ?? "").trim(),
      x: String(data.socials?.x ?? "").trim(),
      linkedin: String(data.socials?.linkedin ?? "").trim(),
    },
  };
  const res = await adminApi("PUT", "/contact", body);
  if (!res.ok) {
    if (!res.details?.length) return { ok: false, error: res.error };
    const details = res.details.map((d) => ({
      ...d,
      message: d.field === "email" && /pattern|match/i.test(d.message) ? "Enter a valid email address." : friendly(d.message),
    }));
    return { ok: false, error: "Some details need attention.", details };
  }
  changed();
  return { ok: true };
}

/* ---------- contact form enquiries ---------- */

const ENQUIRY_ID = /^[a-f0-9]{24}$/;

export async function setEnquiryStatus(id: string, status: "new" | "handled"): Promise<ActionResult> {
  await requireAdmin();
  if (!ENQUIRY_ID.test(id) || (status !== "new" && status !== "handled")) return { ok: false, error: "Invalid request." };
  const res = await adminApi("PUT", `/enquiries/${id}/status`, { status });
  if (!res.ok) return { ok: false, error: res.error };
  refresh();
  return { ok: true };
}

export async function deleteEnquiry(id: string): Promise<ActionResult> {
  await requireAdmin();
  if (!ENQUIRY_ID.test(id)) return { ok: false, error: "Invalid request." };
  const res = await adminApi("DELETE", `/enquiries/${id}`);
  if (!res.ok) return { ok: false, error: res.error };
  refresh();
  return { ok: true };
}
