"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { setLenis } from "@/lib/smoothScroll";

/**
 * Lenis smooth scrolling for the whole public site (mounted once, in the root layout).
 * Off in the admin panel, where it would get in the way of dragging rows and scrolling long forms.
 * Honours "reduce motion" (Lenis then scrolls 1:1) and leaves touch scrolling native on phones.
 */
export function SmoothScroll() {
  const isAdmin = usePathname().startsWith("/admin");

  useEffect(() => {
    if (isAdmin) return;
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
  }, [isAdmin]);

  return null;
}
