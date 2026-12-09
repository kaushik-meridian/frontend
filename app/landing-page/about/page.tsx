import type { Metadata } from "next";
import { cx } from "../_lib/dom";
import { Cover, DocCta, DocShell, Prose } from "../_site/Doc";
import d from "../_site/doc.module.css";
import l from "../landing.module.css";
import { about } from "./content";

/* Carried over word for word from product_intelligence_engine/marketing/about.html. */
export const metadata: Metadata = about.meta;

export default function Page() {
  return (
    <DocShell>
      <Cover kicker={about.kicker} title={about.title} lead={about.lead} />
      <div className={cx(l.wrap, d.rows)}>
        {about.sections.map((s) => (
          <section key={s.id} id={s.id} className={d.row} aria-labelledby={`${s.id}-title`}>
            <h2 id={`${s.id}-title`} className={cx(l.sm, d.rowHead)}>
              {s.heading}
            </h2>
            <div className={d.rowBody}>
              <Prose html={s.html} />
              {s.parts && (
                <dl className={d.parts}>
                  {s.parts.map((p) => (
                    <div key={p.name} className={d.part}>
                      <dt className={d.partName}>{p.name}</dt>
                      <dd className={d.partKind}>{p.kind}</dd>
                      <dd className={d.partText} dangerouslySetInnerHTML={{ __html: p.html }} />
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </section>
        ))}
      </div>
      <DocCta cta={about.cta} />
    </DocShell>
  );
}
