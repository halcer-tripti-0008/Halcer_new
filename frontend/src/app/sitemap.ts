import type { MetadataRoute } from "next";
import { SERVICE_PAGES } from "@/data/service-pages";
import { getArticles, getCaseStudies, getRoles } from "@/lib/content";
import { SITE_URL } from "@/lib/seo";

/** /sitemap.xml: every public page, including the articles, case studies and roles currently published. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, caseStudies, roles] = await Promise.all([getArticles(), getCaseStudies(), getRoles()]);
  const paths = [
    "/",
    "/about",
    "/services",
    "/case-studies",
    "/insights",
    "/careers",
    "/contact",
    "/privacy",
    "/terms",
    "/cookies",
    ...SERVICE_PAGES.map((p) => `/services/${p.slug}`),
    ...caseStudies.map((c) => `/projects/${c.slug}`),
    ...articles.map((a) => `/insights/${a.slug}`),
    ...roles.map((r) => `/careers/${r.slug}`),
  ];
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }));
}
