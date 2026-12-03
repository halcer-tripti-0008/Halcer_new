import { EnquiryList, type Enquiry } from "@/components/admin/EnquiryList";
import { adminApi } from "@/lib/admin/backend";
import { requireAdmin } from "@/lib/admin/session";

/** Messages sent through the website's Contact us form, newest first. */
export default async function EnquiriesPage() {
  await requireAdmin();
  const res = await adminApi<Enquiry[]>("GET", "/enquiries");
  const list = res.ok ? res.data : [];
  const fresh = list.filter((e) => e.status === "new").length;

  return (
    <>
      <header className="adm-head">
        <div>
          <h1>Enquiries</h1>
          <p className="adm-muted">
            Messages sent through the <a href="/contact" target="_blank" rel="noopener noreferrer">Contact us form</a>, newest first.
            {res.ok && (list.length ? ` ${list.length} in total, ${fresh} new.` : " None yet.")}
          </p>
        </div>
      </header>
      {res.ok ? <EnquiryList enquiries={list} /> : <p className="adm-alert adm-alert--error">{res.error}</p>}
    </>
  );
}
