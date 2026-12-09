import type { CSSProperties } from "react";
import { icons as ph, type IconifyJSON } from "@iconify-json/ph";
import { icons as hugeicons } from "@iconify-json/hugeicons";
import { icons as solar } from "@iconify-json/solar";
import { icons as iconoir } from "@iconify-json/iconoir";
import { icons as lucide } from "@iconify-json/lucide";
import { getIconData } from "@iconify/utils/lib/icon-set/get-icon";
import { iconToSVG } from "@iconify/utils/lib/svg/build";

/*
 * Open-source icon libraries for Meridian (brand guidelines, chapter 7).
 *
 *   import { LibIcon, MeridianIcon } from "../_ds/icon-lib";
 *   <MeridianIcon name="search" size={20} />            the brand's icon for a concept
 *   <MeridianIcon name="send" label="Send" />            standalone: give it a label
 *   <LibIcon set="ph" name="arrow-right" size={20} />    any icon from any candidate set
 *
 * Icons are read from the Iconify JSON packages at render time and written out
 * as inline SVG: no network, no client JavaScript, currentColor throughout.
 *
 * Server components only. The sets are megabytes of JSON; importing this file
 * from a "use client" module would ship them to the browser.
 *
 * To swap the library, change MERIDIAN_ICONS (and LIGHT just below it). Every
 * <MeridianIcon> follows. Once the owner has chosen, drop the other sets from
 * ICON_SETS so their JSON is no longer loaded.
 */

export const ICON_SETS = { ph, hugeicons, solar, iconoir, lucide } satisfies Record<string, IconifyJSON>;

export type IconSet = keyof typeof ICON_SETS;
export type IconId = `${IconSet}:${string}`;

/* ---------- The swap point ---------- */

/** Meridian's concepts, each mapped to one icon in the chosen library (Phosphor, regular weight). */
export const MERIDIAN_ICONS = {
  /* Meridian's own ideas */
  idea: "ph:lightbulb",
  build: "ph:hammer",
  defer: "ph:hourglass-medium",
  kill: "ph:x-circle",
  verdict: "ph:list-checks",
  forecast: "ph:chart-line-up",
  revenue: "ph:coins",
  hardware: "ph:cpu",
  chat: "ph:chat-circle",
  /** For comparison only: DESIGN.md names Astra in words and draws no sparkles. */
  ai: "ph:sparkle",

  /* The seven stages (see STAGE_CONCEPT) */
  target: "ph:target",
  positioning: "ph:compass",
  workflows: "ph:flow-arrow",
  mvp: "ph:app-window",
  deploy: "ph:globe-simple",
  market: "ph:megaphone-simple",

  /* Navigation */
  "arrow-right": "ph:arrow-right",
  "arrow-left": "ph:arrow-left",
  "arrow-up-right": "ph:arrow-up-right",
  external: "ph:arrow-square-out",
  "chevron-right": "ph:caret-right",
  "chevron-left": "ph:caret-left",
  "chevron-down": "ph:caret-down",
  "chevron-up": "ph:caret-up",
  menu: "ph:list",
  more: "ph:dots-three",
  home: "ph:house",
  search: "ph:magnifying-glass",

  /* Actions */
  plus: "ph:plus",
  minus: "ph:minus",
  close: "ph:x",
  check: "ph:check",
  edit: "ph:pencil-simple",
  trash: "ph:trash",
  copy: "ph:copy",
  link: "ph:link-simple",
  share: "ph:export",
  download: "ph:download-simple",
  upload: "ph:upload-simple",
  filter: "ph:funnel-simple",
  settings: "ph:gear-six",
  send: "ph:paper-plane-tilt",
  attachment: "ph:paperclip",
  replay: "ph:arrow-counter-clockwise",
  play: "ph:play",
  pause: "ph:pause",

  /* Objects */
  file: "ph:file-text",
  folder: "ph:folder-simple",
  calendar: "ph:calendar-blank",
  clock: "ph:clock",
  chart: "ph:chart-bar",
  lock: "ph:lock-simple",
  eye: "ph:eye",
  bell: "ph:bell-simple",

  /* People and conversation */
  user: "ph:user",
  users: "ph:users",
  help: "ph:question",
  info: "ph:info",
  alert: "ph:warning-circle",
  warning: "ph:warning",
} as const satisfies Record<string, IconId>;

/** How the chosen library spells its light weight, for icons at 32px and above. Identity if it has none. */
const LIGHT = (id: IconId): IconId => `${id}-light` as IconId;

/* ---------- End of the swap point ---------- */

export type MeridianIconName = keyof typeof MERIDIAN_ICONS;

/** The concept for each stage, keyed by `Stage.short` in app/_brand/content.ts. */
export const STAGE_CONCEPT: Record<string, MeridianIconName> = {
  idea: "idea",
  users: "target",
  positioning: "positioning",
  workflows: "workflows",
  mvp: "mvp",
  deploy: "deploy",
  market: "market",
};

type Built = { viewBox: string; body: string };
const built = new Map<string, Built | null>();

/** Give ids inside an icon a stable prefix so two different icons never share one. */
function scopeIds(body: string, prefix: string) {
  if (!body.includes('id="')) return body;
  const ids = [...body.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  return ids.reduce((b, id) => b.split(`"${id}"`).join(`"${prefix}${id}"`).split(`#${id}`).join(`#${prefix}${id}`), body);
}

function build(set: IconSet, name: string): Built | null {
  const key = `${set}:${name}`;
  const hit = built.get(key);
  if (hit !== undefined) return hit;
  const data = getIconData(ICON_SETS[set], name);
  let out: Built | null = null;
  if (data) {
    const svg = iconToSVG(data);
    out = { viewBox: svg.attributes.viewBox, body: scopeIds(svg.body, `${set}-${name}-`) };
  }
  built.set(key, out);
  return out;
}

/** True when the set has this icon (aliases included). */
export function hasIcon(set: IconSet, name: string) {
  return build(set, name) !== null;
}

export type LibIconProps = {
  set: IconSet;
  name: string;
  /** Rendered size in px. 20 in dense UI, 24 elsewhere. */
  size?: number;
  /** Give a label when the icon stands alone and carries meaning; otherwise it is hidden from screen readers. */
  label?: string;
  className?: string;
  style?: CSSProperties;
};

/** One icon from one of the candidate sets, as inline SVG. */
export function LibIcon({ set, name, size = 24, label, className, style }: LibIconProps) {
  const icon = build(set, name);
  if (!icon) {
    if (process.env.NODE_ENV !== "production") throw new Error(`Unknown icon ${set}:${name}`);
    return null;
  }
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox={icon.viewBox}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      className={className}
      style={{ flex: "none", ...style }}
      dangerouslySetInnerHTML={{ __html: icon.body }}
    />
  );
}

/** Split an Iconify id ("ph:arrow-right") into its set and name. */
export function splitId(id: IconId): { set: IconSet; name: string } {
  const i = id.indexOf(":");
  return { set: id.slice(0, i) as IconSet, name: id.slice(i + 1) };
}

/** Meridian's icon for a concept, from the chosen library. */
export function MeridianIcon({
  name,
  weight = "regular",
  ...rest
}: Omit<LibIconProps, "set" | "name"> & { name: MeridianIconName; weight?: "regular" | "light" }) {
  const id: IconId = weight === "light" ? LIGHT(MERIDIAN_ICONS[name]) : MERIDIAN_ICONS[name];
  return <LibIcon {...splitId(id)} {...rest} />;
}
