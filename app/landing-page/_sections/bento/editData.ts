/*
 * The Edit's sample run: one founder's run-on idea and what Astra cuts from it.
 * Taken from the brand kit's mood 4 (app/moods/4/idea.ts), whose reasons match the kit's
 * sample run (app/_brand/content.ts, SAMPLE_RUN). Everything here is illustrative and the
 * card says so: "Sample run on an example idea".
 */

export type CutVerdict = "kill" | "defer";

export type Cut = {
  /** 1 to 6, in the order Astra strikes the phrases. */
  id: number;
  verdict: CutVerdict;
  /** The word or two a pill shows once the phrase is cut. */
  label: string;
  reason: string;
};

export const CUTS: Cut[] = [
  { id: 1, verdict: "kill", label: "super-app", reason: "Six products in one. Start with the one people asked for." },
  { id: 2, verdict: "defer", label: "diet plans", reason: "3 of the 40 gym owners asked brought it up." },
  { id: 3, verdict: "kill", label: "supplements", reason: "Thin margins and a crowded shelf." },
  { id: 4, verdict: "defer", label: "form-check", reason: "Wanted, but it is a second product." },
  { id: 5, verdict: "defer", label: "wearable band", reason: "Hardware and big-company sales can wait for revenue." },
  { id: 6, verdict: "defer", label: "big chains", reason: "Indie gym owners feel this most. Start there." },
];

/**
 * The idea, in order, as runs that are either kept (0) or belong to one cut. Commas and
 * joining words travel with the phrase they belong to, so what is left reads
 * "A booking tool for indie gyms."
 */
const RUNS: Array<[own: number, text: string]> = [
  [0, "A "],
  [1, "fitness super-app with a "],
  [0, "booking tool"],
  [2, ", diet plans from trainers"],
  [3, ", a supplements marketplace"],
  [4, ", AI form-check on your phone camera"],
  [5, ", a wearable band and corporate wellness, "],
  [0, "for indie gyms"],
  [6, ", big chains, yoga studios, and maybe personal trainers too"],
  [0, "."],
];

export type Token = {
  i: number;
  text: string;
  /** 0 when kept, otherwise the id of the cut that takes it. */
  own: number;
  /** True when no space separates it from the token before (a comma, the full stop). */
  glue: boolean;
  punct: boolean;
};

function tokenize(): Token[] {
  const out: Token[] = [];
  let spaceBefore = true;
  for (const [own, text] of RUNS) {
    let word = "";
    const flush = () => {
      if (!word) return;
      out.push({ i: out.length, text: word, own, glue: !spaceBefore && out.length > 0, punct: /^[,.]+$/.test(word) });
      word = "";
      spaceBefore = false;
    };
    for (const ch of text) {
      if (ch === " ") {
        flush();
        spaceBefore = true;
      } else if (ch === "," || ch === ".") {
        flush();
        word = ch;
        flush();
      } else {
        word += ch;
      }
    }
    flush();
  }
  return out;
}

export const TOKENS: Token[] = tokenize();

/** The idea as typed, in one string, for screen readers. */
export const IDEA_TEXT = RUNS.map(([, t]) => t).join("");

/** What survives: one word per entry, with any glued punctuation, and the tokens it came from. */
export const KEPT_WORDS: { text: string; from: number[] }[] = TOKENS.filter((t) => t.own === 0).reduce<{ text: string; from: number[] }[]>(
  (words, t) => {
    const last = words[words.length - 1];
    if (t.glue && last) {
      last.text += t.text;
      last.from.push(t.i);
    } else words.push({ text: t.text, from: [t.i] });
    return words;
  },
  [],
);

export const KEPT_TEXT = KEPT_WORDS.map((w) => w.text).join(" ");

const isWord = (t: Token) => !t.punct;

/** Words cut by each strike, and the running total after each: 4, 8, 11, 17, 23, 32. */
export const CUT_SO_FAR: number[] = CUTS.map((c) => TOKENS.filter((t) => t.own === c.id && isWord(t)).length).reduce<number[]>(
  (sums, n) => [...sums, (sums[sums.length - 1] ?? 0) + n],
  [],
);

export const WORDS_CUT = CUT_SO_FAR[CUT_SO_FAR.length - 1];

/**
 * When each phrase is struck, in seconds from the start of the edit: a pause, a strike,
 * two in quick succession, a pause, and so on (mood 4's rhythm, slowed a little).
 */
export const STRIKE_AT = [0.5, 1.05, 1.32, 1.9, 2.18, 2.66];
