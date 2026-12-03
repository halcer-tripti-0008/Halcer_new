"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { deleteItem, reorderItems, setVisible } from "@/app/admin/actions";
import { Icon } from "./Icon";
import { useToast } from "./Toaster";

export interface Row {
  slug: string;
  title: string;
  subtitle: string;
  thumb: string | null;
  visible: boolean;
  publicUrl: string;
}

interface Props {
  collection: string;
  label: string;
  singular: string;
  labels: [shown: string, hidden: string];
  hasThumbs: boolean;
  logos: boolean;
  rows: Row[];
}

type Filter = "all" | "shown" | "hidden";

/** Searchable, filterable list with drag-and-drop ordering, a publish switch and a "more" menu per row. */
export function CollectionList({ collection, label, singular, labels, hasThumbs, logos, rows }: Props) {
  const toast = useToast();
  const [items, setItems] = useState(rows);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [dragging, setDragging] = useState<string | null>(null); // for styling
  const dragRef = useRef<string | null>(null); // read by the drop handler without waiting for a render
  const [over, setOver] = useState<string | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [, start] = useTransition();

  // The server re-sends the list after every change; take it as the truth.
  useEffect(() => setItems(rows), [rows]);

  const hiddenCount = items.filter((r) => !r.visible).length;
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (r) =>
        (filter === "all" || (filter === "shown" ? r.visible : !r.visible)) &&
        (!q || `${r.title} ${r.subtitle} ${r.slug}`.toLowerCase().includes(q)),
    );
  }, [items, query, filter]);
  // Reordering only makes sense on the full, unfiltered list.
  const canReorder = filter === "all" && !query.trim();

  const saveOrder = (next: Row[], message: string) => {
    const before = items;
    setItems(next);
    start(async () => {
      const res = await reorderItems(collection, next.map((r) => r.slug));
      if (res.ok) toast(message);
      else {
        setItems(before);
        toast(res.error, "error");
      }
    });
  };

  const move = (slug: string, to: number) => {
    const from = items.findIndex((r) => r.slug === slug);
    if (from < 0 || to < 0 || to >= items.length || from === to) return;
    const next = items.slice();
    const [row] = next.splice(from, 1);
    next.splice(to, 0, row);
    saveOrder(next, `Moved “${row.title}” to position ${to + 1}.`);
  };

  const toggle = (row: Row) => {
    const visible = !row.visible;
    setItems((list) => list.map((r) => (r.slug === row.slug ? { ...r, visible } : r)));
    setBusy(row.slug);
    start(async () => {
      const res = await setVisible(collection, row.slug, visible);
      setBusy(null);
      if (res.ok) toast(`“${row.title}” is now ${(visible ? labels[0] : labels[1]).toLowerCase()}.`);
      else {
        setItems((list) => list.map((r) => (r.slug === row.slug ? { ...r, visible: row.visible } : r)));
        toast(res.error, "error");
      }
    });
  };

  const remove = (row: Row) => {
    setMenu(null);
    if (!confirm(`Delete “${row.title}” permanently? This can't be undone.\n\nTo take it off the website but keep it, switch it off instead.`)) return;
    const before = items;
    setItems((list) => list.filter((r) => r.slug !== row.slug));
    start(async () => {
      const res = await deleteItem(collection, row.slug);
      if (res.ok) toast(`Deleted “${row.title}”.`);
      else {
        setItems(before);
        toast(res.error, "error");
      }
    });
  };

  if (items.length === 0) {
    return (
      <div className="adm-card adm-empty">
        <p>No {label.toLowerCase()} yet.</p>
        <Link prefetch={false} href={`/admin/${collection}/new`} className="adm-btn adm-btn--primary">
          <Icon name="plus" /> Add the first {singular}
        </Link>
      </div>
    );
  }

  return (
    <div className="adm-listwrap">
      <div className="adm-toolbar">
        <label className="adm-search">
          <Icon name="search" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${label.toLowerCase()}`} aria-label={`Search ${label.toLowerCase()}`} />
        </label>
        <div className="adm-seg" role="group" aria-label="Show">
          {(
            [
              ["all", `All ${items.length}`],
              ["shown", `${labels[0]} ${items.length - hiddenCount}`],
              ["hidden", `${labels[1]} ${hiddenCount}`],
            ] as [Filter, string][]
          ).map(([key, text]) => (
            <button key={key} type="button" className={`adm-seg__btn${filter === key ? " is-active" : ""}`} aria-pressed={filter === key} onClick={() => setFilter(key)}>
              {text}
            </button>
          ))}
        </div>
      </div>

      <p className="adm-hint">
        {canReorder ? "Drag rows by the handle to change the order on the website." : "Clear the search and filter to change the order."}
      </p>

      {shown.length === 0 ? (
        <div className="adm-card adm-empty">
          <p>No {label.toLowerCase()} match.</p>
          <button type="button" className="adm-btn" onClick={() => (setQuery(""), setFilter("all"))}>
            Clear search
          </button>
        </div>
      ) : (
        <ol className="adm-list">
          {shown.map((row) => {
            const index = items.indexOf(row);
            return (
              <li
                key={row.slug}
                className={`adm-row${row.visible ? "" : " is-hidden"}${dragging === row.slug ? " is-dragging" : ""}${over === row.slug && dragging !== row.slug ? " is-over" : ""}`}
                draggable={canReorder}
                onDragStart={(e) => {
                  dragRef.current = row.slug;
                  setDragging(row.slug);
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", row.slug);
                }}
                onDragOver={(e) => {
                  if (!dragRef.current) return;
                  e.preventDefault();
                  setOver(row.slug);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragRef.current) move(dragRef.current, index);
                  dragRef.current = null;
                  setDragging(null);
                  setOver(null);
                }}
                onDragEnd={() => {
                  dragRef.current = null;
                  setDragging(null);
                  setOver(null);
                }}
              >
                <span className={`adm-row__grip${canReorder ? "" : " is-off"}`} title={canReorder ? "Drag to reorder" : undefined} aria-hidden="true">
                  <Icon name="grip" />
                </span>
                <span className="adm-row__pos">{index + 1}</span>
                {hasThumbs && (
                  <span className={`adm-row__thumb${logos ? " adm-row__thumb--logo" : ""}`} aria-hidden="true">
                    {row.thumb &&
                      (logos ? (
                        // Logos are drawn as a mask in the text colour, as on the website (some artwork is white).
                        <span className="adm-logo" style={{ "--logo": `url("${row.thumb}")` } as React.CSSProperties} />
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={row.thumb} alt="" loading="lazy" draggable={false} />
                      ))}
                  </span>
                )}
                <Link prefetch={false} href={`/admin/${collection}/${row.slug}`} className="adm-row__main" draggable={false}>
                  <span className="adm-row__title">{row.title}</span>
                  <span className="adm-row__sub">{row.subtitle}</span>
                </Link>

                <label className="adm-toggle adm-toggle--row" title={row.visible ? `${labels[0]} on the website` : `${labels[1]}: not on the website`}>
                  <input type="checkbox" checked={row.visible} disabled={busy === row.slug} onChange={() => toggle(row)} aria-label={`${row.title}: ${row.visible ? labels[0] : labels[1]}`} />
                  <span className="adm-toggle__track" aria-hidden="true" />
                  <span className={`adm-row__state${row.visible ? " is-on" : ""}`}>{row.visible ? labels[0] : labels[1]}</span>
                </label>

                <Link prefetch={false} href={`/admin/${collection}/${row.slug}`} className="adm-btn adm-btn--small" draggable={false}>
                  Edit
                </Link>
                <RowMenu
                  open={menu === row.slug}
                  onOpenChange={(open) => setMenu(open ? row.slug : null)}
                  title={row.title}
                  viewUrl={row.visible ? row.publicUrl : null}
                  canUp={canReorder && index > 0}
                  canDown={canReorder && index < items.length - 1}
                  onUp={() => (setMenu(null), move(row.slug, index - 1))}
                  onDown={() => (setMenu(null), move(row.slug, index + 1))}
                  onDelete={() => remove(row)}
                />
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

interface MenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  viewUrl: string | null;
  canUp: boolean;
  canDown: boolean;
  onUp: () => void;
  onDown: () => void;
  onDelete: () => void;
}

/** "More" menu: view on site, move up/down (keyboard alternative to dragging), delete. */
function RowMenu({ open, onOpenChange, title, viewUrl, canUp, canDown, onUp, onDown, onDelete }: MenuProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) onOpenChange(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    ref.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open, onOpenChange]);

  return (
    <div className="adm-menu" ref={ref}>
      <button type="button" className="adm-icon" aria-haspopup="menu" aria-expanded={open} aria-label={`More actions for ${title}`} onClick={() => onOpenChange(!open)}>
        <Icon name="more" />
      </button>
      {open && (
        <div className="adm-menu__list" role="menu">
          {viewUrl && (
            <a role="menuitem" href={viewUrl} target="_blank" rel="noopener noreferrer" onClick={() => onOpenChange(false)}>
              <Icon name="external" /> View on website
            </a>
          )}
          <button type="button" role="menuitem" onClick={onUp} disabled={!canUp}>
            <Icon name="up" /> Move up
          </button>
          <button type="button" role="menuitem" onClick={onDown} disabled={!canDown}>
            <Icon name="down" /> Move down
          </button>
          <hr />
          <button type="button" role="menuitem" className="is-danger" onClick={onDelete}>
            <Icon name="trash" /> Delete
          </button>
        </div>
      )}
    </div>
  );
}
