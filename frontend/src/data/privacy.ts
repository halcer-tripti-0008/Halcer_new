import type { LegalDoc } from "./legal";

/** Privacy policy shown at /privacy (linked from the footer's Legal column). */
export const PRIVACY: LegalDoc = {
  eyebrow: "Legal",
  title: "Privacy policy",
  summary: "This page explains what personal information we collect, why we use it, and how we keep it safe.",
  updated: "26 August 2026",
  applies: "Halcer · Indore, India",
  intro:
    "Halcer takes your privacy seriously. This policy explains what personal information we collect when you use our website, contact us, apply for roles, or work with our IT services and consulting practice — and what we do with it.",
  sections: [
    {
      heading: "1. Who is responsible",
      text: [
        "Halcer is the organisation responsible for the personal information described in this policy. Contact: hello@halcer.com. For HR-related career applications to join Halcer itself, you may also write to hr@halcer.com.",
      ],
    },
    {
      heading: "2. Whose information we process",
      list: [
        "Website visitors who browse our pages or contact us online.",
        "Engineers and specialists joining programmes, applying for roles, or working on assignment with client organisations.",
        "Client and prospect contacts at companies exploring or using Halcer services.",
        "Job applicants for roles within Halcer.",
      ],
    },
    {
      heading: "3. Information we collect",
      groups: [
        {
          title: "Information you provide",
          list: [
            "Name, email address, phone number, and message content when you contact us.",
            "CV/résumé details, work history, education, skills, preferences, and availability when you apply or register interest in work.",
            "Business contact details and requirements when you enquire as an organisation.",
            "Identity or right-to-work information where required for a programme assignment or compliance.",
          ],
        },
        {
          title: "Information collected automatically",
          list: [
            "Technical data such as IP address, browser type, device type, pages visited, and approximate location derived from IP.",
            "Cookie and similar technology data, as described in our Cookie Policy.",
          ],
        },
        {
          title: "Information from others",
          text: [
            "Where lawful and relevant, we may receive information from referees, professional networks, publicly available sources, background-check providers (where authorised), or client feedback related to an assignment.",
          ],
        },
      ],
    },
    {
      heading: "4. Why we use personal information",
      list: [
        "to respond to enquiries and route messages to the right team;",
        "to assess suitability for roles, contact you about opportunities, and manage programme assignments;",
        "to provide AI, GenAI, and software engineering services to clients;",
        "to improve our website, content, and services;",
        "to meet legal, regulatory, tax, and contractual obligations;",
        "to protect Halcer, our people, engineers, and clients against fraud or misuse;",
        "with your consent where required (for example, certain marketing emails).",
      ],
    },
    {
      heading: "5. Legal bases (where applicable)",
      text: [
        "Depending on the context and applicable law (including India's Digital Personal Data Protection Act, 2023, where it applies), we rely on consent, performance of a contract or steps prior to a contract, legitimate use for delivery and business operations, and compliance with law.",
      ],
    },
    {
      heading: "6. Sharing information",
      text: ["We do not sell personal information. We may share information with:"],
      list: [
        "Client organisations when you are assigned to a programme — limited to what is needed for delivery and assignment management;",
        "Service providers who support email, hosting, analytics, IT, or delivery operations under appropriate confidentiality obligations;",
        "Professional advisers and authorities when required by law or to protect rights and safety;",
        "Successors in the event of a business reorganisation, with safeguards where required.",
      ],
    },
    {
      heading: "7. International transfers",
      text: [
        "Halcer is based in India. If tools or partners process data outside India, we take reasonable steps to ensure appropriate protection consistent with applicable law and the purpose of the processing.",
      ],
    },
    {
      heading: "8. Retention",
      text: [
        "We keep personal information only as long as needed for the purposes above, including career applications, client service history, legal retention requirements, and dispute resolution. Profiles that are inactive for a prolonged period may be archived or deleted according to our internal schedules, unless law requires longer retention.",
      ],
    },
    {
      heading: "9. Security",
      text: [
        "We use administrative, technical, and organisational measures designed to protect personal information against unauthorised access, loss, or misuse. No method of transmission or storage is completely secure; please use care when sending sensitive details by email.",
      ],
    },
    {
      heading: "10. Your choices and rights",
      text: [
        "Subject to applicable law, you may request access, correction, updating, or deletion of your personal information, or withdraw consent where processing is consent-based. To make a request, email hello@halcer.com with enough detail for us to locate your records. We may need to verify your identity before responding.",
      ],
    },
    {
      heading: "11. Children",
      text: [
        "Our Site and services are directed to adults seeking work or engaging AI, GenAI, and software services. We do not knowingly collect personal information from children.",
      ],
    },
    {
      heading: "12. Changes to this policy",
      text: [
        'We may update this Privacy Policy periodically. The "Last updated" date will reflect the latest version. Material changes may also be highlighted on the Site or by email where appropriate.',
      ],
    },
    {
      heading: "13. Contact",
      text: ["Privacy questions: hello@halcer.com", "Halcer · Indore, India"],
    },
  ],
};
