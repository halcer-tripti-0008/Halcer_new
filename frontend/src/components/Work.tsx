"use client";

import Link from "next/link";
import { useInView } from "@/hooks/useInView";
import type { CaseStudyCard } from "@/lib/content";
import { cssVars } from "@/lib/css";

/** Bento slot for each case study, in case study number order (reading order: top-left, top-right, then down),
 *  and its entrance order. The bento has six slots. */
const TILES: { area: string; i: number }[] = [
  { area: "mark", i: 0 },
  { area: "photo", i: 2 },
  { area: "card", i: 1 },
  { area: "list", i: 3 },
  { area: "brand", i: 4 },
  { area: "font", i: 5 },
];

/** Full-size tile photos for the original six case studies; any other case study shows its own picture. */
const TILE_PHOTOS: Record<string, string> = {
  "llm-prompt-evaluation": "/assets/images/projects/prompt-evaluation.jpg",
  "ai-data-quality-pipeline": "/assets/images/projects/llm-evaluation.jpg",
  "prompt-engineering-edge-cases": "/assets/images/projects/data-quality.jpg",
  "trace-review-failure-analysis": "/assets/images/projects/trace-review.jpg",
  "quality-monitoring-framework": "/assets/images/projects/quality-monitoring.jpg",
  "ai-reliability-structured-testing": "/assets/images/projects/reliability-testing.jpg",
};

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
            const photo = TILE_PHOTOS[c.slug] ?? c.image;
            return (
              <Link prefetch={false}
                key={c.slug}
                href={`/projects/${c.slug}`}
                className={`work__tile work__tile--${t.area} case-tile`}
                style={cssVars({ "--i": t.i })}
              >
                {photo && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="case-tile__bg work__fade" src={photo} alt="" aria-hidden="true" loading="lazy" decoding="async" />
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

      <Link prefetch={false} href="/case-studies" className="work__more">
        <span>More case studies</span>
        <Arrow />
      </Link>
    </section>
  );
}
