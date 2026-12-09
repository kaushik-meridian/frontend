// The arithmetic behind the first screen of mood 2 (The Date).
//
// Nothing in this file reads the clock. The caller reads it once, after
// mount, and passes it in, so the server and the browser render the same
// placeholders and the real dates only appear in the browser.

/** The example idea's forecast: this many days after today. */
export const DAYS_OUT = 96;

export const EXAMPLE_IDEA = "AI tutor for CBSE math";

const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export type Day = {
  y: number;
  /** 0 to 11 */
  m: number;
  d: number;
  /** 0 is Monday, 6 is Sunday. */
  dow: number;
};

export type Cell = {
  /** Days from today. Below 0 is before today, above DAYS_OUT is after the forecast. */
  i: number;
  weekend: boolean;
};

export type Wheel = {
  /** The digits this wheel shows, in the order it reaches them. */
  seq: string[];
  /** before[i]: how many steps the wheel has finished before day i begins. */
  before: number[];
  /** turns[i]: whether the wheel steps while day i arrives. */
  turns: boolean[];
};

export type Example = {
  name: string;
  /** DD.MM.YY */
  stamp: string;
  /** "Sunday 2 May 2027" */
  long: string;
};

export type Model = {
  /** Changes when the visitor's day changes. */
  key: string;
  today: Day;
  forecast: Day;
  /** Six wheels: D D M M Y Y. */
  wheels: Wheel[];
  /** Weeks shown by the calendar: enough to hold today and the forecast. */
  weeks: number;
  /** One per square, in day order, starting on the Monday of this week. */
  cells: Cell[];
  /** Month names and the week each one starts in (0 based). */
  months: { week: number; label: string }[];
  /** weekendsBy[i]: full weekends completed by day i. */
  weekendsBy: number[];
  weekends: number;
  /** One per day from today to the forecast: its name, and what it is. */
  notes: { day: string; what: string }[];
  /** "Sunday 14 March 2027" */
  forecastLong: string;
  /** "14.03.27" */
  forecastStamp: string;
  /** "Tuesday 8 December" */
  todayLine: string;
  examples: Example[];
};

const two = (n: number) => String(n).padStart(2, "0");

function dayAfter(base: Date, n: number): Day {
  // Built from calendar parts, so a daylight-saving change cannot move it.
  const dt = new Date(base.getFullYear(), base.getMonth(), base.getDate() + n);
  return {
    y: dt.getFullYear(),
    m: dt.getMonth(),
    d: dt.getDate(),
    dow: (dt.getDay() + 6) % 7,
  };
}

export const stampOf = (day: Day) =>
  `${two(day.d)}.${two(day.m + 1)}.${two(day.y % 100)}`;

export const longOf = (day: Day) =>
  `${WEEKDAYS[day.dow]} ${day.d} ${MONTHS[day.m]} ${day.y}`;

export const shortOf = (day: Day) =>
  `${WEEKDAYS[day.dow].slice(0, 3)} ${day.d} ${MONTHS[day.m].slice(0, 3)}`;

export function buildModel(now: Date): Model {
  const days: Day[] = [];
  for (let i = 0; i <= DAYS_OUT; i++) days.push(dayAfter(now, i));
  const today = days[0];
  const forecast = days[DAYS_OUT];

  // The wheels count through every real date between today and the forecast.
  const digits = days.map((day) => stampOf(day).replaceAll(".", ""));
  const wheels: Wheel[] = [];
  for (let w = 0; w < 6; w++) {
    const seq = [digits[0][w]];
    const before = [0, 0];
    const turns = [false];
    for (let i = 1; i <= DAYS_OUT; i++) {
      const turn = digits[i][w] !== digits[i - 1][w];
      if (turn) seq.push(digits[i][w]);
      turns.push(turn);
      before[i + 1] = before[i] + (turn ? 1 : 0);
    }
    wheels.push({ seq, before, turns });
  }

  // The calendar starts on the Monday of this week and runs to the end of
  // the week that holds the forecast: fourteen weeks or fifteen.
  const lead = today.dow;
  const weeks = Math.ceil((lead + DAYS_OUT + 1) / 7);
  const cells: Cell[] = [];
  for (let c = 0; c < weeks * 7; c++) {
    cells.push({ i: c - lead, weekend: c % 7 >= 5 });
  }

  // A month is named over the week that holds its first day. The first week
  // is named after today's month, so a month that starts later in that same
  // week moves one week along.
  const months: { week: number; label: string }[] = [
    { week: 0, label: MONTHS[today.m].slice(0, 3).toLowerCase() },
  ];
  for (let i = 1; i <= DAYS_OUT; i++) {
    if (days[i].d !== 1) continue;
    const week = Math.max(1, Math.floor((lead + i) / 7));
    if (week >= weeks) continue;
    months.push({ week, label: MONTHS[days[i].m].slice(0, 3).toLowerCase() });
  }

  // A weekend counts when both its Saturday and its Sunday fall between
  // today and the forecast day, inclusive.
  const weekendsBy: number[] = [];
  let weekends = 0;
  for (let i = 0; i <= DAYS_OUT; i++) {
    if (days[i].dow === 6 && i >= 1) weekends += 1;
    weekendsBy.push(weekends);
  }

  // What each square says about itself when it is pointed at.
  const notes = days.map((day, i) => {
    const name = `${WEEKDAYS[day.dow]} ${day.d} ${MONTHS[day.m]}`;
    let what = "A weeknight.";
    if (i === 0) what = "Today.";
    else if (i === DAYS_OUT) what = "The day. Example forecast.";
    else if (day.dow === 5 && i + 1 <= DAYS_OUT) {
      what = `Weekend ${weekendsBy[i] + 1} of ${weekends}.`;
    } else if (day.dow === 6) what = `Weekend ${weekendsBy[i]} of ${weekends}.`;
    return { day: name, what };
  });

  const example = (name: string, after: number): Example => {
    const day = dayAfter(now, after);
    return { name, stamp: stampOf(day), long: longOf(day) };
  };

  return {
    key: `${today.y}-${today.m}-${today.d}`,
    today,
    forecast,
    wheels,
    weeks,
    cells,
    months,
    weekendsBy,
    weekends,
    notes,
    forecastLong: longOf(forecast),
    forecastStamp: stampOf(forecast),
    todayLine: `${WEEKDAYS[today.dow]} ${today.d} ${MONTHS[today.m]}`,
    examples: [
      example("A booking tool for indie gyms", 145),
      example("D2C skincare brand", 223),
      example(EXAMPLE_IDEA, DAYS_OUT),
    ],
  };
}

