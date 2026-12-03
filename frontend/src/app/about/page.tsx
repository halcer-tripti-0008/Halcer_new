import type { Metadata } from "next";
import { withSeo } from "@/lib/seo";
import { AboutApproach, AboutGallery, AboutHero, AboutIdea, AboutSpace, AboutValues } from "@/components/About";
import { Cursor } from "@/components/Cursor";
import { Footer } from "@/components/Footer";
import { PageEffects } from "@/components/PageEffects";
import { SiteHeader } from "@/components/SiteHeader";
import "./about.css";

export const metadata: Metadata = withSeo("/about", {
  title: "About Halcer | AI & GenAI Consulting and Engineering Firm",
  description:
    "Halcer is an AI and GenAI consulting and engineering firm. We help organisations design AI strategy, ship production GenAI and equip teams to run it after go-live.",
});

export default function AboutPage() {
  return (
    <>
      <SiteHeader active="About" />
      <main className="about" data-nav-image>
        <AboutHero />
        <AboutSpace />
        <AboutIdea />
        <AboutValues />
        <AboutApproach />
        <AboutGallery />
      </main>
      <Footer />
      <Cursor />
      <PageEffects />
    </>
  );
}
