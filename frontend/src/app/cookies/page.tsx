import type { Metadata } from "next";
import { withSeo } from "@/lib/seo";
import { LegalPage } from "@/components/LegalPage";
import { COOKIES } from "@/data/cookies";

export const metadata: Metadata = withSeo("/cookies", {
  title: "Cookie policy — Halcer",
  description: COOKIES.summary,
});

/** Cookie policy: opened from the footer's Legal column. */
export default function CookiesPage() {
  return <LegalPage doc={COOKIES} />;
}
