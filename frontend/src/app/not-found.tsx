import type { Metadata } from "next";
import { Button } from "@/components/Button";
import { Footer } from "@/components/Footer";
import { PageEffects } from "@/components/PageEffects";
import { SiteHeader } from "@/components/SiteHeader";
import { cssVars } from "@/lib/css";
import "@/components/legal.css";

export const metadata: Metadata = {
  title: "Page not found — Halcer",
  robots: { index: false },
};

const ARROW = "M5 12h14M13 6l6 6-6 6";

/** Branded 404 for any unknown address: same header and footer as the rest of the site, two ways back in. */
export default function NotFound() {
  return (
    <>
      <SiteHeader active={null} />
      <main className="pj pj--legal">
        <article className="pj-wrap pj-wrap--legal">
          <div className="pj-legal-layout">
            <header className="pj-legal-head">
              <p className="pj-tag reveal" style={cssVars({ "--d": 0 })}>
                Error 404
              </p>
              <h1 className="pj-title reveal" style={cssVars({ "--d": 1 })}>
                We couldn&apos;t find that page.
              </h1>
              <p className="pj-summary reveal" style={cssVars({ "--d": 2 })}>
                The link may be old or mistyped. Start from the home page, or tell us what you were looking for.
              </p>
              <div className="reveal" style={{ ...cssVars({ "--d": 3 }), display: "flex", gap: 12, flexWrap: "wrap", marginTop: 24 }}>
                <Button label="Back to home" iconPath={ARROW} variant="primary" href="/" />
                <Button label="Contact us" iconPath={ARROW} variant="ghost" href="/contact" />
              </div>
            </header>
          </div>
        </article>
      </main>
      <Footer />
      <PageEffects />
    </>
  );
}
