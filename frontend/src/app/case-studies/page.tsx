import type { Metadata } from "next";
import Link from "next/link";
import { CaseStudiesMotion } from "@/components/case-studies/CaseStudiesMotion";
import { CsFaq } from "@/components/case-studies/CsFaq";
import { Cursor } from "@/components/Cursor";
import { Footer } from "@/components/Footer";
import { PageEffects } from "@/components/PageEffects";
import { SiteHeader } from "@/components/SiteHeader";
import { CS_CTA, CS_FAQ, CS_HERO, CS_LIST_HEAD, CS_STATEMENT, CS_VOICE } from "@/data/caseStudiesPage";
import { CONTACT_EMAIL, FAQS } from "@/data/contact";
import { TESTIMONIALS } from "@/data/testimonials";
import { getCaseStudies } from "@/lib/content";
import { cssVars } from "@/lib/css";
import "./case-studies.css";

export const metadata: Metadata = {
  title: "Case Studies | Halcer AI Engineering Projects",
  description:
    "Halcer case studies: LLM evaluation, AI data quality, prompt engineering, trace review, quality monitoring and AI reliability testing.",
};

const Arrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 12h13M13 6l6 6-6 6" />
  </svg>
);

/** Thin column rules behind the light sections; they draw downwards when the section comes on screen. */
const Lines = () => (
  <div className="cs-lines" aria-hidden="true" data-cs-in>
    <i />
    <i />
    <i />
    <i />
  </div>
);

/** Text that slides up out of a mask (the reference's headline reveal). */
const Mask = ({ children, d = 0 }: { children: React.ReactNode; d?: number }) => (
  <span className="cs-mask" style={cssVars({ "--d": d })}>
    <span>{children}</span>
  </span>
);

const pad = (n: number) => String(n).padStart(2, "0");

