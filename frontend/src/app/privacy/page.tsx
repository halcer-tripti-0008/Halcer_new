import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { PRIVACY } from "@/data/privacy";

export const metadata: Metadata = {
  title: "Privacy policy — Halcer",
  description: PRIVACY.summary,
};

/** Privacy policy: opened from the footer's Legal column. */
export default function PrivacyPage() {
  return <LegalPage doc={PRIVACY} />;
}
