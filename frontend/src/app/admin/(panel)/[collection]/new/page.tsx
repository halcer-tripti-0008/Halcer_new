import Link from "next/link";
import { notFound } from "next/navigation";
import { ItemEditor } from "@/components/admin/ItemEditor";
import { getCollection } from "@/lib/admin/collections";
import { requireAdmin } from "@/lib/admin/session";
import { domainOptions } from "../options";

export default async function NewItemPage({ params }: { params: Promise<{ collection: string }> }) {
  await requireAdmin();
  const c = getCollection((await params).collection);
  if (!c) notFound();

  return (
    <>
      <header className="adm-head">
        <div>
          <nav className="adm-crumb">
            <Link prefetch={false} href={`/admin/${c.key}`}>{c.label}</Link> / New
          </nav>
          <h1>New {c.singular}</h1>
        </div>
      </header>
      <ItemEditor collection={c.key} mode="create" domainOptions={await domainOptions(c.key)} />
    </>
  );
}
