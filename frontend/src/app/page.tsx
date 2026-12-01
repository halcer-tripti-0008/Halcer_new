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
