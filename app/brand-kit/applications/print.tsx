import type { ReactNode } from "react";
import { SAMPLE_RUN, type Verdict } from "../../_brand/content";
import { ds, Ground, Mark, Wordmark } from "../../_ds/components";
import a from "./a.module.css";
import { cx, Ex, Fill, Split } from "./parts";
import p from "./print.module.css";

/* Print pieces at 96 dpi: A4 is 794 × 1123, a business card 321 × 208 (85 × 55 mm). */

/** A4 report cover. */
export function ReportCover() {
  return (
    <div className={a.art}>
      <Fill kind="haze" />
      <div className={p.coverTop}>
        <Wordmark size={20} />
        <span className={p.docType}>Verdict report</span>
      </div>
      <div className={p.coverTitle}>
        <Ex>Sample run on an example idea</Ex>
        <h3 className={ds.dLg}>{SAMPLE_RUN.idea}</h3>
        <p className={cx(ds.bodyLg, p.coverLead)}>What 40 gym owners would pay for, what waits, and the day it starts paying for itself.</p>
      </div>
      <dl className={p.meta}>
        {[
          ["Prepared by", "Astra, for Meridian"],
          ["Prepared for", "Example founder"],
          ["Asked", "40 gym owners, real and synthetic"],
          ["Date", "8 December 2026"],
        ].map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function VerdictTag({ v }: { v: Verdict }) {
  return <span className={cx(p.v, v === "build" ? p.vBuild : v === "defer" ? p.vDefer : p.vKill)}>{v}</span>;
}

/** A4 inside page. */
export function ReportPage() {
  return (
    <div className={a.art}>
      <header className={p.runHead}>
        <Wordmark size={13} />
        <span>Verdict report</span>
        <span>{SAMPLE_RUN.idea}</span>
      </header>
      <div className={p.margin}>
        <span className={p.secN}>2</span>
        <span className={p.marginNote}>Sample run on an example idea. Invented for these guidelines.</span>
      </div>
      <div className={p.main}>
        <h3 className={ds.dSm}>What we heard</h3>
        <p className={p.text}>
          Astra put the idea to {SAMPLE_RUN.asked}, and asked what they would pay for first. Class booking came first by a distance. Diet plans
          came up three times. An AI form-check was wanted, but it is a second product, and a supplements marketplace has thin margins and a
          crowded shelf.
        </p>
        <div className={p.pull}>
          <span className={p.pullNum}>31</span>
          <span className={p.pullText}>of the 40 asked for class booking before anything else.</span>
        </div>
        <table className={p.table}>
          <thead>
            <tr>
              <th>Feature</th>
              <th>Verdict</th>
              <th>Why</th>
            </tr>
          </thead>
          <tbody>
            {SAMPLE_RUN.features.map((f) => (
              <tr key={f.feature}>
                <td>{f.feature}</td>
                <td>
                  <VerdictTag v={f.verdict} />
                </td>
                <td>{f.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className={p.text}>
          The first version is class booking and nothing else. The deferred features wait until there is revenue; the example forecast puts that{" "}
          {SAMPLE_RUN.viabilityInDays} days away.
        </p>
      </div>
      <footer className={p.pageFoot}>
        <span>getmeridian.tech</span>
        <span>2</span>
      </footer>
    </div>
  );
}

/** Business card, front: the card is the noon split. */
export function CardFront() {
  return (
    <div className={a.art}>
      <Split />
      <span className={p.cardMark}>
        <Wordmark size={13} />
      </span>
    </div>
  );
}

/** Business card, back. */
export function CardBack() {
  return (
    <div className={a.art}>
      <div className={p.cardBack}>
        <Mark size={16} />
        <div className={p.cardWho}>
          <span className={p.cardName}>Your Name</span>
          <span className={p.cardRole}>Your role</span>
        </div>
        <div className={p.cardContact}>
          <span>your.name@getmeridian.tech</span>
          <span>getmeridian.tech</span>
        </div>
      </div>
    </div>
  );
}

function Para({ children }: { children: ReactNode }) {
  return <p className={p.letterText}>{children}</p>;
}

/** A4 letterhead with an example letter. */
export function Letterhead() {
  return (
    <div className={a.art}>
      <Ground kind="dawn" grain className={p.wash} style={{ position: "absolute" }} />
      <div className={p.lhTop}>
        <Wordmark size={20} />
        <span className={p.lhAddr}>
          Meridian
          <br />
          getmeridian.tech
        </span>
      </div>
      <div className={p.letter}>
        <div className={p.lhMeta}>
          <span>
            Recipient Name
            <br />
            Company
            <br />
            Street, City
          </span>
          <span>8 December 2026</span>
        </div>
        <Para>Dear Recipient Name,</Para>
        <Para>
          Thank you for trying Meridian. Your sample run is ready: Astra put your idea to the people who would buy it, real and synthetic, and gave
          every feature a verdict before any code was written.
        </Para>
        <Para>
          The report with this letter shows what goes into the first version, what waits, and the Revenue Viability Date: the day the product is
          forecast to start paying for itself.
        </Para>
        <Para>When you are ready, Astra takes the idea into its next stage and shapes the workflows of the first version.</Para>
        <Para>With best wishes,</Para>
        <div className={p.sign}>
          <span className={p.signName}>Your Name</span>
          <span>Your role, Meridian</span>
        </div>
      </div>
      <footer className={p.lhFoot}>
        <span>Registered office and company number go here.</span>
        <Ex>Example letter</Ex>
      </footer>
    </div>
  );
}

/** Email signature at 560 wide. */
export function Signature() {
  return (
    <div className={a.art}>
      <div className={p.sig}>
        <Mark size={34} />
        <div className={p.sigText}>
          <span className={p.sigName}>Your Name</span>
          <span className={p.sigRole}>Your role, Meridian</span>
          <span className={p.sigLinks}>
            <u>getmeridian.tech</u>
            <span>Build anything.</span>
          </span>
        </div>
      </div>
    </div>
  );
}
