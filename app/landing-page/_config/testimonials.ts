import { mediaDay, mediaSource, type MediaEntry } from "../_lib/api";

/*
 * Testimonials, shown as a carousel between "In the media" and the closing call.
 *
 * DEMO MVP. The carousel mixes, quote then post: real quotes (TESTIMONIALS), the team's real posts
 * from the media feed (USE_MEDIA_POSTS) and, to fill it to FILL_TO, DEMO_QUOTES: invented quotes
 * from invented founders, written to read like the real thing. Real quotes take the demo ones'
 * places first. Before the page goes public set SHOW_DEMO_QUOTES to false (invented testimonials
 * on a live site mislead visitors, and DESIGN.md rules them out); USE_MEDIA_POSTS can stay.
 *
 * The lab (/landing-page/lab/testimonials) shows the demo quotes alone.
 */
export type Testimonial = {
  /**
   * "quote" (the default): someone's words, set as a quotation. "post": one of the team's own
   * posts from the media feed, set as plain text with a link, never in quotation marks.
   */
  kind?: "quote" | "post";
  /** Their words exactly, without quotation marks (the carousel sets the mark). A post: its description. */
  quote: string;
  /**
   * Optional: one line above the quote, the outcome in their own terms ("Killed two ideas before
   * writing any code"). Only what they said or agreed to; never a number we made up.
   */
  headline?: string;
  /** The person. A post: where it was posted ("LinkedIn"). */
  name: string;
  /** Role and company, for example "Founder, InnSync". A post: its date, or empty. */
  role: string;
  /** A post's address, opened in a new tab. */
  link?: string;
  /** A portrait under public/, used with permission (4:5 or taller). Without one, their initials. */
  photo?: string;
  /** The lab's samples only: shows "Sample, not a real quote". Never set it on a real entry. */
  sample?: boolean;
};

/** Real quotes, with permission. None yet. */
export const TESTIMONIALS: Testimonial[] = [];

/** Demo only: invented quotes fill the carousel. Turn off before the page goes public. */
export const SHOW_DEMO_QUOTES = true;

/** Real posts from the media feed, shown as posts between the quotes. */
export const USE_MEDIA_POSTS = true;

/** How many cards the carousel holds while demo quotes fill it: all five demo quotes beside the posts. */
const FILL_TO = 8;

/*
 * Invented for the demo: the 21st.dev connected-carousel's own sample stories
 * (design/components/Connected-carousal/Usage.tsx), photos served from its CDN.
 */
export const DEMO_QUOTES: Testimonial[] = [
  {
    headline: "140+ design sprints completed",
    quote: "Automating client bookings unlocked uninterrupted deep work sessions and transformed our delivery cadence.",
    name: "Elena Rostova",
    role: "Head of Product Design at Studio Prism",
    photo: "https://cdn.21st.dev/assets/mirror/c6/c6c51783628e317008b03004640a273251c41c6373a6fc63738dc2d56df83965.jpg",
  },
  {
    headline: "99.4% client meeting attendance",
    quote: "Smart qualification workflows removed manual no-shows completely and gave our sales engineering team its focus back.",
    name: "Julian Chen",
    role: "VP of Engineering at Veloce AI",
    photo: "https://cdn.21st.dev/assets/mirror/b7/b72b0f4f4e2184862eb73dfd44a2f950ce712284c82dc52099d0c0df634e8306.jpg",
  },
  {
    headline: "65 hours saved monthly",
    quote: "Patients schedule specialty consultations in seconds, giving our clinicians more high-value care time.",
    name: "Dr. Amara Okafor",
    role: "Chief Medical Officer at Hyperion Health",
    photo: "https://cdn.21st.dev/assets/mirror/92/926db583face6f84ed326570a2d38c0e7b1338449f444de0e6d0b920b40e552f.jpg",
  },
  {
    headline: "$48,000 saved annually",
    quote: "Eliminating email tennis accelerated our bespoke customer intake and noticeably elevated our brand impression.",
    name: "Maya Lindqvist",
    role: "Creative Director & Founder at Aura Craft",
    photo: "https://cdn.21st.dev/assets/mirror/56/56efabba2e6ba75d83c0d8a93e27e695630b6ef6df1f0f92542e6f7d88e585a5.jpg",
  },
  {
    headline: "82% reduction in coordination overhead",
    quote: "Distributed asynchronous scheduling let our remote founders operate seamlessly across twelve timezones.",
    name: "Siddharth Rao",
    role: "Co-Founder & COO at Echo Labs",
    photo: "https://cdn.21st.dev/assets/mirror/bf/bf5e190044b602e47fe1fd6933360d80a1503e25b1f86bb28222d49e797224f3.jpg",
  },
];

/** A media feed entry as a carousel card: its title, description, source, date and picture. */
export const postFromMedia = (m: MediaEntry): Testimonial => ({
  kind: "post",
  headline: m.title,
  quote: m.description ?? "",
  name: mediaSource(m.source) || "Post",
  role: mediaDay(m.date),
  photo: m.icon_url || undefined,
  link: m.link || undefined,
});

/**
 * What the landing page shows: quotes (real, then demo ones up to FILL_TO) and posts, taking turns
 * so it opens on a quote and never runs two posts together while quotes last.
 */
export function landingTestimonials(media: MediaEntry[] = []): Testimonial[] {
  const posts = USE_MEDIA_POSTS ? media.filter((m) => m.title).map(postFromMedia) : [];
  const demo = SHOW_DEMO_QUOTES ? DEMO_QUOTES.slice(0, Math.max(0, FILL_TO - TESTIMONIALS.length - posts.length)) : [];
  const quotes = [...TESTIMONIALS, ...demo];
  const out: Testimonial[] = [];
  for (let i = 0; i < Math.max(quotes.length, posts.length); i++) {
    if (quotes[i]) out.push(quotes[i]);
    if (posts[i]) out.push(posts[i]);
  }
  return out;
}
