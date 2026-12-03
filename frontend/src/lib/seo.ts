import type { Metadata } from "next";

/**
 * The site's public address, used for canonical URLs, Open Graph links and the sitemap.
 * Set SITE_URL (e.g. https://www.halcer.com) once the site moves to its own domain; it is read at build time.
 */
export const SITE_URL = (process.env.SITE_URL || "https://halcer-new.tripti-k-8d3.workers.dev").replace(/\/+$/, "");

export const SITE_NAME = "Halcer";
const SHARE_IMAGE = "/assets/images/hero/hero-poster.jpg";

/**
 * Adds a canonical URL and share-card tags (Open Graph, Twitter) to a page's title and description.
 * `path` is the page's own path, e.g. "/about" or `/insights/${slug}`.
 */
export function withSeo(path: string, meta: Metadata): Metadata {
  const title = typeof meta.title === "string" ? meta.title : undefined;
  const description = meta.description ?? undefined;
  return {
    ...meta,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_IN",
      url: path,
      title,
      description,
      images: [{ url: SHARE_IMAGE }],
    },
    twitter: { card: "summary_large_image", title, description, images: [SHARE_IMAGE] },
  };
}
