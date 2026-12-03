import Link from "next/link";
import { Cursor } from "@/components/Cursor";
import { Footer } from "@/components/Footer";
import { PageEffects } from "@/components/PageEffects";
import { SiteHeader } from "@/components/SiteHeader";
import type { LegalDoc } from "@/data/legal";
import { cssVars } from "@/lib/css";
import "./legal.css";

/** A legal reading page (Terms, Privacy ...): header, breadcrumb, title block, then numbered sections. */
export function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <>
      <SiteHeader active={null} />
      <main className="pj pj--legal">
        <article className="pj-wrap pj-wrap--legal">
          <nav
            className="pj-crumb reveal"
            aria-label="Breadcrumb"
            style={cssVars({ "--d": 0 })}
          >
            <Link prefetch={false} href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>{doc.title}</span>
          </nav>
          <div className="pj-legal-layout">
            <header className="pj-legal-head">
              <p className="pj-tag reveal" style={cssVars({ "--d": 0 })}>
                {doc.eyebrow}
              </p>
              <h1 className="pj-title reveal" style={cssVars({ "--d": 1 })}>
                {doc.title}
              </h1>
              <p className="pj-summary reveal" style={cssVars({ "--d": 2 })}>
                {doc.summary}
              </p>
              <p className="pj-legal-meta reveal" style={cssVars({ "--d": 3 })}>
                Last updated: {doc.updated} · {doc.applies}
              </p>
            </header>

            <div className="pj-body pj-legal">
              <p>{doc.intro}</p>
              {doc.sections.map((s) => (
                <section key={s.heading}>
                  <h2>{s.heading}</h2>
                  {s.text?.map((t) => (
                    <p key={t}>{t}</p>
                  ))}
                  {s.list && (
                    <ul>
                      {s.list.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  )}
                  {s.after?.map((t) => (
                    <p key={t}>{t}</p>
                  ))}
                  {s.groups?.map((g) => (
                    <div key={g.title} className="pj-legal__group">
                      <h3>{g.title}</h3>
                      {g.text?.map((t) => (
                        <p key={t}>{t}</p>
                      ))}
                      {g.list && (
                        <ul>
                          {g.list.map((x) => (
                            <li key={x}>{x}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </section>
              ))}
            </div>
          </div>

          {doc.related && (
            <p className="pj-legal-related">
              {doc.related.map((r, i) => (
                <span key={r.href}>
                  {i > 0 && " · "}
                  <Link prefetch={false} href={r.href}>{r.label}</Link>
                </span>
              ))}
            </p>
          )}
        </article>
      </main>
      <Footer />
      <Cursor />
      <PageEffects />
    </>
  );
}
