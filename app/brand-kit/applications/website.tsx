import { LINES, PRODUCT, SAMPLE_RUN } from "../../_brand/content";
import { Button, Card, DateReadout, ds, PromptBar, StageSteps, Tag, VerdictList, Wordmark } from "../../_ds/components";
import a from "./a.module.css";
import { Crossing, cx, Fill, Pin, Split } from "./parts";
import w from "./website.module.css";

/** The website's first view at 1440 × 900. */
export function SiteHero({ pins = false }: { pins?: boolean }) {
  return (
    <div className={a.art}>
      <Split />
      <i className={w.ticks} aria-hidden />

      <nav className={w.nav}>
        <span className={w.navSide}>
          <Wordmark size={22} />
          <span className={w.navLink}>How it works</span>
        </span>
        <span className={cx(w.navSide, w.navAfter)}>
          <span className={w.navLink}>Showcases</span>
          <Button variant="onIndigo">Start</Button>
        </span>
      </nav>

      <Crossing before="Build" after="anything." className={cx(ds.dXl, w.hero)} />

      <div className={w.am}>
        <p className={cx(ds.dSm, w.amLine)}>{LINES.anIdea}</p>
        <PromptBar />
      </div>

      <div className={w.pm}>
        <div className={w.classes}>
          <div className={w.classesHead}>
            <span>Classes today</span>
            <Tag>Example</Tag>
          </div>
          {[
            ["07:00", "Spin", true],
            ["08:30", "Yoga flow", false],
            ["18:00", "Strength", false],
          ].map(([time, name, booked]) => (
            <div key={String(time)} className={w.classRow}>
              <span className={w.time}>{time}</span>
              <span>{name}</span>
              <span className={booked ? w.booked : w.book}>{booked ? "Booked" : "Book"}</span>
            </div>
          ))}
        </div>
        <p className={cx(ds.bodyLg, w.pmLine)}>{LINES.validate}</p>
      </div>

      <div className={w.clock}>
        <span>
          <b>a.m.</b> before Meridian
        </span>
        <span>
          <b>p.m.</b> after Meridian
        </span>
      </div>

      {pins && (
        <>
          <Pin n={1} x={56 + 6} y={92} />
          <Pin n={2} x={720} y={150} />
          <Pin n={3} x={360} y={214} />
          <Pin n={4} x={646} y={748} />
          <Pin n={5} x={1126} y={492} />
          <Pin n={6} x={262} y={866} />
        </>
      )}
    </div>
  );
}

/** One section of the website, "Know your idea, before you build.", at 1440 wide. */
export function SiteSection() {
  return (
    <div className={a.art}>
      <Fill kind="haze" grain={false} />
      <div className={w.secHead}>
        <h3 className={ds.dLg}>{LINES.know}</h3>
        <p className={cx(ds.bodyLg, w.secLead)}>{PRODUCT.verdicts}</p>
      </div>
      <div className={w.bento}>
        <Card className={w.run}>
          <div className={w.cardTop}>
            <span className={ds.label}>Sample run</span>
            <Tag>Example idea</Tag>
          </div>
          <h4 className={cx(ds.dSm, w.idea)}>{SAMPLE_RUN.idea}</h4>
          <VerdictList />
          <div className={w.people}>
            <div className={w.dots} aria-hidden>
              {Array.from({ length: 40 }, (_, i) => (
                <i key={i} className={i < 31 ? w.dotOn : undefined} />
              ))}
            </div>
            <p className={ds.caption}>Asked: {SAMPLE_RUN.asked}. 31 wanted class booking first.</p>
          </div>
        </Card>
        <Card className={w.date}>
          <span className={ds.label}>Example forecast</span>
          <div className={w.dateBody}>
            <DateReadout compact />
          </div>
        </Card>
        <Card className={w.steps}>
          <span className={ds.label}>Seven stages, one chat</span>
          <div className={w.stepsBody}>
            <StageSteps current={3} />
          </div>
        </Card>
      </div>
    </div>
  );
}
