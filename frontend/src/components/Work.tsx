"use client";

import Link from "next/link";
import { useInView } from "@/hooks/useInView";
import type { CaseStudyCard } from "@/lib/content";
import { cssVars } from "@/lib/css";

/** Bento slot for each case study (in display order) and its entrance order. The bento has six slots. */
const TILES: { area: string; i: number; photo?: string }[] = [
  { area: "photo", i: 2, photo: "/assets/images/projects/prompt-evaluation.jpg" },
  { area: "mark", i: 0, photo: "/assets/images/projects/llm-evaluation.jpg" },
  { area: "card", i: 1, photo: "/assets/images/projects/data-quality.jpg" },
  { area: "list", i: 3, photo: "/assets/images/projects/trace-review.jpg" },
  { area: "brand", i: 4, photo: "/assets/images/projects/quality-monitoring.jpg" },
  { area: "font", i: 5, photo: "/assets/images/projects/reliability-testing.jpg" },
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
                {t.photo && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="case-tile__bg work__fade" src={t.photo} alt="" aria-hidden="true" loading="lazy" decoding="async" />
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
    </section>
  );
}
