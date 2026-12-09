import type { ReactNode } from "react";
import { EXAMPLE_IDEAS, LINES, NAV, PRODUCT, SAMPLE_RUN, SHOWCASES, type Verdict } from "../_brand/content";
import s from "./kit.module.css";

/*
 * Token-driven components for the mix-and-match page. Colour, corners,
 * borders and shadows all come from the --m- tokens of the nearest
 * <ThemeScope>, so these render in any palette with any look.
 */

export function Wordmark({ onField = false }: { onField?: boolean }) {
  return (
    <a href="#" className={s.wordmark}>
      <span className={`${s.mark} ${onField ? s.markOnField : ""}`} aria-hidden />
      Meridian
    </a>
  );
}

export function Nav() {
  return (
    <nav className={s.nav}>
      <Wordmark />
      <div className={s.navLinks}>
        {NAV.map((item) => (
          <a key={item} href="#">
            {item}
          </a>
        ))}
        <Button kind="primary">Describe your idea</Button>
      </div>
    </nav>
  );
}

export function Button({
  kind = "primary",
  children,
}: {
  kind?: "primary" | "secondary" | "quiet";
  children: ReactNode;
}) {
  return (
    <a href="#" className={`${s.btn} ${s[kind]}`}>
      {children}
    </a>
  );
}

const TAG_CLASS: Record<Verdict, string> = { build: s.tagBuild, defer: s.tagDefer, kill: s.tagKill };

export function VerdictTag({ verdict }: { verdict: Verdict }) {
  return <span className={`${s.tag} ${TAG_CLASS[verdict]}`}>{verdict}</span>;
}

export function StatusTag({ children }: { children: ReactNode }) {
  return <span className={`${s.tag} ${s.status}`}>{children}</span>;
}

