/**
 * Programmatic scrolling that goes through Lenis when it's running (so it matches the site's smooth scroll),
 * and falls back to the browser's smooth scrolling otherwise (before Lenis starts, or with reduced motion).
 */
import type Lenis from "lenis";

let lenis: Lenis | null = null;

/** The running Lenis instance, if any. */
export const getLenis = () => lenis;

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

/**
 * Pause or resume page scrolling, e.g. while the mobile menu is open. Stops Lenis (wheel / trackpad) and locks
 * the page itself, because touch scrolling on phones stays native and Lenis doesn't control it.
 */
export function setScrollPaused(paused: boolean) {
  if (paused) lenis?.stop();
  else lenis?.start();
  document.documentElement.classList.toggle("is-scroll-locked", paused);
}
