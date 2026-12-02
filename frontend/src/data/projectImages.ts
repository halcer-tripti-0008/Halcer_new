/** Photo shown for each case study, on its home page tile and again at the top of its detail page. Keyed by slug.
 *  `bg` is the colour the image is padded with, so the detail page can extend it around the picture. */
export const CASE_STUDY_IMAGES: Record<string, { src: string; bg: string }> = {
  "llm-prompt-evaluation": { src: "/assets/images/projects/prompt-evaluation.jpg", bg: "#2a140a" },
  "ai-data-quality-pipeline": { src: "/assets/images/projects/llm-evaluation.jpg", bg: "#0b1220" },
  "prompt-engineering-edge-cases": { src: "/assets/images/projects/data-quality.jpg", bg: "#03040f" },
  "trace-review-failure-analysis": { src: "/assets/images/projects/trace-review.jpg", bg: "#141880" },
  "quality-monitoring-framework": { src: "/assets/images/projects/quality-monitoring.jpg", bg: "#ffffff" },
  "ai-reliability-structured-testing": { src: "/assets/images/projects/reliability-testing.jpg", bg: "#2e2f6b" },
};
