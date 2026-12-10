import type { ReactNode } from "react";
import { PRODUCT, SAMPLE_RUN, STAGES } from "../../_brand/content";
import ds from "../../_ds/ds.module.css";
import { MeridianIcon, STAGE_CONCEPT } from "../../_ds/icon-lib";
import { cx } from "../_lib/dom";
import l from "../landing.module.css";
import s from "./Bento.module.css";
import { Edit } from "./bento/Edit";
import { InsideMotion } from "./bento/InsideMotion";

/*
 * Inside Meridian: the product's own pieces, up close (landing round 4, design/landing/BUILD-4.md).
 *
 * One precise object, after the client's pin 27: every tile is a white product cell built the
 * same way (title and Example label on top, one line, the piece at its foot), so variety comes
 * from what the tiles hold, not from six different frames. One hero: the Edit, the only tile
 * on light (the kit's dawn), twice the height of its neighbours. Numbers are set as type
 * (the date's 96, the 31 of 40). "Your work stays yours." closes the grid on haze.
 *
 * The round-3 version is frozen at _sections/inside/before (served at /landing-page/lab/inside/before).
 * A server component: it draws the kit's icons (server-only). Motion lives in bento/InsideMotion.tsx
 * and bento/Edit.tsx. Nothing here claims more than the product's own lines; every invented piece
 * carries its Example label. Copy written for the page is marked DRAFT.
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

const DAYS = SAMPLE_RUN.viabilityInDays;
const WEEKS = Math.ceil(DAYS / 7);

const BUILD_STAGES = STAGES.filter((st) => st.n >= 5);

/** DESIGN.md's short forms, for where space is tight (Architecture and naming). */
const SHORT: Record<string, string> = { mvp: "MVP", deploy: "Deploy", market: "Market" };

function Tile({ area, title, text, tag, children }: { area: string; title: string; text?: ReactNode; tag?: string; children: ReactNode }) {
  return (
    <article className={cx(s.tile, s[area])} data-tile>
      {area === "edit" && <div className={ds.grain} aria-hidden />}
      <div className={s.tileHead}>
        <h3 className={s.tileTitle}>{title}</h3>
        {tag && <span className={cx(ds.tag, ds.tagExample, s.tag)}>{tag}</span>}
      </div>
      {text && <p className={s.tileText}>{text}</p>}
      <div className={s.piece}>{children}</div>
    </article>
  );
}

