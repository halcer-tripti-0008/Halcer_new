import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

/** Security headers on every page and API response the Worker serves. */
const SECURITY_HEADERS = [
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  // Deliberately narrow: blocks framing, <base> hijacking, plugins and off-site form posts without restricting
  // scripts, styles, fonts or the Google Maps embed. Tighten script-src later with nonces if needed.
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'",
  },
];

/** The old halcer.com site's pages (from its sitemap) → their pages on this site. */
const OLD_SITE_PAGES: [string, string][] = [
  ["/index.html", "/"],
  ["/about.html", "/about"],
  ["/services.html", "/services"],
  ["/insights.html", "/insights"],
  ["/careers.html", "/careers"],
  ["/contact.html", "/contact"],
  ["/privacy.html", "/privacy"],
  ["/terms.html", "/terms"],
  ["/cookies.html", "/cookies"],
  // the old site's articles (insight-logra.html, insight-genai-talent.html ...) have no direct match here
  ["/insight-:slug.html", "/insights"],
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // workers.dev serves plain http:// too and its zone settings can't be changed, so redirect here. Cloudflare
  // sets X-Forwarded-Proto to the scheme the visitor used. On a custom domain, also turn on "Always Use HTTPS".
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [
          { type: "header", key: "x-forwarded-proto", value: "http" },
          { type: "host", value: "(?<host>.+)" },
        ],
        destination: "https://:host/:path*",
        permanent: true,
      },
      // www.halcer.com → halcer.com (one address for search engines and share links)
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.halcer.com" }],
        destination: "https://halcer.com/:path*",
        permanent: true,
      },
      // Pages of the old halcer.com site (…/about.html etc.), so existing links and search results still land
      ...OLD_SITE_PAGES.map(([source, destination]) => ({ source, destination, permanent: true })),
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: SECURITY_HEADERS },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;

// Gives `next dev` access to Cloudflare bindings locally (no effect on production builds).
initOpenNextCloudflareForDev();
