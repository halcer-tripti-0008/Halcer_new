"use client";

import { useId, useState } from "react";

/** Accordion: one answer open at a time; panels slide open and closed. The open state is a data attribute,
 *  not a class, so re-rendering never wipes the `is-in` class the page motion adds. */
export function CsFaq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState(0);
  const id = useId();
  return (
    <ul className="cs-faq__list">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <li key={item.q} className="cs-faq__item cs-fade"
            data-open={isOpen}
            data-cs-in style={{ "--d": i } as React.CSSProperties}>
            <h3>
              <button
                type="button"
                id={`${id}-q${i}`}
                aria-expanded={isOpen}
                aria-controls={`${id}-a${i}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
              >
                <span>{item.q}</span>
                <span className="cs-faq__icon" aria-hidden="true" />
              </button>
            </h3>
            <div className="cs-faq__panel" id={`${id}-a${i}`} role="region" aria-labelledby={`${id}-q${i}`}>
              <div>
                <p>{item.a}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
