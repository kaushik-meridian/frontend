import type { ReactNode } from "react";
import { SAMPLE_RUN, STAGES } from "../../_brand/content";
import ds from "../../_ds/ds.module.css";
import { MeridianIcon, STAGE_CONCEPT } from "../../_ds/icon-lib";
import { DateCard } from "../../_ds/product";
import { cx } from "../_lib/dom";
import l from "../landing.module.css";
import s from "./Bento.module.css";
import { BentoMotion } from "./bento/BentoMotion";
import { Edit } from "./bento/Edit";

/*
 * Inside Meridian: the product's own pieces, up close.
 *
 * The manner of the client's pins 10 and 27: each tile is a calm field with one live piece
 * floating in it and a caption under it; unequal spans (7 and 5, one tile over two rows),
 * the Example label in a corner where pin 27 keeps its meta. New tiles translate pins 07,
 * 08, 14, 16, 22 and 23 into the kit (design/landing/status/bento-refs.md says what came
 * from where). The signature moment is the Edit (the kit's mood 4).
 *
 * A server component: it draws the kit's icons (server-only). Motion lives in
 * bento/BentoMotion.tsx and bento/Edit.tsx. Nothing here is a claim beyond the product's
 * own lines; every illustrative piece carries "Example". New copy is marked DRAFT.
 */

/** The sample run's demand check: of the 40 gym owners asked, how many asked for class booking first. */
const ASKED = 40;
const ASKED_FIRST = 31; // "31 of the 40 asked for it first." (SAMPLE_RUN, Class booking)

/** Context confidence in the example run. The rule itself is the product's: Start unlocks at 85% each. */
const CONFIDENCE = [
  { label: "Problem", value: 92 },
  { label: "Solution", value: 88 },
  { label: "Market", value: 86 },
] as const;
const THRESHOLD = 85;

const BUILD_STAGES = STAGES.filter((st) => st.n >= 5);

/** DESIGN.md's short forms, for where space is tight (Architecture and naming). */
const SHORT: Record<string, string> = { mvp: "MVP", deploy: "Deploy", market: "Market" };

function Tile({
  area,
  field,
  title,
  text,
  tag,
  grain = true,
  children,
}: {
  area: string;
  field: string;
  title?: string;
  text?: ReactNode;
  /** The Example label, in the field's top corner. */
  tag?: string;
  /** Fine grain over the field's light; off for a white type cell. */
  grain?: boolean;
  children: ReactNode;
}) {
  return (
    <article className={cx(s.tile, s[area])} data-tile>
      <div className={cx(s.field, field)}>
        {grain && <div className={ds.grain} aria-hidden />}
        {tag && <span className={cx(ds.tag, ds.tagExample, s.corner)}>{tag}</span>}
        <div className={s.piece} data-piece>
          {children}
        </div>
      </div>
      {(title || text) && (
        <div className={s.caption}>
          {title && <h3 className={s.capTitle}>{title}</h3>}
          {text && <p className={s.capText}>{text}</p>}
        </div>
      )}
    </article>
  );
}

