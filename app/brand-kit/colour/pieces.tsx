import type { CSSProperties, ReactNode } from "react";
import { SAMPLE_RUN, STAGES } from "../../_brand/content";
import {
  Arrow,
  Band,
  Bubble,
  Button,
  Card,
  Drawing,
  ds,
  Ground,
  NoonLine,
  PromptBar,
  SpecTable as SheetTable,
  Tag,
  TextInput,
  VerdictMark,
  Wordmark,
} from "../../_ds/components";
import { OnHold } from "../_bk/bk";
import { contrast } from "../_bk/color";
import {
  CHART,
  COLOURS,
  GRADIENT_USES,
  GROUNDS,
  GROUPS,
  MIX_STACK,
  PLACE_NOTES,
  PLACES,
  PROPORTIONS,
  SCALE_ANCHORS,
  TEXTS,
  USED,
  VISION,
  colour,
  gradeOf,
  gradient,
  groupLeads,
  inGroup,
  notations,
  ratio,
  readable,
  type Kind,
} from "./data";
import { hex } from "./design-source";
import c from "./colour.module.css";

const cx = (...k: (string | false | undefined)[]) => k.filter(Boolean).join(" ");
const v = (token: string) => `var(--color-${token})`;
const r2 = (n: number) => n.toFixed(2);

/* ---------- Small parts ---------- */

function Pin({ n, style }: { n: number; style?: CSSProperties }) {
  return (
    <span className={c.pin} style={style} aria-hidden>
      {n}
    </span>
  );
}

/** A ratio with its WCAG grade, e.g. "17.25 · AAA". */
export function Ratio({ fg, bg, label, graphics }: { fg: string; bg: string; label?: string; graphics?: boolean }) {
  const g = graphics ? (ratio(fg, bg) >= 3 ? "AA graphics" : "fail") : gradeOf(fg, bg);
  return (
    <span className={c.ratio}>
      {label && <span>{label}</span>}
      <b>{r2(ratio(fg, bg))}</b>
      <span className={cx(c.grade, g === "fail" && c.gradeFail)}>{g}</span>
    </span>
  );
}

function Values({ token, on }: { token: string; on?: string }) {
  const n = notations(token);
  return (
    <dl className={c.values} style={on ? { color: v(on) } : undefined}>
      <div>
        <dt>HEX</dt>
        <dd>{n.hex}</dd>
      </div>
      <div>
        <dt>RGB</dt>
        <dd>{n.rgb}</dd>
      </div>
      <div>
        <dt>OKLCH</dt>
        <dd>{n.oklch}</dd>
      </div>
    </dl>
  );
}

/* ---------- 4.1 The system ---------- */

export function SystemMap() {
  return (
    <div className={c.map}>
      <div className={c.mapHero}>
        <Ground kind="dawn" grain className={c.half} />
        <Ground kind="noon" grain className={cx(c.half, c.halfRight)} />
        <NoonLine />
        <div className={c.mapNav}>
          <Wordmark size={17} />
          <span className={c.mapNavRight}>
            <span>How it works</span>
            <span>Showcases</span>
            <Button variant="onIndigo">Start</Button>
          </span>
        </div>
        <p className={cx(ds.dLg, c.mapLine)}>
          <span className={c.before}>Build</span>
          <span className={c.after}>anything.</span>
        </p>
        <div className={c.mapPrompt}>
          <PromptBar />
        </div>
        <p className={cx(ds.bodyLg, c.mapLead)}>Validate ideas. Launch your MVP. Get pilot users.</p>
        <Pin n={1} style={{ left: "calc(50% + 34px)", top: 92 }} />
        <Pin n={2} style={{ left: 150, top: 118 }} />
      </div>
      <div className={c.mapRow}>
        <div className={c.mapPiece}>
          <Card compact>
            <div className={c.cardHead}>
              <span className={ds.label}>Verdicts</span>
              <Tag>Example</Tag>
            </div>
            <ul className={c.miniVerdicts}>
              {[0, 1, 3].map((i) => SAMPLE_RUN.features[i]).map((f) => (
                <li key={f.feature}>
                  <VerdictMark verdict={f.verdict}>{f.feature}</VerdictMark>
                </li>
              ))}
            </ul>
          </Card>
          <Pin n={3} style={{ left: -12, top: 70 }} />
        </div>
        <div className={c.mapPiece}>
          <div className={c.miniSheet}>
            <Band word="Hardware" />
            <div className={c.miniSheetBody}>
              <p className={ds.spec}>Meridian × Armature Labs · Build sheet 001</p>
              <SheetTable
                rows={[
                  ["Design", "A prototype, drawn by Meridian"],
                  ["Build", "Real units, with Armature Labs"],
                ]}
              />
            </div>
          </div>
          <Pin n={4} style={{ left: -12, top: 24 }} />
        </div>
        <div className={c.mapPiece}>
          <Card compact className={c.mapForm}>
            <TextInput label="Your email" value="founder@" state="error" message="That email is missing its domain." />
            <span className={c.selectedRow}>A booking tool for indie gyms</span>
          </Card>
          <Pin n={5} style={{ left: -12, top: 62 }} />
        </div>
      </div>
    </div>
  );
}

