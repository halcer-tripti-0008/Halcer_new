export interface FooterColumn {
  title: string;
  links: string[];
}

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: "Navigation",
    links: ["Homepage", "Case Studies", "Contact"],
  },
  { title: "Company", links: ["About us", "Services", "Insights", "Careers", "Articles"] },
  { title: "Legal", links: ["Terms of use", "Privacy policy", "Cookies"] },
];

/** Footer links that go somewhere; every other footer link is still a placeholder ("#"). */
export const FOOTER_HREFS: Record<string, string> = {
  Homepage: "/",
  Contact: "/contact",
  "About us": "/about",
  Services: "/services",
  Insights: "/insights",
  Careers: "/careers",
  Articles: "/insights#recent", // the "Recent articles" section on the Insights page
  "Case Studies": "/case-studies",
  "Terms of use": "/terms",
  "Privacy policy": "/privacy",
  Cookies: "/cookies",
};

export const NAV_LINKS = ["Home", "About", "Services", "Case Studies", "Insights", "Careers"] as const;

export const NAV_HREFS: Record<(typeof NAV_LINKS)[number], string> = {
  Home: "/",
  About: "/about",
  Services: "/services",
  "Case Studies": "/case-studies",
  Insights: "/insights",
  Careers: "/careers",
};