export function Bento() {
  return (
    <section id="inside" className={cx(l.section, s.section)} aria-labelledby="inside-title">
      <BentoMotion className={l.wrap}>
        <header className={s.head}>
          <p className={cx(l.kicker, s.kicker)}>Inside Meridian</p>
          <h2 id="inside-title" className={cx(l.lg, s.title)} data-head>
            Nothing is built until the verdicts are in.
          </h2>
          {/* DRAFT: lead written for this page from DESIGN.md (Stages 1 to 4 decide; 5 to 7 build). */}
          <p className={cx(l.lead, s.lead)} data-lead>
            Stages 1 to 4 decide: who is asked, what each feature is worth and the day it pays. Stages 5 to 7 build what survives.
          </p>
        </header>

        <div className={s.grid}>
          {/* The signature moment: the Edit (mood 4). Caption: DESIGN.md's verdict line; its second sentence is DRAFT. */}
          <Tile
            area="edit"
            field={s.fEdit}
            title="Every feature gets a verdict"
            text="Build, defer or kill, scored by expected commercial value. Open a cut to read Astra’s reason."
          >
            <div className={s.editPiece}>
              <Edit asked={SAMPLE_RUN.asked} replayIcon={<MeridianIcon name="replay" size={18} />} />
            </div>
          </Tile>

          {/* Pin 08: the light as a soft field, one pool in a corner. Title DRAFT (round 1); text is PRODUCT.date. */}
          <Tile
            area="date"
            field={s.fDate}
            title="A date, not a someday"
            text="The Revenue Viability Date is a forecast of the day the product starts paying for itself."
          >
            <div className={s.datePiece} data-date>
              <DateCard compact className={s.dateCard} />
            </div>
          </Tile>

          {/* Pin 16: one widget, centred. The 40 people asked, as a grid of dots (SAMPLE_RUN).
              Title DRAFT (round 1); text is PRODUCT.customers. */}
          <Tile
            area="ask"
            field={s.fAsk}
            title="Asked first"
            text="Demand is tested with real and synthetic customers before anything is built."
          >
            <div className={s.askCard}>
              <div className={s.askHead}>
                <div className={s.askTitleBox}>
                  <span className={s.askKicker}>Demand</span>
                  <span className={s.askTitle}>Class booking</span>
                </div>
                <span className={cx(ds.tag, ds.tagExample)}>Example</span>
              </div>
              <div className={s.dots} data-dots role="img" aria-label={`${ASKED_FIRST} of the ${ASKED} gym owners asked for class booking first`}>
                {Array.from({ length: ASKED }, (_, i) => (
                  <i key={i} className={i < ASKED_FIRST ? s.dotOn : undefined} data-on={i < ASKED_FIRST ? "" : undefined} />
                ))}
              </div>
              <p className={s.askLine}>
                <span className={s.askNum}>
                  <span data-yes>{ASKED_FIRST}</span> of {ASKED}
                </span>
                <span>gym owners asked for it first</span>
              </p>
            </div>
          </Tile>

          {/* Pins 07 and 22: a line of type with an object set into it, like pin 27's type cell.
              The caption is the current page's own sign-up line (ProSignup.jsx). */}
          <Tile area="yours" field={s.fYours} grain={false} text="Meridian claims no rights to use any data or ideas you create on the platform.">
            <p className={s.yoursLine}>
              <span className={s.nowrap}>
                Your work{" "}
                <span className={s.lockChip} aria-hidden>
                  <MeridianIcon name="lock" size={24} />
                </span>
              </span>
              <br />
              stays yours.
            </p>
          </Tile>

          {/* Pin 16: a small grid of widgets. The 85% rule and "Context confidence" are the product's own
              (ProOnboardingChat.jsx; marketing/index.html: "It interviews you, sharpens the problem, solution
              and market until Context Confidence turns green"). Title and caption wording: DRAFT. */}
          <Tile
            area="conf"
            field={s.fConf}
            title="It interviews you first"
            text={`Astra sharpens the problem, solution and market with you. Start unlocks when each reaches ${THRESHOLD}%.`}
            tag="Example"
          >
            <div className={s.meters} data-meters>
              <div className={s.meterGrid}>
                {CONFIDENCE.map((c) => (
                  <div key={c.label} className={s.meter}>
                    <span className={s.meterLabel}>{c.label}</span>
                    <span className={s.meterNum} data-num>
                      {c.value}
                      <span className={s.meterUnit}>%</span>
                    </span>
                    <span className={s.track} aria-hidden>
                      <i className={s.fill} data-fill style={{ width: `${c.value}%` }} />
                      <i className={s.tick} style={{ left: `${THRESHOLD}%` }} />
                    </span>
                  </div>
                ))}
              </div>
              <div className={s.startRow}>
                <span className={s.startNote}>Context confidence</span>
                <span className={cx(ds.btn, ds.primary, ds.size36, s.start)} data-start aria-hidden>
                  Start
                  <MeridianIcon name="arrow-right" size={18} />
                </span>
              </div>
            </div>
          </Tile>

          {/* Pins 14 and 23: the chain of joined pills, each stage with its icon, into a live URL.
              Title and caption: DRAFT. The URL is an example on the live-app domain pattern. */}
          <Tile
            area="build"
            field={s.fChain}
            title="Then it builds"
            text="Stages 5 to 7 build only what survived: the MVP, a live URL and the launch posts."
            tag="Example"
          >
            <ol className={s.chain} data-chain aria-label="Stages 5 to 7">
              {BUILD_STAGES.map((st, i) => (
                <li key={st.n} className={s.link}>
                  <span className={s.step} data-step data-state="done">
                    <span className={s.stepNum} aria-hidden>
                      <span className={s.stepN}>{st.n}</span>
                      <span className={s.stepTick}>
                        <MeridianIcon name="check" size={14} />
                      </span>
                    </span>
                    <MeridianIcon name={STAGE_CONCEPT[st.short]} size={20} className={s.stepIcon} />
                    <span className={s.stepName}>
                      <span className={s.nameFull}>{st.name}</span>
                      <span className={s.nameShort} aria-hidden>
                        {SHORT[st.short] ?? st.name}
                      </span>
                    </span>
                  </span>
                  {i < BUILD_STAGES.length - 1 && (
                    <span className={s.bridge} aria-hidden>
                      <i data-link />
                    </span>
                  )}
                </li>
              ))}
              <li className={s.arrowItem} aria-hidden>
                <span className={s.arrow} data-arrow>
                  <MeridianIcon name="arrow-right" size={20} />
                </span>
              </li>
              <li className={s.liveItem}>
                <span className={s.live} data-live data-state="on">
                  <i className={s.liveDot} aria-hidden />
                  <span className={s.liveText}>
                    <span className={s.liveLabel}>Live</span>
                    <span className={s.liveUrl}>indie-gym-booking.live.getmeridian.tech</span>
                  </span>
                </span>
              </li>
            </ol>
          </Tile>
        </div>
      </BentoMotion>
    </section>
  );
}
