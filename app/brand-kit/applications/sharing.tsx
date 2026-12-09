import { LINES, SHOWCASES } from "../../_brand/content";
import { Band, Drawing, ds, Tag, Wordmark } from "../../_ds/components";
import a from "./a.module.css";
import { Crossing, cx, Ex, Fill, Split } from "./parts";
import o from "./sharing.module.css";

/* Link previews at 1200 × 630. */

export function SiteShare() {
  return (
    <div className={a.art}>
      <Split />
      <span className={o.mark}>
        <Wordmark size={24} />
      </span>
      <Crossing before="Build" after="anything." className={cx(ds.dXl, o.siteLine)} />
      <p className={cx(ds.bodyLg, o.siteAm)}>{LINES.anIdea}</p>
      <span className={o.siteUrl}>getmeridian.tech</span>
    </div>
  );
}

export function ShowcaseShare() {
  const sg = SHOWCASES[0];
  return (
    <div className={cx(a.art, o.sheet)}>
      <div className={o.band}>
        <Band word="Showcase" />
      </div>
      <div className={o.scText}>
        <Tag kind="status">{sg.status}</Tag>
        <h3 className={ds.dMd}>{sg.name}</h3>
        <p className={cx(ds.bodyMd, o.scLine)}>{sg.line}</p>
      </div>
      <div className={o.scFoot}>
        <Wordmark size={20} />
        <span className={ds.caption}>Built with Meridian</span>
      </div>
      <div className={o.scDrawing}>
        <Drawing />
      </div>
    </div>
  );
}

export function ChapterShare() {
  return (
    <div className={a.art}>
      <Fill kind="dusk" />
      <div className={o.chTop}>
        <Wordmark size={22} />
        <span>Brand guidelines, version 1.0</span>
      </div>
      <span className={cx(ds.numeral, o.chNum)}>12</span>
      <h3 className={cx(ds.dXl, o.chTitle)}>Applications</h3>
      <p className={cx(ds.bodyLg, o.chLead)}>The system at work: website, slides, social, email, documents and build sheets.</p>
    </div>
  );
}

/** How a link to the site looks when someone shares it: the preview in a message. */
export function LinkInContext() {
  return (
    <div className={o.context}>
      <div className={o.msg}>
        <p className={ds.bodyMd}>This is the one I mentioned. One sentence in, verdicts out.</p>
        <span className={o.link}>getmeridian.tech</span>
        <div className={o.preview}>
          <div className={o.thumb}>
            <div className={o.thumbInner}>
              <SiteShare />
            </div>
          </div>
          <div className={o.previewText}>
            <span className={o.domain}>getmeridian.tech</span>
            <b>Meridian: Build anything.</b>
            <span>{LINES.validate}</span>
          </div>
        </div>
      </div>
      <Ex>Example message</Ex>
    </div>
  );
}