/* ------------------------------------------------------------------ */
/* The count: when each day ticks over.                                */
/* ------------------------------------------------------------------ */

export type Schedule = {
  /** start[i]: when day i begins to arrive, in ms. start[0] is unused. */
  start: number[];
  /** dur[i]: how long its tick takes. */
  dur: number[];
  /** snap[i]: slow enough to land with a small overshoot. */
  snap: boolean[];
  /** When the last tick has settled. */
  end: number;
};

// The counter starts slowly enough to read (08, 09, 10), runs fast through
// the weeks, and slows again so the last days land one by one.
const HEAD = [200, 140, 98, 68, 48, 34, 24, 17, 13];
const TAIL = [13, 18, 25, 35, 49, 68, 94, 128, 170, 220, 280];
const CRUISE = 10;
const LAST = 300;

export function buildSchedule(n: number = DAYS_OUT): Schedule {
  const start = [0, 0];
  const dur = [0];
  const snap = [false];
  for (let i = 1; i <= n; i++) {
    // The gap between the start of tick i and the start of tick i + 1.
    let gap = CRUISE;
    if (i <= HEAD.length) gap = HEAD[i - 1];
    else if (i >= n - TAIL.length) gap = TAIL[i - (n - TAIL.length)] ?? LAST;
    if (i === n) gap = LAST;
    dur[i] = i === n ? LAST : Math.min(gap, 130);
    snap[i] = gap >= 68;
    start[i + 1] = start[i] + gap;
  }
  return { start, dur, snap, end: start[n] + dur[n] };
}

/** Ease that lands a little past its mark and settles back. */
export function overshoot(x: number, s: number): number {
  const t = x - 1;
  return 1 + (s + 1) * t * t * t + s * t * t;
}

/* ------------------------------------------------------------------ */
/* The seven stages (real copy).                                       */
/* ------------------------------------------------------------------ */

export const STAGES = [
  {
    key: "idea",
    title: "Brainstorm idea",
    line: "Astra pressure-tests your idea in chat: market, moat, and who pays.",
  },
  {
    key: "users",
    title: "Target ideal users",
    line: "Builds a synthetic market synced to real users; finds who feels the pain most.",
  },
  {
    key: "positioning",
    title: "Build positioning",
    line: "Positions you against live competitors on a map, not a hunch.",
  },
  {
    key: "workflows",
    title: "Shape workflows",
    line: "Turns validated signals into product workflows and a feature pipeline.",
  },
  {
    key: "mvp",
    title: "Develop MVP",
    line: "Vibe-codes the MVP with coding agents from your validated spec.",
  },
  {
    key: "deploy",
    title: "Deploy and release",
    line: "One-click deploys, a production URL, and a changelog per release.",
  },
  {
    key: "market",
    title: "Market to socials",
    line: "Drafts launch posts and pushes them to LinkedIn and your channels.",
  },
] as const;

/* ------------------------------------------------------------------ */
/* The pen loop.                                                       */
/* ------------------------------------------------------------------ */

type Point = [number, number];

const f = (v: number) => v.toFixed(2);

/**
 * The path of one pen stroke, as n + 1 points, fitted exactly inside the box
 * given by its four reaches from 0,0 (left and up are positive distances).
 * It starts at the upper right, goes round against the clock the way a right
 * hand circles a date, and runs on past its own start, wider than it began.
 * Fixed numbers, no randomness: the same loop every time.
 */
