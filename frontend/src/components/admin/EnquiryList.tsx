"use client";

import { useMemo, useState, useTransition } from "react";
import { deleteEnquiry, setEnquiryStatus } from "@/app/admin/actions";
import { formatWhen } from "./format";
import { Icon } from "./Icon";
import { useToast } from "./Toaster";

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  interest: string;
  phone: string;
  message: string;
  emailed: boolean;
  status: "new" | "handled";
  created_at: string;
}

type View = "all" | "new" | "handled";

/** Contact form enquiries: filter by status, open one to read it, reply by email, mark handled or delete. */
export function EnquiryList({ enquiries }: { enquiries: Enquiry[] }) {
  const toast = useToast();
  const [view, setView] = useState<View>("all");
  const [open, setOpen] = useState<string | null>(enquiries.find((e) => e.status === "new")?.id ?? null);
  const [busy, start] = useTransition();

  const shown = useMemo(() => (view === "all" ? enquiries : enquiries.filter((e) => e.status === view)), [view, enquiries]);
  const count = (v: View) => (v === "all" ? enquiries.length : enquiries.filter((e) => e.status === v).length);

  const mark = (e: Enquiry, status: Enquiry["status"]) =>
    start(async () => {
      const r = await setEnquiryStatus(e.id, status);
      toast(r.ok ? (status === "handled" ? `Marked “${e.name}” as handled.` : `Marked “${e.name}” as new.`) : r.error);
    });

  const remove = (e: Enquiry) => {
    if (!confirm(`Delete the enquiry from “${e.name}” permanently? This can't be undone.`)) return;
    start(async () => {
      const r = await deleteEnquiry(e.id);
      toast(r.ok ? `Deleted the enquiry from “${e.name}”.` : r.error);
    });
  };

  if (!enquiries.length) {
    return (
      <div className="adm-card adm-empty">
        <p>No enquiries yet. Messages sent through the Contact us form will appear here.</p>
      </div>
    );
  }

  return (
    <div className={`adm-enq${busy ? " is-busy" : ""}`}>
      <div className="adm-enq__tabs" role="group" aria-label="Show enquiries">
        {(["all", "new", "handled"] as View[]).map((v) => (
          <button key={v} type="button" className={view === v ? "is-on" : undefined} aria-pressed={view === v} onClick={() => setView(v)}>
            {v === "all" ? "All" : v === "new" ? "New" : "Handled"} ({count(v)})
          </button>
        ))}
      </div>

      {shown.length ? (
        <ul className="adm-enq__list">
          {shown.map((e) => {
            const isOpen = open === e.id;
            return (
              <li key={e.id} className={`adm-enq__item${e.status === "new" ? " is-new" : ""}${isOpen ? " is-open" : ""}`}>
                <button type="button" className="adm-enq__summary" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : e.id)}>
                  <span className="adm-enq__dot" aria-label={e.status === "new" ? "New" : "Handled"} />
                  <span className="adm-enq__who">
                    <strong>{e.name}</strong>
                    <span>{e.email}</span>
                  </span>
                  <span className="adm-enq__topic">{e.interest || "General enquiry"}</span>
                  <span className="adm-enq__when" title={new Date(e.created_at).toLocaleString("en-GB")}>
                    {formatWhen(e.created_at)}
                  </span>
                  <Icon name="chevron" className="adm-enq__chev" />
                </button>

                {isOpen && (
                  <div className="adm-enq__body">
                    <dl className="adm-enq__facts">
                      <div>
                        <dt>Email</dt>
                        <dd>
                          <a href={`mailto:${e.email}`}>{e.email}</a>
                        </dd>
                      </div>
                      <div>
                        <dt>Phone</dt>
                        <dd>{e.phone ? <a href={`tel:${e.phone.replace(/[^\d+]/g, "")}`}>{e.phone}</a> : "—"}</dd>
                      </div>
                      <div>
                        <dt>Interested in</dt>
                        <dd>{e.interest || "—"}</dd>
                      </div>
                      <div>
                        <dt>Received</dt>
                        <dd>
                          {new Date(e.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
                          {e.emailed ? " · also emailed to the team" : ""}
                        </dd>
                      </div>
                    </dl>
                    <p className="adm-enq__message">{e.message || "(No message.)"}</p>
                    <div className="adm-enq__actions">
                      <a
                        className="adm-btn adm-btn--primary adm-btn--small"
                        href={`mailto:${e.email}?subject=${encodeURIComponent("Re: your enquiry to Halcer")}`}
                      >
                        Reply by email
                      </a>
                      {e.status === "new" ? (
                        <button type="button" className="adm-btn adm-btn--small" disabled={busy} onClick={() => mark(e, "handled")}>
                          <Icon name="check" /> Mark as handled
                        </button>
                      ) : (
                        <button type="button" className="adm-btn adm-btn--small" disabled={busy} onClick={() => mark(e, "new")}>
                          Mark as new
                        </button>
                      )}
                      <button type="button" className="adm-btn adm-btn--ghost adm-btn--small adm-enq__delete" disabled={busy} onClick={() => remove(e)}>
                        <Icon name="trash" /> Delete
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="adm-card adm-empty">
          <p>No {view} enquiries.</p>
        </div>
      )}
    </div>
  );
}
