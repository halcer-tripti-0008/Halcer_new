import Link from "next/link";
import { formatWhen } from "@/components/admin/format";
import { Icon } from "@/components/admin/Icon";
import { adminApi, type AdminItem } from "@/lib/admin/backend";
import { COLLECTIONS, getCollection } from "@/lib/admin/collections";
import { requireAdmin } from "@/lib/admin/session";

/** The things the team adds most often. */
const QUICK = ["articles", "case-studies", "roles"].map((k) => getCollection(k)!);

export default async function AdminDashboard() {
  await requireAdmin();
  const lists = await Promise.all(COLLECTIONS.map((c) => adminApi<AdminItem[]>("GET", `/${c.key}`)));
  const error = lists.find((l) => !l.ok);

  // Most recently changed items across every collection.
  const recent = COLLECTIONS.flatMap((c, i) => {
    const l = lists[i];
    return l.ok ? l.data.map((item) => ({ c, item })) : [];
  })
    .filter((r) => r.item.updated_at)
    .sort((a, b) => String(b.item.updated_at).localeCompare(String(a.item.updated_at)))
    .slice(0, 8);

  return (
    <>
      <header className="adm-head">
        <div>
          <h1>Dashboard</h1>
          <p className="adm-muted">Manage what the website shows. Changes go live as soon as you save.</p>
        </div>
        <div className="adm-head__actions">
          {QUICK.map((c) => (
            <Link prefetch={false} key={c.key} href={`/admin/${c.key}/new`} className="adm-btn">
              <Icon name="plus" /> New {c.singular}
            </Link>
          ))}
        </div>
      </header>

      {error && !error.ok && <p className="adm-alert adm-alert--error">{error.error}</p>}

      <ul className="adm-stats">
        {COLLECTIONS.map((c, i) => {
          const l = lists[i];
          const total = l.ok ? l.data.length : 0;
          const hidden = l.ok ? l.data.filter((x) => x[c.visibleField] === false).length : 0;
          return (
            <li key={c.key}>
              <Link prefetch={false} href={`/admin/${c.key}`} className="adm-stat">
                <span className="adm-stat__top">
                  <span className="adm-stat__icon">
                    <Icon name={c.icon} />
                  </span>
                  <span className="adm-stat__label">{c.label}</span>
                </span>
                <span className="adm-stat__num">{l.ok ? total : "—"}</span>
                <span className="adm-stat__meta">
                  {!l.ok ? (
                    "Unavailable"
                  ) : (
                    <>
                      <span className="adm-dot adm-dot--on" /> {total - hidden} {c.visibleLabels[0].toLowerCase()}
                      {hidden > 0 && (
                        <>
                          <span className="adm-dot" /> {hidden} {c.visibleLabels[1].toLowerCase()}
                        </>
                      )}
                    </>
                  )}
                </span>
                <span className="adm-stat__desc">{c.description}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      <section className="adm-card">
        <h2 className="adm-card__title">Recently changed</h2>
        {recent.length === 0 ? (
          <p className="adm-muted">Nothing has been changed yet.</p>
        ) : (
          <ul className="adm-recent">
            {recent.map(({ c, item }) => (
              <li key={`${c.key}/${item.slug}`}>
                <span className="adm-recent__icon">
                  <Icon name={c.icon} />
                </span>
                <Link prefetch={false} href={`/admin/${c.key}/${item.slug}`} className="adm-recent__title">
                  {String(item[c.titleField] ?? item.slug)}
                </Link>
                <span className="adm-recent__kind">{c.singular}</span>
                <span className="adm-recent__when">{formatWhen(String(item.updated_at))}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