export function Bento() {
  return (
    <section id="inside" className={cx(l.section, s.section)} aria-labelledby="inside-title">
      <InsideMotion className={l.wrap}>
        {/* The client's own words, as they left them on 10 Dec: no kicker, no lead, no full stop. Lines set by hand. */}
        <h2 id="inside-title" className={cx(l.lg, s.title)} data-head>
          <span className={l.mask}>
            <span className={l.maskIn} data-line>
              Nothing is built until{" "}
            </span>
          </span>
          <span className={l.mask}>
            <span className={l.maskIn} data-line>
              the verdicts are in
            </span>
          </span>
        </h2>

        <div className={s.grid}>
          {/* The hero: the Edit (mood 4) on the kit's dawn. Its own card carries "Sample run on an example idea". */}
          <Tile area="edit" title="Every feature gets a verdict" text="Build, defer or kill, scored by expected commercial value.">
            <Edit asked={SAMPLE_RUN.asked} replayIcon={<MeridianIcon name="replay" size={18} />} />
          </Tile>

          {/* The date as type: the sample run's 96 days, and the weeks rising to the indigo one. Title DRAFT (round 1). */}
          <Tile area="date" title="A date, not a someday" tag="Example forecast" text={PRODUCT.date}>
            <div className={s.dateBox} data-date>
              <p className={s.dateNum} aria-hidden>
                <span data-days>{DAYS}</span>
                <span className={s.dateUnit}>days</span>
              </p>
              <p className={l.srOnly}>{DAYS} days to the Revenue Viability Date, in an example forecast.</p>
              <div className={cx(ds.weeks, s.weeks)} aria-hidden>
                {Array.from({ length: WEEKS }, (_, i) => (
                  <i key={i} className={i === WEEKS - 1 ? ds.weekNow : undefined} style={{ height: `${24 + (i / (WEEKS - 1)) * 76}%` }} data-week />
                ))}
              </div>
            </div>
          </Tile>

          {/* The 40 gym owners asked, as type and dots (SAMPLE_RUN). Title DRAFT (round 1). */}
          <Tile area="ask" title="Asked first" tag="Example" text={PRODUCT.customers}>
            <div className={s.askBox}>
              <div className={s.askFigure}>
                <p className={s.askNum} aria-hidden>
                  <span className={s.askYes} data-yes>
                    {ASKED_FIRST}
                  </span>
                  <span className={s.askOf}> of {ASKED}</span>
                </p>
                <p className={s.askWhat}>gym owners asked for class booking first</p>
              </div>
              <div className={s.dots} data-dots role="img" aria-label={`${ASKED_FIRST} of the ${ASKED} gym owners asked for class booking first`}>
                {Array.from({ length: ASKED }, (_, i) => (
                  <i key={i} className={i < ASKED_FIRST ? s.dotOn : undefined} data-on={i < ASKED_FIRST ? "" : undefined} />
                ))}
              </div>
            </div>
          </Tile>

          {/* The 85% rule and "Context confidence" are the product's own (ProOnboardingChat.jsx). Line DRAFT. */}
          <Tile area="conf" title="It interviews you first" tag="Example" text={`Start unlocks when problem, solution and market each reach ${THRESHOLD}%.`}>
            <div className={s.meters} data-meters>
              {CONFIDENCE.map((c) => (
                <div key={c.label} className={s.meter}>
                  <span className={s.meterLabel}>{c.label}</span>
                  <span className={s.track} aria-hidden>
                    <i className={s.fill} data-fill style={{ width: `${c.value}%` }} />
                    <i className={s.tick} style={{ left: `${THRESHOLD}%` }} />
                  </span>
                  <span className={s.meterNum} data-num>
                    {c.value}%
                  </span>
                </div>
              ))}
              <div className={s.startRow}>
                <span className={s.startNote}>Context confidence</span>
                <span className={cx(ds.btn, ds.primary, ds.size36, s.start)} data-start aria-hidden>
                  Start
                  <MeridianIcon name="arrow-right" size={18} />
                </span>
              </div>
            </div>
          </Tile>

          {/* Stages 5 to 7 as joined pills (pins 14 and 23) into a live URL. Title and line DRAFT.
              The URL is an example on the live-app domain pattern. */}
          <Tile area="build" title="Then it builds" tag="Example" text="Stages 5 to 7 build only what survived: the MVP, a live URL and the launch posts.">
            <div className={s.chain} data-chain>
              <ol className={s.steps} aria-label="Stages 5 to 7">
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
                        <span className={l.srOnly}>{st.name}</span>
                        <span aria-hidden>{SHORT[st.short] ?? st.name}</span>
                      </span>
                    </span>
                    {i < BUILD_STAGES.length - 1 && (
                      <span className={s.bridge} aria-hidden>
                        <i data-link />
                      </span>
                    )}
                  </li>
                ))}
              </ol>
              <div className={s.liveRow}>
                <span className={s.arrow} data-arrow aria-hidden>
                  <MeridianIcon name="arrow-right" size={20} />
                </span>
                <span className={s.live} data-live data-state="on">
                  <i className={s.liveDot} aria-hidden />
                  <span className={s.liveLabel}>Live</span>
                  <span className={s.liveUrl}>indie-gym-booking.live.getmeridian.tech</span>
                </span>
              </div>
            </div>
          </Tile>

          {/* Pins 07 and 22: a line of type with an object set into it. The line under it is the current page's
              sign-up line (ProSignup.jsx), word for word. */}
          <article className={cx(s.tile, s.yours)} data-tile>
            <h3 className={s.yoursLine}>
              <span className={s.nowrap}>
                Your work{" "}
                {/* The kit's lock (Phosphor lock-simple, regular) drawn in two parts so the shackle can
                    drop shut (bento/InsideMotion.tsx). The left leg runs deep into the body, the right
                    one stops at its rim: raised, it reads as the open lock. The markup is the locked end state. */}
                <span className={s.lockChip} data-lock aria-hidden>
                  <svg viewBox="0 0 256 256" width={24} height={24}>
                    <g data-shackle>
                      <path className={s.shackle} d="M88 200V56a40 40 0 0 1 80 0v40" />
                    </g>
                    <rect className={s.lockBody} x={40} y={88} width={176} height={128} rx={8} />
                  </svg>
                </span>
              </span>{" "}
              stays yours.
            </h3>
          </article>
        </div>
      </InsideMotion>
    </section>
  );
}
