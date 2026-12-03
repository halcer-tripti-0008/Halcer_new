import Link from "next/link";
import { notFound } from "next/navigation";
import { CollectionList, type Row } from "@/components/admin/CollectionList";
import { Icon } from "@/components/admin/Icon";
import { adminApi, type AdminItem } from "@/lib/admin/backend";
import { getCollection } from "@/lib/admin/collections";
import { requireAdmin } from "@/lib/admin/session";

export default async function CollectionPage({ params }: { params: Promise<{ collection: string }> }) {
  await requireAdmin();
  const c = getCollection((await params).collection);
  if (!c) notFound();
  const res = await adminApi<AdminItem[]>("GET", `/${c.key}`);

  // Plain data for the interactive list (the collection's display functions run here, on the server).
  const rows: Row[] = res.ok
    ? res.data.map((item) => ({
        slug: item.slug,
        title: String(item[c.titleField] || item.slug),
        subtitle: c.subtitle(item) || item.slug,
        thumb: c.thumbnail?.(item) ?? null,
        visible: item[c.visibleField] !== false,
        publicUrl: c.publicUrl(item.slug),
      }))
    : [];

  return (
    <>
      <header className="adm-head">
        <div>
          <h1>{c.label}</h1>
          <p className="adm-muted">{c.description}</p>
        </div>
        <Link prefetch={false} href={`/admin/${c.key}/new`} className="adm-btn adm-btn--primary">
          <Icon name="plus" /> New {c.singular}
        </Link>
      </header>

      {res.ok ? (
        <CollectionList
          collection={c.key}
          label={c.label}
          singular={c.singular}
          labels={c.visibleLabels}
          hasThumbs={Boolean(c.thumbnail)}
          logos={c.key === "clients"}
          rows={rows}
        />
      ) : (
        <p className="adm-alert adm-alert--error">{res.error}</p>
      )}
    </>
  );
}
