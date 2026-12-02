import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { COOKIES } from "@/data/cookies";

export const metadata: Metadata = {
  title: "Cookie policy — Halcer",
  description: COOKIES.summary,
};

/** Cookie policy: opened from the footer's Legal column. */
export default function CookiesPage() {
  return <LegalPage doc={COOKIES} />;
}