export default async function CaseStudiesPage() {
  const cases = await getCaseStudies();
  const voice = TESTIMONIALS.find((t) => t.client);
  const words = CS_STATEMENT.text.split(" ");
  const h = CS_HERO;

  return (
    <>
      <SiteHeader active="Case Studies" />
      <main className="cs">
        {/* 1. Hero: the background video opens out from a card to the full screen, then the title rises */}
        <section className="cs-hero">
          <div className="cs-hero__frame">
            <video src={h.video} poster={h.poster} autoPlay muted loop playsInline preload="auto" aria-hidden="true" />
          </div>
          <h1 className="cs-hero__title">
            <Mask d={0}>{h.title[0]}</Mask>
            <Mask d={1}>
              <span className="cs-hero__sep">//</span>
            </Mask>
            <Mask d={2}>{h.title[1]}</Mask>
          </h1>
          <p className="cs-hero__meta">
            {h.meta} · {pad(cases.length)} case studies
          </p>
          <div className="cs-hero__aside">
            <p className="cs-hero__aside-title">{h.aside.title}</p>
            <p>{h.aside.text}</p>
          </div>
        </section>

        {/* 2. The case studies */}
        <section className="cs-list cs-light" aria-labelledby="cs-list-title">
          <Lines />
          <header className="cs-list__head">
            <p className="cs-eyebrow" data-cs-in>
              {CS_LIST_HEAD.eyebrow}
            </p>
            <h2 className="cs-h2" id="cs-list-title" data-cs-in>
              <Mask>{CS_LIST_HEAD.title}</Mask>
            </h2>
          </header>
          <ol className="cs-cases">
            {cases.map((c) => {
              const img = c.image ? { src: c.image, bg: c.bg || "#0a0a0a" } : null;
              return (
                <li key={c.slug} className="cs-case">
                  <span className="cs-rule" data-cs-in aria-hidden="true" />
                  <Link href={`/projects/${c.slug}`} className="cs-case__link">
                    <span className="cs-img cs-case__img" data-cs-in style={img ? { background: img.bg } : undefined}>
                      {img ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={img.src} alt="" loading="lazy" decoding="async" />
                      ) : (
                        <span className="cs-case__num-big" aria-hidden="true">
                          {pad(c.n)}
                        </span>
                      )}
                    </span>
                    <span className="cs-case__body">
                      <span className="cs-case__meta cs-fade" data-cs-in>
                        <span>{pad(c.n)}</span>
                        <span>{c.tag}</span>
                      </span>
                      <h3 className="cs-case__title cs-fade" data-cs-in style={cssVars({ "--d": 1 })}>
                        {c.title}
                      </h3>
                      <span className="cs-case__summary cs-fade" data-cs-in style={cssVars({ "--d": 2 })}>
                        {c.summary}
                      </span>
                      <span className="cs-case__more cs-fade" data-cs-in style={cssVars({ "--d": 3 })}>
                        Read case study <Arrow />
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>

        {/* 3. Statement: words fill in as you scroll, then the small photo grows to the full screen */}
        <section className="cs-statement" data-cs-scroll="sticky" data-nav-image>
          <div className="cs-statement__stage">
            <Lines />
            <div className="cs-statement__text">
              <p className="cs-eyebrow">{CS_STATEMENT.eyebrow}</p>
              <p className="cs-statement__words" style={cssVars({ "--n": words.length })}>
                {words.map((w, i) => (
                  <span key={i} style={cssVars({ "--i": i })}>
                    {w}{" "}
                  </span>
                ))}
              </p>
            </div>
            <div className="cs-statement__media">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={CS_STATEMENT.image} alt="" aria-hidden="true" loading="lazy" />
              <div className="cs-statement__overlay">
                <div className="cs-statement__overlay-head">
                  <p className="cs-eyebrow">{CS_STATEMENT.overlay.eyebrow}</p>
                  <h2>{CS_STATEMENT.overlay.title}</h2>
                </div>
                <ul className="cs-statement__cols">
                  {CS_STATEMENT.overlay.columns.map((c, i) => (
                    <li key={c.title} style={cssVars({ "--d": i })}>
                      <h3>{c.title}</h3>
                      <p>{c.text}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Client voice */}
        {voice?.client && (
          <section className="cs-voice cs-light">
            <Lines />
            <span className="cs-rule cs-rule--top" data-cs-in aria-hidden="true" />
            <div className="cs-grid">
              <figure className="cs-voice__quote">
                <p className="cs-eyebrow" data-cs-in>
                  {CS_VOICE.eyebrow}
                </p>
                <blockquote className="cs-fade" data-cs-in style={cssVars({ "--d": 1 })}>
                  <p>{voice.quote}</p>
                </blockquote>
                <figcaption className="cs-fade" data-cs-in style={cssVars({ "--d": 2 })}>
                  <strong>{voice.client.name}</strong>
                  <span>{[voice.client.role, voice.client.company].filter(Boolean).join(", ")}</span>
                </figcaption>
              </figure>
              <div className="cs-img cs-voice__img" data-cs-in>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={CS_VOICE.image} alt="" aria-hidden="true" loading="lazy" />
              </div>
            </div>
            <span className="cs-rule cs-rule--bottom" data-cs-in aria-hidden="true" />
          </section>
        )}

        {/* 5. FAQ */}
        <section className="cs-faq cs-light" aria-labelledby="cs-faq-title">
          <Lines />
          <div className="cs-grid">
            <div className="cs-faq__side">
              <p className="cs-eyebrow" data-cs-in>
                {CS_FAQ.eyebrow}
              </p>
              <h2 className="cs-h2" id="cs-faq-title" data-cs-in>
                <Mask>{CS_FAQ.title}</Mask>
              </h2>
              <p className="cs-faq__text cs-fade" data-cs-in style={cssVars({ "--d": 1 })}>
                {CS_FAQ.text}
              </p>
              <div className="cs-img cs-faq__img" data-cs-in>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={CS_FAQ.image} alt="" aria-hidden="true" loading="lazy" />
              </div>
            </div>
            <CsFaq items={FAQS} />
          </div>
        </section>

        {/* 6. Closing call to action with the wordmark rising from below */}
        <section className="cs-cta" data-cs-scroll="enter">
          <div className="cs-cta__inner">
            <p className="cs-eyebrow" data-cs-in>
              {CS_CTA.eyebrow}
            </p>
            <h2 data-cs-in>
              <Mask d={0}>{CS_CTA.title[0]}</Mask>
              <Mask d={1}>{CS_CTA.title[1]}</Mask>
            </h2>
            <div className="cs-cta__row cs-fade" data-cs-in style={cssVars({ "--d": 2 })}>
              <Link className="cs-cta__btn" href="/contact">
                {CS_CTA.cta} <Arrow />
              </Link>
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </div>
          </div>
          <p className="cs-wordmark" aria-hidden="true">
            {CS_CTA.wordmark.split("").map((ch, i) => (
              <span key={i} style={cssVars({ "--i": i })}>
                {ch}
              </span>
            ))}
          </p>
        </section>
      </main>
      <Footer />
      <Cursor />
      <PageEffects />
      <CaseStudiesMotion />
    </>
  );
}
