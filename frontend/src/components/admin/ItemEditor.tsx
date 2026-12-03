"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { deleteItem, saveItem } from "@/app/admin/actions";
import { getCollection, slugify, type CollectionKey, type Field, type Option } from "@/lib/admin/collections";
import { Icon } from "./Icon";
import { ImageField } from "./ImageField";
import { useToast } from "./Toaster";

/* Form state mirrors the item, except: lines are one string (one entry per line), numbers are strings,
   list entries carry a stable __id, and optional groups carry __off. Converted back on save. */
type State = Record<string, unknown>;

let nextId = 0;
const newId = () => `e${++nextId}`;

function toForm(fields: Field[], value: Record<string, unknown> | null | undefined): State {
  const v = value ?? {};
  const out: State = {};
  for (const f of fields) {
    const x = v[f.name];
    if (f.type === "lines") out[f.name] = Array.isArray(x) ? x.join("\n") : "";
    else if (f.type === "number") out[f.name] = x === null || x === undefined ? "" : String(x);
    else if (f.type === "group") out[f.name] = { ...toForm(f.fields!, x as State), __off: Boolean(f.optional && !x) };
    else if (f.type === "list") out[f.name] = (Array.isArray(x) ? x : []).map((e) => ({ ...toForm(f.fields!, e), __id: newId() }));
    else out[f.name] = typeof x === "string" ? x : x === null || x === undefined ? "" : String(x);
  }
  return out;
}

function fromForm(fields: Field[], s: State): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of fields) {
    const x = s[f.name];
    if (f.type === "lines") {
      const lines = String(x ?? "")
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      out[f.name] = f.nullIfEmpty && lines.length === 0 ? null : lines;
    } else if (f.type === "number") out[f.name] = x === "" ? null : Number(x);
    else if (f.type === "group") out[f.name] = (x as State).__off ? null : fromForm(f.fields!, x as State);
    else if (f.type === "list") out[f.name] = (x as State[]).map((e) => fromForm(f.fields!, e));
    else out[f.name] = String(x ?? "");
  }
  return out;
}

/** Immutable update of a nested value; path parts are keys or list indexes. */
function setIn(obj: unknown, path: (string | number)[], value: unknown): unknown {
  if (path.length === 0) return value;
  const [head, ...rest] = path;
  if (Array.isArray(obj)) {
    const copy = obj.slice();
    copy[head as number] = setIn(copy[head as number], rest, value);
    return copy;
  }
  const o = (obj ?? {}) as State;
  return { ...o, [head]: setIn(o[head], rest, value) };
}

interface Props {
  collection: CollectionKey;
  mode: "create" | "edit";
  slug?: string;
  item?: Record<string, unknown>;
  domainOptions: Option[];
}

