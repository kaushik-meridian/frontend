/*
 * The brand guidelines' chapters, in order. Drives the side menu, chapter
 * openers and the pager. Each chapter's page renders <Section id> for every
 * section listed here, in this order.
 */

export type Ground = "dawn" | "noon" | "haze" | "dusk" | "paper" | "sheet";

export type Chapter = {
  slug: string;
  n: number;
  title: string;
  lead: string;
  ground: Ground;
  /** onHold marks v2 material (the noon split, the line, the sweep) kept until the founders choose the hero and layout. */
  sections: { id: string; title: string; onHold?: boolean }[];
};

export const CHAPTERS: Chapter[] = [
  {
    slug: "",
    n: 0,
    title: "Overview",
    lead: "How Meridian looks, sounds and moves, on every surface it makes.",
    ground: "dawn",
    sections: [
      { id: "contents", title: "Contents" },
      { id: "principles", title: "Principles" },
      { id: "how-to-use", title: "How to use these guidelines" },
    ],
  },
  {
    slug: "foundation",
    n: 1,
    title: "Foundation",
    lead: "What Meridian believes, promises and stands for, and the one idea every expression comes from.",
    ground: "dawn",
    sections: [
      { id: "idea", title: "The brand idea" },
      { id: "purpose", title: "Purpose and promise" },
      { id: "positioning", title: "Positioning" },
      { id: "personality", title: "Personality" },
      { id: "audiences", title: "Audiences" },
      { id: "architecture", title: "Brand architecture" },
    ],
  },
  {
    slug: "voice",
    n: 2,
    title: "Voice",
    lead: "How Meridian speaks: plain, warm and exact, from a headline to an error message.",
    ground: "haze",
    sections: [
      { id: "principles", title: "Voice principles" },
      { id: "tone", title: "Tone by moment" },
      { id: "messaging", title: "Messaging" },
      { id: "vocabulary", title: "Vocabulary" },
      { id: "mechanics", title: "Writing mechanics" },
      { id: "examples", title: "Before and after" },
    ],
  },
  {
    slug: "logo",
    n: 3,
    title: "Logo",
    lead: "Placeholder. This mark will not ship: a commissioned designer will draw the real one. Only the rules for clear space, sizes and misuse carry over.",
    ground: "noon",
    sections: [
      { id: "mark", title: "The mark" },
      { id: "lockups", title: "Lockups" },
      { id: "construction", title: "Construction" },
      { id: "clear-space", title: "Clear space and minimum size" },
      { id: "colour", title: "Colour versions" },
      { id: "grounds", title: "On grounds and images" },
      { id: "misuse", title: "Misuse" },
      { id: "partners", title: "Partnership lockups" },
      { id: "app-icon", title: "App icon and favicon" },
    ],
  },
  {
    slug: "colour",
    n: 4,
    title: "Colour",
    lead: "Warm light, deep indigo, one hot pink light. Chosen from colour psychology: calm, light grounds; one strong light for energy; indigo for competence in both markets.",
    ground: "haze",
    sections: [
      { id: "why", title: "Why these colours" },
      { id: "system", title: "The system" },
      { id: "core", title: "Core" },
      { id: "scales", title: "Scales" },
      { id: "light", title: "Light" },
      { id: "marks", title: "Marks" },
      { id: "band", title: "Band" },
      { id: "states", title: "States" },
      { id: "data", title: "Data colours" },
      { id: "proportion", title: "Proportion" },
      { id: "accessibility", title: "Accessibility" },
      { id: "specs", title: "Specifications" },
    ],
  },
  {
    slug: "type",
    n: 5,
    title: "Typography",
    lead: "One family, Archivo, and its width axis as a second voice: wide for the brand, normal for reading, narrow for data.",
    ground: "paper",
    sections: [
      { id: "typeface", title: "Typeface" },
      { id: "width", title: "The width axis" },
      { id: "scale", title: "Type scale" },
      { id: "hierarchy", title: "Hierarchy in use" },
      { id: "typesetting", title: "Typesetting rules" },
      { id: "numerals", title: "Numerals and data" },
      { id: "fallbacks", title: "Fallbacks" },
    ],
  },
  {
    slug: "layout",
    n: 6,
    title: "Layout",
    lead: "A 12-column grid, a 4px base and generous sections. The v2 noon split is kept here, on hold, until the founders choose the layout.",
    ground: "haze",
    sections: [
      { id: "grid", title: "Grid" },
      { id: "breakpoints", title: "Breakpoints" },
      { id: "spacing", title: "Spacing" },
      { id: "noon-split", title: "The noon split", onHold: true },
      { id: "rhythm", title: "Page rhythm" },
      { id: "shape", title: "Shape" },
      { id: "depth", title: "Depth" },
    ],
  },
  {
    slug: "icons",
    n: 7,
    title: "Iconography",
    lead: "An open-source line set, chosen for how it sits beside Archivo. Five free libraries, compared on the same nineteen ideas.",
    ground: "paper",
    sections: [
      { id: "candidates", title: "Library candidates" },
      { id: "recommended", title: "Recommended set in use" },
      { id: "retired", title: "Retired" },
    ],
  },
  {
    slug: "illustration",
    n: 8,
    title: "Illustration and data",
    lead: "Ink line drawings for things that are built, and charts that say one thing clearly.",
    ground: "sheet",
    sections: [
      { id: "drawings", title: "Line drawings" },
      { id: "exploded", title: "Exploded views" },
      { id: "diagrams", title: "Diagrams" },
      { id: "charts", title: "Charts" },
      { id: "chart-rules", title: "Chart rules" },
    ],
  },
  {
    slug: "motion",
    n: 9,
    title: "Motion",
    lead: "Light moves slowly; the product moves precisely. The v2 noon line sweep is kept here, on hold, until the founders choose the layout.",
    ground: "noon",
    sections: [
      { id: "principles", title: "Principles" },
      { id: "sweep", title: "The noon line sweep", onHold: true },
      { id: "tokens", title: "Duration and easing" },
      { id: "micro", title: "Micro-interactions" },
      { id: "light", title: "Living light" },
      { id: "reduced", title: "Reduced motion" },
    ],
  },
  {
    slug: "components",
    n: 10,
    title: "Components",
    lead: "The interface kit, in React, built only from tokens. Every component with its states.",
    ground: "haze",
    sections: [
      { id: "buttons", title: "Buttons" },
      { id: "inputs", title: "Inputs" },
      { id: "selection", title: "Selection controls" },
      { id: "navigation", title: "Navigation" },
      { id: "feedback", title: "Feedback" },
      { id: "overlays", title: "Overlays" },
      { id: "data-display", title: "Data display" },
      { id: "product", title: "Product pieces" },
    ],
  },
  {
    slug: "applications",
    n: 11,
    title: "Applications",
    lead: "The system at work: website, slides, social, email, documents, stationery and build sheets.",
    ground: "dusk",
    sections: [
      { id: "website", title: "Website" },
      { id: "slides", title: "Slides" },
      { id: "social", title: "Social" },
      { id: "email", title: "Email" },
      { id: "documents", title: "Documents" },
      { id: "stationery", title: "Stationery" },
      { id: "hardware", title: "Build sheets" },
      { id: "sharing", title: "Sharing images" },
    ],
  },
  {
    slug: "tokens",
    n: 12,
    title: "Tokens",
    lead: "Every value in the system, named once, in CSS, Tailwind and design-tool JSON.",
    ground: "paper",
    sections: [
      { id: "colour", title: "Colour tokens" },
      { id: "type", title: "Type tokens" },
      { id: "space", title: "Space and shape tokens" },
      { id: "motion", title: "Motion tokens" },
      { id: "usage", title: "Using tokens" },
      { id: "files", title: "Files" },
    ],
  },
];

export const chapterBySlug = (slug: string) => {
  const c = CHAPTERS.find((x) => x.slug === slug);
  if (!c) throw new Error(`Unknown chapter: ${slug}`);
  return c;
};

export const href = (slug: string) => (slug ? `/brand-kit/${slug}` : "/brand-kit");
