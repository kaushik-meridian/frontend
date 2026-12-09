/*
 * The names in the backers and partners row. The component reads this list and nothing else.
 *
 * To add one: put its official SVG in public/logos/ and add an entry. `file` is optional:
 * without it the name is set in type, so the row is complete before a logo arrives.
 * `scale` evens out how large the marks look next to each other (1 is the row's height).
 *
 * The list is the client's (Razorpay Rize, Claude, ElevenLabs, "and others I'll confirm").
 * What each relationship is has not been confirmed, so the heading stays neutral.
 */
export type Partner = {
  name: string;
  /** Path under public/, for example "/logos/claude.svg". */
  file?: string;
  /** Width / height of the artwork, so the row holds its place before the file loads. */
  aspect?: number;
  /** Optical size, relative to the row height. */
  scale?: number;
  href?: string;
};

/*
 * Files fetched on 9 December 2026 from each company's own site:
 *   razorpay-rize.svg  the lockup on razorpay.com/rize
 *   claude.svg         "Claude logo - One-color" from anthropic.com/press-kit
 *   elevenlabs.svg     "ElevenLabs Logo black" from elevenlabs.io/brand
 * Scales even out the three marks optically: equal area first (height ∝ 1 / √aspect), then a
 * little lower for the heavy ElevenLabs strokes and a little higher for Rize's italic.
 */
export const PARTNERS: Partner[] = [
  { name: "Razorpay Rize", file: "/logos/razorpay-rize.svg", aspect: 651 / 99, scale: 0.86 },
  { name: "Claude", file: "/logos/claude.svg", aspect: 9156 / 2000, scale: 1 },
  { name: "ElevenLabs", file: "/logos/elevenlabs.svg", aspect: 694 / 90, scale: 0.68 },
];

/** DRAFT wording: neutral until each relationship is confirmed. */
export const PARTNERS_LABEL = "Backed by and built with";