export function ItemEditor({ collection, mode, slug: initialSlug = "", item, domainOptions }: Props) {
  const c = getCollection(collection)!;
  const toast = useToast();

  const [state, setState] = useState<State>(() => toForm(c.fields, item ?? c.defaults));
  const [visible, setVisibleState] = useState(item ? item[c.visibleField] !== false : true);
  const [slug, setSlug] = useState(initialSlug);
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [dirty, setDirty] = useState(false);
  const [pending, start] = useTransition();
  const [deleting, startDelete] = useTransition();
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const top = useRef<HTMLDivElement>(null);

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  // Ctrl+S / ⌘S saves.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        form.current?.requestSubmit();
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  const update = (path: (string | number)[], value: unknown) => {
    setDirty(true);
    setState((s) => setIn(s, path, value) as State);
    // New item: the URL name follows the title until it's edited by hand.
    if (mode === "create" && !slugTouched && path.length === 1 && path[0] === c.titleField) setSlug(slugify(String(value)));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pending) return;
    start(async () => {
      setErrors({});
      setFormError("");
      const data = { ...fromForm(c.fields, state), [c.visibleField]: visible };
      if (mode === "edit" && item && typeof item.order === "number") data.order = item.order;
      const res = await saveItem(c.key, mode, slug, data);
      if (res && !res.ok) {
        const map: Record<string, string> = {};
        for (const d of res.details ?? []) if (d.field) map[d.field] = map[d.field] ?? d.message;
        setErrors(map);
        setFormError(res.error);
        toast(res.error, "error");
        top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        setDirty(false);
        if (mode === "edit") toast(visible ? "Saved. It appears on the website after the next deploy." : "Saved.");
      }
    });
  };

  const title = String((item ?? {})[c.titleField] || slug);
  const remove = () => {
    if (!confirm(`Delete the ${c.singular} “${title}” permanently? This can't be undone.

To take it off the website but keep it, switch “${c.visibleLabels[0]}” off instead.`)) return;
    startDelete(async () => {
      const res = await deleteItem(c.key, slug);
      if (!res.ok) return toast(res.error, "error");
      setDirty(false);
      toast(`Deleted “${title}”.`);
      router.push(`/admin/${c.key}`);
    });
  };

  const fieldProps = { update, errors, domainOptions };
  const thumb = c.thumbnail?.(state) ?? null;

  // Group top-level fields into cards by their `section` heading.
  const sections: { title?: string; fields: Field[] }[] = [];
  for (const f of c.fields) {
    if (f.section || sections.length === 0) sections.push({ title: f.section, fields: [] });
    sections[sections.length - 1].fields.push(f);
  }

  const status = pending ? "Saving…" : dirty ? "Unsaved changes" : mode === "create" ? "Not saved yet" : "All changes saved";

  return (
    <form ref={form} className="adm-editor" onSubmit={submit} noValidate>
      <div className="adm-savebar">
        <span className={`adm-savebar__status${dirty || mode === "create" ? " is-dirty" : ""}${pending ? " is-saving" : ""}`}>
          <span className="adm-savebar__dot" aria-hidden="true" />
          {status}
        </span>
        <span className="adm-savebar__actions">
          <span className="adm-kbd" aria-hidden="true">Ctrl S</span>
          <Link prefetch={false} href={`/admin/${c.key}`} className="adm-btn adm-btn--ghost">
            {dirty ? "Discard" : "Close"}
          </Link>
          <button className="adm-btn adm-btn--primary" disabled={pending}>
            {pending ? "Saving…" : mode === "create" ? `Create ${c.singular}` : "Save changes"}
          </button>
        </span>
      </div>

      <div className="adm-editor__main" ref={top}>
        {formError && (
          <p className="adm-alert adm-alert--error" role="alert">
            {formError}
            {Object.keys(errors).length > 0 && " Check the highlighted fields below."}
          </p>
        )}
        {sections.map((s, i) => (
          <section key={s.title ?? i} className="adm-card adm-section">
            {s.title && <h2 className="adm-section__title">{s.title}</h2>}
            <div className="adm-grid">
              {s.fields.map((f) => (
                <FieldInput key={f.name} field={f} value={state[f.name]} path={[f.name]} {...fieldProps} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <aside className="adm-editor__side">
        <div className="adm-card adm-publish">
          <h2 className="adm-card__title">Publishing</h2>

          {thumb && (
            <span className={`adm-preview${c.key === "clients" ? " adm-preview--logo" : ""}`}>
              {c.key === "clients" ? (
                <span className="adm-logo" style={{ "--logo": `url("${thumb}")` } as React.CSSProperties} />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={thumb} alt="" />
              )}
            </span>
          )}

          <label className="adm-toggle">
            <input
              type="checkbox"
              checked={visible}
              onChange={(e) => {
                setVisibleState(e.target.checked);
                setDirty(true);
              }}
            />
            <span className="adm-toggle__track" aria-hidden="true" />
            <span>{visible ? `${c.visibleLabels[0]} on the website` : `${c.visibleLabels[1]}: not on the website`}</span>
          </label>

          <label className={`adm-field${errors.slug ? " has-error" : ""}`}>
            <span className="adm-field__label">URL name</span>
            {mode === "create" ? (
              <input
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-"));
                  setDirty(true);
                }}
                onBlur={() => setSlug((v) => slugify(v))}
                placeholder="my-new-item"
                required
              />
            ) : (
              <input value={slug} readOnly className="is-readonly" />
            )}
            <span className="adm-field__help">
              {mode === "create" ? "Used in the page address. Can't be changed later." : "The page address can't be changed."}
            </span>
            {errors.slug && <span className="adm-field__error">{errors.slug}</span>}
          </label>

          {mode === "edit" && visible && (
            <a className="adm-btn adm-btn--block" href={c.publicUrl(slug)} target="_blank" rel="noopener noreferrer">
              <Icon name="external" /> View on website
            </a>
          )}
        </div>

        {mode === "edit" && (
          <div className="adm-card adm-danger">
            <h2 className="adm-card__title">Delete {c.singular}</h2>
            <p className="adm-muted">Removes it from the website and the database for good.</p>
            <button type="button" className="adm-btn adm-btn--danger adm-btn--block" onClick={remove} disabled={deleting || pending}>
              <Icon name="trash" /> {deleting ? "Deleting…" : `Delete ${c.singular}`}
            </button>
          </div>
        )}
      </aside>
    </form>
  );
}

/* ---------- one field (recursive for groups and lists) ---------- */

interface FieldProps {
  field: Field;
  value: unknown;
  path: (string | number)[];
  update: (path: (string | number)[], value: unknown) => void;
  errors: Record<string, string>;
  domainOptions: Option[];
}

function FieldInput({ field: f, value, path, update, errors, domainOptions }: FieldProps) {
  const key = path.join(".");
  const error = errors[key];
  const id = `f-${key}`;
  const cls = `adm-field${f.wide || f.type === "textarea" || f.type === "lines" ? " adm-field--wide" : ""}${error ? " has-error" : ""}`;
  const label = (
    <span className="adm-field__label">
      {f.label}
      {f.required && <span className="adm-req" aria-hidden="true"> *</span>}
    </span>
  );
  const foot = (
    <>
      {f.help && <span className="adm-field__help">{f.help}</span>}
      {error && <span className="adm-field__error">{error}</span>}
    </>
  );

  if (f.type === "group") {
    const g = value as State;
    return (
      <fieldset className="adm-group adm-field--wide">
        <legend>{f.label}</legend>
        {f.optional && (
          <label className="adm-check">
            <input type="checkbox" checked={!g.__off} onChange={(e) => update([...path, "__off"], !e.target.checked)} />
            Include {f.label.toLowerCase()}
          </label>
        )}
        {f.help && <p className="adm-field__help">{f.help}</p>}
        {!g.__off && (
          <div className="adm-grid">
            {f.fields!.map((sub) => (
              <FieldInput key={sub.name} field={sub} value={g[sub.name]} path={[...path, sub.name]} update={update} errors={errors} domainOptions={domainOptions} />
            ))}
          </div>
        )}
      </fieldset>
    );
  }

  if (f.type === "list") {
    return <ListField field={f} entries={value as State[]} path={path} update={update} errors={errors} domainOptions={domainOptions} error={error} />;
  }

  const v = String(value ?? "");

  if (f.type === "image") {
    const sizePath = f.sizeField ? [...path.slice(0, -1), f.sizeField] : null;
    const colorPath = f.colorField ? [...path.slice(0, -1), f.colorField] : null;
    return (
      <ImageField
        id={id}
        label={label}
        value={v}
        onChange={(next) => update(path, next)}
        onSize={sizePath ? (ratio) => update(sizePath, String(ratio)) : undefined}
        onColor={colorPath ? (hex) => update(colorPath, hex) : undefined}
        uploadOnly={f.uploadOnly}
        logo={f.logo}
        help={f.help}
        error={error}
        placeholder={f.placeholder}
      />
    );
  }

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => update(path, e.target.value);

  if (f.type === "select") {
    const options = f.options === "domains" ? domainOptions : (f.options ?? []);
    const known = options.some((o) => o.value === v);
    return (
      <label className={cls} htmlFor={id}>
        {label}
        <select id={id} value={v} onChange={onChange} aria-invalid={Boolean(error)}>
          {!v && <option value="">Choose…</option>}
          {v && !known && <option value={v}>{v}</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        {foot}
      </label>
    );
  }

  if (f.type === "textarea" || f.type === "lines") {
    const rows = f.type === "lines" ? Math.min(14, Math.max(3, v.split("\n").length + 1)) : 3;
    return (
      <label className={cls} htmlFor={id}>
        {label}
        <textarea id={id} value={v} onChange={onChange} rows={rows} placeholder={f.placeholder} aria-invalid={Boolean(error)} />
        {f.type === "lines" && v.trim() && (
          <span className="adm-field__count">
            {v.split("\n").filter((l) => l.trim()).length} {v.split("\n").filter((l) => l.trim()).length === 1 ? "entry" : "entries"}
          </span>
        )}
        {foot}
      </label>
    );
  }

  return (
    <label className={cls} htmlFor={id}>
      {label}
      <input
        id={id}
        type={f.type === "number" ? "number" : "text"}
        step={f.step}
        value={v}
        onChange={onChange}
        placeholder={f.placeholder}
        aria-invalid={Boolean(error)}
      />
      {foot}
    </label>
  );
}

/* ---------- repeatable entries (sections): add, reorder, remove, collapse ---------- */

interface ListProps extends Omit<FieldProps, "value"> {
  entries: State[];
  error?: string;
}

function ListField({ field: f, entries, path, update, errors, domainOptions, error }: ListProps) {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const keyPath = path.join(".");
  // An entry with an error inside stays open, so the message is visible.
  const hasError = (i: number) => Object.keys(errors).some((k) => k.startsWith(`${keyPath}.${i}.`));

  const blank = () => ({ ...toForm(f.fields!, {}), __id: newId() });
  const move = (i: number, d: number) => {
    const next = entries.slice();
    [next[i], next[i + d]] = [next[i + d], next[i]];
    update(path, next);
  };
  const flip = (id: string) =>
    setCollapsed((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const allCollapsed = entries.length > 0 && entries.every((e) => collapsed.has(String(e.__id)));

  return (
    <fieldset className="adm-group adm-field--wide">
      <legend>
        {f.label} <span className="adm-muted">({entries.length})</span>
      </legend>
      {entries.length > 1 && (
        <button
          type="button"
          className="adm-link-btn adm-link-btn--plain"
          onClick={() => setCollapsed(allCollapsed ? new Set() : new Set(entries.map((e) => String(e.__id))))}
        >
          {allCollapsed ? "Expand all" : "Collapse all"}
        </button>
      )}
      {error && <span className="adm-field__error">{error}</span>}
      <ol className="adm-entries">
        {entries.map((e, i) => {
          const id = String(e.__id);
          const open = !collapsed.has(id) || hasError(i);
          const heading = typeof e.heading === "string" ? e.heading : "";
          return (
            <li key={id} className={`adm-entry${open ? "" : " is-collapsed"}${hasError(i) ? " has-error" : ""}`}>
              <div className="adm-entry__head">
                <button type="button" className="adm-entry__toggle" aria-expanded={open} onClick={() => flip(id)}>
                  <Icon name="chevron" className="adm-entry__chev" />
                  <span className="adm-entry__num">{i + 1}</span>
                  <span className="adm-entry__title">{heading || <span className="adm-muted">Untitled {f.itemLabel?.toLowerCase()}</span>}</span>
                </button>
                <span className="adm-entry__tools">
                  <button type="button" className="adm-icon" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${f.itemLabel} ${i + 1} up`} title="Move up">
                    <Icon name="up" />
                  </button>
                  <button type="button" className="adm-icon" onClick={() => move(i, 1)} disabled={i === entries.length - 1} aria-label={`Move ${f.itemLabel} ${i + 1} down`} title="Move down">
                    <Icon name="down" />
                  </button>
                  <button
                    type="button"
                    className="adm-icon adm-icon--danger"
                    onClick={() => confirm(`Remove ${f.itemLabel?.toLowerCase()} ${i + 1}${heading ? ` (“${heading}”)` : ""}?`) && update(path, entries.filter((_, j) => j !== i))}
                    aria-label={`Remove ${f.itemLabel} ${i + 1}`}
                    title="Remove"
                  >
                    <Icon name="trash" />
                  </button>
                </span>
              </div>
              {open && (
                <div className="adm-grid adm-entry__body">
                  {f.fields!.map((sub) => (
                    <FieldInput key={sub.name} field={sub} value={e[sub.name]} path={[...path, i, sub.name]} update={update} errors={errors} domainOptions={domainOptions} />
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <button type="button" className="adm-btn adm-btn--dashed" onClick={() => update(path, [...entries, blank()])}>
        <Icon name="plus" /> Add {f.itemLabel?.toLowerCase()}
      </button>
    </fieldset>
  );
}
