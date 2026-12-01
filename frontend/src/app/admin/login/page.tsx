import { redirect } from "next/navigation";
import { BrandMark } from "@/components/BrandMark";
import { LoginForm } from "@/components/admin/LoginForm";
import { adminConfigured, isSignedIn } from "@/lib/admin/session";

export default async function AdminLoginPage() {
  if (await isSignedIn()) redirect("/admin");
  const ready = adminConfigured();

  return (
    <main className="adm-login">
      <div className="adm-login__card">
        <div className="adm-brand adm-brand--dark">
          <BrandMark className="adm-brand__mark" />
          <span>Halcer</span>
          <em>Admin</em>
        </div>
        <h1>Sign in</h1>
        {ready ? (
          <>
            <p className="adm-muted">Enter the admin key to manage the website&apos;s content.</p>
            <LoginForm />
          </>
        ) : (
          <p className="adm-alert adm-alert--warn">
            The admin panel isn&apos;t set up yet. Set <code>HALCER_ADMIN_KEY</code> (at least 16 characters, the same
            value as the backend&apos;s <code>ADMIN_API_KEY</code>) and restart the site.
          </p>
        )}
      </div>
    </main>
  );
}