function Arrow() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path d="M4 10h11M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Prompt({ examples = true }: { examples?: boolean }) {
  return (
    <div>
      <div className={s.prompt}>
        <input className={s.promptInput} placeholder={LINES.prompt} aria-label="Your business idea" />
        <button type="button" className={s.send} aria-label="Send">
          <Arrow />
        </button>
      </div>
      <div className={s.promptMeta}>
        <span>{LINES.noAccount}</span>
        {examples && (
          <>
            <span>Examples:</span>
            {EXAMPLE_IDEAS.map((idea) => (
              <span key={idea} className={s.chip}>
                {idea}
              </span>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

export function SectionHead({ title, line }: { title: string; line: string }) {
  return (
    <div className={s.head}>
      <h2 className={`${s.disp} ${s.h2}`}>{title}</h2>
      <p className={s.headLine}>{line}</p>
    </div>
  );
}

/** A large headline with rounded pills set inside the sentence, each holding a small real thing. */
export function InlineHeadline() {
  return (
    <h1 className={`${s.disp} ${s.headline}`}>
      Know your{" "}
      <span className={s.pill}>
        <span className={s.pillRow}>
          <span className={s.pillPic} aria-hidden>
            <i style={{ height: "38%", background: "var(--m-tile-1)" }} />
            <i style={{ height: "64%", background: "var(--m-tile-2)" }} />
            <i style={{ height: "48%", background: "var(--m-tile-3)" }} />
            <i style={{ height: "86%", background: "var(--m-tile-4)" }} />
            <i style={{ height: "100%", background: "var(--m-tile-5)" }} />
          </span>
        </span>
      </span>{" "}
      idea,
      <br />
      <span className={s.pill}>
        <span className={s.pillRow}>
          <VerdictTag verdict="build" />
          <VerdictTag verdict="defer" />
          <VerdictTag verdict="kill" />
        </span>
      </span>{" "}
      before you
      <br />
      build.{" "}
      <span className={s.pill}>
        <span className={s.pillRow}>
          <span className={s.pillDot} />
          <span className={s.pillDate}>
            <b>96 days</b>
            <span>example forecast</span>
          </span>
        </span>
      </span>
    </h1>
  );
}

export function Hero() {
  return (
    <header className={s.hero}>
      <div className={s.wrap}>
        <Nav />
        <div className={s.heroBody}>
          <InlineHeadline />
          <div className={s.heroFoot}>
            <p className={s.heroText}>
              <strong>{PRODUCT.what}</strong> {PRODUCT.verdicts}
            </p>
            <Prompt />
          </div>
        </div>
      </div>
    </header>
  );
}

/** Tiles of unequal size on one sheet, each telling one thing about the sample run. */
export function Bento() {
  const asked = 40;
  const first = 31;
  const weeks = Math.ceil(SAMPLE_RUN.viabilityInDays / 7);
  return (
    <div className={s.bento}>
      <div className={`${s.tile} ${s.tDate}`}>
        <p className={s.label}>Example forecast</p>
        <div>
          <div className={`${s.disp} ${s.bigNum}`}>{SAMPLE_RUN.viabilityInDays}</div>
          <p className={s.dateUnit}>days to the Revenue Viability Date</p>
        </div>
        <p className={s.dateNote}>{PRODUCT.date}</p>
      </div>

      <div className={`${s.tile} ${s.tRun}`}>
        <p className={s.label}>Sample run on an example idea</p>
        <h3 className={`${s.disp} ${s.runIdea}`}>{SAMPLE_RUN.idea}</h3>
        <ul className={s.runList}>
          {SAMPLE_RUN.features.map((f) => (
            <li key={f.feature}>
              <span className={`${s.runFeature} ${f.verdict === "kill" ? s.struck : ""}`}>{f.feature}</span>
              <span>
                <VerdictTag verdict={f.verdict} />
              </span>
              <span className={s.runReason}>{f.reason}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className={`${s.tile} ${s.tAsked}`}>
        <div className={`${s.disp} ${s.askedNum}`}>{asked}</div>
        <p className={s.small}>Gym owners asked, real and synthetic. {first} wanted class booking first.</p>
        <div className={s.dots} aria-hidden>
          {Array.from({ length: asked }, (_, i) => (
            <span key={i} className={`${s.dot} ${i < first ? s.dotOn : ""}`} />
          ))}
        </div>
      </div>

      <div className={`${s.tile} ${s.tWeeks}`}>
        <div className={`${s.disp} ${s.weekTitle}`}>Week {weeks}</div>
        <p className={s.small}>
          {SAMPLE_RUN.viabilityInDays} days is just under {weeks} weeks: the week this example starts paying for itself.
        </p>
        <div className={s.weeks} aria-hidden>
          {Array.from({ length: weeks }, (_, i) => (
            <span
              key={i}
              className={`${s.week} ${i === weeks - 1 ? s.weekNow : ""}`}
              style={{ height: `${22 + (i / (weeks - 1)) * 78}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function LanyardPic() {
  return (
    <div className={`${s.device} ${s.lanyard}`}>
      <span className={`${s.strap} ${s.strapL}`} />
      <span className={`${s.strap} ${s.strapR}`} />
      <span className={s.slot} />
      <span className={s.lens} />
      <span className={s.alert}>Alert sent</span>
    </div>
  );
}

function ChatPic() {
  return (
    <div className={`${s.device} ${s.chat}`}>
      <div className={s.bubble}>
        <span className={s.bar} style={{ width: 170 }} />
        <span className={s.bar} style={{ width: 120 }} />
      </div>
      <div className={`${s.bubble} ${s.bubbleMe}`}>
        <span className={s.bar} style={{ width: 130 }} />
      </div>
      <div className={s.bubble}>
        <span className={s.bar} style={{ width: 180 }} />
        <span className={s.bar} style={{ width: 150 }} />
        <span className={s.bar} style={{ width: 90 }} />
      </div>
    </div>
  );
}

function PledgePic() {
  const rows = [
    { w: "82%", c: "var(--m-tile-1)" },
    { w: "56%", c: "var(--m-tile-2)" },
    { w: "68%", c: "var(--m-tile-3)" },
  ];
  return (
    <div className={`${s.device} ${s.pledge}`}>
      {rows.map((r, i) => (
        <div key={i} className={s.pledgeRow}>
          <span className={s.avatar} style={{ background: r.c }} />
          <span className={s.track}>
            <span className={s.fill} style={{ width: r.w, display: "block" }} />
          </span>
        </div>
      ))}
      <div className={s.pledgeTotal}>
        <span>Pledged together</span>
        <span>3 founders</span>
      </div>
    </div>
  );
}

const PICS = [LanyardPic, ChatPic, PledgePic];
const PIC_GROUNDS = ["var(--m-tile-1)", "var(--m-tile-2)", "var(--m-tile-5)"];

/** One row of the three real showcases, drifting slowly. */
export function Band() {
  const items = [...SHOWCASES, ...SHOWCASES];
  return (
    <div className={s.bandViewport}>
      <div className={s.bandTrack}>
        {items.map((sc, i) => {
          const Pic = PICS[i % 3];
          return (
            <div key={i} className={s.bandItem} aria-hidden={i >= SHOWCASES.length || undefined}>
              <article className={s.show}>
                <div className={s.showPic} style={{ background: PIC_GROUNDS[i % 3] }}>
                  <Pic />
                </div>
                <div className={s.showText}>
                  <StatusTag>{sc.status}</StatusTag>
                  <h3 className={`${s.disp} ${s.showName}`}>{sc.name}</h3>
                  <p className={s.showLine}>{sc.line}</p>
                </div>
              </article>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Close() {
  return (
    <section className={`${s.close} ${s.onField}`}>
      <div className={s.wrap}>
        <h2 className={`${s.disp} ${s.closeLine}`}>{LINES.anIdea}</h2>
        <div className={s.closeRow}>
          <Prompt examples={false} />
          <p className={s.closeNote}>{LINES.validate}</p>
        </div>
        <footer className={s.foot}>
          <Wordmark onField />
          <div className={s.footLinks}>
            {NAV.map((item) => (
              <a key={item} href="#">
                {item}
              </a>
            ))}
            <a href="#">getmeridian.tech</a>
          </div>
          <span>© 2026 Meridian</span>
        </footer>
      </div>
    </section>
  );
}
