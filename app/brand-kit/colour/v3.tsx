import type { CSSProperties } from "react";
import { StatInLight, VerdictInLight } from "../../_ds/sections";
import { contrast } from "../_bk/color";
import c from "./v3.module.css";

/*
 * Colour v3: why these colours (design/research/colour-psychology.md), the three directions that were
 * weighed, and the light presets. The direction hexes are research data, shown for comparison only;
 * the live palette is DESIGN.md.
 */

const FINDINGS: { title: string; body: string; source: string; use: string }[] = [
  {
    title: "Lightness and saturation outweigh hue",
    body: "Bright, low-saturation colours are felt as calm and liked; saturation raises arousal. This is the best-replicated result in colour emotion research.",
    source: "Valdez & Mehrabian 1994; Gorn et al. 1997",
    use: "Light, soft grounds everywhere. One strong light per view for energy.",
  },
  {
    title: "Single-hue meanings are weak",
    body: "‘Blue means trust’ and ‘blue boosts creativity’ are mostly folklore; the creativity study failed a larger replication. Meaning comes from context.",
    source: "Elliot & Maier 2014; Steele 2014",
    use: "No colour is chosen for a slogan. Structure and proportion carry the meaning.",
  },
  {
    title: "Indigo reads well in both markets",
    body: "In a US–India comparison, blue was linked to happiness in India rather than sadness. A deep indigo signals competence without the SaaS cobalt.",
    source: "Barchard et al.; Labrecque & Milne 2012",
    use: "Oculus indigo for ink and the primary action.",
  },
  {
    title: "Warm against cool",
    body: "The old palette was one cool hue throughout, so nothing warm met anything cool. Premium palettes set warm grounds against a cool, deep ink.",
    source: "Itten’s temperature contrast; Refactoring UI",
    use: "Haze paper and apricot light against indigo ink.",
  },
  {
    title: "Gradients that stay luminous",
    body: "Apricot to cyan turns grey midway in sRGB and in OKLab. Only OKLCH, taken the long way round, stays bright, passing through rose and lavender.",
    source: "Ottosson 2020; MDN colour interpolation",
    use: "Mix light in OKLCH. That path is One Light’s own sequence.",
  },
  {
    title: "Local meaning in India",
    body: "Saffron carries religious and political weight; pure white is a mourning colour in Hindu tradition; pink and indigo carry no such load.",
    source: "Colour symbolism surveys",
    use: "No saffron. Paper is white warmed by apricot.",
  },
];

type Dir = {
  key: string;
  /** Names for paper, mist, ink, action, signature, then the six lights. */
  names: string[];
  name: string;
  idea: string;
  applied?: boolean;
  paper: string;
  mist: string;
  ink: string;
  signature: string;
  onSignature: string;
  action: string;
  onAction: string;
  lights: string[];
  why: string;
  risk: string;
};

const DIRECTIONS: Dir[] = [
  {
    key: "a",
    names: ["Haze", "Apricot hour", "Oculus deep", "Oculus", "Rim Light", "Apricot haze", "Peach glow", "Rose wall", "Pink core", "Lavender room", "Clear cyan"],
    name: "A. One Light",
    idea: "Warm light, deep indigo, one hot pink light.",
    applied: true,
    paper: "#FDF5F0",
    mist: "#F8EAE0",
    ink: "#1E0B6C",
    signature: "#FF4F8B",
    onSignature: "#1E0B6C",
    action: "#2A1CA3",
    onAction: "#FFFFFF",
    lights: ["#F6B596", "#FAD3BC", "#F9C5CB", "#FFF1F5", "#D6D2FF", "#90E3F7"],
    why: "Keeps the mood the founders chose and fits the strongest evidence. No AI peer owns pink with indigo.",
    risk: "Pink can tip toward wellness or beauty if the indigo and the hard-edged light go missing.",
  },
  {
    key: "b",
    names: ["Noon white", "Sunlit linen", "Antimeridian", "Dusk", "Zenith", "Sun disc", "Apricot", "Coral noon", "Lilac shade", "Sky overhead", "Cream"],
    name: "B. High Noon",
    idea: "The sun at its highest against the midnight meridian.",
    paper: "#FCF8EE",
    mist: "#F6EEDA",
    ink: "#280D46",
    signature: "#FBC024",
    onSignature: "#280D46",
    action: "#6B3BAA",
    onAction: "#FFFFFF",
    lights: ["#FEDF80", "#FCBF8E", "#FE9A9D", "#D7BDF8", "#C0CBFC", "#FFF9DF"],
    why: "Maximum warm–cool contrast; reads as ambition and optimism. Ties directly to the name.",
    risk: "Gold can slide to olive or saffron; yellow and violet is loud for a calm product.",
  },
  {
    key: "c",
    names: ["Petal", "Shade", "Noon shade", "Canopy", "Green flash", "Leaf light", "Blush", "Peach", "Butter sun", "Lagoon", "Warm white"],
    name: "C. Green Flash",
    idea: "The green spark at the sun’s rim: a moment of seeing clearly.",
    paper: "#FDF5F2",
    mist: "#E5F2EC",
    ink: "#022820",
    signature: "#22B988",
    onSignature: "#022820",
    action: "#007757",
    onAction: "#FFFFFF",
    lights: ["#B3F2D5", "#FDCDCC", "#FFCBA9", "#FCF0B6", "#ACE7EE", "#FFF9F0"],
    why: "The most original among AI brands; green means go, money and prosperity, which fits revenue.",
    risk: "Close to UI ‘success’ green and Perplexity’s teal; the verdict colours would need remapping.",
  },
];

