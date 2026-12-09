import { Icon, type IconName } from "../../_ds/icons";

/*
 * Icons for the components chapter, from the shared set in
 * app/_ds/icons.tsx, at the kit's dense size (20px). `<I.plus />` is short
 * for `<Icon name="plus" size={20} />`. Two glyphs the set does not have yet
 * (offline, sort) are drawn here to the same rules.
 */

type P = { size?: number };

const make = (name: IconName) => {
  const C = ({ size = 20 }: P) => <Icon name={name} size={size} />;
  C.displayName = `I.${name}`;
  return C;
};

function Own({ size = 20, d }: { size?: number; d: string[] }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={(1.5 * 24) / size} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none" }}>
      {d.map((x) => (
        <path key={x} d={x} />
      ))}
    </svg>
  );
}

export const I = {
  arrowRight: make("arrow-right"),
  arrowLeft: make("arrow-left"),
  arrowUpRight: make("arrow-up-right"),
  chevronDown: make("chevron-down"),
  chevronRight: make("chevron-right"),
  plus: make("plus"),
  close: make("close"),
  check: make("check"),
  search: make("search"),
  menu: make("menu"),
  more: make("more"),
  settings: make("settings"),
  share: make("share"),
  copy: make("copy"),
  download: make("download"),
  upload: make("upload"),
  edit: make("edit"),
  trash: make("trash"),
  filter: make("filter"),
  calendar: make("calendar"),
  clock: make("clock"),
  chat: make("chat"),
  send: make("send"),
  attachment: make("attachment"),
  user: make("user"),
  users: make("users"),
  home: make("home"),
  chart: make("chart"),
  file: make("file"),
  folder: make("folder"),
  bell: make("bell"),
  help: make("help"),
  info: make("info"),
  alert: make("alert"),
  eye: make("eye"),
  link: make("link"),
  lock: make("lock"),
  idea: make("idea"),
  target: make("target"),
  positioning: make("positioning"),
  workflows: make("workflows"),
  mvp: make("mvp"),
  deploy: make("deploy"),
  market: make("market"),
  verdict: make("verdict"),
  forecast: make("forecast"),
  hardware: make("hardware"),
  refresh: make("replay"),
  play: make("play"),
  offline: ({ size }: P) => (
    <Own size={size} d={["M4 4l16 16", "M8.6 16.1a4.9 4.9 0 0 1 6.1-.5", "M5.4 12.7a9.4 9.4 0 0 1 3.5-2.3", "M12.1 8.8a9.4 9.4 0 0 1 6.5 3.9", "M2.6 9.3a14 14 0 0 1 3.3-2.4", "M10.2 5.2A14 14 0 0 1 21.4 9.3", "M12 19.25h.01"]} />
  ),
  sort: ({ size }: P) => <Own size={size} d={["m8.5 9.5 3.5-3.5 3.5 3.5", "m8.5 14.5 3.5 3.5 3.5-3.5"]} />,
};
