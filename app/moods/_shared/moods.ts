// The four brand moods and where each came from. The pictures are the
// client's own Pinterest pins, kept in public/refs as references only.

export type MoodId = 1 | 2 | 3 | 4;

export type Ref = {
  /** Number of the pin, as in design/refs/yours. */
  n: string;
  w: number;
  h: number;
  /** What this mood takes from the picture. */
  took: string;
};

export type Mood = {
  id: MoodId;
  name: string;
  /** The question this mood answers for a founder lost in ideas. */
  answers: string;
  sentence: string;
  feeling: string;
  component: string;
  rework: string;
  logo: string;
  refs: Ref[];
};

export const MOODS: Mood[] = [
  {
    id: 1,
    name: "One Light",
    answers: "Where to face",
    sentence:
      "Being lost in ideas is standing in a bright fog with nothing to face; Meridian is the one light that comes on in it, and the light turns out to be where you type your idea.",
    feeling:
      "A beat of quiet and scale, then the click: that glowing shape is a text box and it is waiting for me. Other people are already in the room.",
    component: "connected-carousel",
    rework:
      "The centre card becomes the lit opening that holds the prompt. The pill slivers become dimmer lights, one for each real showcase. The bridges become necks of glow, so the row reads as one band of light.",
    logo: "A plain rounded rectangle, wider than tall, with the wordmark inside it: flat it is a block, lit it is the light on the wall.",
    refs: [
      { n: "48", w: 540, h: 720, took: "The room itself: a peach haze, one pink light, people facing it" },
      { n: "49", w: 485, h: 720, took: "A second pair: lavender room, white light" },
      { n: "50", w: 540, h: 720, took: "A third pair: cyan field, pink light, one person" },
      { n: "40", w: 1000, h: 667, took: "Being lost: people in fog, facing every way" },
      { n: "42", w: 404, h: 720, took: "The fog as a happy place" },
      { n: "46", w: 720, h: 720, took: "Light pooling on the floor in front of an opening" },
      { n: "45", w: 540, h: 720, took: "Glow that steps down in soft bands" },
      { n: "47", w: 597, h: 720, took: "Scale: one small figure under one large light. Structure only; the mood stays bright" },
      { n: "09", w: 576, h: 720, took: "A wordmark sitting inside a lit shape" },
    ],
  },
  {
    id: 2,
    name: "The Date",
    answers: "When it pays",
    sentence:
      "A founder stays lost for as long as the answer is “someday”; Meridian turns someday into a day, the date this idea starts paying for itself, and shows the nights and weekends between now and then.",
    feeling:
      "A small jolt: that is a real day and it is not far off. I start counting weekends.",
    component: "agency-bento-grid",
    rework:
      "Every card tells time. The count-up becomes the date rolling from today to the forecast day. The tile grid where portraits lit up becomes weeks of day squares filling from today, with weekends drawn larger. One pen loop circles the day.",
    logo: "A lowercase m with its full stop, the m of a.m. and p.m., ringed by one pen loop like a date on a calendar.",
    refs: [
      { n: "38", w: 509, h: 720, took: "Giant numerals, a date, and one orange sheet laid over the part that matters" },
      { n: "34", w: 509, h: 720, took: "A numeral as the biggest thing on the sheet" },
      { n: "32", w: 509, h: 720, took: "A date set large as a graphic; an hour written 12.00" },
      { n: "39", w: 640, h: 640, took: "Orange, white and black; tiny lowercase navigation" },
      { n: "36", w: 1280, h: 720, took: "A strict ruled sheet with one orange band" },
      { n: "26", w: 576, h: 720, took: "Small instruments on pale tiles; an orange dial" },
      { n: "16", w: 576, h: 720, took: "A calendar of dots filling in" },
      { n: "12", w: 960, h: 720, took: "Black pill widgets on cool grey; a week of bars" },
      { n: "27", w: 945, h: 720, took: "A bento with tight gutters and a clock in the corner" },
    ],
  },
  {
    id: 3,
    name: "Noon Line",
    answers: "How it becomes real",
    sentence:
      "Ideas go round a founder’s head and never land; Meridian is the fixed line they have to cross. Before it (a.m.) an idea is a sentence; after it (p.m.) it is a product.",
    feeling:
      "Pull: everything left of the line is a maybe and everything right of it exists. I want my sentence on the right-hand side.",
    component: "tilted-grid-hero",
    rework:
      "Each tile gets two faces: an idea in coarse pixels and a finished product screen. The band flows left to right across a fixed centre line, and the tile on the line shows both at once, cut exactly at the line.",
    logo: "The wordmark cut by one upright line between “Meri” and “dian”, soft before it and solid after.",
    refs: [
      { n: "18", w: 1260, h: 720, took: "A curved band of made things streaming past" },
      { n: "21", w: 397, h: 720, took: "The same band over a prompt box" },
      { n: "23", w: 1200, h: 630, took: "A stream passing through one fixed point" },
      { n: "20", w: 720, h: 720, took: "A picture built from coarse pixels" },
      { n: "13", w: 540, h: 720, took: "Blur resolving into dots" },
      { n: "05", w: 962, h: 720, took: "One thing in three states, side by side" },
      { n: "01", w: 861, h: 720, took: "Frosted, blurred and clear" },
      { n: "04", w: 956, h: 720, took: "Cobalt haze clearing to pale; a white mark" },
      { n: "33", w: 509, h: 720, took: "Zones of coloured light meeting at an edge; a tick ruler" },
      { n: "31", w: 576, h: 720, took: "Ultramarine with thin wide type; the hours of one moment round the world" },
    ],
  },
  {
    id: 4,
    name: "The Edit",
    answers: "What to build",
    sentence:
      "A founder’s idea is a run-on sentence of everything they could build; Meridian is the editor who crosses most of it out while you watch and hands back the one line worth your nights and weekends.",
    feeling:
      "A jolt, because the biggest words on the page are being crossed out, then relief: somebody finally said which part matters.",
    component: "unlimited-design-hero",
    rework:
      "The headline becomes a paragraph-long idea. The pills inside it become the struck phrases, squeezed shut and tagged defer or kill; hovering one shows the reason. The status badge counts the words cut.",
    logo: "The wordmark with a single strike line running in from the left and stopping at the M: the one word that was not cut.",
    refs: [
      { n: "24", w: 576, h: 720, took: "A paragraph as the hero: a few words black, the rest grey" },
      { n: "07", w: 1280, h: 720, took: "Words woven with pills, faces and a tick" },
      { n: "22", w: 853, h: 720, took: "Objects set inside the sentence" },
      { n: "11", w: 576, h: 720, took: "A coloured square and dot as a tag; one tag active" },
      { n: "37", w: 763, h: 720, took: "One word huge; a list with one item kept" },
      { n: "14", w: 1280, h: 720, took: "Black command pills; prompt to product" },
      { n: "29", w: 960, h: 720, took: "A lilac band through the picture" },
    ],
  },
];

export function getMood(id: MoodId): Mood {
  const mood = MOODS.find((m) => m.id === id);
  if (!mood) throw new Error(`No mood ${id}`);
  return mood;
}