export function Findings() {
  return (
    <div className={c.findings}>
      {FINDINGS.map((f, i) => (
        <article key={f.title} className={c.finding}>
          <span className={c.findingNum}>{String(i + 1).padStart(2, "0")}</span>
          <h3 className={c.findingTitle}>{f.title}</h3>
          <p className={c.findingBody}>{f.body}</p>
          <p className={c.findingUse}>
            <b>So:</b> {f.use}
          </p>
          <p className={c.findingSource}>{f.source}</p>
        </article>
      ))}
    </div>
  );
}

function stage(d: Dir): CSSProperties {
  const [l0, , , , l4] = d.lights;
  return {
    background: `radial-gradient(60% 78% at 8% 6%, ${l0} 0%, transparent 70%),
      radial-gradient(42% 55% at 72% 30%, color-mix(in srgb, ${d.signature} 18%, transparent) 0%, transparent 72%),
      radial-gradient(64% 72% at 96% 98%, ${l4} 0%, transparent 72%),
      ${d.paper}`,
    color: d.ink,
  };
}

const onColour = (hex: string, ink: string) => (contrast(ink, hex) >= 4.5 ? ink : "#FFFFFF");

export function Directions() {
  return (
    <div className={c.dirs}>
      {DIRECTIONS.map((d) => {
        const core: [string, string, number][] = [
          [d.names[0], d.paper, 34],
          [d.names[1], d.mist, 16],
          [d.names[2], d.ink, 20],
          [d.names[3], d.action, 16],
          [d.names[4], d.signature, 14],
        ];
        return (
          <figure key={d.key} className={c.dir}>
            <div className={c.dirStage} style={stage(d)}>
              <span className={c.dirTag}>
                {d.name}
                {d.applied && <b className={c.applied}>Applied</b>}
              </span>
              <span className={c.dirHead}>
                Know your idea
                <br />
                before you build.
              </span>
              <span className={c.dirActions}>
                <span className={c.dirBtn} style={{ background: d.action, color: d.onAction }}>
                  Start with an idea
                </span>
                <span
                  className={c.dirGlow}
                  style={{ background: d.signature, color: d.onSignature, boxShadow: `0 0 32px 4px color-mix(in srgb, ${d.signature} 45%, transparent)` }}
                >
                  100+ founders
                </span>
              </span>
            </div>
            <div className={c.swatches}>
              {core.map(([name, hex]) => (
                <div key={name} className={c.swatch} style={{ background: hex, color: onColour(hex, d.ink) }}>
                  <b>{name}</b>
                  <span>{hex}</span>
                </div>
              ))}
            </div>
            <div className={c.lightRow}>
              {d.lights.map((l, i) => (
                <div key={l} className={c.lightChip}>
                  <i style={{ background: l }} />
                  <span>{d.names[5 + i]}</span>
                </div>
              ))}
            </div>
            <figcaption className={c.dirCap}>
              <span className={c.dirIdea}>{d.idea}</span>
              <span className={c.dirMeta}>
                Ink on paper {contrast(d.ink, d.paper).toFixed(1)}:1 · on action {contrast(d.onAction, d.action).toFixed(1)}:1 · on signature{" "}
                {contrast(d.onSignature, d.signature).toFixed(1)}:1
              </span>
              <span>
                <b>Why:</b> {d.why}
              </span>
              <span>
                <b>Risk:</b> {d.risk}
              </span>
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}

/** The only places the light appears: a few moments, each holding one thing worth reading. */
export function Moments() {
  return (
    <div className={c.moments}>
      <figure className={c.moment}>
        <StatInLight aspect={16 / 8} headline={<>Founders are already<br />in the room.</>} />
        <figcaption className={c.lightCap}>
          <b>StatInLight</b>
          <span>A crisp white cuboid of light in a deep indigo room, after Turrell&rsquo;s corner pieces (pins 43, 44). One highlight inside it: a number, a line. The most cinematic moment; use it once per page at most.</span>
        </figcaption>
      </figure>
      <figure className={c.moment}>
        <VerdictInLight aspect={16 / 8} />
        <figcaption className={c.lightCap}>
          <b>VerdictInLight</b>
          <span>Astra speaks from inside the light: build, defer, kill.</span>
        </figcaption>
      </figure>
    </div>
  );
}

export function Proportion() {
  const rows: [string, number, string][] = [
    ["Haze and Apricot hour", 58, "var(--color-paper)"],
    ["Light (inside rooms and auras)", 26, "var(--color-light-apricot)"],
    ["Oculus ink and indigo", 13, "var(--color-indigo)"],
    ["Rim Light", 2, "var(--color-rim)"],
    ["Marks and band", 1, "var(--color-mark-lime)"],
  ];
  return (
    <div>
      <div className={c.propBar}>
        {rows.map(([n, f, bg]) => (
          <i key={n} style={{ flex: f, background: bg }} title={n} />
        ))}
      </div>
      <div className={c.propKey}>
        {rows.map(([n, f, bg]) => (
          <span key={n}>
            <i style={{ background: bg }} />
            {n} <b>{f}%</b>
          </span>
        ))}
      </div>
    </div>
  );
}
