import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseStudiesMotion } from "@/components/case-studies/CaseStudiesMotion";
import { Cursor } from "@/components/Cursor";
import { Footer } from "@/components/Footer";
import { PageEffects } from "@/components/PageEffects";
import { SiteHeader } from "@/components/SiteHeader";
import type { CaseBlock } from "@/data/projects";
import { getCaseStudies, getCaseStudy } from "@/lib/content";
import { cssVars } from "@/lib/css";
import "./project.css";

export async function generateStaticParams() {
  return (await getCaseStudies()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = await getCaseStudy((await params).slug);
  return c ? { title: `${c.title} — Halcer case study`, description: c.summary } : {};
}

const Arrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 12h13M13 6l6 6-6 6" />
  </svg>
);

/** Section heading with the brand-blue full stop. */
const Title = ({ children }: { children: string }) => (
  <h2 className="pj-h2">
    {children}
    <span aria-hidden="true">.</span>
  </h2>
);

const Paragraphs = ({ lines }: { lines?: string[] }) => lines?.map((t) => <p key={t}>{t}</p>);

/**
 * One section. With bullet points it splits into heading on the left and text on the right;
 * with paragraphs only, the text runs under the heading.
 */
function Section({ title, block = {} }: { title: string; block?: CaseBlock }) {
  const hasList = Boolean(block.list?.length);
  if (!hasList && !block.text?.length && !block.after?.length) return null;
  return (
    <section className={`pj-sec${hasList ? " pj-sec--split" : ""}`} data-cs-in>
      <Title>{title}</Title>
      <div className="pj-sec__body">
        <Paragraphs lines={block.text} />
        {hasList && (
          <ul>
            {block.list!.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        )}
        <Paragraphs lines={block.after} />
      </div>
    </section>
  );
}

const monogram = (name: string) =>
  name
    .replace(/[^A-Za-z0-9 .]/g, "")
    .split(/[\s.]+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || name.slice(0, 2).toUpperCase();

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const c = await getCaseStudy((await params).slug);
  if (!c) notFound();
  const num = String(c.n).padStart(2, "0");
  const img = c.image ? { src: c.image, bg: c.bg || "#0a0a0a" } : null;
  // The next three case studies after this one, wrapping around.
  const all = await getCaseStudies();
  const at = all.findIndex((x) => x.slug === c.slug);
  const others = [...all.slice(at + 1), ...all.slice(0, Math.max(at, 0))].slice(0, 3);
  const stack = c.stack ?? [];
  const facts = [{ label: "Service", value: c.tag }, ...(c.facts ?? [])].filter((f) => f.label && f.value);

  return (
    <>
      <SiteHeader active="Case Studies" />
      <main className="pj">
        {/* Hero: title on the left, the project picture on the right */}
        <header className="pj-top">
          <div className="pj-top__text">
            <nav className="pj-crumb reveal" aria-label="Breadcrumb" style={cssVars({ "--d": 0 })}>
              <Link href="/">Home</Link>
              <span aria-hidden="true">/</span>
              <Link href="/case-studies">Case Studies</Link>
              <span aria-hidden="true">/</span>
              <span>Case study {num}</span>
            </nav>
            <p className="pj-badge reveal" style={cssVars({ "--d": 1 })}>
              <span>{num}</span>
              {c.tag}
            </p>
            <h1 className="pj-title reveal" style={cssVars({ "--d": 2 })}>
              {c.title}
            </h1>
            <p className="pj-summary reveal" style={cssVars({ "--d": 3 })}>
              {c.summary}
            </p>
          </div>
          {img && (
            <figure className="pj-top__img reveal" style={{ ...cssVars({ "--d": 3 }), background: img.bg }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.src} alt={c.title} decoding="async" fetchPriority="high" />
            </figure>
          )}
        </header>

        <article className="pj-wrap">
          <Section title="Overview" block={{ text: c.overview }} />
          <Section title="Challenges" block={c.challenges} />
          <Section title="Halcer's Tailored Transformation" block={c.transformation} />
          <Section title="Our Transformative Solutions" block={c.solutions} />

          {c.flow && (
            <section className="pj-sec pj-sec--split" data-cs-in>
              <h3 className="pj-h3">{c.flow.heading}</h3>
              <div className="pj-sec__body">
                {c.flow.intro && <p>{c.flow.intro}</p>}
                <ol className="pj-flow">
                  {c.flow.steps.map((s, i) => (
                    <li key={s} className={i === 0 ? "" : i < 3 ? "is-warn" : "is-bad"}>
                      <span>{i + 1}</span>
                      {s}
                    </li>
                  ))}
                </ol>
              </div>
            </section>
          )}

          <Section title="Ongoing Digital Partnership" block={{ text: c.partnership }} />

          {/* Technology stack (when listed) and the project facts beside it */}
          <section className={`pj-tech${stack.length ? "" : " pj-tech--facts-only"}`} data-cs-in>
            <div className="pj-tech__stack">
              <Title>{stack.length ? "Technology Stack" : "Project Details"}</Title>
              {stack.length > 0 && (
                <ul className="pj-stack">
                  {stack.map((t) => (
                    <li key={t}>
                      <span aria-hidden="true">{monogram(t)}</span>
                      {t}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <dl className="pj-facts">
              {facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </article>

        <section className="pj-more" aria-labelledby="pj-more-title">
          <h2 className="pj-h2" id="pj-more-title" data-cs-in>
            Check out other case studies<span aria-hidden="true">.</span>
          </h2>
          <ul className="pj-more__grid">
            {others.map((o, i) => {
              const oi = o.image ? { src: o.image, bg: o.bg || "#0a0a0a" } : null;
              return (
                <li key={o.slug} data-cs-in style={cssVars({ "--d": i })}>
                  <Link href={`/projects/${o.slug}`} className="pj-card">
                    <span className="pj-card__img" style={oi ? { background: oi.bg } : undefined}>
                      {oi ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={oi.src} alt="" loading="lazy" decoding="async" />
                      ) : (
                        <span className="pj-card__num" aria-hidden="true">
                          {String(o.n).padStart(2, "0")}
                        </span>
                      )}
                    </span>
                    <span className="pj-card__title">{o.title}</span>
                    <span className="pj-card__more">
                      Learn more <Arrow />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link href="/case-studies" className="pj-all" data-cs-in>
            All Case Studies <Arrow />
          </Link>
        </section>

        <section className="pj-cta" data-cs-in>
          <p>Facing a similar problem with your AI systems?</p>
          <Link href="/contact" className="pj-cta__btn">
            Talk to us <Arrow />
          </Link>
        </section>
      </main>
      <Footer />
      <Cursor />
      <PageEffects />
      <CaseStudiesMotion />
    </>
  );
}
