import { LINES } from "../../_brand/content";
import { Icon, type IconName } from "../../_ds/icons";
import a from "./architecture.module.css";

/*
 * How Meridian works, as a diagram in the drawing style: ink outlines on
 * paper, square boxes with a sheet-rule slab, 1px flow lines, one dashed loop.
 * Grounded in content.ts: the seven stages, verdicts, real and synthetic
 * customers, the Revenue Viability Date.
 */

type Node = { icon: IconName; stage: string; name: string; note: string };

const FLOW: (Node | Node[])[] = [
  { icon: "idea", stage: "Stage 1", name: "Your idea", note: "One sentence, typed into the prompt." },
  { icon: "positioning", stage: "Stages 1 and 3", name: "Research", note: "Market, moat and who pays; live competitors on a map." },
  [
    { icon: "users", stage: "Stage 2", name: "Real customers", note: "People you add, asked in chat." },
    { icon: "target", stage: "Stage 2", name: "Synthetic customers", note: "A market modelled on them." },
  ],
  { icon: "verdict", stage: "Stage 4", name: "Verdicts", note: "Every feature scored by expected commercial value." },
  { icon: "mvp", stage: "Stage 5", name: "MVP build", note: "Coding agents build from the validated spec." },
  { icon: "deploy", stage: "Stage 6", name: "Deploy", note: "One click to a production URL, a changelog per release." },
  { icon: "market", stage: "Stage 7", name: "Marketing", note: "Launch posts drafted and pushed to your channels." },
];

function Box({ n, tall = false }: { n: Node; tall?: boolean }) {
  return (
    <div className={`${a.box} ${tall ? a.tall : ""}`}>
      <div className={a.boxHead}>
        <Icon name={n.icon} size={20} />
        <span className={a.stage}>{n.stage}</span>
      </div>
      <span className={a.name}>{n.name}</span>
      <span className={a.note}>{n.note}</span>
      {n.icon === "verdict" && (
        <span className={a.verdicts}>
          <u>build</u>
          <i>defer</i>
          <s>kill</s>
        </span>
      )}
    </div>
  );
}

export function Architecture() {
  return (
    <div className={a.diagram} role="img" aria-label="How Meridian works: an idea goes through research, real and synthetic customers, verdicts, an MVP build, deploy and marketing, in one chat with Astra">
      <div className={a.flow}>
        {FLOW.map((col, i) => (
          <div key={i} className={a.col}>
            {Array.isArray(col) ? (
              <div className={a.pair}>
                {col.map((n) => (
                  <Box key={n.name} n={n} />
                ))}
                <span className={a.join} aria-hidden />
              </div>
            ) : (
              <Box n={col} tall />
            )}
            {i < FLOW.length - 1 && <span className={a.arrow} aria-hidden />}
          </div>
        ))}
      </div>

      <div className={a.outputs}>
        <div className={a.output} style={{ gridColumn: "4" }}>
          <Icon name="forecast" size={20} />
          <span>
            <b>Revenue Viability Date</b>
            The forecast day it pays for itself
          </span>
        </div>
        <div className={a.output} style={{ gridColumn: "7" }}>
          <Icon name="users" size={20} />
          <span>
            <b>Pilot users</b>
            The first people using it
          </span>
        </div>
      </div>

      <div className={a.loop} aria-hidden>
        <span className={a.loopLabel}>{LINES.oneLoop}</span>
      </div>

      <div className={a.astra}>
        <div className={a.ticks} aria-hidden>
          {FLOW.map((_, i) => (
            <i key={i} />
          ))}
        </div>
        <div className={a.astraBar}>
          <Icon name="chat" size={20} />
          <b>Astra, in one chat</b>
          <span>{LINES.sevenStages}</span>
        </div>
      </div>
    </div>
  );
}

/** The parts a diagram is made of, drawn small. */
export function Vocabulary() {
  return (
    <div className={a.vocab}>
      <figure>
        <div className={a.vStage}>
          <div className={`${a.box} ${a.mini}`}>
            <span className={a.name}>A step</span>
            <span className={a.note}>Name, then a note</span>
          </div>
        </div>
        <figcaption>
          <b>Box</b> One step or one thing. Square, 1.3px ink, a 6px slab.
        </figcaption>
      </figure>
      <figure>
        <div className={a.vStage}>
          <div className={a.vFlow}>
            <i />
            <span className={a.arrowSolo} />
            <i />
          </div>
        </div>
        <figcaption>
          <b>Flow</b> 1px ink with an open head. Left to right, top to bottom.
        </figcaption>
      </figure>
      <figure>
        <div className={a.vStage}>
          <div className={a.vPair}>
            <i />
            <i />
          </div>
        </div>
        <figcaption>
          <b>Pair</b> Two things that happen together share a column and a bracket.
        </figcaption>
      </figure>
      <figure>
        <div className={a.vStage}>
          <div className={a.vLoop} />
        </div>
        <figcaption>
          <b>Loop</b> The one dashed line: something that repeats. One per diagram.
        </figcaption>
      </figure>
      <figure>
        <div className={a.vStage}>
          <div className={a.vBand}>Astra, in one chat</div>
        </div>
        <figcaption>
          <b>Band</b> What runs under every step, on sheet with ticks up to each.
        </figcaption>
      </figure>
    </div>
  );
}
