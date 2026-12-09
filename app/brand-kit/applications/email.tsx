import { SAMPLE_RUN } from "../../_brand/content";
import { Button, ds, Mark, VerdictList, Wordmark } from "../../_ds/components";
import { cx, Ex, Fill } from "./parts";
import e from "./email.module.css";

/** The product email at 600px wide: "Your sample run is ready". */
export function SampleEmail() {
  const build = SAMPLE_RUN.features.filter((f) => f.verdict === "build").length;
  const defer = SAMPLE_RUN.features.filter((f) => f.verdict === "defer").length;
  const kill = SAMPLE_RUN.features.filter((f) => f.verdict === "kill").length;
  return (
    <div className={e.mail}>
      <header className={e.head}>
        <Wordmark size={20} />
        <Ex>Example email</Ex>
      </header>

      <section className={e.hero}>
        <Fill kind="noon" />
        <div className={e.heroIn}>
          <span className={e.heroKicker}>Sample run on an example idea</span>
          <h3 className={cx(ds.dMd, e.heroLine)}>Your sample run is ready.</h3>
        </div>
      </section>

      <section className={e.body}>
        <p className={ds.bodyMd}>
          Astra asked {SAMPLE_RUN.asked.replace("real and synthetic", "real and synthetic,")} what they would pay for in{" "}
          <b>{SAMPLE_RUN.idea.toLowerCase()}</b>. Here is what goes into the first version, and what waits.
        </p>

        <div className={e.tally}>
          <span>
            <b>{build}</b> to build
          </span>
          <span>
            <b>{defer}</b> to defer
          </span>
          <span>
            <b>{kill}</b> to kill
          </span>
        </div>

        <div className={e.card}>
          <VerdictList />
        </div>

        <div className={e.date}>
          <span className={cx(ds.dLg, e.dateNum)}>{SAMPLE_RUN.viabilityInDays}</span>
          <span className={e.dateText}>
            <b>days to the Revenue Viability Date</b>
            <span>The day this example starts paying for itself. Example forecast.</span>
          </span>
        </div>

        <div className={e.cta}>
          <Button>Open the run</Button>
          <span className={ds.caption}>Next stage: Shape workflows.</span>
        </div>
      </section>

      <footer className={e.foot}>
        <Mark size={22} />
        <p>
          You are getting this because you started a sample run at getmeridian.tech.
          <br />
          <u>Email settings</u> · <u>Unsubscribe</u>
        </p>
      </footer>
    </div>
  );
}

/** How the email arrives: sender, subject and preheader. */
export function InboxPreview() {
  return (
    <div className={e.inbox}>
      <div className={e.inboxBar}>
        <span className={ds.label}>Inbox</span>
        <Ex>Example</Ex>
      </div>
      <div className={cx(e.msg, e.msgNew)}>
        <span className={e.avatar}>
          <Mark size={20} onIndigo />
        </span>
        <span className={e.msgText}>
          <span className={e.msgTop}>
            <b>Meridian</b>
            <span className={e.msgTime}>09:41</span>
          </span>
          <span className={e.subject}>Your sample run is ready</span>
          <span className={e.pre}>Class booking is a build. Diet plans can wait. Open the run to see why.</span>
        </span>
      </div>
      {[0, 1].map((i) => (
        <div key={i} className={e.msg} aria-hidden>
          <span className={cx(e.avatar, e.avatarGhost)} />
          <span className={e.msgText}>
            <i className={e.ghost} style={{ width: "34%" }} />
            <i className={e.ghost} style={{ width: "62%" }} />
            <i className={e.ghost} style={{ width: "88%" }} />
          </span>
        </div>
      ))}
    </div>
  );
}
