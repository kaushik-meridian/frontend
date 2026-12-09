// Reads where the browser broke the idea into rows and turns that into a
// frozen layout: each row is a list of kept words, spaces and struck-phrase
// fragments with known widths. Freezing the rows is what lets a phrase
// squeeze shut and the words after it close up without any word jumping to
// another line.

import { CUTS, PIECES, type Piece, type Verdict } from "./idea";

export type WordItem = { kind: "word"; key: string; piece: Piece };

export type SpaceItem = {
  kind: "space";
  key: string;
  width: number;
  /** Id of the cut this space closes up with, or 0 if it stays. */
  cut: number;
};

export type Strike = {
  left: number;
  width: number;
  /** Milliseconds after the phrase is struck that this row's line starts. */
  delay: number;
  dur: number;
};

export type FragItem = {
  kind: "frag";
  key: string;
  cut: number;
  verdict: Verdict;
  pieces: Piece[];
  width: number;
  /** True for the one fragment of a phrase that becomes its pill. */
  pill: boolean;
  /** Width once squeezed shut: the pill's face, or nothing. */
  shut: number;
  /** Space to leave before the pill when it would touch what is before it. */
  gap: number;
  strike: Strike | null;
  /** When its words turn grey, for a fragment with no line of its own. */
  delay: number;
};

export type Item = WordItem | SpaceItem | FragItem;

export type Layout = {
  rows: Item[][];
  /** How long each phrase takes to strike, all its rows together. */
  strikeMs: number[];
};

/** A fixed stand-in for chance, so the line ends are uneven but repeatable. */
function jitter(a: number, b: number) {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function measure(para: HTMLElement): Layout | null {
  const els = Array.from(para.querySelectorAll<HTMLElement>("[data-i]"));
  if (els.length !== PIECES.length) return null;

  const fs = parseFloat(getComputedStyle(para).fontSize);
  const measureWidth = para.getBoundingClientRect().width;
  const rects = els.map((el) => el.getBoundingClientRect());
  const faceWidth = (v: Verdict) =>
    para
      .querySelector<HTMLElement>(`[data-ruler="${v}"]`)
      ?.getBoundingClientRect().width ?? fs * 1.6;
  const faces: Record<Verdict, number> = {
    kill: faceWidth("kill"),
    defer: faceWidth("defer"),
  };

  // Rows, from the tops of the words.
  const rowsOfPieces: Piece[][] = [];
  let top = -Infinity;
  PIECES.forEach((piece, i) => {
    if (Math.abs(rects[i].top - top) > fs * 0.5) {
      rowsOfPieces.push([]);
      top = rects[i].top;
    }
    rowsOfPieces[rowsOfPieces.length - 1].push(piece);
  });

  const rows: Item[][] = rowsOfPieces.map((row, r) => {
    const items: Item[] = [];
    let k = 0;
    while (k < row.length) {
      const piece = row[k];
      if (k > 0 && !piece.glue) {
        items.push({
          kind: "space",
          key: `s${piece.i}`,
          width: rects[piece.i].left - rects[row[k - 1].i].right,
          cut: 0,
        });
      }
      if (piece.own === 0) {
        items.push({ kind: "word", key: `w${piece.i}`, piece });
        k++;
        continue;
      }
      let j = k;
      while (j + 1 < row.length && row[j + 1].own === piece.own) j++;
      const pieces = row.slice(k, j + 1);
      const last = pieces[pieces.length - 1];
      items.push({
        kind: "frag",
        key: `f${piece.own}-${r}`,
        cut: piece.own,
        verdict: CUTS[piece.own - 1].verdict,
        pieces,
        width: rects[last.i].right - rects[piece.i].left,
        pill: false,
        shut: 0,
        gap: 0,
        strike: null,
        delay: 0,
      });
      k = j + 1;
    }
    return items;
  });

  const frags = rows.flatMap((row, r) =>
    row.flatMap((item) => (item.kind === "frag" ? [{ item, r }] : [])),
  );

  // The widest fragment of each phrase is where its pill forms.
  const strikeMs: number[] = [];
  const speed = Math.max(measureWidth, 320) / 190; // px per ms: a full row in 190ms
  for (const cut of CUTS) {
    const own = frags.filter((f) => f.item.cut === cut.id);
    const withWords = own.filter((f) => f.item.pieces.some((p) => !p.punct));
    const widest = withWords.reduce(
      (best, f) => (f.item.width > best.item.width ? f : best),
      withWords[0],
    );
    if (widest) {
      widest.item.pill = true;
      widest.item.shut = faces[cut.verdict];
    }

    // One line per row, drawn one after the other like a pen.
    let t = 0;
    for (const { item, r } of own) {
      item.delay = t;
      const firstWord = item.pieces.find((p) => !p.punct);
      if (!firstWord) continue;
      const last = item.pieces[item.pieces.length - 1];
      const origin = rects[item.pieces[0].i].left;
      const before = (0.05 + 0.09 * jitter(cut.id, r)) * fs;
      const after = (0.04 + 0.13 * jitter(r, cut.id + 7)) * fs;
      const left = rects[firstWord.i].left - origin - before;
      const width = rects[last.i].right - rects[firstWord.i].left + before + after;
      const dur = Math.round(Math.min(210, Math.max(90, width / speed)));
      item.strike = { left, width, delay: t, dur };
      t += dur + 45;
    }
    strikeMs.push(Math.max(0, t - 45));
  }

  // Close-up rules for when phrases have squeezed shut.
  for (const row of rows) {
    let seen: Item | null = null; // the last thing still visible in this row
    row.forEach((item, n) => {
      if (item.kind === "frag") {
        if (item.pill) {
          if (seen && seen.kind !== "space") item.gap = fs * 0.2;
          seen = item;
        } else {
          // Nothing is left of it, so the space after it goes too.
          const next = row[n + 1];
          if (next?.kind === "space") next.cut = item.cut;
        }
      } else if (item.kind === "word") {
        seen = item;
      } else if (item.cut === 0) {
        seen = item;
      }
    });
  }

  return { rows, strikeMs };
}
