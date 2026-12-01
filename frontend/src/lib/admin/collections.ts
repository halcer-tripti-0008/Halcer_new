/**
 * What the admin panel can edit. Each collection lists its form fields; the list and editor screens are built
 * from these definitions, so adding a field here (and in the backend schema) is all a new field needs.
 */
import { PRACTICES } from "@/data/careers";
import { logoSrc } from "@/data/clients";

export type CollectionKey = "case-studies" | "articles" | "roles" | "domains" | "clients";

export interface Option {
  value: string;
  label: string;
}

export interface Field {
  name: string;
  label: string;
  type: "text" | "textarea" | "number" | "select" | "lines" | "group" | "list" | "image";
  help?: string;
  placeholder?: string;
  required?: boolean;
  /** Short fields sit two to a row; wide fields take the full row. */
  wide?: boolean;
  /** select: fixed options, or "domains" for the job domains in the database */
  options?: Option[] | "domains";
  step?: number;
  /** group / list: the fields inside */
  fields?: Field[];
  /** list: what one entry is called ("Section") */
  itemLabel?: string;
  /** group: can be switched off entirely (saved as null) */
  optional?: boolean;
  /** lines: save an empty box as null rather than [] */
  nullIfEmpty?: boolean;
  /** Top-level fields only: the editor groups fields under this heading, in order. */
  section?: string;
  /** image: only allow uploading (no URL tab) */
  uploadOnly?: boolean;
  /** image: a client logo (stored as a file name or upload path; previewed in one colour, like the site) */
  logo?: boolean;
  /** image: after an upload, set this sibling field to the image's width ÷ height */
  sizeField?: string;
}

export type IconName = "case-studies" | "articles" | "roles" | "domains" | "clients";

export interface Collection {
  key: CollectionKey;
  icon: IconName;
  label: string;
  singular: string;
  description: string;
  /** field that shows or hides an item on the site */
  visibleField: "is_published" | "is_open";
  visibleLabels: [shown: string, hidden: string];
  titleField: string;
  subtitle: (item: Record<string, unknown>) => string;
  thumbnail?: (item: Record<string, unknown>) => string | null;
  publicUrl: (slug: string) => string;
  fields: Field[];
  /** values for a new item */
  defaults: Record<string, unknown>;
}

const PRACTICE_OPTIONS: Option[] = PRACTICES.map((p) => ({ value: p.id, label: p.label }));
const ICON_OPTIONS: Option[] = ["monitor", "layers", "cloud", "bolt", "doc", "shield", "sliders", "server"].map((v) => ({
  value: v,
  label: v[0].toUpperCase() + v.slice(1),
}));

const str = (v: unknown) => (typeof v === "string" ? v : "");

