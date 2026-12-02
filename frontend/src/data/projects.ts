/** Case studies shown in "Our Case Studies" (home), on /case-studies and on /projects/[slug].
 *  Copy supplied by the Halcer team. Each page follows the same sections:
 *  Overview → Challenges → Tailored transformation → Transformative solutions → Ongoing partnership → Technology stack. */

/** A section body: paragraphs, then bullet points, then paragraphs after the bullets (all optional). */
export interface CaseBlock {
  text?: string[];
  list?: string[];
  after?: string[];
}

export interface CaseStudy {
  slug: string;
  n: number;
  title: string;
  tag: string;
  summary: string;
  /** Picture of the project (a website screen works best: the same thin border on every side, no big empty margins).
   *  Shown in a 16:10 frame, scaled to fit, never cropped. */
  image: string;
  /** Frame colour around the picture (the picture's own border colour), e.g. "#0a0a0a". */
  bg: string;
  overview: string[];
  challenges: CaseBlock;
  transformation: CaseBlock;
  solutions: CaseBlock;
  /** optional step-by-step flow (shown as a diagram after the solutions) */
  flow?: { heading: string; intro: string; steps: string[] };
  partnership: string[];
  /** technologies used, shown as tiles under "Technology stack" (none yet: add them in the admin panel) */
  stack: string[];
  /** project facts beside the stack, e.g. { label: "Geolocation", value: "UK" } */
  facts: { label: string; value: string }[];
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "ai-data-quality-pipeline",
    n: 1,
    title: "AI data quality validation pipeline",
    tag: "Data quality",
    summary: "Duplicates, ambiguous labels and inconsistent formatting were hurting model quality. We cleaned the data before it reached evaluation.",
    image: "/assets/images/projects/cases/llm-evaluation.jpg",
    bg: "#0b1320",
    overview: [
      "Large language models are extremely sensitive to poor training and evaluation data.",
      "The objective was to improve dataset quality before it entered model evaluation.",
    ],
    challenges: {
      text: ["Three kinds of problems significantly affected downstream quality:"],
      list: ["duplicate samples", "ambiguous labels", "inconsistent formatting"],
    },
    transformation: {
      text: ["We built validation checklists covering:"],
      list: ["missing fields", "conflicting annotations", "formatting issues", "prompt ambiguity", "response completeness"],
      after: ["We introduced structured review guidelines to improve consistency across evaluators."],
    },
    solutions: {
      list: ["Data validation", "Quality review", "Outlier detection", "Duplicate identification", "Label consistency verification"],
    },
    partnership: ["Reduced noisy evaluation data and increased confidence in benchmark quality."],
    stack: [],
    facts: [],
  },
  {
    slug: "llm-prompt-evaluation",
    n: 2,
    title: "Improving LLM response quality through structured prompt evaluation",
    tag: "LLM evaluation",
    summary: "Small wording changes produced different outputs. We built a repeatable workflow that catches failure cases before deployment.",
    image: "/assets/images/projects/cases/prompt-evaluation.jpg",
    bg: "#2a1409",
    overview: [
      "The LLM produced inconsistent responses across similar prompts. Small wording changes caused different outputs, reducing reliability for production AI systems.",
      "The objective was to create a repeatable evaluation workflow that measures prompt quality and identifies failure cases before deployment.",
    ],
    challenges: {
      text: ["Some prompts produced:"],
      list: ["partially correct answers", "incomplete reasoning", "contradictory outputs", "unstable formatting"],
      after: ["The difficult part wasn't finding bad answers — it was identifying the systematic patterns behind them."],
    },
    transformation: {
      text: ["Instead of manually checking random outputs, we:"],
      list: [
        "grouped prompts into categories",
        "evaluated response relevance",
        "measured factual correctness",
        "checked instruction adherence",
        "monitored reasoning traces",
        "documented recurring failure patterns",
      ],
    },
    solutions: {
      list: [
        "Designed prompt evaluation datasets",
        "Categorized prompts by domain and complexity",
        "Reviewed model traces",
        "Identified hallucinations",
        "Validated reasoning consistency",
        "Created structured feedback for prompt improvements",
      ],
    },
    partnership: [
      "The evaluation framework helped identify recurring failure modes and provided structured feedback that improved prompt consistency and overall model reliability.",
    ],
    stack: [],
    facts: [],
  },
  {
    slug: "prompt-engineering-edge-cases",
    n: 3,
    title: "Prompt engineering for edge cases",
    tag: "Robustness",
    summary: "Models did well on standard prompts but failed on unusual inputs. We stress-tested them against the cases real users bring.",
    image: "/assets/images/projects/cases/data-quality.jpg",
    bg: "#040410",
    overview: [
      "Models performed well on standard prompts but failed on uncommon user inputs.",
      "The objective was to stress-test model robustness.",
    ],
    challenges: {
      text: ["The failures came from inputs such as:"],
      list: ["ambiguous questions", "incomplete instructions", "conflicting requests", "multi-step reasoning", "long context windows"],
    },
    transformation: {
      text: ["We created evaluation prompts covering:"],
      list: ["chain-of-thought style reasoning", "contextual ambiguity", "instruction conflicts", "factual verification", "multi-hop reasoning"],
    },
    solutions: {
      text: ["We documented where the model failed and recommended prompt refinements."],
    },
    partnership: ["Improved model robustness across diverse real-world user interactions."],
    stack: [],
    facts: [],
  },
  {
    slug: "trace-review-failure-analysis",
    n: 4,
    title: "Trace review & failure analysis",
    tag: "Failure analysis",
    summary: "Wrong answers often looked reasonable. We reviewed execution traces to find exactly where the reasoning went off course.",
    image: "/assets/images/projects/cases/trace-review.jpg",
    bg: "#151881",
    overview: [
      "Incorrect outputs often appeared reasonable on the surface.",
      "The objective was to review execution traces to identify where reasoning diverged.",
    ],
    challenges: {
      text: ["The real issue lay in the reasoning process rather than the final answer, so checking the final answer alone was not enough."],
    },
    transformation: {
      text: ["For each trace, we:"],
      list: [
        "reviewed intermediate reasoning",
        "checked tool usage",
        "verified retrieved context",
        "identified hallucinations",
        "flagged unsupported assumptions",
      ],
    },
    solutions: {
      text: ["Instead of merely marking an answer as incorrect, we traced how it happened, step by step."],
    },
    flow: {
      heading: "Example",
      intro: "What we observed in one trace:",
      steps: ["Question", "Retrieved irrelevant context", "Model assumed missing facts", "Hallucinated response", "Incorrect final answer"],
    },
    partnership: ["Provided actionable feedback to improve retrieval, prompting, and evaluation workflows."],
    stack: [],
    facts: [],
  },
  {
    slug: "quality-monitoring-framework",
    n: 5,
    title: "Quality monitoring framework",
    tag: "Review standards",
    summary: "Manual reviews drifted as volume grew. We standardised the criteria so every reviewer scores the same way.",
    image: "/assets/images/projects/cases/quality-monitoring.jpg",
    bg: "#ffffff",
    overview: [
      "Manual quality reviews became inconsistent as evaluation volume increased.",
      "The goal was to standardize review criteria.",
    ],
    challenges: {
      text: ["As volume grew, results depended on who did the review, which made scores hard to compare."],
    },
    transformation: {
      text: ["We developed review guidelines based on:"],
      list: ["correctness", "completeness", "instruction following", "reasoning quality", "safety", "consistency"],
    },
    solutions: {
      text: ["We created repeatable scoring methodologies that different reviewers could apply consistently."],
    },
    partnership: ["Improved evaluation consistency and reduced reviewer subjectivity."],
    stack: [],
    facts: [],
  },
  {
    slug: "ai-reliability-structured-testing",
    n: 6,
    title: "Improving AI reliability through structured testing",
    tag: "Reliability testing",
    summary: "95% on benchmarks can still fail unpredictably in production. We designed tests that uncover the hidden weaknesses.",
    image: "/assets/images/projects/cases/reliability-testing.jpg",
    bg: "#2f2f6b",
    overview: [
      "An LLM that achieves 95% accuracy on benchmarks can still fail unpredictably in production.",
      "The objective was to design testing strategies that uncover hidden weaknesses.",
    ],
    challenges: {
      text: ["Failures fell into categories such as:"],
      list: ["hallucination", "instruction-following errors", "reasoning breakdowns", "formatting inconsistencies", "retrieval failures"],
    },
    transformation: {
      text: ["We tested across scenarios including:"],
      list: [
        "adversarial prompts",
        "long-context reasoning",
        "contradictory instructions",
        "factual questions",
        "conversational follow-ups",
        "multilingual inputs",
        "edge cases",
      ],
    },
    solutions: {
      text: ["We grouped every failure into one of these categories, so recurring weaknesses became visible and could be fixed category by category."],
    },
    partnership: ["Produced actionable reports that enabled iterative improvements to prompts and evaluation methodologies."],
    stack: [],
    facts: [],
  },
];

export const getCaseStudy = (slug: string) => CASE_STUDIES.find((c) => c.slug === slug);
