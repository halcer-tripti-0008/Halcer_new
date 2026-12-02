import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cursor } from "@/components/Cursor";
import { Footer } from "@/components/Footer";
import { PageEffects } from "@/components/PageEffects";
import { SiteHeader } from "@/components/SiteHeader";
import { getCaseStudies, getCaseStudy } from "@/lib/content";
import { cssVars } from "@/lib/css";
import { CASE_STUDY_IMAGES } from "@/data/projectImages";
import "./project.css";

export async function generateStaticParams() {
  return (await getCaseStudies()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = await getCaseStudy((await params).slug);
  return c ? { title: `${c.title} — Halcer case study`, description: c.summary } : {};
}

const anchor = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const Arrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 12h13M13 6l6 6-6 6" />
  </svg>
);

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const c = await getCaseStudy((await params).slug);
  if (!c) notFound();
  const num = String(c.n).padStart(2, "0");
  // The next three case studies after this one, wrapping around.
  const all = await getCaseStudies();
  const at = all.findIndex((x) => x.slug === c.slug);
  const others = [...all.slice(at + 1), ...all.slice(0, Math.max(at, 0))].slice(0, 3);
  const toc = [...c.sections.map((s) => s.heading), ...(c.flow ? [c.flow.heading] : []), c.result.heading];

  return (
    <>
      <SiteHeader active="Home" />
      <main className="pj">
        <article className="pj-wrap">
          <nav className="pj-crumb reveal" aria-label="Breadcrumb" style={cssVars({ "--d": 0 })}>
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/#work">Our Case Studies</Link>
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

          {CASE_STUDY_IMAGES[c.slug] && (
            <figure className="pj-hero reveal" style={{ ...cssVars({ "--d": 3 }), background: CASE_STUDY_IMAGES[c.slug].bg }}>
              <img src={CASE_STUDY_IMAGES[c.slug].src} alt={c.title} decoding="async" />
            </figure>
          )}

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
              All case studies
            </Link>
          </div>
          <ul className="pj-more__grid">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={`/projects/${o.slug}`} className="case-tile">
                  {CASE_STUDY_IMAGES[o.slug] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="case-tile__bg" src={CASE_STUDY_IMAGES[o.slug].src} alt="" aria-hidden="true" loading="lazy" decoding="async" />
                  )}
                  <span className="case-tile__top">
                    <span className="case-tile__tag">{o.tag}</span>
                    <span className="case-tile__go">
                      <Arrow />
                    </span>
                  </span>
                  <span className="case-tile__body">
                    <h3>{o.title}</h3>
                    <p>{o.summary}</p>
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
