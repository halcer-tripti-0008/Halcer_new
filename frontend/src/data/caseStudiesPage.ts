/** Copy and images for the /case-studies page. The case studies themselves come from the content API
 *  (or src/data/projects.ts), with their pictures. */

export const CS_HERO = {
  title: ["Case", "Studies"],
  video: "/assets/video/case-studies-hero.mp4",
  poster: "/assets/images/projects/case-studies-hero-poster.jpg", // first frame, shown while the video loads
  meta: "Selected work",
  aside: {
    title: "Evidence, not demos.",
    text: "How we make AI systems measurable, reliable and ready for production.",
  },
};

export const CS_LIST_HEAD = { eyebrow: "Case studies", title: "Selected projects" };

export const CS_STATEMENT = {
  eyebrow: "What we believe",
  text: "We build AI systems that are measured, monitored and improved, so nothing reaches production without evidence.",
  image: "/assets/images/services-ai-brain.jpg",
  overlay: {
    eyebrow: "What we deliver",
    title: "Quality you can measure, systems you can trust.",
    columns: [
      { title: "Evaluation", text: "Prompt and response datasets, scoring rules and failure categories." },
      { title: "Monitoring", text: "Quality signals and trace review that catch problems early." },
      { title: "Improvement", text: "Structured feedback that turns recurring failures into fixes." },
    ],
  },
};

export const CS_VOICE = { eyebrow: "Client voice", image: "/assets/images/projects/client-voice.jpg" };

export const CS_FAQ = {
  eyebrow: "FAQ",
  title: "Questions, answered.",
  text: "What teams usually ask before we start working together.",
  image: "/assets/images/projects/faq.svg",
};

export const CS_CTA = {
  eyebrow: "Start a project",
  title: ["Let's build AI", "that earns trust."],
  cta: "Get in touch",
  wordmark: "HALCER",
};
