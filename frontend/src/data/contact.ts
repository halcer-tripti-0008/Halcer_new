/**
 * PLACEHOLDER contact details: random numbers and addresses for now (555-01xx numbers are reserved
 * for fiction). Replace with Halcer's real details before publishing.
 */
export const CONTACT_PHONE = { label: "+1 (555) 013-2047", href: "tel:+15550132047" };
export const CONTACT_EMAIL = "hello@halcer.com";
export const CONTACT_ADDRESS = "Atulya IT Park, 618, Bhawarkua Main Rd, Indrapuri Colony, Indore, Madhya Pradesh 452001";

/** Embedded map (no API key needed): pinned on Atulya IT Park using Google's own listing for the building. */
const MAP_QUERY =
  "Atulya IT Park, 618, Bhawarkua Main Rd, next to Crystal IT Park, Khandwa Naka, Indrapuri Colony, Indore, Madhya Pradesh 452001";
export const MAP_SRC = `https://maps.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&z=17&output=embed`;

/** The details the admin panel can edit (Contact details). These are the built-in values used until the team saves its own. */
/** Footer "Visit us on" links. An empty address hides that icon. */
export interface SocialLinks {
  discord: string;
  instagram: string;
  facebook: string;
  x: string;
  linkedin: string;
}

/** Used until the team saves social links in the admin panel. */
export const SOCIAL_DEFAULTS: SocialLinks = {
  discord: "",
  instagram: "",
  facebook: "",
  x: "",
  linkedin: "https://www.linkedin.com/company/halcer/",
};

export interface ContactInfo {
  phone: string;
  email: string;
  address: string;
  /** What the map pins; empty means use the address. */
  map_query: string;
  /** Undefined/null until the team saves links: the footer then shows all icons without links. */
  socials?: SocialLinks | null;
}

export const CONTACT_DEFAULTS: ContactInfo = {
  phone: CONTACT_PHONE.label,
  email: CONTACT_EMAIL,
  address: CONTACT_ADDRESS,
  map_query: MAP_QUERY,
};

/** `tel:` link for a phone number written any way (spaces, brackets, dashes). */
export const phoneHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

export const mapSrc = (info: ContactInfo) =>
  `https://maps.google.com/maps?q=${encodeURIComponent(info.map_query || info.address)}&z=17&output=embed`;

export const INTERESTS = [
  "AI strategy",
  "GenAI engineering",
  "Cloud & data",
  "Software & platforms",
  "Digital delivery",
  "Something else",
];

export const COUNTRY_CODES = [
  { flag: "🇮🇳", code: "+91" },
  { flag: "🇺🇸", code: "+1" },
  { flag: "🇬🇧", code: "+44" },
  { flag: "🇦🇪", code: "+971" },
  { flag: "🇸🇬", code: "+65" },
  { flag: "🇦🇺", code: "+61" },
  { flag: "🇩🇪", code: "+49" },
];

/** PLACEHOLDER answers: replace with Halcer's real ones. */
export const FAQ_LEAD = {
  title: "Not sure where to start?",
  text: "Most conversations begin with where your product or programme is today. These are the questions we hear first.",
};

export const FAQS = [
  {
    q: "What kind of projects does Halcer take on?",
    a: "We design AI strategy, ship production GenAI and build the platforms underneath it, from a first workshop to the last release.",
  },
  {
    q: "How soon will we hear back after sending a message?",
    a: "A member of the team replies within two working days, usually sooner.",
  },
  {
    q: "Do you work with teams outside your own time zone?",
    a: "Yes. We have teams in the US and India and plan overlap hours with yours at the start of every engagement.",
  },
  {
    q: "Can Halcer join a programme that is already running?",
    a: "Yes. We often embed engineers alongside existing teams to unblock delivery or take a stalled workstream to production.",
  },
];
