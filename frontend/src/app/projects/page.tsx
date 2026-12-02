import type { Metadata } from "next";
import Link from "next/link";
import { Cursor } from "@/components/Cursor";
import { Footer } from "@/components/Footer";
import { PageEffects } from "@/components/PageEffects";
import { SiteHeader } from "@/components/SiteHeader";
import { CASE_STUDY_IMAGES } from "@/data/projectImages";
import { getCaseStudies } from "@/lib/content";
import { cssVars } from "@/lib/css";
import "./[slug]/project.css";

export const metadata: Metadata = {
  title: "Case studies — Halcer",
  description: "Every Halcer case study in one place: AI evaluation, data quality, reliability and monitoring work.",
};

const Arrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 12h13M13 6l6 6-6 6" />
  </svg>
);

/** All case studies, in case study number order. New ones added by the admin show up here automatically. */
export default async function CaseStudiesPage() {
  const all = await getCaseStudies();

  return (
    <>
      <SiteHeader active="Home" />
      <main className="pj">
        <div className="pj-wrap">
          <nav className="pj-crumb reveal" aria-label="Breadcrumb" style={cssVars({ "--d": 0 })}>
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>Case studies</span>
          </nav>
          <h1 className="pj-title reveal" style={cssVars({ "--d": 1 })}>
            Our case studies
          </h1>
          <p className="pj-summary reveal" style={cssVars({ "--d": 2 })}>
            Real problems from AI and GenAI programmes, and how we solved them.
          </p>

          <ul className="pj-more__grid pj-all">
            {all.map((c) => {
              const image = CASE_STUDY_IMAGES[c.slug];
              return (
                <li key={c.slug}>
                  <Link href={`/projects/${c.slug}`} className="case-tile">
                    {image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className="case-tile__bg" src={image.src} alt="" aria-hidden="true" loading="lazy" decoding="async" />
                    )}
                    <span className="case-tile__top">
                      <span className="case-tile__tag">
                        {String(c.n).padStart(2, "0")} · {c.tag}
                      </span>
                      <span className="case-tile__go">
                        <Arrow />
                      </span>
                    </span>
                    <span className="case-tile__body">
                      <h3>{c.title}</h3>
                      <p>{c.summary}</p>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </main>
      <Footer />
      <Cursor />
      <PageEffects />
    </>
  );
}
