import Link from "next/link";
import { signOut } from "@/app/admin/actions";
import { BrandMark } from "@/components/BrandMark";
import { AdminNav, type NavItem } from "@/components/admin/AdminNav";
import { Icon } from "@/components/admin/Icon";
import { Toaster } from "@/components/admin/Toaster";
import { adminApi, apiConfigured, type AdminItem } from "@/lib/admin/backend";
import { COLLECTIONS } from "@/lib/admin/collections";
import { requireAdmin } from "@/lib/admin/session";

/** Signed-in admin screens: sidebar + main area. */
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  const [lists, newEnquiries] = await Promise.all([
    Promise.all(COLLECTIONS.map((c) => adminApi<AdminItem[]>("GET", `/${c.key}`))),
    adminApi<unknown[]>("GET", "/enquiries?status=new"),
  ]);
  const online = lists.every((l) => l.ok);
  const nav: NavItem[] = [
    { href: "/admin", label: "Dashboard", icon: "dashboard" },
    ...COLLECTIONS.map((c, i) => {
      const l = lists[i];
      return { href: `/admin/${c.key}`, label: c.label, icon: c.icon, count: l.ok ? l.data.length : undefined };
    }),
    { href: "/admin/enquiries", label: "Enquiries", icon: "inbox", count: newEnquiries.ok ? newEnquiries.data.length : undefined },
    { href: "/admin/contact", label: "Contact details", icon: "contact" },
  ];

  return (
    <Toaster>
      <div className="adm-shell">
        <aside className="adm-side">
          <Link prefetch={false} href="/admin" className="adm-brand">
            <BrandMark className="adm-brand__mark" />
            <span>Halcer</span>
            <em>Admin</em>
          </Link>
          <p className="adm-side__label">Content</p>
          <AdminNav items={nav} />
          <div className="adm-side__foot">
            <p className={`adm-status${online ? " is-online" : ""}`} title={online ? "Connected to the database" : "Can't reach the database"}>
              <span className="adm-status__dot" aria-hidden="true" />
              {online ? "Database connected" : "Database offline"}
            </p>
            <a href="/" target="_blank" rel="noopener noreferrer" className="adm-side__link">
              <Icon name="globe" /> View website
            </a>
            <form action={signOut}>
              <button className="adm-side__link">
                <Icon name="logout" /> Sign out
              </button>
            </form>
          </div>
        </aside>
        <main className="adm-main">
          {!apiConfigured() && (
            <p className="adm-alert adm-alert--warn">
              <code>HALCER_API_URL</code> isn&apos;t set, so the panel can&apos;t reach the database. Set it to the
              backend&apos;s address (for example <code>http://localhost:8000</code>) and restart the site.
            </p>
          )}
          {children}
        </main>
      </div>
    </Toaster>
  );
}