function loopPoints(
  left: number,
  right: number,
  up: number,
  down: number,
  n: number,
): Point[] {
  const from = -0.72; // radians: upper right
  const sweep = -(Math.PI * 2 + 1.2); // a full turn and a bit more
  const tilt = -0.16;
  const raw: Point[] = [];
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  for (let k = 0; k <= n; k++) {
    const p = k / n;
    const a = from + sweep * p;
    // Tighter where it starts, wider where it ends, so the tail clears the
    // start instead of meeting it.
    const grow = 0.84 + 0.3 * Math.pow(p, 1.5);
    const wobble = 1 + 0.05 * Math.sin(2 * a + 0.9) + 0.026 * Math.sin(3 * a + 2.2);
    const x = 1.18 * grow * wobble * Math.cos(a);
    const y = grow * wobble * Math.sin(a);
    const px = x * Math.cos(tilt) - y * Math.sin(tilt);
    const py = x * Math.sin(tilt) + y * Math.cos(tilt);
    raw.push([px, py]);
    x0 = Math.min(x0, px);
    x1 = Math.max(x1, px);
    y0 = Math.min(y0, py);
    y1 = Math.max(y1, py);
  }
  // Stretch the stroke to the box it was asked to fill.
  const sx = (left + right) / (x1 - x0);
  const sy = (up + down) / (y1 - y0);
  return raw.map(([x, y]) => [(x - x0) * sx - left, (y - y0) * sy - up]);
}

/** The pen's path as one smooth line of even weight. */
export function penLoop(
  left: number,
  right: number,
  up: number,
  down: number,
): string {
  const pts = loopPoints(left, right, up, down, 60);
  // Catmull-Rom through the points, written as cubic curves.
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let k = 0; k < pts.length - 1; k++) {
    const p0 = pts[Math.max(0, k - 1)];
    const p1 = pts[k];
    const p2 = pts[k + 1];
    const p3 = pts[Math.min(pts.length - 1, k + 2)];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}

/**
 * How hard the pen is pressed, along the stroke from 0 to 1. It lands, leans
 * in down the left side and round the bottom, eases off on the way back up,
 * and lifts away over the stretch where it runs past its own start.
 */
function press(p: number): number {
  const lean = 0.84 + 0.34 * Math.pow(Math.sin(Math.PI * Math.min(1, p / 0.9)), 1.3);
  if (p < 0.82) return lean;
  const x = (p - 0.82) / 0.18;
  return lean * (1 - 0.46 * x * x * (3 - 2 * x));
}

export type PenStroke = {
  /** The ink: the pen's path at its changing weight, as one filled shape. */
  body: string;
  /** The path the ink is revealed along, begun and ended a little off the ink. */
  line: string;
  /** How wide the reveal has to be to uncover the ink at its heaviest. */
  cover: number;
};

/**
 * The same loop as penLoop, drawn the way a felt pen draws it: about `weight`
 * wide, heavier where the hand leans in and thin where it lifts away.
 */
export function penStroke(
  left: number,
  right: number,
  up: number,
  down: number,
  weight: number,
): PenStroke {
  const N = 144;
  const pts = loopPoints(left, right, up, down, N);
  // At each point: the unit normal to the path, and half the ink's width.
  const nx: number[] = [];
  const ny: number[] = [];
  const half: number[] = [];
  let widest = 0;
  for (let k = 0; k <= N; k++) {
    const a = pts[Math.max(0, k - 1)];
    const b = pts[Math.min(N, k + 1)];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    nx.push(-dy / len);
    ny.push(dx / len);
    const h = (weight * press(k / N)) / 2;
    half.push(h);
    widest = Math.max(widest, 2 * h);
  }
  const edge = (k: number, side: 1 | -1) =>
    `${f(pts[k][0] + side * nx[k] * half[k])} ${f(pts[k][1] + side * ny[k] * half[k])}`;
  // Along one edge of the ink, round the tip, back along the other edge and
  // round the start.
  let body = `M${edge(0, 1)}`;
  for (let k = 1; k <= N; k++) body += `L${edge(k, 1)}`;
  body += `A${f(half[N])} ${f(half[N])} 0 0 0 ${edge(N, -1)}`;
  for (let k = N - 1; k >= 0; k--) body += `L${edge(k, -1)}`;
  body += `A${f(half[0])} ${f(half[0])} 0 0 0 ${edge(0, 1)}Z`;

  // The reveal follows the middle of the ink. It starts just before the ink
  // does and ends just after, so its square ends never cut the round ones.
  const lead = half[0] + 2;
  const trail = half[N] + 2;
  let line = `M${f(pts[0][0] - ny[0] * lead)} ${f(pts[0][1] + nx[0] * lead)}`;
  for (let k = 0; k <= N; k++) line += `L${f(pts[k][0])} ${f(pts[k][1])}`;
  line += `L${f(pts[N][0] + ny[N] * trail)} ${f(pts[N][1] - nx[N] * trail)}`;

  return { body, line, cover: widest + 3 };
}
