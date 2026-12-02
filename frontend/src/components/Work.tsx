"use client";

import Link from "next/link";
import { useInView } from "@/hooks/useInView";
import type { CaseStudyCard } from "@/lib/content";
import { cssVars } from "@/lib/css";
import { CASE_STUDY_IMAGES } from "@/data/projectImages";

/** Bento slot for each case study, in case study number order (reading order: top-left, top-right, then down),
 *  and its entrance order. The bento has six slots. The photo comes from CASE_STUDY_IMAGES by slug. */
const TILES: { area: string; i: number }[] = [
  { area: "mark", i: 0 },
  { area: "photo", i: 2 },
  { area: "card", i: 1 },
  { area: "list", i: 3 },
  { area: "brand", i: 4 },
  { area: "font", i: 5 },
];

const Arrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 12h13M13 6l6 6-6 6" />
  </svg>
);

/** Project showcase: the case studies laid out as a bento grid; each tile opens /projects/[slug]. */
export function Work({ caseStudies }: { caseStudies: CaseStudyCard[] }) {
  const [ref, inView] = useInView<HTMLElement>();

  return (
    <section ref={ref} className={`work${inView ? " is-inview" : ""}`} id="work" aria-labelledby="work-title">
      <h2 className="work__title" id="work-title">
        <span className="line line--last">
          <span>
            Our <span className="work__outline">Case Studies</span>
          </span>
        </span>
      </h2>

      <div className="work__frame">
        <div className="work__grid">
          {caseStudies.slice(0, TILES.length).map((c, n) => {
            const t = TILES[n];
            return (
              <Link
                key={c.slug}
                href={`/projects/${c.slug}`}
                className={`work__tile work__tile--${t.area} case-tile`}
                style={cssVars({ "--i": t.i })}
              >
                {CASE_STUDY_IMAGES[c.slug] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="case-tile__bg work__fade" src={CASE_STUDY_IMAGES[c.slug].src} alt="" aria-hidden="true" loading="lazy" decoding="async" />
                )}
                <span className="case-tile__top work__fade">
                  <span className="case-tile__tag">{c.tag}</span>
                  <span className="case-tile__go">
                    <Arrow />
                  </span>
                </span>
                <span className="case-tile__body work__fade">
                  <h3>{c.title}</h3>
                  <p>{c.summary}</p>
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      <Link href="/projects" className="work__more">
        <span>More case studies</span>
        <Arrow />
      </Link>
    </section>
  );
}
