export interface Testimonial {
  quote: string;
  tone: "grey" | "blue";
  /** Set only when the named person said (or approved) this exact quote. Otherwise the card shows the placeholder. */
  client?: { name: string; role?: string; company: string };
}

// Only entries with a `client` are real, approved testimonials. The others are PLACEHOLDER drafts with unnamed
// clients: replace them with real, approved client testimonials before publishing.
export const TESTIMONIALS: Testimonial[] = [
  {
    tone: "grey",
    quote:
      "Halcer helped us agree exactly what the system needed to decide, and what a wrong answer would cost, before any code was written.",
    client: { name: "Alexzender George", company: "Dentsu" }, // quote given by him
  },
  {
    tone: "blue",
    quote:
      "The prototype ran on our own records and was judged against a test set we wrote together, so we trusted what we were seeing.",
    client: { name: "Petrick", company: "BlueLot" }, // quote given by him
  },
  {
    tone: "grey",
    quote:
      "Guardrails, identity, logging and cost controls were built in from the start. It felt like proper software engineering, not an experiment.",
    client: { name: "Kiran Kumar", company: "Kotak MF" }, // quote given by him
  },
  {
    tone: "blue",
    quote:
      "Regression suites and a staged rollout with a clear rollback path gave our risk team the confidence to sign off.",
    client: { name: "Priyank", company: "Nimap" },
  },
  {
    tone: "blue",
    quote:
      "Long after launch they still watch quality, drift and spend, and the roadmap follows what our users actually do.",
    client: { name: "Pritesh", company: "Saviant" },
  },
];
