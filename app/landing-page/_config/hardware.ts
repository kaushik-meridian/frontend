/*
 * The hardware section's words and the parts of the drawing.
 *
 * Copy: the first draft already written for this section on /brand (app/brand/page.tsx)
 * and the kit's build sheet (app/brand-kit/applications/sheet.tsx), which follow
 * DESIGN.md's naming rule for the partner: "Coming with Armature Labs" until the
 * partnership is announced. Nothing on the current live page covers hardware, so all of
 * it is DRAFT for the client to confirm.
 *
 * Parts: the five layers of the existing exploded drawing (app/brand/Diagram.tsx), with
 * the same names and notes. The SafeGuard Lanyard is a real showcase (slug
 * "safeguard-lanyard" in /api/public/showcases). The drawing is an illustration "drawn
 * for this page": there are no measured specifications, so the table gives each part's
 * job and no numbers, and the dimensions are letters with no values.
 */

export const HARDWARE = {
  band: "Physical products",
  lockup: "Meridian × Armature Labs",
  subject: "Hardware, from idea to unit",
  sheet: "Build sheet 001",
  example: "Example",
  soon: "Coming with Armature Labs",
  title: "Ideas you can hold.",
  text: "Meridian already designs hardware prototypes. With Armature Labs, the same loop goes one step further: the physical product gets built, too.",
  stages: [
    ["Validate", "Demand tested with real and synthetic customers"],
    ["Design", "A hardware prototype, drawn by Meridian"],
    ["Build", "Real units, made with Armature Labs"],
    ["Launch", "Pilot users, a changelog, the next version"],
  ] as [string, string][],
  /** The showcase the drawing is of, and the words of the button that opens it. DRAFT. */
  showcase: "safeguard-lanyard",
  openShowcase: "Open the showcase",
  /** The title block along the bottom edge (DESIGN.md: drawn by, scale, revision, partner, sheet). */
  block: [
    ["Drawn by", "Meridian"],
    ["Scale", "Not to scale"],
    ["Revision", "A"],
    ["Partner", "Armature Labs"],
    ["Sheet", "1 of 1"],
  ] as [string, string][],
  /** Centred on the orange flood while it holds (Hardware's poweredBy prop). */
  poweredBy: "Powered by",
  partner: "Armature Labs",
  /** Shown in the partner cell until the logo is agreed (DESIGN.md, Surfaces > build-sheet). */
  partnerLogo: "Partner’s logo here",
};

/** The drawing's own words (DiagramV3). DRAFT. */
export const DRAWING = {
  title: "SafeGuard Lanyard, exploded",
  note: "A real product built with Meridian. Drawn for this page.",
  view: "Isometric, 30°",
  label:
    "Exploded line drawing of the SafeGuard Lanyard in five layers, numbered 01 to 05 from the front shell to the back shell and clip, with small front and bottom views marking the length, width and thickness L, W and T.",
  /** Lettered dimensions: no measured values exist, so none are shown (BUILD-2: invent no measurements). */
  dims: [
    ["L", "Length"],
    ["W", "Width"],
    ["T", "Thickness"],
  ] as [string, string][],
  dimsNote: "Not measured yet. Drawn for proportion, not to scale.",
  table: { caption: "Parts, front to back", head: ["No.", "Part", "What it does"] as [string, string, string] },
};

export type Part = { id: string; n: string; name: string; note: string };

export const PARTS: Part[] = [
  { id: "front", n: "01", name: "Front shell", note: "Lens window and a small alert light" },
  { id: "camera", n: "02", name: "Camera and microphone", note: "Built in, always ready" },
  { id: "board", n: "03", name: "Main board", note: "Detects an assault in real time" },
  { id: "radio", n: "04", name: "Radio and battery", note: "Silently alerts the authorities" },
  { id: "back", n: "05", name: "Back shell and clip", note: "Worn on a lanyard" },
];
