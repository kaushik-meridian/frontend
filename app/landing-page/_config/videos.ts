/*
 * The inner-workings manifest. To add a clip: put the file in public/landing/video/
 * and add one entry here. Nothing else changes; no component names a file.
 *
 * An entry with no `src`, or whose file is missing, shows a designed slate instead,
 * so the section always looks finished.
 *
 * Titles and captions are the current landing's own (proContent.js, STEPS). The clips
 * have no sound, so none needs a captions track; add `captions` for any that speaks.
 */

export type Clip = {
  id: string;
  /** Stage number shown on the rail; omit for a clip that is not a stage. */
  stage?: number;
  title: string;
  /** One line. */
  caption: string;
  /** Path under public/, or a full URL. */
  src?: string;
  /** A still for the rail and for the screen before the clip plays. */
  poster?: string;
  /** A WebVTT file for clips with speech. */
  captions?: string;
  /** Seconds. Shown on the rail until the file's own length is known; optional. */
  duration?: number;
  /** Neighbouring clips that share a group are labelled together on the rail. */
  group?: string;
  /** Width / height of the picture, so the screen never jumps. Default 4:3, like most clips. */
  aspect?: number;
  /** The part of the picture to keep where a box crops it (CSS object-position). Default "50% 50%". */
  focus?: string;
  /** Loop instead of moving on to the next clip when it ends. */
  loop?: boolean;
};

const clip = (name: string) => ({
  src: `/landing/video/${name}.mp4`,
  poster: `/landing/video/${name}-poster.jpg`,
});

// The rail's groups are Meridian's three pillars, its own line "Validate ideas. Launch your
// MVP. Get pilot users." (DESIGN.md, Messaging), mapped to the stages as the pillars describe
// them and as "What we do" groups them just above.
const VALIDATE = "Validate ideas";
const LAUNCH = "Launch your MVP";
const PILOTS = "Get pilot users";

export const CLIPS: Clip[] = [
  {
    id: "brainstorm",
    stage: 1,
    title: "Brainstorm idea",
    caption: "Astra pressure-tests your idea in chat: market, moat, and who pays.",
    ...clip("step-1-brainstorm"),
    duration: 24,
    group: VALIDATE,
  },
  {
    id: "ideal-users",
    stage: 2,
    title: "Target ideal users",
    caption: "Builds a synthetic market synced to real users; finds who feels the pain most.",
    ...clip("step-2-ideal-users"),
    duration: 18,
    group: VALIDATE,
  },
  {
    id: "positioning",
    stage: 3,
    title: "Build positioning",
    caption: "Positions you against live competitors on a map, not a hunch.",
    ...clip("step-3-positioning"),
    duration: 27,
    group: VALIDATE,
  },
  {
    id: "workflows",
    stage: 4,
    title: "Shape workflows",
    caption: "Turns validated signals into product workflows and a feature pipeline.",
    ...clip("step-4-workflows"),
    duration: 32,
    group: VALIDATE,
  },
  {
    id: "develop-mvp",
    stage: 5,
    title: "Develop MVP",
    caption: "Vibe-codes the MVP with coding agents from your validated spec.",
    ...clip("step-5-develop-mvp"),
    duration: 27,
    group: LAUNCH,
  },
  {
    // The current page reuses the vibe clip here; there is no step-6 file yet. It is square;
    // where a box crops it, the middle stays, where the release dialogs sit.
    id: "deploy",
    stage: 6,
    title: "Deploy and release",
    caption: "One-click deploys, a production URL, and a changelog per release.",
    ...clip("step-4-vibe"),
    duration: 19,
    group: LAUNCH,
    aspect: 1,
    focus: "50% 46%",
  },
  {
    id: "market",
    stage: 7,
    title: "Market to socials",
    caption: "Drafts launch posts and pushes them to LinkedIn and your channels.",
    ...clip("step-7-gtm"),
    duration: 24,
    group: PILOTS,
  },
];

/**
 * The 66-second film in the folder (hero.mp4). It does not open the section (decided in
 * round 2): it is drawn in the old look (near-black, spaced capitals, gradient type, a
 * sparkle mark, a second typeface), it pitches agile teams rather than the founder's loop,
 * and at 66 seconds it would hold back the seven stages the section exists to show.
 * Kept here so a re-cut in the v3 brand can be dropped in as a clip.
 */
export const FILM: Clip = {
  id: "film",
  title: "The whole loop",
  caption: "One loop, idea to revenue.",
  ...clip("hero"),
  duration: 66,
  aspect: 16 / 9,
};
