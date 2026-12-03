"use client";

import { logoSrc, type Client } from "@/data/clients";
import { useInView } from "@/hooks/useInView";
import { cssVars } from "@/lib/css";

/** Logos drawn in their own brand colours instead of the flat mask colour. Only files that really contain brand
 *  colours are listed: the others are white, light-grey or black artwork made to be recoloured by the mask, and
 *  would vanish (or stay flat) on the white page. */
const ORIGINAL_COLOUR = new Set(["nec.svg", "kotak.svg", "logo-9.svg", "saviant.svg", "statusneo.svg", "nimap.svg"]);

/** Logo wall. Logos are CSS masks (`--logo`), so they take the text colour. */
export function Clients({ clients }: { clients: Client[] }) {
  const [ref, inView] = useInView<HTMLElement>();

  return (
    <section ref={ref} className={`clients${inView ? " is-inview" : ""}`} id="clients" aria-labelledby="clients-title">
      <h2 className="clients__title" id="clients-title">
        <span className="line">
          <span>Trusted by remarkable</span>
        </span>
        <span className="line line--last">
          <span>
            <span className="clients__outline">global brands</span>
          </span>
        </span>
      </h2>
      <ul className="clients__grid">
        {clients.map((client, n) => (
          <li key={client.file} style={cssVars({ "--n": n })}>
            {/* Same tab, so the browser's back button returns to this page (a new tab has no history to go back to). */}
            <a href={client.url} rel="noopener noreferrer" aria-label={`${client.name} website`}>
              <span
                className={`clients__logo${ORIGINAL_COLOUR.has(client.file) ? " clients__logo--colour" : ""}`}
                role="img"
                aria-label={client.name}
                style={cssVars({
                  "--logo": `url('${logoSrc(client.file)}')`,
                  "--ar": client.ratio,
                  "--w": Math.sqrt(client.ratio).toFixed(3),
                })}
              />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
