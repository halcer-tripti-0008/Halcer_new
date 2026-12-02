/**
 * Programmatic scrolling that goes through Lenis when it's running (so it matches the site's smooth scroll),
 * and falls back to the browser's smooth scrolling otherwise (e.g. on admin pages or before Lenis starts).
 */
import type Lenis from "lenis";

let lenis: Lenis | null = null;

/** Called by <SmoothScroll /> when Lenis starts or stops. */
export const setLenis = (instance: Lenis | null) => {
  lenis = instance;
};

/** Scroll the page to a position (px from the top) or to an element, with an optional offset (px). */
export function smoothScrollTo(target: number | HTMLElement, offset = 0) {
  if (lenis) {
    lenis.scrollTo(target, { offset });
    return;
  }
  const top = typeof target === "number" ? target : target.getBoundingClientRect().top + scrollY;
  scrollTo({ top: top + offset, behavior: "smooth" });
}
