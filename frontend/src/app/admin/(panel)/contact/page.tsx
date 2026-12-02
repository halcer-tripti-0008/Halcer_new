import { ContactEditor } from "@/components/admin/ContactEditor";
import { formatWhen } from "@/components/admin/format";
import { adminApi } from "@/lib/admin/backend";
import { requireAdmin } from "@/lib/admin/session";
import { CONTACT_DEFAULTS, SOCIAL_DEFAULTS, type ContactInfo } from "@/data/contact";

/** Edit the details shown on the Contact us page: phone, email, address and the map. */
export default async function ContactDetailsPage() {
  await requireAdmin();
  const res = await adminApi<ContactInfo & { updated_at?: string }>("GET", "/contact");
  // Nothing saved yet (404): start from what the site shows today. Any other error is shown.
  const hardError = !res.ok && res.status !== 404;
  const current = res.ok ? res.data : CONTACT_DEFAULTS;

  return (
    <>
      <header className="adm-head">
        <div>
          <h1>Contact details</h1>
          <p className="adm-muted">
            The phone number, email and address on the <a href="/contact" target="_blank" rel="noopener noreferrer">Contact us page</a>, and the map
            beside them.
            {res.ok && res.data.updated_at && <> Last changed {formatWhen(String(res.data.updated_at))}.</>}
            {!res.ok && !hardError && <> Not saved yet: the site shows its built-in details until you save.</>}
          </p>
        </div>
      </header>
      {hardError && !res.ok ? (
        <p className="adm-alert adm-alert--error">{res.error}</p>
      ) : (
        <ContactEditor initial={{ phone: current.phone, email: current.email, address: current.address, map_query: current.map_query ?? "",
            socials: { ...SOCIAL_DEFAULTS, ...(current.socials ?? {}) },
          }} />
      )}
    </>
  );
}
