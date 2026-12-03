/** Services page content (copy from the live Halcer services page). */
export const SERVICES_HERO = {
  title: "Architecture, engineering, and delivery composed as",
  accent: "one practice.",
  lede: "AI and GenAI engineering services for organisations taking AI from pilot to production, across software, cloud, data and delivery. Nothing adjacent. Nothing generic.",
  cta: "Speak with a specialist",
};

const IMG = "/assets/images";

export type ServiceTone = "white" | "grey" | "black" | "blue";

export interface Service {
  id: string;
  tab: string;
  title: string;
  text: string;
  bullets: string[];
  image: string;
  /** CSS object-position for the picture (optional). */
  focus?: string;
  /** Show the whole picture (not cropped) on a blurred copy of itself. For tall or square pictures. */
  contain?: boolean;
  tone: ServiceTone;
}

export const SERVICES: Service[] = [
  {
    id: "ai-genai-engineering",
    tab: "AI & GenAI engineering",
    title: "AI & GenAI engineering",
    text: "LLM applications, AI agents, retrieval (RAG), evaluation, and MLOps — built against production outcomes, not a demo that expires.",
    bullets: ["LLM applications", "AI agents", "Retrieval & RAG", "Evaluation", "MLOps"],
    image: `${IMG}/services-ai-brain.jpg`,
    focus: "50% 50%",
    tone: "white",
  },
  {
    id: "software-platforms",
    tab: "Software & platforms",
    title: "Software & platforms",
    text: "Product engineering, software architecture, quality engineering, DevOps, and SRE for systems that have to run under load.",
    bullets: ["Product engineering", "Architecture", "Quality", "DevOps & SRE"],
    image: `${IMG}/services-software.jpg`,
    contain: true,
    focus: "50% 40%",
    tone: "grey",
  },
  {
    id: "cloud-data-security",
    tab: "Cloud, data & security",
    title: "Cloud, data & security",
    text: "Cloud architecture, data platforms, identity, and cybersecurity — the foundations AI programmes run on.",
    bullets: ["Cloud architecture", "Data platforms", "Identity", "Cybersecurity"],
    image: `${IMG}/services-cloud.jpg`,
    focus: "50% 55%",
    tone: "black",
  },
  {
    id: "digital-delivery",
    tab: "Digital delivery",
    title: "Digital delivery",
    text: "Project teams that modernise products, platforms, and data estates — or stand up the first production GenAI workflow.",
    bullets: ["Modernisation", "Delivery pods", "Data estates", "GenAI workflows"],
    image: `${IMG}/services-delivery.jpg`,
    focus: "50% 40%",
    tone: "blue",
  },
];

export const SERVICES_FOOT = {
  talk: { label: "Bring us the hard part.", title: "Get in touch", href: "/contact" },
  team: { label: "Join our team", title: "Careers", href: "/careers", image: `${IMG}/who/who-photo.jpg` },
};

export const DOMAINS_HEAD = {
  eyebrow: "Where we go deep",
  title: "Domains we",
  accent: "inhabit.",
  text: "AI, GenAI, and the engineering disciplines inside them: software, cloud, security and data. Nowhere else.",
};

export const DOMAINS = [
  { n: "01", title: "Software engineering", tags: ["Product", "Full-stack", "Mobile", "Quality", "Architecture"] },
  { n: "02", title: "Cloud & platforms", tags: ["Cloud architecture", "DevOps", "SRE", "Platform", "FinOps"] },
  { n: "03", title: "Cybersecurity", tags: ["AppSec", "Cloud security", "Identity", "SOC"] },
  { n: "04", title: "Data & analytics", tags: ["Data engineering", "Analytics engineering", "ML platforms", "BI"] },
  { n: "05", title: "AI & GenAI", tags: ["LLM applications", "RAG", "Evaluation", "MLOps"] },
  { n: "06", title: "High-tech product", tags: ["SaaS", "Enterprise technology", "Programme delivery"] },
];
