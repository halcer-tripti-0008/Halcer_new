/** Case studies shown in "Our Projects" (home) and on /projects/[slug]. Copy supplied by the Halcer team. */
const IMG = "/assets/images/projects";

export interface CaseSection {
  heading: string;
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
  image: string;
  imageAlt: string;
  sections: CaseSection[];
  /** optional step-by-step flow (shown as a diagram) */
  flow?: { heading: string; intro: string; steps: string[] };
  result: { heading: string; text: string };
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "llm-prompt-evaluation",
    n: 1,
    title: "Improving LLM response quality through structured prompt evaluation",
    tag: "LLM evaluation",
    summary: "Small wording changes produced different outputs. We built a repeatable workflow that catches failure cases before deployment.",
    image: `${IMG}/case-1.svg`,
    imageAlt: "Similar prompts scored for relevance, factual accuracy, instruction adherence and reasoning",
    sections: [
      {
        heading: "Problem",
        text: [
          "The LLM produced inconsistent responses across similar prompts. Small wording changes caused different outputs, reducing reliability for production AI systems.",
        ],
      },
      {
        heading: "Objective",
        text: ["Create a repeatable evaluation workflow that measures prompt quality and identifies failure cases before deployment."],
      },
      {
        heading: "Our contribution",
        list: [
          "Designed prompt evaluation datasets",
          "Categorized prompts by domain and complexity",
          "Reviewed model traces",
          "Identified hallucinations",
          "Validated reasoning consistency",
          "Created structured feedback for prompt improvements",
        ],
      },
      {
        heading: "Technical approach",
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
      {
        heading: "Challenges",
        text: ["Some prompts produced:"],
        list: ["partially correct answers", "incomplete reasoning", "contradictory outputs", "unstable formatting"],
        after: ["The difficult part wasn't finding bad answers — it was identifying the systematic patterns behind them."],
      },
    ],
    result: {
      heading: "Result",
      text: "The evaluation framework helped identify recurring failure modes and provided structured feedback that improved prompt consistency and overall model reliability.",
    },
  },
  {
    slug: "ai-data-quality-pipeline",
    n: 2,
    title: "AI data quality validation pipeline",
    tag: "Data quality",
    summary: "Duplicates, ambiguous labels and inconsistent formatting were hurting model quality. We cleaned the data before it reached evaluation.",
    image: `${IMG}/case-2.svg`,
    imageAlt: "Raw samples with duplicates and conflicts pass validation checks into a clean dataset",
    sections: [
      {
        heading: "Problem",
        text: [
          "Large language models are extremely sensitive to poor training and evaluation data.",
          "Duplicate samples, ambiguous labels, and inconsistent formatting significantly affected downstream quality.",
        ],
      },
      { heading: "Objective", text: ["Improve dataset quality before it entered model evaluation."] },
      {
        heading: "Our role",
        list: ["Data validation", "Quality review", "Outlier detection", "Duplicate identification", "Label consistency verification"],
      },
      {
        heading: "Approach",
        text: ["Built validation checklists covering:"],
        list: ["missing fields", "conflicting annotations", "formatting issues", "prompt ambiguity", "response completeness"],
        after: ["Introduced structured review guidelines to improve consistency across evaluators."],
      },
    ],
    result: { heading: "Result", text: "Reduced noisy evaluation data and increased confidence in benchmark quality." },
  },
  {
    slug: "prompt-engineering-edge-cases",
    n: 3,
    title: "Prompt engineering for edge cases",
    tag: "Robustness",
    summary: "Models did well on standard prompts but failed on unusual inputs. We stress-tested them against the cases real users bring.",
    image: `${IMG}/case-3.svg`,
    imageAlt: "A standard prompt passes while ambiguous, conflicting and multi-step inputs are stress-tested",
    sections: [
      {
        heading: "Problem",
        text: ["Models performed well on standard prompts but failed on uncommon user inputs, for example:"],
        list: ["ambiguous questions", "incomplete instructions", "conflicting requests", "multi-step reasoning", "long context windows"],
      },
      { heading: "Objective", text: ["Stress-test model robustness."] },
      {
        heading: "Solution",
        text: ["Created evaluation prompts covering:"],
        list: ["chain-of-thought style reasoning", "contextual ambiguity", "instruction conflicts", "factual verification", "multi-hop reasoning"],
        after: ["Documented where the model failed and recommended prompt refinements."],
      },
    ],
    result: { heading: "Impact", text: "Improved model robustness across diverse real-world user interactions." },
  },
  {
    slug: "trace-review-failure-analysis",
    n: 4,
    title: "Trace review & failure analysis",
    tag: "Failure analysis",
    summary: "Wrong answers often looked reasonable. We reviewed execution traces to find exactly where the reasoning went off course.",
    image: `${IMG}/case-4.svg`,
    imageAlt: "Reasoning trace from question to incorrect answer, with the point where it diverges marked",
    sections: [
      {
        heading: "Problem",
        text: [
          "Incorrect outputs often appeared reasonable on the surface.",
          "The real issue lay in the reasoning process rather than the final answer.",
        ],
      },
      { heading: "Objective", text: ["Review execution traces to identify where reasoning diverged."] },
      {
        heading: "Process",
        text: ["For each trace, we:"],
        list: [
          "reviewed intermediate reasoning",
          "checked tool usage",
          "verified retrieved context",
          "identified hallucinations",
          "flagged unsupported assumptions",
        ],
      },
    ],
    flow: {
      heading: "Example",
      intro: "Instead of merely marking an answer as incorrect, we traced how it happened:",
      steps: ["Question", "Retrieved irrelevant context", "Model assumed missing facts", "Hallucinated response", "Incorrect final answer"],
    },
    result: { heading: "Result", text: "Provided actionable feedback to improve retrieval, prompting, and evaluation workflows." },
  },
  {
    slug: "quality-monitoring-framework",
    n: 5,
    title: "Quality monitoring framework",
    tag: "Review standards",
    summary: "Manual reviews drifted as volume grew. We standardised the criteria so every reviewer scores the same way.",
    image: `${IMG}/case-5.svg`,
    imageAlt: "A six-criterion quality rubric that different reviewers score consistently",
    sections: [
      { heading: "Problem", text: ["Manual quality reviews became inconsistent as evaluation volume increased."] },
      { heading: "Goal", text: ["Standardize review criteria."] },
      {
        heading: "Solution",
        text: ["Developed review guidelines based on:"],
        list: ["correctness", "completeness", "instruction following", "reasoning quality", "safety", "consistency"],
        after: ["Created repeatable scoring methodologies that different reviewers could apply consistently."],
      },
    ],
    result: { heading: "Outcome", text: "Improved evaluation consistency and reduced reviewer subjectivity." },
  },
  {
    slug: "ai-reliability-structured-testing",
    n: 6,
    title: "Improving AI reliability through structured testing",
    tag: "Reliability testing",
    summary: "95% on benchmarks can still fail unpredictably in production. We designed tests that uncover the hidden weaknesses.",
    image: `${IMG}/case-6.svg`,
    imageAlt: "Scenario test matrix with pass and fail results and a breakdown of failure categories",
    sections: [
      {
        heading: "Problem",
        text: ["An LLM that achieves 95% accuracy on benchmarks can still fail unpredictably in production."],
      },
      { heading: "Objective", text: ["Design testing strategies that uncover hidden weaknesses."] },
      {
        heading: "Approach",
        text: ["Tested across scenarios including:"],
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
      {
        heading: "Failure categories",
        text: ["Grouped failures into categories such as:"],
        list: ["hallucination", "instruction-following errors", "reasoning breakdowns", "formatting inconsistencies", "retrieval failures"],
      },
    ],
    result: {
      heading: "Impact",
      text: "Produced actionable reports that enabled iterative improvements to prompts and evaluation methodologies.",
    },
  },
];

export const getCaseStudy = (slug: string) => CASE_STUDIES.find((c) => c.slug === slug);