export const COLLECTIONS: Collection[] = [
  {
    key: "case-studies",
    icon: "case-studies",
    label: "Case studies",
    singular: "case study",
    description: "The “Our Case Studies” tiles on the home page and each case study page.",
    visibleField: "is_published",
    visibleLabels: ["Published", "Hidden"],
    titleField: "title",
    subtitle: (c) => [str(c.tag), `Case ${c.n ?? "—"}`].filter(Boolean).join(" · "),
    publicUrl: (slug) => `/projects/${slug}`,
    defaults: { n: 1, title: "", tag: "", summary: "", sections: [], flow: null, result: { heading: "Result", text: "" } },
    fields: [
      { name: "title", label: "Title", type: "text", required: true, wide: true, section: "Home page tile" },
      { name: "tag", label: "Tag", type: "text", placeholder: "LLM evaluation", help: "Short label on the tile." },
      { name: "n", label: "Case number", type: "number", step: 1, required: true, help: "Shown as “Case 01” on the page." },
      { name: "summary", label: "Summary", type: "textarea", wide: true, help: "One or two sentences on the home page tile." },
      {
        name: "sections",
        label: "Sections",
        type: "list",
        itemLabel: "Section",
        wide: true,
        section: "Case study page",
        fields: [
          { name: "heading", label: "Heading", type: "text", required: true, wide: true, placeholder: "Problem" },
          { name: "text", label: "Paragraphs", type: "lines", wide: true, nullIfEmpty: true, help: "One paragraph per line." },
          { name: "list", label: "Bullet points", type: "lines", wide: true, nullIfEmpty: true, help: "One point per line." },
          { name: "after", label: "Paragraphs after the bullets", type: "lines", wide: true, nullIfEmpty: true, help: "One paragraph per line." },
        ],
      },
      {
        name: "flow",
        label: "Step-by-step flow",
        type: "group",
        optional: true,
        wide: true,
        help: "Shown as a numbered diagram.",
        fields: [
          { name: "heading", label: "Heading", type: "text", required: true, wide: true },
          { name: "intro", label: "Introduction", type: "textarea", wide: true },
          { name: "steps", label: "Steps", type: "lines", wide: true, help: "One step per line." },
        ],
      },
      {
        name: "result",
        label: "Result",
        type: "group",
        wide: true,
        fields: [
          { name: "heading", label: "Heading", type: "text", required: true, placeholder: "Result" },
          { name: "text", label: "Text", type: "textarea", required: true, wide: true },
        ],
      },
    ],
  },
  {
    key: "articles",
    icon: "articles",
    label: "Articles",
    singular: "article",
    description: "The Insights page and each article. The first article is the featured story.",
    visibleField: "is_published",
    visibleLabels: ["Published", "Hidden"],
    titleField: "title",
    subtitle: (a) => [...new Set([str(a.kind), str(a.topic), str(a.date)].filter(Boolean))].join(" · "),
    thumbnail: (a) => str(a.image) || null,
    publicUrl: (slug) => `/insights/${slug}`,
    defaults: { title: "", summary: "", kind: "Industry brief", topic: "", date: "", read: "", image: "", intro: [], sections: [], closing: "" },
    fields: [
      { name: "title", label: "Title", type: "text", required: true, wide: true, section: "Article card" },
      { name: "summary", label: "Summary", type: "textarea", wide: true, help: "Shown on the article card." },
      { name: "kind", label: "Kind", type: "text", placeholder: "Industry brief" },
      { name: "topic", label: "Topic", type: "text", placeholder: "AI & GenAI" },
      { name: "date", label: "Date", type: "text", placeholder: "14 July 2026" },
      { name: "read", label: "Reading time", type: "text", placeholder: "8 min" },
      { name: "image", label: "Image", type: "image", wide: true, placeholder: "/assets/images/insights/brief-1.jpg", help: "Address of an image, e.g. a file in the site's public folder or a full https:// link." },
      { name: "intro", label: "Introduction", type: "lines", wide: true, help: "One paragraph per line.", section: "Article page" },
      {
        name: "sections",
        label: "Sections",
        type: "list",
        itemLabel: "Section",
        wide: true,
        fields: [
          { name: "heading", label: "Heading", type: "text", required: true, wide: true },
          { name: "paragraphs", label: "Paragraphs", type: "lines", wide: true, help: "One paragraph per line." },
        ],
      },
      { name: "closing", label: "Closing line", type: "textarea", wide: true },
    ],
  },
  {
    key: "roles",
    icon: "roles",
    label: "Job openings",
    singular: "job opening",
    description: "Roles on the Careers page and each job page. Closed roles disappear from the site.",
    visibleField: "is_open",
    visibleLabels: ["Open", "Closed"],
    titleField: "title",
    subtitle: (r) => [str(r.location), str(r.type)].filter(Boolean).join(" · "),
    publicUrl: (slug) => `/careers/${slug}`,
    defaults: {
      title: "", domain: "", practice: "ai", tag: "", posted: "", text: "", location: "", type: "", tier: "",
      about: [], responsibilities: [], requirements: [], nice_to_have: [],
    },
    fields: [
      { name: "title", label: "Job title", type: "text", required: true, wide: true, section: "Role card" },
      { name: "domain", label: "Domain", type: "select", options: "domains", required: true },
      { name: "practice", label: "Practice", type: "select", options: PRACTICE_OPTIONS, required: true },
      { name: "location", label: "Location", type: "text", placeholder: "London / Hybrid" },
      { name: "type", label: "Type", type: "text", placeholder: "Full-time" },
      { name: "tier", label: "Level", type: "text", placeholder: "Staff / Principal tier" },
      { name: "tag", label: "Tag", type: "text", placeholder: "AI & GenAI" },
      { name: "posted", label: "Posted", type: "text", placeholder: "Posted 2d ago" },
      { name: "text", label: "Card summary", type: "textarea", wide: true },
      { name: "about", label: "About the role", type: "lines", wide: true, help: "One paragraph per line.", section: "Job page" },
      { name: "responsibilities", label: "Responsibilities", type: "lines", wide: true, help: "One per line." },
      { name: "requirements", label: "Requirements", type: "lines", wide: true, help: "One per line." },
      { name: "nice_to_have", label: "Nice to have", type: "lines", wide: true, help: "One per line." },
    ],
  },
  {
    key: "domains",
    icon: "domains",
    label: "Job domains",
    singular: "job domain",
    description: "The practice domain cards on the Careers page.",
    visibleField: "is_published",
    visibleLabels: ["Published", "Hidden"],
    titleField: "title",
    subtitle: (d) => PRACTICE_OPTIONS.find((p) => p.value === d.practice)?.label ?? "",
    publicUrl: () => "/careers",
    defaults: { title: "", practice: "ai", icon: "layers" },
    fields: [
      { name: "title", label: "Title", type: "text", required: true, wide: true, section: "Domain card" },
      { name: "practice", label: "Practice", type: "select", options: PRACTICE_OPTIONS, required: true },
      { name: "icon", label: "Icon", type: "select", options: ICON_OPTIONS },
    ],
  },
  {
    key: "clients",
    icon: "clients",
    label: "Clients",
    singular: "client",
    description: "The client logos on the home and Services pages.",
    visibleField: "is_published",
    visibleLabels: ["Published", "Hidden"],
    titleField: "name",
    subtitle: (c) => str(c.url).replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""),
    thumbnail: (c) => (str(c.file) ? logoSrc(str(c.file)) : null),
    publicUrl: () => "/#clients",
    defaults: { name: "", url: "", file: "", ratio: 3 },
    fields: [
      { name: "name", label: "Company name", type: "text", required: true, section: "Client logo" },
      { name: "url", label: "Website", type: "text", placeholder: "https://example.com/" },
      {
        name: "file",
        label: "Logo",
        type: "image",
        required: true,
        wide: true,
        uploadOnly: true,
        logo: true,
        sizeField: "ratio",
        help: "SVG or PNG with a transparent background works best. Logos are shown in a single colour, like the others on the site.",
      },
      { name: "ratio", label: "Logo shape", type: "number", step: 0.001, required: true, help: "Width ÷ height. Filled in when you upload a logo; keeps every logo the same visual weight." },
    ],
  },
];

export const getCollection = (key: string) => COLLECTIONS.find((c) => c.key === key);

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 120);
