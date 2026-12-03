"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { useInView } from "@/hooks/useInView";
import { useScrollRule } from "@/hooks/useScrollRule";
import { useWhyCarousel } from "@/hooks/useWhyCarousel";
import { cssVars } from "@/lib/css";

interface WhyCard {
  icon: ReactNode;
  photo: string;
  blue?: boolean;
  wide?: boolean;
  /** Big headline + caption (blue cards) or a plain sentence. */
  big?: string;
  caption?: string;
  text?: string;
  /** Where the whole card links to. */
  href: string;
  /** Accessible name for that link. */
  label: string;
}

const row3: WhyCard[] = [
  {
    blue: true,
    big: "End-to-end",
    caption: "From AI strategy to production",
    href: "/services",
    label: "Explore our AI services",
    photo: "industries/banking",
    icon: (
      <>
        <rect x="3.5" y="3.5" width="17" height="17" rx="2" />
        <path d="M8 15.5l2.2-7h.6l2.2 7M8.7 13.3h3.6M16 8.5v7" />
      </>
    ),
  },
  {
    text: "Local expertise, global delivery: teams that know your market, across regions and industries",
    href: "/about",
    label: "About Halcer",
    photo: "industries/industrial",
    icon: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.2-3.6-8.5S9.6 5.9 12 3.5z" />
      </>
    ),
  },
  {
    blue: true,
    big: "AI-powered",
    caption: "Solutions & accelerators for enterprise AI",
    href: "/services",
    label: "Explore our AI solutions",
    photo: "industries/software",
    icon: <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" />,
  },
];

const row2: WhyCard[] = [
  {
    wide: true,
    text: "An engineering-led team of AI practitioners and active open-source contributors, building authority in the markets we serve through what we ship and publish",
    href: "/insights",
    label: "Read our insights",
    photo: "who/who-photo",
    icon: (
      <>
        <path d="M6 3.5h9.5L19 7v13.5H6z" />
        <path d="M9 9h7M9 12h7M9 15h3.5M13.5 17.5l1.6 1.6 3.2-3.4" />
      </>
    ),
  },
  {
    wide: true,
    text: "Reusable accelerators and engineering patterns that take AI from prototype to production faster",
    href: "/services",
    label: "Explore our accelerators and services",
    photo: "projects/card",
    icon: (
      <>
        <path d="M4 17l5.5-5.5 3.5 3.5L20 8" />
        <path d="M14.5 8H20v5.5" />
      </>
    ),
  },
];

/** One row of expanding cards: the card under the pointer (or focused) becomes the active, wide one. */
function WhyRow({ cards, variant, firstIndex }: { cards: WhyCard[]; variant: "3" | "2"; firstIndex: number }) {
  const [active, setActive] = useState(0);

  return (
    <ul className={`why__row why__row--${variant}`} data-active={active}>
      {cards.map((card, i) => {
        const classes = ["why__card", card.blue && "why__card--blue", card.wide && "why__card--wide", i === active && "is-active"]
          .filter(Boolean)
          .join(" ");
        return (
          <li
            key={card.photo}
            className={classes}
            style={cssVars({ "--n": firstIndex + i })}
            onPointerEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
          >
            <Link prefetch={false} className="why__link" href={card.href} aria-label={card.label} />
            <svg className="why__icon" viewBox="0 0 24 24" aria-hidden="true">
              {card.icon}
            </svg>
            <span className="why__go" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M7 17L17 7M8 7h9v9" />
              </svg>
            </span>
            {card.big ? (
              <div className="why__body">
                <strong className="why__big">{card.big}</strong>
                <span className="why__caption">{card.caption}</span>
              </div>
            ) : (
              <p className="why__body why__text">{card.text}</p>
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="why__photo"
              src={`/assets/images/${card.photo}.jpg`}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
            />
          </li>
        );
      })}
    </ul>
  );
}

export function WhyHalcer() {
  const [inViewRef, inView] = useInView<HTMLElement>();
  const sectionRef = useRef<HTMLElement | null>(null);
  const headRef = useRef<HTMLElement>(null);
  useScrollRule(headRef);
  const gridRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  useWhyCarousel(sectionRef, gridRef, trackRef, thumbRef);

  return (
    <section
      ref={(el) => {
        inViewRef.current = el;
        sectionRef.current = el;
      }}
      className={`why${inView ? " is-inview" : ""}`}
      id="why"
      aria-labelledby="why-title"
    >
      <div className="why__inner">
        <header className="why__head" ref={headRef}>
          <h2 className="why__label" id="why-title">
            <span className="why__line">Why</span>
            <span className="why__line why__line--last">
              <span className="why__outline">Halcer ?</span>
            </span>
          </h2>
          <p className="why__intro">
            Halcer is a single partner for enterprise AI, covering strategy, engineering and ongoing enablement, from
            the first use case to a system running in production. Our teams work across regions and industries,
            including financial services, insurance, healthcare and industrial, bringing domain knowledge, global best
            practices and local insight to every engagement.
          </p>
        </header>

        <div className="why__grid" ref={gridRef}>
          <div className="why__track" ref={trackRef}>
            <WhyRow cards={row3} variant="3" firstIndex={0} />
            <WhyRow cards={row2} variant="2" firstIndex={3} />
          </div>
        </div>

        {/* Phones only: progress track under the swipe carousel. */}
        <div className="why__progress" aria-hidden="true">
          <span className="why__progress-thumb" ref={thumbRef} />
        </div>
      </div>
    </section>
  );
}
