import { Clients } from "@/components/Clients";
import { Cursor } from "@/components/Cursor";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { Industries } from "@/components/Industries";
import { PageEffects } from "@/components/PageEffects";
import { Testimonials } from "@/components/Testimonials";
import { Who } from "@/components/Who";
import { WhyHalcer } from "@/components/WhyHalcer";
import { Work } from "@/components/Work";
import { getCaseStudies, getClients } from "@/lib/content";
import { withSeo } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = withSeo("/", {
  title: "Halcer | AI & GenAI Engineering, Software, Cloud and Data Services",
  description:
    "Halcer designs, builds and runs enterprise AI and GenAI systems: LLM applications, AI agents, RAG, cloud, data and security. Talk to a specialist.",
});

export default async function HomePage() {
  const [clients, caseStudies] = await Promise.all([getClients(), getCaseStudies()]);
  return (
    <>
      <main>
        <Hero />
        <Who />
        <Clients clients={clients} />
        <Work caseStudies={caseStudies} />
        <Testimonials />
        <WhyHalcer />
        <Industries />
      </main>
      <Footer showCta />
      <Cursor />
      <PageEffects />
    </>
  );
}
