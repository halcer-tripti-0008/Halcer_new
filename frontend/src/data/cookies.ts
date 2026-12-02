import type { LegalDoc } from "./legal";

/** Cookie policy shown at /cookies (linked from the footer's Legal column). */
export const COOKIES: LegalDoc = {
  eyebrow: "Legal",
  title: "Cookie policy",
  summary: "What cookies are, which ones we use, and how you can manage them.",
  updated: "26 August 2026",
  applies: "Related: Privacy Policy",
  intro:
    "This Cookie Policy describes what cookies are, the types Halcer may use on this website, and the choices available to you. It should be read alongside our Privacy Policy.",
  related: [
    { label: "Terms of use", href: "/terms" },
    { label: "Privacy policy", href: "/privacy" },
  ],
  sections: [
    {
      heading: "1. What are cookies?",
      text: [
        "Cookies are small text files stored on your device when you visit a website. They help sites remember preferences, understand how pages are used, and keep certain features working. Similar technologies include local storage, pixels, and tags that collect comparable information.",
      ],
    },
    {
      heading: "2. How Halcer uses cookies",
      text: ["We use cookies and similar technologies to:"],
      list: [
        "ensure the Site functions reliably (for example, remembering basic interface settings);",
        "understand which pages are visited and how visitors navigate the Site so we can improve content and performance;",
        "support security and prevent abuse where applicable;",
        "measure the effectiveness of campaigns or outbound links when those tools are enabled.",
      ],
      after: ["We do not use cookies to sell your personal information."],
    },
    {
      heading: "3. Types of cookies we may use",
      groups: [
        {
          title: "Strictly necessary",
          text: [
            "Required for core Site operation, such as load balancing, security, or remembering essential choices. These cookies are typically set in response to actions you take, like navigating pages or submitting contact requests via linked email tools.",
          ],
        },
        {
          title: "Performance and analytics",
          text: [
            "Help us understand traffic volumes, popular pages, device types, and approximate geography. This information is usually aggregated. Where a third-party analytics provider is used, that provider may process data under its own terms and privacy notice.",
          ],
        },
        {
          title: "Functionality",
          text: ["Remember choices that improve your experience, such as language preference indicators shown on the Site."],
        },
        {
          title: "Marketing (if enabled)",
          text: [
            "If we run campaigns that measure clicks from ads or social posts into our Site, related cookies or pixels may record that a visit occurred. We will only use non-essential marketing cookies where appropriate under applicable law and, where required, with your consent.",
          ],
        },
      ],
    },
    {
      heading: "4. First-party and third-party cookies",
      text: [
        "First-party cookies are set by Halcer's Site domain. Third-party cookies may be set by partners that provide analytics, fonts, hosting, or embedded content. We select partners carefully, but their processing is also governed by their own policies.",
        "For example, this Site may load fonts from Google Fonts. Loading external resources can involve a connection to third-party servers that receive technical data such as your IP address.",
      ],
    },
    {
      heading: "5. Cookie duration",
      list: [
        "Session cookies expire when you close your browser.",
        "Persistent cookies remain for a set period or until you delete them, so preferences or analytics continuity can continue across visits.",
      ],
    },
    {
      heading: "6. Your choices",
      text: ["Most browsers let you block or delete cookies through settings. You can usually:"],
      list: [
        "block all cookies or only third-party cookies;",
        "delete existing cookies;",
        "set alerts before cookies are stored.",
      ],
      after: [
        "If you block strictly necessary cookies, parts of the Site may not work as intended. Browser controls differ by product; check your browser's help pages for instructions.",
        "Where we implement a cookie preference tool on the Site in the future, you will be able to adjust non-essential categories there as well.",
      ],
    },
    {
      heading: "7. Do Not Track",
      text: [
        'Some browsers offer a "Do Not Track" signal. There is no consistent industry standard for responding to these signals. We continue to honour the controls described in this policy and our Privacy Policy.',
      ],
    },
    {
      heading: "8. Updates",
      text: [
        'We may update this Cookie Policy when our Site, tools, or legal requirements change. The "Last updated" date shows the latest revision.',
      ],
    },
    {
      heading: "9. Contact",
      text: ["Questions about cookies or privacy: hello@halcer.com", "Halcer · Indore, India"],
    },
  ],
};
