import type { Metadata } from "next";
import "./admin.css";

// Render every admin page per request: they depend on runtime secrets (HALCER_ADMIN_KEY) and the session cookie.
// Pre-rendered at build time, the sign-in page froze the build's "isn't set up yet" state and was cached for a year.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Halcer Admin",
  robots: { index: false, follow: false },
};

/** Admin panel shell (signed-in screens add the sidebar in (panel)/layout.tsx). */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="adm">{children}</div>;
}
