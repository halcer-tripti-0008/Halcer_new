"use client";

import { useState, useTransition } from "react";
import { saveContact, type ContactInput } from "@/app/admin/actions";
import { mapSrc } from "@/data/contact";
import { useToast } from "./Toaster";

/** Form for the Contact us page details. Uses the same look as the item editor. */
export function ContactEditor({ initial }: { initial: ContactInput }) {
  const toast = useToast();
  const [v, setV] = useState<ContactInput>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [dirty, setDirty] = useState(false);
  const [pending, start] = useTransition();

  const setSocial = (name: keyof ContactInput["socials"]) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setDirty(true);
    setV((s) => ({ ...s, socials: { ...s.socials, [name]: e.target.value } }));
  };

  const set = (name: Exclude<keyof ContactInput, "socials">) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setDirty(true);
    setV((s) => ({ ...s, [name]: e.target.value }));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pending) return;
    start(async () => {
      setErrors({});
      setFormError("");
      const res = await saveContact(v);
      if (!res.ok) {
        const map: Record<string, string> = {};
        for (const d of res.details ?? []) if (d.field) map[d.field] = map[d.field] ?? d.message;
        setErrors(map);
        setFormError(res.error);
        toast(res.error, "error");
      } else {
        setDirty(false);
        toast("Saved. It appears on the website after the next deploy.");
      }
    });
  };

  const field = (name: Exclude<keyof ContactInput, "socials">, label: string, props: { help?: string; type?: string; placeholder?: string; wide?: boolean; rows?: number; required?: boolean }) => (
    <label className={`adm-field${props.wide ? " adm-field--wide" : ""}${errors[name] ? " has-error" : ""}`}>
      <span className="adm-field__label">
        {label}
        {props.required && <span className="adm-req" aria-hidden="true"> *</span>}
      </span>
      {props.rows ? (
        <textarea value={v[name]} onChange={set(name)} rows={props.rows} placeholder={props.placeholder} />
      ) : (
        <input type={props.type ?? "text"} value={v[name]} onChange={set(name)} placeholder={props.placeholder} />
      )}
      {props.help && <span className="adm-field__help">{props.help}</span>}
      {errors[name] && <span className="adm-field__error">{errors[name]}</span>}
    </label>
  );

  return (
    <form className="adm-editor" onSubmit={submit} noValidate style={{ gridTemplateColumns: "1fr" }}>
      <div className="adm-savebar">
        <span className={`adm-savebar__status${dirty ? " is-dirty" : ""}${pending ? " is-saving" : ""}`}>
          <span className="adm-savebar__dot" aria-hidden="true" />
          {pending ? "Saving…" : dirty ? "Unsaved changes" : "All changes saved"}
        </span>
        <span className="adm-savebar__actions">
          <button className="adm-btn adm-btn--primary" disabled={pending || !dirty}>
            {pending ? "Saving…" : "Save changes"}
          </button>
        </span>
      </div>

      <div className="adm-editor__main">
        {formError && (
          <p className="adm-alert adm-alert--error" role="alert">
            {formError}
          </p>
        )}
        <section className="adm-card adm-section">
          <h2 className="adm-section__title">Contact details</h2>
          <div className="adm-grid">
            {field("phone", "Phone number", { required: true, placeholder: "+91 98765 43210", help: "Shown as you type it. The call link keeps only the digits and +." })}
            {field("email", "Email address", { required: true, type: "email", placeholder: "hello@halcer.com", help: "Shown on the Contact us page; the link opens the visitor's email app." })}
            {field("address", "Office address", { required: true, wide: true, rows: 3, help: "Shown under “Visit Us”." })}
            {field("map_query", "Map location", { wide: true, placeholder: "Leave empty to use the office address", help: "What the map pins, for example a building name and city. Empty means the office address." })}
          </div>
        </section>

        <section className="adm-card adm-section">
          <h2 className="adm-section__title">Social links</h2>
          <p className="adm-muted">The “Visit us on” icons in the website footer. Paste each full web address; leave one empty to hide its icon.</p>
          <div className="adm-grid">
            {(
              [
                ["discord", "Discord", "https://discord.gg/…"],
                ["instagram", "Instagram", "https://instagram.com/…"],
                ["facebook", "Facebook", "https://facebook.com/…"],
                ["x", "X (Twitter)", "https://x.com/…"],
                ["linkedin", "LinkedIn", "https://www.linkedin.com/company/…"],
              ] as const
            ).map(([name, label, placeholder]) => (
              <label key={name} className={`adm-field${errors[`socials.${name}`] ? " has-error" : ""}`}>
                <span className="adm-field__label">{label}</span>
                <input type="url" value={v.socials[name]} onChange={setSocial(name)} placeholder={placeholder} />
                {errors[`socials.${name}`] && <span className="adm-field__error">{errors[`socials.${name}`]}</span>}
              </label>
            ))}
          </div>
        </section>

        <section className="adm-card adm-section">
          <h2 className="adm-section__title">Map preview</h2>
          <iframe
            key={v.map_query || v.address}
            src={mapSrc({ phone: v.phone, email: v.email, address: v.address, map_query: v.map_query })}
            title="Map preview"
            loading="lazy"
            style={{ width: "100%", height: 280, border: 0, borderRadius: 12 }}
            referrerPolicy="no-referrer-when-downgrade"
          />
        </section>
      </div>
    </form>
  );
}
