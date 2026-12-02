/** Shape shared by the legal pages (/terms, /privacy). */
export interface LegalDoc {
  eyebrow: string;
  title: string;
  summary: string;
  updated: string;
  applies: string;
  intro: string;
  /** Links to the other legal pages, shown after the last section. */
  related?: { label: string; href: string }[];
  sections: {
    heading: string;
    text?: string[];
    list?: string[];
    /** Paragraphs after the list. */
    after?: string[];
    /** Sub-headed blocks inside a section. */
    groups?: { title: string; text?: string[]; list?: string[] }[];
  }[];
}
