/*
 * The shapes of the landing's document pages (about, FAQ, contact, the four legal pages, the blog).
 * The words live in each route's content.ts, generated word for word from the old marketing site.
 * `html` fields hold the old pages' own inline markup (paragraphs, lists, links, strong, code),
 * trusted and static, rendered inside the document layout's prose styles.
 */

export type PageMeta = { title: string; description: string };

export type DocCta = { heading: string; text: string; label: string; href: string };

export type LegalSection = {
  /** Anchor for the contents list and deep links, from the heading. */
  id: string;
  /** The section number as printed ("1"). */
  num: string;
  heading: string;
  html: string;
};

export type LegalDoc = {
  meta: PageMeta;
  kicker: string;
  title: string;
  /** "Effective date: 16 June 2026", as printed. */
  date: string;
  sections: LegalSection[];
};

export type AboutPart = {
  name: string;
  /** What it is, as the about page says it ("synthetic market validation"). */
  kind: string;
  /** What it does. */
  html: string;
};

export type AboutSection = {
  id: string;
  heading: string;
  html: string;
  /** A list of named parts (the value engine), set as its own block. */
  parts?: AboutPart[];
};

export type AboutDoc = {
  meta: PageMeta;
  kicker: string;
  /** The headline as the author broke it. */
  title: string[];
  lead: string;
  sections: AboutSection[];
  cta: DocCta;
};

export type FaqItem = { id: string; q: string; a: string };

export type FaqDoc = {
  meta: PageMeta;
  kicker: string;
  title: string;
  lead: string;
  items: FaqItem[];
  cta: DocCta;
};

export type Post = {
  slug: string;
  title: string;
  subtitle: string;
  brief: string;
  readTimeInMinutes: number;
  /** ISO date-time. */
  publishedAt: string;
  updatedAt: string;
  tags: string[];
  author: string;
  seo: PageMeta;
  html: string;
};
