/** About page content. Images are placeholders taken from the existing Halcer assets. */
const IMG = "/assets/images";

export const ABOUT_HERO_VIDEO = "/assets/video/about-laptop-loop.mp4";
export const ABOUT_HERO_POSTER = `${IMG}/about/hero-poster.jpg`;

export const ABOUT_HERO_IMAGE = `${IMG}/about/hero-photo.jpg`;

export interface SpaceSlide {
  title: string;
  text: string;
  note: string;
  image: string;
}

export const SPACE_EYEBROW = "What we stand for";
export const SPACE_HEADING = "Four commitments we do not trade away.";
export const SPACE_INTRO =
  "These principles decide what we build, how we staff it, and when we tell a client the honest answer instead of the easy one.";

export const SPACE_SLIDES: SpaceSlide[] = [
  {
    title: "Production is the only proof",
    text: "A model in a notebook is a hypothesis. We measure ourselves on systems that stay up, stay accurate, and stay affordable under real load.",
    note: "Measured on uptime, accuracy, unit cost",
    image: `${IMG}/about/commit-1.jpg?v=nogrid`,
  },
  {
    title: "AI governance from day one",
    text: "Policy, evaluation, and audit trails are designed in with the architecture—never retrofitted after an incident forces the conversation.",
    note: "Policy, evals, and audit trails by design",
    image: `${IMG}/about/commit-2.jpg?v=nogrid`,
  },
  {
    title: "Own the whole AI stack",
    text: "Data foundations, platform, application, and enablement sit with one accountable team—so nothing gets lost in the hand-off between vendors.",
    note: "One accountable team, end to end",
    image: `${IMG}/about/commit-3.jpg?v=nogrid`,
  },
  {
    title: "Leave teams stronger",
    text: "Every engagement ends with your engineers able to extend, debug, and operate what we built together. Dependency is not a business model.",
    note: "Enablement written into every statement of work",
    image: `${IMG}/about/commit-4.jpg?v=nogrid`,
  },
];

export const IDEA_TEXT =
  "Halcer was built on the belief that AI delivers true value only when it works beyond the proof of concept. We engineer, deploy, and manage production-ready systems across software, cloud, data, and security, turning innovation into reliable business outcomes.";

/** Words that stay highlighted at all times (compared lower-case, without punctuation: "production-ready" → "productionready"). */
export const IDEA_KEYWORDS = ["ai", "engineer", "deploy", "manage", "productionready", "software", "cloud", "data", "security"];

export interface AboutValue {
  label: string;
  image: string;
}

export const VALUES: AboutValue[] = [
  { label: "Engineering rigour", image: `${IMG}/industries/software.jpg` },
  { label: "Production first", image: `${IMG}/industries/industrial.jpg` },
  { label: "Clear ownership", image: `${IMG}/industries/banking.jpg` },
  { label: "Lasting partnership", image: `${IMG}/industries/lifesciences.jpg` },
];

export const APPROACH_IMAGE = `${IMG}/who/who-photo.jpg`;

export const INDUSTRIES_EYEBROW = "Where we work";
export const INDUSTRIES_HEADING = "AI built for how your industry actually runs.";
export const INDUSTRIES_INTRO =
  "From regulated finance to heavy industry, we embed with the teams who own the workflow and ship AI that holds up under real-world scrutiny.";

export interface IndustryCard {
  title: string;
  text: string;
  image: string;
}

export const INDUSTRY_CARDS: IndustryCard[] = [
  {
    title: "Banking & Financial Services",
    text: "AI platforms built for strict controls: identity, data lineage, resilience and audit evidence for reviewers, across onboarding, KYC, compliance and operations.",
    image: `${IMG}/about/industry-1.jpg`,
  },
  {
    title: "Insurance",
    text: "GenAI and automation for insurers: faster claims and underwriting workflows, stronger risk management and smoother customer experiences.",
    image: `${IMG}/about/industry-2.jpg`,
  },
  {
    title: "Industrial",
    text: "AI and software for plant, fleet and supply-chain systems that have to keep running while they are modernised.",
    image: `${IMG}/about/industry-3.jpg`,
  },
  {
    title: "Software & Hi-Tech",
    text: "Engineering support for product companies scaling teams, platforms and AI features at the same time.",
    image: `${IMG}/about/industry-4.jpg`,
  },
];
