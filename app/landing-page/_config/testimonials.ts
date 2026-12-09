/*
 * Testimonials. Real ones only: a quote someone actually gave, with their permission.
 * The current landing has none, so this list is empty and the section does not render.
 * Add entries here and it appears, between "In the media" and the closing call.
 *
 * The slider's design can be seen with sample entries at /landing-page/lab/testimonials.
 */
export type Testimonial = {
  /** Their words exactly, without quotation marks (the slider sets the mark). */
  quote: string;
  name: string;
  /** Role and company, for example "Founder, InnSync". */
  role: string;
  /** A portrait under public/, used with permission. Without one, their initials are shown. */
  photo?: string;
  /** The lab's samples only: shows "Sample, not a real quote". Never set it on a real entry. */
  sample?: boolean;
};

export const TESTIMONIALS: Testimonial[] = [];
