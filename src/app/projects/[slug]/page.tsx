import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cursor } from "@/components/Cursor";
import { Footer } from "@/components/Footer";
import { PageEffects } from "@/components/PageEffects";
import { SiteHeader } from "@/components/SiteHeader";
import { CASE_STUDIES, getCaseStudy } from "@/data/projects";
import { cssVars } from "@/lib/css";
import "./project.css";

export function generateStaticParams() {
  return CASE_STUDIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = getCaseStudy((await params).slug);
  return c ? { title: `${c.title} — Halcer case study`, description: c.summary } : {};
}

const anchor = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const Arrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 12h13M13 6l6 6-6 6" />
  </svg>
);

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const c = getCaseStudy((await params).slug);
  if (!c) notFound();
  const num = String(c.n).padStart(2, "0");
  const others = [...CASE_STUDIES.slice(c.n), ...CASE_STUDIES.slice(0, c.n - 1)].slice(0, 3);
  const toc = [...c.sections.map((s) => s.heading), ...(c.flow ? [c.flow.heading] : []), c.result.heading];

  return (
    <>
      <SiteHeader active="Home" />
      <main className="pj">
        <article className="pj-wrap">
          <nav className="pj-crumb reveal" aria-label="Breadcrumb" style={cssVars({ "--d": 0 })}>
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/#work">Our Projects</Link>
            <span aria-hidden="true">/</span>
            <span>Case study {num}</span>
          </nav>
          <p className="pj-tag reveal" style={cssVars({ "--d": 0 })}>
            Case study {num} · {c.tag}
          </p>
          <h1 className="pj-title reveal" style={cssVars({ "--d": 1 })}>
            {c.title}
          </h1>
          <p className="pj-summary reveal" style={cssVars({ "--d": 2 })}>
            {c.summary}
          </p>

          <div className="pj-img reveal" style={cssVars({ "--d": 2 })}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.image} alt={c.imageAlt} width={1200} height={800} />
          </div>

          <div className="pj-grid">
            <div className="pj-body">
              {c.sections.map((s) => (
                <section key={s.heading} id={anchor(s.heading)}>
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
                </section>
              ))}

              {c.flow && (
                <section id={anchor(c.flow.heading)}>
                  <h2>{c.flow.heading}</h2>
                  <p>{c.flow.intro}</p>
                  <ol className="pj-flow">
                    {c.flow.steps.map((s, i) => (
                      <li key={s} className={i === 0 ? "" : i < 3 ? "is-warn" : "is-bad"}>
                        <span>{i + 1}</span>
                        {s}
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              <section id={anchor(c.result.heading)} className="pj-result">
                <h2>{c.result.heading}</h2>
                <p>{c.result.text}</p>
              </section>
            </div>

            <aside className="pj-side">
              <p className="pj-side__label">On this page</p>
              <ul className="pj-toc">
                {toc.map((h) => (
                  <li key={h}>
                    <a href={`#${anchor(h)}`}>{h}</a>
                  </li>
                ))}
              </ul>
              <div className="pj-cta">
                <p>Facing a similar problem with your AI systems?</p>
                <Link href="/contact" className="pj-cta__btn">
                  Talk to us <Arrow />
                </Link>
              </div>
            </aside>
          </div>
        </article>

        <section className="pj-more" aria-labelledby="pj-more-title">
          <div className="pj-more__head">
            <h2 id="pj-more-title">More case studies</h2>
            <Link href="/#work" className="pj-more__all">
              All projects
            </Link>
          </div>
          <ul className="work__cases-grid">
            {others.map((o) => (
              <li key={o.slug} className="work__case">
                <Link href={`/projects/${o.slug}`} className="work__case-link">
                  <span className="work__case-img">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={o.image} alt={o.imageAlt} width={1200} height={800} loading="lazy" decoding="async" />
                  </span>
                  <span className="work__case-tag">
                    {String(o.n).padStart(2, "0")} · {o.tag}
                  </span>
                  <h4>{o.title}</h4>
                  <p>{o.summary}</p>
                  <span className="work__case-more">
                    Read case study <Arrow />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
      <Cursor />
      <PageEffects />
    </>
  );
}
