// The sample run for mood 4: one founder's run-on idea and what Astra cuts
// from it. Everything here is illustrative and the page says so.

export type Verdict = "kill" | "defer";

export type Cut = {
  /** 1 to 6, in the order the phrases are struck. */
  id: number;
  verdict: Verdict;
  /** The whole phrase, as an open pill shows it. */
  phrase: string;
  /** The word or two of it that a shut pill shows. Short enough to need no
   *  ellipsis, and always part of the phrase's first line. */
  label: string;
  /** For a long phrase, the words an open pill sets on a second line. */
  more?: string;
  reason: string;
};

export const CUTS: Cut[] = [
  {
    id: 1,
    verdict: "kill",
    phrase: "fitness super-app with a",
    label: "super-app",
    reason: "Six products in one. Start with the one people asked for.",
  },
  {
    id: 2,
    verdict: "defer",
    phrase: "diet plans from trainers",
    label: "diet plans",
    reason: "3 of the 40 gym owners asked brought it up.",
  },
  {
    id: 3,
    verdict: "kill",
    phrase: "a supplements marketplace",
    label: "supplements",
    reason: "Thin margins and a crowded shelf.",
  },
  {
    id: 4,
    verdict: "defer",
    phrase: "AI form-check on your phone camera",
    label: "form-check",
    reason: "Wanted, but it is a second product.",
  },
  {
    id: 5,
    verdict: "defer",
    phrase: "a wearable band and corporate wellness",
    label: "wearable band",
    reason: "Hardware and big-company sales can wait for revenue.",
  },
  {
    id: 6,
    verdict: "defer",
    phrase: "big chains, yoga studios, and maybe personal trainers too",
    label: "big chains",
    more: "maybe personal trainers too",
    reason: "Indie gym owners feel this most. Start there.",
  },
];

/**
 * A phrase as an open pill sets it: the words before its label, the label,
 * and the words after it on the same line. A shut pill shows the label alone,
 * so opening one un-squeezes the phrase around it.
 */
export function unfold(cut: Cut) {
  const line = cut.more
    ? cut.phrase.slice(0, cut.phrase.length - cut.more.length).trimEnd()
    : cut.phrase;
  const at = Math.max(0, line.indexOf(cut.label));
  return {
    before: line.slice(0, at),
    after: line.slice(at + cut.label.length),
  };
}

/**
 * The idea, in order, as runs of text that are either kept (own 0) or belong
 * to one cut. Commas and joining words travel with the phrase they belong
 * to, so that what is left reads "A booking tool for indie gyms."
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

export type Piece = {
  /** Position in the paragraph. */
  i: number;
  text: string;
  /** 0 when kept, otherwise the id of the cut that takes it. */
  own: number;
  /** True when no space separates it from the piece before. */
  glue: boolean;
  /** True when it is punctuation standing by itself. */
  punct: boolean;
};

function tokenize(): Piece[] {
  const out: Piece[] = [];
  let spaceBefore = true;
  for (const [own, text] of RUNS) {
    let word = "";
    const flush = () => {
      if (!word) return;
      out.push({
        i: out.length,
        text: word,
        own,
        glue: !spaceBefore && out.length > 0,
        punct: /^[,.]+$/.test(word),
      });
      word = "";
      spaceBefore = false;
    };
    for (const ch of text) {
      if (ch === " ") {
        flush();
        spaceBefore = true;
      } else {
        word += ch;
      }
    }
    flush();
  }
  return out;
}

export const PIECES: Piece[] = tokenize();

/** Pieces that are never separated by a line break ("tool" and its comma). */
export const UNITS: Piece[][] = PIECES.reduce<Piece[][]>((units, piece) => {
  if (piece.glue) units[units.length - 1].push(piece);
  else units.push([piece]);
  return units;
}, []);

export const KEPT: Piece[] = PIECES.filter((p) => p.own === 0);

const isWord = (p: Piece) => !p.punct;

/** Words in the whole idea, and in each cut. */
export const TOTAL_WORDS = PIECES.filter(isWord).length;
export const WORDS_IN_CUT: number[] = CUTS.map(
  (cut) => PIECES.filter((p) => p.own === cut.id && isWord(p)).length,
);
/** Running total of words cut after each strike: 4, 8, 11, 17, 23, 32. */
export const CUT_SO_FAR: number[] = WORDS_IN_CUT.reduce<number[]>(
  (sums, n) => [...sums, (sums[sums.length - 1] ?? 0) + n],
  [],
);
export const WORDS_CUT = CUT_SO_FAR[CUT_SO_FAR.length - 1];

export const IDEA_TEXT = RUNS.map(([, text]) => text).join("");
export const KEPT_TEXT = "A booking tool for indie gyms.";

export const PLACEHOLDER = "Describe your business idea…";
