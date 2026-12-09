import { LINES, PRODUCT, SAMPLE_RUN } from "../../_brand/content";
import { Card, ds, PromptBar, Tag, VerdictList, Wordmark } from "../../_ds/components";
import a from "./a.module.css";
import { cx, Ex, Fill } from "./parts";
import s from "./slides.module.css";

/* Slides at 1920 × 1080 with 80px margins. One display line per slide. */

function Top({ n, onIndigo = false }: { n: number; onIndigo?: boolean }) {
  return (
    <div className={cx(s.top, onIndigo && s.onIndigo)}>
      <Wordmark size={28} onIndigo={onIndigo} />
      <span className={s.num}>{String(n).padStart(2, "0")}</span>
    </div>
  );
}

export function TitleSlide() {
  return (
    <div className={a.art}>
      <Fill kind="dawn" />
      <Top n={1} />
      <h3 className={cx(ds.dHero, s.titleLine)}>{LINES.anIdea}</h3>
      <div className={s.titleFoot}>
        <p className={s.body}>{LINES.validate}</p>
        <span className={s.footRight}>
          <Ex size={1.6}>Example deck</Ex>
          <span className={s.date}>December 2026</span>
        </span>
      </div>
    </div>
  );
}

export function SectionSlide() {
  return (
    <div className={a.art}>
      <Fill kind="noon" />
      <Top n={2} onIndigo />
      <span className={cx(ds.numeral, s.secNum)}>02</span>
      <h3 className={cx(ds.dXl, s.secLine)}>Seven stages, one chat.</h3>
      <p className={cx(s.body, s.secBody)}>Astra carries your idea through each of them, from the first sentence to the launch post.</p>
    </div>
  );
}

export function ContentSlide() {
  return (
    <div className={a.art}>
      <Fill kind="haze" grain={false} />
      <Top n={3} />
      <div className={s.contentText}>
        <h3 className={ds.dLg}>{LINES.know}</h3>
        <p className={cx(s.body, s.muted)}>{PRODUCT.verdicts}</p>
      </div>
      <div className={s.contentCard}>
        <Card lifted>
          <div className={s.cardTop}>
            <span className={ds.label}>Sample run</span>
            <Tag>Example idea</Tag>
          </div>
          <h4 className={cx(ds.dSm, s.idea)}>{SAMPLE_RUN.idea}</h4>
          <VerdictList />
        </Card>
      </div>
    </div>
  );
}

export function DataSlide() {
  const days = SAMPLE_RUN.viabilityInDays;
  const weeks = Math.ceil(days / 7);
  return (
    <div className={a.art}>
      <Top n={4} />
      <h3 className={cx(ds.dLg, s.dataLine)}>The day it pays for itself.</h3>
      <div className={s.dataNum}>
        <span className={cx(ds.numeral, s.bigNum)}>
          {days}
          <span>days</span>
        </span>
        <p className={cx(s.body, s.muted, s.dataNote)}>to the Revenue Viability Date: the day this example starts paying for itself.</p>
        <Ex size={1.6}>Example forecast</Ex>
      </div>
      <div className={s.chart} aria-hidden>
        <div className={s.bars}>
          {Array.from({ length: weeks }, (_, i) => (
            <i key={i} className={i === weeks - 1 ? s.barNow : undefined} style={{ height: `${18 + (i / (weeks - 1)) * 82}%` }}>
              {i === weeks - 1 && <b>Day {days}</b>}
            </i>
          ))}
        </div>
        <div className={s.axis}>
          <span>Week 1</span>
          <span>Week {weeks}</span>
        </div>
      </div>
    </div>
  );
}

export function ClosingSlide() {
  return (
    <div className={a.art}>
      <Fill kind="dusk" />
      <Top n={5} />
      <h3 className={cx(ds.dHero, s.closeLine)}>{LINES.buildAnything}</h3>
      <div className={s.closePrompt}>
        <PromptBar />
      </div>
      <div className={s.closeFoot}>
        <p className={s.body}>{LINES.know}</p>
        <span className={cx(ds.dSm, s.url)}>getmeridian.tech</span>
      </div>
    </div>
  );
}
