import type { Metadata } from "next";
import "./admin.css";

export const metadata: Metadata = {
  title: "Halcer Admin",
  robots: { index: false, follow: false },
};

/** Admin panel shell (signed-in screens add the sidebar in (panel)/layout.tsx). */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="adm">{children}</div>;
}
