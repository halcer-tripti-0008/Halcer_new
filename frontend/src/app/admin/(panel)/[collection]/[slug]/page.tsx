import Link from "next/link";
import { notFound } from "next/navigation";
import { ItemEditor } from "@/components/admin/ItemEditor";
import { formatWhen } from "@/components/admin/format";
import { ToastOnLoad } from "@/components/admin/Toaster";
import { adminApi, type AdminItem } from "@/lib/admin/backend";
import { getCollection } from "@/lib/admin/collections";
import { requireAdmin } from "@/lib/admin/session";
import { domainOptions } from "../options";

export default async function EditItemPage({
  params,
  searchParams,
}: {
  params: Promise<{ collection: string; slug: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  await requireAdmin();
  const { collection, slug } = await params;
  const c = getCollection(collection);
  if (!c) notFound();

  const res = await adminApi<AdminItem>("GET", `/${c.key}/${encodeURIComponent(slug)}`);
  if (!res.ok && res.status === 404) notFound();
  const { created } = await searchParams;

  return (
    <>
      <header className="adm-head">
        <div>
          <nav className="adm-crumb">
            <Link prefetch={false} href={`/admin/${c.key}`}>{c.label}</Link> / Edit
          </nav>
          <h1>{res.ok ? String(res.data[c.titleField] || slug) : slug}</h1>
          {res.ok && res.data.updated_at && <p className="adm-muted">Last changed {formatWhen(String(res.data.updated_at))}</p>}
        </div>
      </header>
      {created && <ToastOnLoad message={`Created. You can keep editing, or close to return to the list.`} />}
      {res.ok ? (
        <ItemEditor collection={c.key} mode="edit" slug={slug} item={res.data} domainOptions={await domainOptions(c.key)} />
      ) : (
        <p className="adm-alert adm-alert--error">{res.error}</p>
      )}
    </>
  );
}
