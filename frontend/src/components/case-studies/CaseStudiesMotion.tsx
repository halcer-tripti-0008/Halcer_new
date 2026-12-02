"use client";

import { useEffect } from "react";
import { prefersReducedMotion } from "@/lib/css";

/**
 * Motion for the /case-studies page, in one place:
 * - `[data-cs-in]` elements get `is-in` the first time they come on screen (CSS plays the entrance).
 * - `[data-cs-scroll="sticky"]` sections get `--p` = 0..1 while their sticky stage scrolls past.
 * - `[data-cs-scroll="enter"]` sections get `--p` = 0..1 as they rise into the window.
 * - `[data-cs-scroll="through"]` elements get `--p` = 0..1 as the reading line (75% down the window) passes
 *   from their top to their bottom.
 * With reduced motion everything is shown in its final state.
 */
export function CaseStudiesMotion() {
  useEffect(() => {
    const ins = [...document.querySelectorAll<HTMLElement>("[data-cs-in]")];
    const scrolled = [...document.querySelectorAll<HTMLElement>("[data-cs-scroll]")];

    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      ins.forEach((el) => el.classList.add("is-in"));
      scrolled.forEach((el) => el.style.setProperty("--p", "1"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      },
      // threshold 0: photos start clipped to a thin strip, and Chrome measures only the visible part.
      { rootMargin: "0px 0px -12% 0px", threshold: 0 },
    );
    ins.forEach((el) => io.observe(el));

    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = innerHeight;
      for (const el of scrolled) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) continue;
        const mode = el.dataset.csScroll;
        const p =
          mode === "sticky"
            ? -r.top / Math.max(1, r.height - vh) // 0 when the stage pins, 1 when it lets go
            : mode === "through"
              ? (vh * 0.75 - r.top) / Math.max(1, r.height) // reading line from top to bottom
              : (vh - r.top) / Math.max(1, Math.min(r.height, vh)); // 0 as it enters, 1 once fully in
        el.style.setProperty("--p", Math.min(1, Math.max(0, p)).toFixed(4));
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
    };
  }, []);

  return null;
}
