"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { setLenis } from "@/lib/smoothScroll";

/**
 * Lenis smooth scrolling for the whole website, admin panel included (mounted once, in the root layout).
 * Scrollable boxes inside a page (tab bars, long text fields) keep scrolling on their own, and touch scrolling on
 * phones and tablets stays native (it already glides, and Lenis's touch emulation feels off on iOS).
 */
export function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.1, // how quickly the scroll catches up with the wheel: lower = smoother, higher = snappier
      anchors: true, // in-page #links scroll smoothly too
      allowNestedScroll: true, // scrollable boxes inside the page (e.g. tab bars) still scroll on their own
      stopInertiaOnNavigate: true, // clicking a link stops any scroll still gliding
    });
    setLenis(lenis);
    return () => {
      setLenis(null);
      lenis.destroy();
    };
  }, []);

  return null;
}
