import { adminApi, type AdminItem } from "@/lib/admin/backend";
import type { CollectionKey, Option } from "@/lib/admin/collections";

/** Job domains for the role editor's "Domain" dropdown (only fetched where it's needed). */
export async function domainOptions(collection: CollectionKey): Promise<Option[]> {
  if (collection !== "roles") return [];
  const res = await adminApi<AdminItem[]>("GET", "/domains");
  return res.ok ? res.data.map((d) => ({ value: d.slug, label: String(d.title ?? d.slug) })) : [];
}
