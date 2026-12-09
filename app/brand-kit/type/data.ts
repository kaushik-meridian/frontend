import { LINES, PRODUCT, STAGES } from "../../_brand/content";
import { TYPE, type TypeToken } from "../colour/design-source";

/*
 * The typography chapter's one data array. Sizes, weights, line heights,
 * tracking and width come from DESIGN.md (via TYPE); this file adds only what
 * each token is for and the words it is shown with.
 */

/** Keys of the type classes in app/_ds/ds.module.css; "button" has no class and renders the real Button. */
export type TypeClass =
  | "dHero"
  | "dXl"
  | "dLg"
  | "dMd"
  | "dSm"
  | "numeral"
  | "titleLg"
  | "titleMd"
  | "bodyLg"
  | "bodyMd"
  | "bodySm"
  | "label"
  | "button"
  | "caption"
  | "spec";

type Role = { cls: TypeClass; use: string; sample: string };

const ROLES: Record<string, Role> = {
  "display-hero": { cls: "dHero", use: "One per page: the hero line and the close.", sample: LINES.buildAnything },
  "display-xl": { cls: "dXl", use: "Slide titles and big statements.", sample: LINES.anIdea },
  "display-lg": { cls: "dLg", use: "Section headlines.", sample: LINES.know },
  "display-md": { cls: "dMd", use: "Sub-sections and the band word.", sample: "Seven stages, one chat." },
  "display-sm": { cls: "dSm", use: "Card headlines and the idea in a sample run.", sample: LINES.oneLoop },
  numeral: { cls: "numeral", use: "The date and other single numbers.", sample: String(STAGES.length) },
  "title-lg": { cls: "titleLg", use: "App screen titles.", sample: STAGES[2].name },
  "title-md": { cls: "titleMd", use: "Features in a verdict list and card titles.", sample: "SafeGuard Lanyard" },
  "body-lg": { cls: "bodyLg", use: "Lead paragraphs and the prompt.", sample: PRODUCT.what },
  "body-md": { cls: "bodyMd", use: "Default text.", sample: PRODUCT.verdicts },
  "body-sm": { cls: "bodySm", use: "Reasons, secondary lines and app body.", sample: PRODUCT.customers },
  label: { cls: "label", use: "Labels, navigation and tags.", sample: "How it works" },
  button: { cls: "button", use: "Buttons, always sentence case.", sample: "Start building" },
  caption: { cls: "caption", use: "Captions, notes and footers.", sample: LINES.noAccount },
  spec: { cls: "spec", use: "Build sheets, spec tables and data.", sample: "Stage 5 of 7: Develop MVP, 1 spec, 4 features kept" },
};

export type ScaleRow = TypeToken & Role;

/** Every type token in DESIGN.md order, with its use and sample. */
export const SCALE: ScaleRow[] = TYPE.map((t) => {
  const role = ROLES[t.token];
  if (!role) throw new Error(`No role written for type token ${t.token}`);
  return { ...t, ...role };
});

export const row = (token: string) => {
  const r = SCALE.find((x) => x.token === token);
  if (!r) throw new Error(`Unknown type token ${token}`);
  return r;
};

/** "76 / 0.98" */
export const sizeLine = (t: TypeToken) => `${t.size} / ${t.lineHeight}`;
/** "-0.045em" or "0" */
export const trackingText = (t: TypeToken) => (t.tracking === 0 ? "0" : `${t.tracking}em`);

/** The four settings of the width axis, with the tokens DESIGN.md sets at each. */
const WIDTH_ROLES: Record<number, { name: string; use: string }> = {
  125: { name: "Display", use: "Headlines, numerals and the wordmark. The brand's most recognisable trait." },
  112: { name: "Titles", use: "Titles inside product pieces: screens, cards, features in a verdict list." },
  100: { name: "Reading", use: "Everything people read: leads, body, labels, buttons, captions." },
  85: { name: "Data", use: "Build sheets, spec tables and data, always with tabular figures." },
};

export type WidthStop = { width: number; name: string; use: string; tokens: string[] };

export const WIDTHS: WidthStop[] = [...new Set(SCALE.map((t) => t.width))]
  .sort((a, b) => b - a)
  .map((width) => ({
    width,
    ...WIDTH_ROLES[width],
    tokens: SCALE.filter((t) => t.width === width).map((t) => t.token),
  }));

/** Weights in use, with the tokens DESIGN.md sets at each. */
const WEIGHT_ROLES: Record<number, { name: string; use: string }> = {
  400: { name: "Regular", use: "All display type and all reading text. Size and width do the work." },
  500: { name: "Medium", use: "Titles, labels and the spec setting: small type that has to hold its own." },
  600: { name: "Semibold", use: "Buttons and the wordmark. The heaviest weight in the system." },
};

export const WEIGHTS = [...new Set(SCALE.map((t) => t.weight))]
  .sort((a, b) => a - b)
  .map((weight) => ({ weight, ...WEIGHT_ROLES[weight], tokens: SCALE.filter((t) => t.weight === weight).map((t) => t.token) }));

/** The typeface in four facts. */
export const FACTS: [string, string][] = [
  ["Designed by", "Omnibus-Type"],
  ["Licence", "SIL Open Font License 1.1"],
  ["Axes", "Weight, and width from 62 to 125"],
  ["Loaded with", "next/font/google, latin"],
];

/** The build sheet's rows, as on the Armature Labs sheet. */
export const SHEET_ROWS: [string, string][] = [
  ["Validate", "Demand tested with real and synthetic customers"],
  ["Design", "A hardware prototype, drawn by Meridian"],
  ["Build", "Real units, made with Armature Labs"],
  ["Launch", "Pilot users, a changelog, the next version"],
];

/** Where Archivo comes from on each surface, and what to do when it is missing. */
export const SURFACES: [string, string, string][] = [
  ["Website and product", "next/font/google, served with the app; the variable font with its width axis", "The stack falls through to the system sans; sizes and weights stay"],
  ["Slides", "Archivo installed from Google Fonts, or chosen from the tool's Google Fonts list", "Export to PDF before the file travels, so the type travels with it"],
  ["Email", "A Google Fonts link where the mail client loads web fonts", "The system sans at the same sizes. Never an image of text"],
  ["Documents and PDF", "Archivo embedded in the exported PDF", "Do not send editable documents set in a substitute"],
  ["Design tools", "Archivo from Google Fonts, set with the width axis", "Without a width control, use the nearest named width (below)"],
];
