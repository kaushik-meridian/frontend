import { LINES, SAMPLE_RUN, SHOWCASES } from "../../_brand/content";
import { Band, Card, Drawing, ds, PromptBar, Tag, VerdictList, Wordmark } from "../../_ds/components";
import a from "./a.module.css";
import { Crossing, cx, Ex, Fill, Split } from "./parts";
import s from "./social.module.css";

/** 1080 × 1080: the brand line across the noon split. */
export function SquarePost() {
  return (
    <div className={a.art}>
      <Split />
      <span className={s.sqMark}>
        <Wordmark size={26} />
      </span>
      <span className={s.sqTime}>
        <b>a.m.</b>
        <b className={s.pmTime}>p.m.</b>
      </span>
      <Crossing before="Build" after="anything." className={cx(ds.dLg, s.sqLine)} />
      <div className={s.sqPrompt}>
        <PromptBar note={false} />
      </div>
      <span className={s.sqUrl}>getmeridian.tech</span>
    </div>
  );
}

/** 1080 × 1350: a product moment, the verdicts of a sample run. */
export function PortraitPost() {
  return (
    <div className={a.art}>
      <Fill kind="haze" />
      <span className={s.ptMark}>
        <Wordmark size={26} />
      </span>
      <Ex size={1.5} style={{ top: 64, right: 72 }}>
        Sample run on an example idea
      </Ex>
      <h3 className={cx(ds.dLg, s.ptLine)}>{LINES.know}</h3>
      <div className={s.ptCard}>
        <Card lifted>
          <div className={s.cardTop}>
            <span className={ds.label}>Asked: {SAMPLE_RUN.asked}</span>
          </div>
          <h4 className={cx(ds.dSm, s.idea)}>{SAMPLE_RUN.idea}</h4>
          <VerdictList />
        </Card>
      </div>
    </div>
  );
}

/** 1080 × 1920: a real showcase, told as a build sheet. */
export function StoryPost() {
  const sg = SHOWCASES[0];
  return (
    <div className={a.art}>
      <div className={s.stSheet} />
      <div className={s.stBand}>
        <Band word="Built with Meridian" />
      </div>
      <div className={cx(ds.spec, s.stHead)}>
        <span>Showcase 01</span>
        <span>Hardware</span>
      </div>
      <div className={s.stText}>
        <Tag kind="status">{sg.status}</Tag>
        <h3 className={ds.dLg}>{sg.name}</h3>
        <p className={cx(ds.bodyLg, s.stLine)}>{sg.line}</p>
      </div>
      <div className={s.stDrawing}>
        <Drawing />
      </div>
      <div className={s.stFoot}>
        <Wordmark size={30} />
        <span className={ds.spec}>getmeridian.tech</span>
      </div>
    </div>
  );
}

/** 1584 × 396: the profile banner. The photo covers the lower left. */
export function Banner({ guides = false }: { guides?: boolean }) {
  return (
    <div className={a.art}>
      <Split />
      <Crossing before="Build" after="anything." className={cx(ds.dXl, s.bnLine)} />
      <span className={s.bnMark}>
        <Wordmark size={24} onIndigo />
      </span>
      <p className={cx(ds.bodyLg, s.bnText)}>{LINES.validate}</p>
      {guides && (
        <span className={s.bnPhoto}>
          <span>Profile photo</span>
        </span>
      )}
    </div>
  );
}
