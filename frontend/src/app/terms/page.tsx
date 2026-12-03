import type { Metadata } from "next";
import { withSeo } from "@/lib/seo";
import { LegalPage } from "@/components/LegalPage";
import { TERMS } from "@/data/terms";

export const metadata: Metadata = withSeo("/terms", {
  title: "Terms of use — Halcer",
  description: TERMS.summary,
});

/** Terms of use: opened from the footer's Legal column. */
export default function TermsPage() {
  return <LegalPage doc={TERMS} />;
}
