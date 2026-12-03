"use client";

import Link from "next/link";
import { FOOTER_COLUMNS, FOOTER_HREFS } from "@/data/footer";
import { useInView } from "@/hooks/useInView";
import { SOCIAL_DEFAULTS, type SocialLinks } from "@/data/contact";
import { BrandMark } from "./BrandMark";
import { Roll } from "./Roll";

const SOCIALS: {
  key: keyof SocialLinks;
  label: string;
  icon: React.ReactNode;
}[] = [
  {
    key: "discord",
    label: "Discord",
    icon: (
      <path d="M19.3 5.4A16.5 16.5 0 0 0 15.2 4l-.5 1a15 15 0 0 0-5.4 0l-.5-1a16.5 16.5 0 0 0-4.1 1.4C2 9.3 1.3 13.1 1.7 16.8a16.7 16.7 0 0 0 5 2.5l1.1-1.8a11 11 0 0 1-1.7-.8l.4-.3a11.8 11.8 0 0 0 10.1 0l.4.3c-.5.3-1.1.6-1.7.8l1.1 1.8a16.7 16.7 0 0 0 5-2.5c.5-4.3-.7-8-3-11.4zM8.7 14.6c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2zm6.6 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2z" />
    ),
  },
  {
    key: "instagram",
    label: "Instagram",
    icon: (
      <>
        <rect
          x="4"
          y="4"
          width="16"
          height="16"
          rx="4.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <circle
          cx="12"
          cy="12"
          r="3.6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <circle cx="16.8" cy="7.2" r="1.1" />
      </>
    ),
  },
  {
    key: "facebook",
    label: "Facebook",
    icon: (
      <path d="M12 2a10 10 0 0 0-1.6 19.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.3v7A10 10 0 0 0 12 2z" />
    ),
  },
  {
    key: "x",
    label: "X",
    icon: (
      <path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.2-8.3L1.8 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.2 4.7H5.4l11.3 14.5z" />
    ),
  },
  {
    key: "linkedin",
    label: "LinkedIn",
    icon: (
      <path d="M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6h.1c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.2zM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2zM7.1 20.5H3.6V9h3.5v11.5z" />
    ),
  },
];

/**
 * CTA band (nested chevrons + glow) and the footer bar.
 * PLACEHOLDER: link targets and social URLs must be replaced with Halcer's real ones before publishing.
 */
export function FooterView({
  showCta = false,
  socials,
}: {
  /** The "Have a product to build or rethink?" band: home page only. */ showCta?: boolean;
  /** Social links saved in the admin panel. Undefined = never set: show every icon (no link yet). An empty one is hidden. */
  socials?: SocialLinks;
}) {
  const [ref, inView] = useInView<HTMLElement>();

  return (
    <footer
      ref={ref}
      className={`foot${inView ? " is-inview" : ""}`}
      id="contact"
    >
      {showCta && (
        <section className="foot__cta" aria-labelledby="foot-title">
          <svg
            className="foot__chevrons"
            viewBox="0 0 2576 758"
            preserveAspectRatio="xMidYMax slice"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="foot-glow" cx="50%" cy="100%" r="60%">
                <stop offset="0" stopColor="#1d4f99" stopOpacity="0.75" />
                <stop offset="0.55" stopColor="#0d2550" stopOpacity="0.45" />
                <stop offset="1" stopColor="#000" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="2576" height="758" fill="url(#foot-glow)" />
            <g className="foot__tris">
              <polygon points="1287,-296 85,758 2489,758" />
              <polygon points="1287,-55 360,758 2214,758" />
              <polygon points="1287,186 635,758 1939,758" />
              <polygon points="1287,427 910,758 1664,758" />
              <polygon points="1287,638 1150,758 1424,758" />
            </g>
          </svg>
          <div className="foot__cta-inner">
            <h2 className="foot__title" id="foot-title">
              Have a product to
              <br />
              build or rethink?
            </h2>
            <p className="foot__sub">
              Tell us where the product is today, what you are trying to achieve
              and what is getting in the way.
            </p>
            <Link prefetch={false} className="foot__btn" href="/contact" data-magnetic>
              <span className="foot__btn-fill" aria-hidden="true" />
              <Roll>Get in touch</Roll>
            </Link>
          </div>
        </section>
      )}

      <div className="foot__bar">
        <div className="foot__main">
          <div className="foot__about">
            <a className="foot__brand" href="/" aria-label="Halcer home">
              <BrandMark className="foot__mark" />
              <span>HALCER</span>
            </a>
            <p className="foot__blurb">
              Halcer is an AI and GenAI engineering partner. We design, build
              and run the software, cloud, data and security systems behind
              enterprise AI.
            </p>
            <p className="foot__visit">Visit us on:</p>
            <div className="foot__socials">
              {/* Only accounts with a real address get an icon: an empty link would just reload the page. */}
              {SOCIALS.filter(({ key }) => (socials ?? SOCIAL_DEFAULTS)[key]).map(
                ({ key, label, icon }) => {
                  const href = (socials ?? SOCIAL_DEFAULTS)[key];
                  return (
                    <a
                      key={label}
                      className="foot__social"
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      data-magnetic
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        {icon}
                      </svg>
                    </a>
                  );
                },
              )}
            </div>
          </div>

          <div className="foot__cols">
            {FOOTER_COLUMNS.map(({ title, links }) => (
              <nav key={title} className="foot__col" aria-label={title}>
                <h3>{title}</h3>
                <ul>
                  {links.map((link) => (
                    <li key={link}>
                      <Link prefetch={false} href={FOOTER_HREFS[link] ?? "#"}>
                        <Roll>{link}</Roll>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <p className="foot__copy">
          Copyright &copy; 2026 HALCER. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}
