// Ordered (Bayer) dither, drawn as tiny SVG tiles. The client's component sat
// on a grainy dithered gradient; in this mood that texture leaves the
// background and survives only inside the marker band and the lilac pills.
//
// Everything is computed from fixed numbers, so the server and the browser
// produce the same strings.

const BAYER_8 = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
];

const ROWS = 8;

/**
 * Path data for a strip `cols` cells long and eight cells tall. `level`
 * gives the share of cells filled at each column, from 0 to 1. The strip
 * tiles vertically without a seam.
 */
function strip(cols: number, level: (t: number) => number): string {
  let d = "";
  for (let y = 0; y < ROWS; y++) {
    let run = 0;
    for (let x = 0; x <= cols; x++) {
      const on =
        x < cols &&
        level((x + 0.5) / cols) > (BAYER_8[y][x % 8] + 0.5) / 64;
      if (on) {
        run++;
      } else if (run) {
        d += `M${x - run} ${y}h${run}v1h-${run}z`;
        run = 0;
      }
    }
  }
  return d;
}

function tile(cols: number, fill: string, level: (t: number) => number) {
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${cols} ${ROWS}' ` +
    `preserveAspectRatio='none' shape-rendering='crispEdges'>` +
    `<path fill='${fill}' d='${strip(cols, level)}'/></svg>`;
  return `url("data:image/svg+xml,${svg
    .replace(/#/g, "%23")
    .replace(/</g, "%3C")
    .replace(/>/g, "%3E")}")`;
}

const ease = (t: number) => t * t * (3 - 2 * t);

/** The band's colour. It is laid over the page with multiply, so it is mixed
 *  a little brighter than the lime it lands on (see --band in the CSS). */
const BAND = "#e9ff60";

export const DITHER_ROWS = ROWS;

/** Columns in each tile; the CSS multiplies these by its cell size. */
export const DITHER_COLS = {
  fade: 32,
  fadeShort: 20,
  pool: 56,
  sheen: 44,
} as const;

/**
 * The tiles, as CSS `url()` values:
 * - fadeLime / fadeWhite: a band running dry, solid at the left and gone at
 *   the right;
 * - pool: darker marker ink where the stroke lands, thinning to nothing;
 * - sheen: a lighter lilac gathering toward the right end of a defer pill.
 */
export const DITHER = {
  fadeLime: tile(DITHER_COLS.fade, BAND, (t) => 1 - ease(t)),
  fadeLimeShort: tile(DITHER_COLS.fadeShort, BAND, (t) => 1 - ease(t)),
  fadeWhite: tile(DITHER_COLS.fade, "#ffffff", (t) => 1 - ease(t)),
  fadeWhiteShort: tile(DITHER_COLS.fadeShort, "#ffffff", (t) => 1 - ease(t)),
  pool: tile(DITHER_COLS.pool, "#cfe93a", (t) => 0.5 * (1 - ease(t))),
  sheen: tile(DITHER_COLS.sheen, "#dcd6f3", (t) => 0.56 * ease(t)),
} as const;