export function GroupLegend() {
  return (
    <ol className={c.legend}>
      {GROUPS.map((g, i) => (
        <li key={g.id}>
          <Pin n={i + 1} style={{ position: "static" }} />
          <h3 className={ds.titleLg}>{g.name}</h3>
          <p className={c.legendJob}>{g.job}</p>
          <div className={c.legendDots}>
            {groupLeads(g.id).map((x) => (
              <span key={x.token} title={x.name}>
                <i style={{ background: v(x.token) }} />
                {x.name}
              </span>
            ))}
          </div>
          <p className={ds.caption}>{g.place}</p>
        </li>
      ))}
    </ol>
  );
}

export function PlaceMatrix() {
  return (
    <div className={c.places} role="table" aria-label="Where each group may appear">
      <div className={c.placesHead} role="row">
        <span role="columnheader">Group</span>
        {PLACES.map((p) => (
          <span key={p.id} role="columnheader">
            {p.name}
          </span>
        ))}
      </div>
      {GROUPS.map((g) => (
        <div key={g.id} className={c.placesRow} role="row">
          <span role="rowheader" className={c.placesGroup}>
            <span className={c.placesSwatch}>
              {groupLeads(g.id).map((x) => (
                <i key={x.token} style={{ background: v(x.token) }} />
              ))}
            </span>
            <b>{g.name}</b>
          </span>
          {PLACES.map((p) => {
            const yes = g.places.includes(p.id);
            const note = PLACE_NOTES[`${g.id}:${p.id}`];
            return (
              <span key={p.id} role="cell" className={cx(c.placeCell, yes ? c.yes : c.no)}>
                {yes ? <i aria-label="Yes" /> : <em aria-label="Never" />}
                {yes && note && <small>{note}</small>}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/* ---------- 4.2 Core ---------- */

function PanelHead({ token, on }: { token: string; on: string }) {
  const k = colour(token);
  return (
    <div className={c.panelHead} style={{ color: v(on) }}>
      <h3 className={ds.dSm}>{k.name}</h3>
      <code>--color-{token}</code>
    </div>
  );
}

function PanelFoot({ token, on, fg, bg, pairLabel }: { token: string; on: string; fg: string; bg: string; pairLabel: string }) {
  const k = colour(token);
  return (
    <div className={c.panelFoot} style={{ color: v(on) }}>
      <p className={c.panelRole}>{k.role}</p>
      <div className={c.panelMeta}>
        <Values token={token} />
        <Ratio fg={fg} bg={bg} label={pairLabel} />
      </div>
    </div>
  );
}

export function CorePanels() {
  return (
    <div className={c.core}>
      <div className={cx(c.panel, c.pPaper)} style={{ background: v("paper") }}>
        <PanelHead token="paper" on="ink" />
        <div className={c.panelShow}>
          <p className={ds.dMd}>Know your idea, before you build.</p>
          <p className={cx(ds.bodyMd, c.muted)}>Seven stages, one chat. Astra carries your idea through each of them.</p>
        </div>
        <PanelFoot token="paper" on="ink" fg="ink" bg="paper" pairLabel="Ink on paper" />
      </div>

      <div className={cx(c.panel, c.pIndigo)} style={{ background: v("indigo") }}>
        <PanelHead token="indigo" on="on-indigo" />
        <div className={c.panelShow}>
          <p className={ds.dMd} style={{ color: v("on-indigo") }}>
            Build anything.
          </p>
          <div className={c.row}>
            <Button variant="onIndigo">Start building</Button>
            <Button variant="secondaryOnIndigo">Showcases</Button>
          </div>
        </div>
        <PanelFoot token="indigo" on="on-indigo" fg="on-indigo" bg="indigo" pairLabel="White on indigo" />
      </div>

      <div className={cx(c.panel, c.pSurface)} style={{ background: v("mist") }}>
        <PanelHead token="surface" on="ink" />
        <div className={c.panelShow}>
          <div className={c.surfaceCard}>
            <Bubble from="astra">Before anything is built: who pays, and how do they book today?</Bubble>
            <span className={c.surfaceInput}>
              Reply to Astra
              <i>
                <Arrow />
              </i>
            </span>
          </div>
        </div>
        <PanelFoot token="surface" on="ink" fg="ink" bg="surface" pairLabel="Ink on surface" />
      </div>

      <div className={cx(c.panel, c.pInk)} style={{ background: v("surface") }}>
        <PanelHead token="ink" on="ink" />
        <div className={c.panelShow}>
          <span className={c.inkGlyph}>Aa</span>
          <VerdictMark verdict="kill">A supplements marketplace</VerdictMark>
        </div>
        <PanelFoot token="ink" on="ink" fg="ink" bg="surface" pairLabel="Ink on surface" />
      </div>

      <div className={cx(c.panel, c.pMist)} style={{ background: v("mist") }}>
        <PanelHead token="mist" on="ink" />
        <div className={c.panelShow}>
          <ol className={c.mistSteps}>
            {STAGES.slice(0, 4).map((s) => (
              <li key={s.n} className={s.n < 3 ? c.done : s.n === 3 ? c.now : undefined}>
                <i>{s.n}</i>
                {s.n === 3 ? <mark className={ds.build}>{s.name}</mark> : s.name}
              </li>
            ))}
          </ol>
        </div>
        <PanelFoot token="mist" on="ink" fg="ink" bg="mist" pairLabel="Ink on mist" />
      </div>

      <div className={cx(c.panel, c.pLine)}>
        <Ground kind="dawn" grain className={c.half} />
        <Ground kind="noon" grain className={cx(c.half, c.halfRight)} />
        <NoonLine />
        <div className={c.lineHead}>
          <h3 className={ds.dSm}>Line</h3>
          <code>--color-line</code>
          <OnHold />
        </div>
        <p className={cx(ds.dMd, c.lineWords)}>
          <span className={c.before}>An idea</span>
          <span className={c.after}>a product.</span>
        </p>
        <p className={c.lineNote}>{colour("line").role} The glow is 22px of white at 60%.</p>
        <span className={c.lineHex}>{hex("line")}</span>
      </div>
    </div>
  );
}

export function SupportRow() {
  const items: { token: string; show: ReactNode }[] = [
    {
      token: "ink-2",
      show: (
        <div className={c.sShow}>
          <span className={ds.titleMd}>Class booking</span>
          <span className={ds.bodySm} style={{ color: v("ink-2") }}>
            31 of the 40 asked for it first.
          </span>
        </div>
      ),
    },
    {
      token: "ink-3",
      show: (
        <div className={c.sShow}>
          <span className={ds.dMd} style={{ color: v("ink-3") }}>
            07
          </span>
          <span className={ds.caption}>Decorative numbers, 24px and up</span>
        </div>
      ),
    },
    {
      token: "rule",
      show: (
        <ul className={c.sRules}>
          <li>Brainstorm idea</li>
          <li>Target ideal users</li>
          <li>Build positioning</li>
        </ul>
      ),
    },
    {
      token: "rule-strong",
      show: (
        <div className={c.sShow}>
          <span className={c.sInput}>Gym owners</span>
          <Tag>Example</Tag>
        </div>
      ),
    },
    {
      token: "indigo-deep",
      show: (
        <div className={c.sShow}>
          <Button variant="primaryActive">Pressed</Button>
          <a className={c.sLink} href="#marks">
            Read the verdicts
          </a>
        </div>
      ),
    },
    {
      token: "indigo-soft",
      show: (
        <div className={c.sShow}>
          <span className={c.sBubble}>A booking tool for indie gyms.</span>
          <Tag kind="status">Pilot live</Tag>
        </div>
      ),
    },
  ];
  return (
    <div className={c.support}>
      {items.map(({ token, show }) => {
        const k = colour(token);
        return (
          <div key={token} className={c.supportItem}>
            <div className={c.supportStage}>{show}</div>
            <div className={c.supportCap}>
              <i style={{ background: v(token) }} />
              <b>{k.name}</b>
              <code>{hex(token)}</code>
            </div>
            <p className={c.supportRole}>{k.role}</p>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- 4.3 Scales ---------- */

export function Ramp({ scale }: { scale: "indigo" | "neutral" }) {
  const steps = inGroup(scale);
  return (
    <div className={c.rampWrap}>
      <div className={c.ramp}>
        {steps.map((s) => {
          const on = readable(s.token);
          const anchor = SCALE_ANCHORS[s.token];
          return (
            <div key={s.token} className={c.step} style={{ background: v(s.token), color: v(on) }}>
              <span className={c.stepN}>{s.step}</span>
              {anchor && <span className={c.stepAnchor}>{anchor}</span>}
              <span className={c.stepHex}>{hex(s.token).slice(1)}</span>
              <span className={c.stepRatio}>
                {r2(contrast(hex(s.token), hex("surface")))} <small>on white</small>
              </span>
            </div>
          );
        })}
      </div>
      <div className={c.rampUses}>
        {steps.map((s) => (
          <span key={s.token}>{s.role}</span>
        ))}
      </div>
    </div>
  );
}

export function ScalesInUse() {
  const bars = [200, 300, 400, 500, 600, 700, 800];
  return (
    <div className={c.scaleUse}>
      <Card className={c.scaleCard}>
        <div className={c.cardHead}>
          <span className={ds.titleLg}>Your ideas</span>
          <Tag>Example</Tag>
        </div>
        <ul className={c.ideas}>
          <li className={c.ideaSel}>
            <span>A booking tool for indie gyms</span>
            <span>Build positioning</span>
            <code>indigo 100 · text indigo 800</code>
          </li>
          <li className={c.ideaHover}>
            <span>D2C skincare brand</span>
            <span>Target ideal users</span>
            <code>neutral 100, hover</code>
          </li>
          <li>
            <span>AI tutor for CBSE math</span>
            <span>Brainstorm idea</span>
            <code>rule</code>
          </li>
        </ul>
        <div className={c.btnStates}>
          {[
            ["Default", "indigo 700", "indigo", "on-indigo"],
            ["Hover", "indigo 600", "indigo-600", "on-indigo"],
            ["Pressed", "indigo deep", "indigo-deep", "on-indigo"],
            ["Disabled", "neutral 100", "neutral-100", "ink-3"],
          ].map(([name, step, token, fg]) => (
            <span key={name} className={c.btnState}>
              <span className={c.btnFake} style={{ background: v(token), color: v(fg) }}>
                Start building
              </span>
              <small>
                {name} · {step}
              </small>
            </span>
          ))}
          <span className={c.btnState}>
            <span className={cx(c.btnFake, c.btnFocus)} style={{ background: v("indigo") }}>
              Start building
            </span>
            <small>Focus · 2px ring, 2px gap</small>
          </span>
        </div>
      </Card>
      <Card className={c.scaleCard}>
        <div className={c.cardHead}>
          <span className={ds.titleLg}>Replies by day</span>
          <Tag>Example</Tag>
        </div>
        <div className={c.seqChart}>
          {[38, 52, 46, 61, 74, 69, 88].map((h, i) => (
            <div key={i} className={c.seqCol}>
              <i style={{ height: `${h}%`, background: v(`indigo-${bars[i]}`) }} />
              <small>{bars[i]}</small>
            </div>
          ))}
        </div>
        <p className={ds.caption}>Sequential data climbs the indigo scale from 200 to 800. Gridlines are neutral 200.</p>
      </Card>
    </div>
  );
}

/* ---------- 4.4 Light ---------- */

export function Lights() {
  const lights = inGroup("light");
  const kinds: Kind[] = ["dawn", "noon", "haze", "dusk"];
  const usedIn = (token: string) => kinds.filter((k) => gradient(k).layers.some((l) => l.token === token));
  return (
    <div className={c.lights}>
      {lights.map((l) => {
        const ins = usedIn(l.token);
        return (
          <div key={l.token} className={c.light}>
            <span className={c.orb} style={{ "--orb": v(l.token) } as CSSProperties} />
            <span className={ds.titleMd}>{l.name}</span>
            <code>{hex(l.token)}</code>
            <span className={c.lightIn}>{ins.length ? `In ${ins.join(", ")}` : "In no gradient yet"}</span>
          </div>
        );
      })}
    </div>
  );
}

const GRADIENT_SHOW: Record<Kind, ReactNode> = {
  dawn: (
    <>
      <Wordmark size={16} />
      <p className={cx(ds.dMd, c.gShowLine)}>An idea is all you need.</p>
      <span className={ds.caption}>Title slide</span>
    </>
  ),
  noon: (
    <>
      <Wordmark size={16} onIndigo />
      <p className={cx(ds.dMd, c.gShowLine)}>Seven stages, one chat.</p>
      <span className={c.onIndigoCap}>Section slide</span>
    </>
  ),
  haze: (
    <>
      <span className={c.gDocTop}>
        <span className={ds.label}>Sample run report</span>
        <Tag>Example</Tag>
      </span>
      <p className={cx(ds.dMd, c.gShowLine)}>A booking tool for indie gyms</p>
      <span className={ds.caption}>Document cover</span>
    </>
  ),
  dusk: (
    <>
      <p className={cx(ds.dMd, c.gShowLine)}>Build anything.</p>
      <div className={c.gPrompt}>
        <PromptBar note={false} />
      </div>
      <span className={ds.caption}>The close</span>
    </>
  ),
};

export function Gradients() {
  return (
    <div className={c.gradients}>
      {GRADIENT_USES.map((u) => {
        const g = gradient(u.kind);
        return (
          <figure key={u.kind} className={c.gFig}>
            <Ground kind={u.kind} grain={u.grain} className={cx(c.gPanel, u.on === "surface" && c.gOnIndigo)}>
              <div className={c.gInner}>{GRADIENT_SHOW[u.kind]}</div>
            </Ground>
            <figcaption className={c.gCap}>
              <div className={c.gCapHead}>
                <h4 className={ds.titleLg}>{u.kind[0].toUpperCase() + u.kind.slice(1)}</h4>
                <span className={c.muted}>{u.use}</span>
              </div>
              <ol className={c.recipe}>
                {g.layers.map((l) => (
                  <li key={l.token + l.at}>
                    <i style={{ background: v(l.token) }} />
                    <span>
                      <b>{colour(l.token).name}</b> at {l.strength}%, from {l.from}
                    </span>
                  </li>
                ))}
                <li>
                  <i style={{ background: v(g.base) }} />
                  <span>
                    over <b>{colour(g.base).name.toLowerCase()}</b>
                    {u.grain ? ", with grain at 16%" : ", no grain"}
                  </span>
                </li>
              </ol>
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}

/* ---------- 4.5 Marks ---------- */

export function MarkAnatomy() {
  const items = [
    {
      verdict: "build" as const,
      name: "Build",
      word: "Class booking",
      spec: ["Lime highlighter behind the words", "Square ends, 1px by 8px of padding", "Breaks with the line, every line marked"],
      fg: "on-mark",
      bg: "mark-lime",
      label: "Ink on lime",
    },
    {
      verdict: "defer" as const,
      name: "Defer",
      word: "Diet plans",
      spec: ["Lilac pill around the feature", "Led by “defer” at 12px bold", "Never a lilac word on paper"],
      fg: "on-mark",
      bg: "mark-lilac",
      label: "Ink on lilac",
    },
    {
      verdict: "kill" as const,
      name: "Kill",
      word: "Supplements",
      spec: ["Not a colour: an ink pill", "Led by “kill” at 12px bold", "The feature struck through in white at 72%"],
      fg: "surface",
      bg: "ink",
      label: "White on ink",
    },
  ];
  return (
    <div className={c.anatomy}>
      {items.map((m) => (
        <div key={m.name} className={c.anat}>
          <div className={c.anatStage}>
            <span className={c.anatBig}>
              <VerdictMark verdict={m.verdict}>{m.word}</VerdictMark>
            </span>
          </div>
          <div className={c.anatCap}>
            <h4 className={ds.titleLg}>{m.name}</h4>
            <ul>
              {m.spec.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <Ratio fg={m.fg} bg={m.bg} label={m.label} />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- 4.6 Band ---------- */

export function BuildSheet() {
  return (
    <div className={c.sheet}>
      <Band word="Hardware" />
      <div className={c.sheetBody}>
        <div className={cx(ds.spec, c.sheetTop)}>
          <span>Meridian × Armature Labs</span>
          <span>Hardware, from idea to unit</span>
          <span>Build sheet 001</span>
        </div>
        <div className={c.sheetGrid}>
          <div className={c.sheetText}>
            <Tag>Coming with Armature Labs</Tag>
            <h3 className={ds.dMd}>Ideas you can hold.</h3>
            <p className={cx(ds.bodySm, c.muted)}>
              Meridian already designs hardware prototypes. With Armature Labs, the physical product gets built, too.
            </p>
            <SheetTable
              rows={[
                ["Validate", "Demand tested with real and synthetic customers"],
                ["Design", "A hardware prototype, drawn by Meridian"],
                ["Build", "Real units, made with Armature Labs"],
                ["Launch", "Pilot users, a changelog, the next version"],
              ]}
            />
          </div>
          <div className={c.sheetDrawing}>
            <p className={ds.spec}>SafeGuard Lanyard, exploded · a real product built with Meridian</p>
            <Drawing />
          </div>
        </div>
      </div>
    </div>
  );
}

export function BandValues() {
  return (
    <div className={c.bandValues}>
      {["band-orange", "sheet", "sheet-rule"].map((t) => {
        const k = colour(t);
        return (
          <div key={t} className={c.bandValue}>
            <span className={c.bandChip} style={{ background: v(t) }}>
              {t === "band-orange" && <span className={ds.dSm}>Hardware</span>}
            </span>
            <div>
              <h4 className={ds.titleMd}>{k.name}</h4>
              <p className={c.muted}>{k.role}</p>
              <Values token={t} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- 4.7 States ---------- */

export function StateBoard() {
  return (
    <div className={c.states}>
      <div className={c.stateCol}>
        <div className={c.stateItem}>
          <span className={c.stateName}>Error</span>
          <TextInput label="Your email" value="founder@" state="error" message="That email is missing its domain." />
        </div>
        <div className={c.stateItem}>
          <span className={c.stateName}>Destructive</span>
          <div className={c.confirm}>
            <p className={ds.titleMd}>Delete this idea?</p>
            <p className={cx(ds.bodySm, c.muted)}>The chat, the verdicts and the forecast go with it.</p>
            <div className={c.row}>
              <Button variant="secondary">Keep it</Button>
              <Button variant="destructive">Delete idea</Button>
            </div>
          </div>
        </div>
      </div>
      <div className={c.stateCol}>
        <div className={c.stateItem}>
          <span className={c.stateName}>Info</span>
          <p className={c.info}>Astra is asking 40 gym owners, real and synthetic. You can keep chatting meanwhile.</p>
        </div>
        <div className={c.stateItem}>
          <span className={c.stateName}>Selection</span>
          <ul className={c.selList}>
            <li className={c.selOn}>A booking tool for indie gyms</li>
            <li>D2C skincare brand</li>
          </ul>
        </div>
        <div className={c.stateItem}>
          <span className={c.stateName}>Success</span>
          <div className={c.success}>
            <span className={ds.bodySm}>Thursday, 7 pm. Strength class</span>
            <span className={c.limeBtn}>Book</span>
          </div>
          <span className={ds.caption}>Inside an example product: the button that commits is lime.</span>
        </div>
        <div className={c.stateItem}>
          <span className={c.stateName}>Waiting</span>
          <span className={ds.titleMd}>
            <VerdictMark verdict="defer">Diet plans from trainers</VerdictMark>
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---------- 4.8 Data ---------- */

export function VizStrip() {
  return (
    <div className={c.viz}>
      {inGroup("data").map((d, i) => (
        <div key={d.token} className={c.vizItem}>
          <span className={c.vizBar} style={{ background: v(d.token), height: 150 - i * 18 }} />
          <span className={ds.titleMd}>
            {i + 1}. {d.name}
          </span>
          <code>
            {d.token} · {hex(d.token)}
          </code>
          <span className={c.muted}>{d.role}</span>
          <Ratio fg={d.token} bg="surface" label="On white" graphics />
        </div>
      ))}
    </div>
  );
}

export function BarChart() {
  const W = 470;
  const H = 260;
  const top = 18;
  const left = 0;
  const base = H - 44;
  const max = 20;
  const groupW = W / CHART.rows.length;
  const barW = 44;
  const y = (n: number) => base - (n / max) * (base - top);
  return (
    <svg className={c.chart} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Example chart: ${CHART.title}`}>
      {[0, 5, 10, 15, 20].map((t) => (
        <g key={t}>
          <line x1={left} x2={W} y1={y(t)} y2={y(t)} style={{ stroke: v("neutral-200") }} />
          <text x={W} y={y(t) - 5} textAnchor="end" className={c.axis}>
            {t}
          </text>
        </g>
      ))}
      {CHART.rows.map((r, i) => {
        const gx = i * groupW + groupW / 2 - barW - 2;
        return (
          <g key={r.name}>
            {r.values.map((val, j) => (
              <g key={j}>
                <rect
                  x={gx + j * (barW + 4)}
                  y={y(val)}
                  width={barW}
                  height={Math.max(base - y(val), 0.001)}
                  rx={4}
                  style={{ fill: v(CHART.series[j].token) }}
                />
                <text x={gx + j * (barW + 4) + barW / 2} y={y(val) - 7} textAnchor="middle" className={c.value}>
                  {val}
                </text>
              </g>
            ))}
            {r.kept && (
              <rect
                x={gx - 6}
                y={base + 10}
                width={barW * 2 + 16}
                height={6}
                style={{ fill: v("mark-lime") }}
              />
            )}
            <text x={i * groupW + groupW / 2} y={base + 34} textAnchor="middle" className={c.cat}>
              {r.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function StackBar() {
  const total = MIX_STACK.parts.reduce((a, p) => a + p.n, 0);
  return (
    <div className={c.stack}>
      <div className={c.stackBar}>
        {MIX_STACK.parts.map((p) => (
          <span key={p.token} style={{ flexGrow: p.n, background: v(p.token), color: v(readable(p.token)) }}>
            {p.n}
          </span>
        ))}
      </div>
      <ul className={c.stackKey}>
        {MIX_STACK.parts.map((p) => (
          <li key={p.token}>
            <i style={{ background: v(p.token) }} />
            {p.name}
            <b>{Math.round((p.n / total) * 100)}%</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- 4.9 Proportion ---------- */

function Thumb({ surface }: { surface: string }) {
  if (surface === "Website")
    return (
      <div className={c.thumbSite}>
        <div className={c.thumbHero}>
          <Ground kind="dawn" className={c.half} />
          <Ground kind="noon" className={cx(c.half, c.halfRight)} />
          <i className={c.thumbLine} />
          <i className={c.thumbWordA} />
          <i className={c.thumbWordB} />
          <i className={c.thumbPrompt} />
        </div>
        <Ground kind="haze" className={c.thumbBand}>
          <i className={c.thumbCard} />
          <i className={c.thumbCard} />
        </Ground>
        <div className={c.thumbMist} />
        <div className={c.thumbIndigo} />
        <Ground kind="dusk" className={c.thumbBand} />
      </div>
    );
  if (surface === "Product")
    return (
      <div className={c.thumbApp}>
        <div className={c.thumbSide}>
          <i />
          <i />
          <i className={c.thumbNow} />
          <i />
        </div>
        <div className={c.thumbMain}>
          <i className={c.thumbWide} />
          <i />
          <i />
          <span className={c.thumbBtn} />
        </div>
      </div>
    );
  return (
    <div className={c.thumbSlides}>
      <Ground kind="dawn" className={c.thumbSlide} />
      <Ground kind="noon" className={c.thumbSlide} />
      <div className={c.thumbSlide} style={{ background: v("paper") }} />
      <Ground kind="dusk" className={c.thumbSlide} />
    </div>
  );
}

export function Proportions() {
  return (
    <div className={c.props}>
      {PROPORTIONS.map((p) => (
        <div key={p.surface} className={c.prop}>
          <div className={c.propThumb}>
            <Thumb surface={p.surface} />
          </div>
          <div className={c.propBody}>
            <div className={c.propHead}>
              <h3 className={ds.titleLg}>{p.surface}</h3>
              <span className={c.muted}>{p.note}</span>
            </div>
            <div className={c.propBar}>
              {p.shares.map((s) => {
                const on = readable(s.token);
                const small = s.share < 6;
                return (
                  <span
                    key={s.token}
                    className={cx(c.seg, small && c.segSmall)}
                    style={{ flexGrow: s.share, background: v(s.token), color: v(on) }}
                  >
                    {!small && (
                      <>
                        <b>{s.share}%</b>
                        <span>{s.label ?? colour(s.token).name}</span>
                      </>
                    )}
                  </span>
                );
              })}
            </div>
            <p className={c.propSmall}>
              {p.shares
                .filter((s) => s.share < 6)
                .map((s) => `${s.label ?? colour(s.token).name} ${s.share}%`)
                .join(" · ")}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- 4.10 Accessibility ---------- */

export function ContrastMatrix() {
  return (
    <div className={c.matrix} role="table" aria-label="Contrast of every text colour on every ground">
      <div className={c.mRow} role="row">
        <span className={c.mCorner} role="columnheader">
          Ground ↓ · Text →
        </span>
        {TEXTS.map((t) => (
          <span key={t} className={c.mHead} role="columnheader">
            <i style={{ background: v(t) }} />
            {colour(t).name === "Surface" ? "White" : colour(t).name}
          </span>
        ))}
      </div>
      {GROUNDS.map((g) => (
        <div key={g} className={c.mRow} role="row">
          <span className={c.mGround} role="rowheader">
            <i style={{ background: v(g) }} />
            {colour(g).name}
          </span>
          {TEXTS.map((t) => {
            if (t === g) return <span key={t} className={c.mSame} role="cell" />;
            const gr = gradeOf(t, g);
            const used = USED.has(`${t}/${g}`);
            return (
              <span key={t} role="cell" className={cx(c.mCell, gr === "fail" && c.mFail)} style={{ background: v(g), color: v(t) }}>
                <span className={c.mAa}>Aa</span>
                <span className={c.mNum}>
                  <b>{r2(ratio(t, g))}</b>
                  <span>{gr}</span>
                </span>
                {used && <i className={c.mUsed} title="Used in the system" />}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export function VisionFilters() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
      <defs>
        {VISION.filter((x) => x.matrix).map((x) => (
          <filter key={x.id} id={`cb-${x.id}`} colorInterpolationFilters="linearRGB">
            <feColorMatrix type="matrix" values={x.matrix} />
          </filter>
        ))}
      </defs>
    </svg>
  );
}

export function VisionRow() {
  return (
    <div className={c.vision}>
      {VISION.map((x) => (
        <figure key={x.id} className={c.visionFig}>
          <div className={c.visionStage} style={x.matrix ? { filter: `url(#cb-${x.id})` } : undefined}>
            <ul className={c.visionVerdicts}>
              <li>
                <VerdictMark verdict="build">Class booking</VerdictMark>
              </li>
              <li>
                <VerdictMark verdict="defer">Diet plans</VerdictMark>
              </li>
              <li>
                <VerdictMark verdict="kill">Supplements</VerdictMark>
              </li>
            </ul>
            <div className={c.visionBars}>
              {inGroup("data").map((d, i) => (
                <i key={d.token} style={{ background: v(d.token), height: 64 - i * 9 }} />
              ))}
            </div>
            <div className={c.visionFoot}>
              <span className={c.visionBtn}>Start</span>
              <span className={c.visionBand} />
              <span className={c.visionErr}>Missing its domain.</span>
            </div>
          </div>
          <figcaption>
            <b>{x.name}</b>
            <span>{x.note}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

/* ---------- 4.11 Specifications ---------- */

const SPEC_GROUPS: { id: (typeof COLOURS)[number]["group"]; title: string }[] = [
  { id: "core", title: "Core" },
  { id: "light", title: "Light (gradients only)" },
  { id: "marks", title: "Marks (decisions only)" },
  { id: "band", title: "Band (the physical world)" },
  { id: "state", title: "State (inside the app)" },
  { id: "indigo", title: "Indigo scale" },
  { id: "neutral", title: "Neutral scale" },
  { id: "data", title: "Data" },
];

export function SpecTables() {
  return (
    <div className={c.specs}>
      {SPEC_GROUPS.map((g) => (
        <div key={g.id} className={c.specGroup}>
          <h4 className={ds.titleMd}>{g.title}</h4>
          <table className={c.specTable}>
            <thead>
              <tr>
                <th>Colour</th>
                <th>Variable</th>
                <th>HEX</th>
                <th>RGB</th>
                <th>HSL</th>
                <th>OKLCH</th>
                <th>CMYK, approx.</th>
              </tr>
            </thead>
            <tbody>
              {inGroup(g.id).map((k) => {
                const n = notations(k.token);
                return (
                  <tr key={k.token}>
                    <td>
                      <span className={c.specName}>
                        <i style={{ background: v(k.token) }} />
                        <span>
                          <b>{k.name}</b>
                          {k.alias && <small>Same as {colour(k.alias).name.toLowerCase()}</small>}
                        </span>
                      </span>
                    </td>
                    <td>
                      <code>--color-{k.token}</code>
                    </td>
                    <td>{n.hex}</td>
                    <td>{n.rgb}</td>
                    <td>{n.hsl}</td>
                    <td>{n.oklch}</td>
                    <td>{n.cmyk}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
