import type { Metadata } from "next";
import ds from "../../_ds/ds.module.css";
import { MeridianIcon } from "../../_ds/icon-lib";
import { CONTACT_EMAIL, SOCIAL, START_URL } from "../_config/site";
import { cx } from "../_lib/dom";
import { AppLink } from "../_site/AppLink";
import { Cover, DocCta, DocShell } from "../_site/Doc";
import d from "../_site/doc.module.css";
import l from "../landing.module.css";

/*
 * Carried over word for word from product_intelligence_engine/marketing/contact.html: five cards
 * (email, support, social, the registered office, the way in) and the closing call. The old page
 * marks its social links "PLACEHOLDER: confirm social URLs + contact email"; they are the live ones.
 */
export const metadata: Metadata = {
  title: "Contact · Meridian",
  description:
    "Get in touch with the Meridian team — email hello@getmeridian.tech for support, partnerships, or questions, or start a venture and let Astra get to work.",
};

const cta = {
  heading: "Prefer email?",
  text: `Drop us a line at ${CONTACT_EMAIL} and a founder will get back to you.`,
  label: "Email the team",
  href: `mailto:${CONTACT_EMAIL}`,
};

export default function Page() {
  return (
    <DocShell>
      <Cover
        kicker="Get in touch"
        title="Talk to the team."
        lead="Founder-to-founder. Whether it’s a support question, a partnership, or you just want to know whether Meridian fits your stage — we read every message."
      />
      <div className={cx(l.wrap, d.cards)}>
        <section className={cx(d.card, d.cardEmail)} aria-labelledby="c-email">
          <MeridianIcon name="chat" size={24} className={d.cardIcon} />
          <h2 id="c-email" className={d.cardTitle}>
            Email us
          </h2>
          <p className={d.cardText}>The fastest way to reach a human. Support, sales, partnerships, or press — same inbox, real replies.</p>
          <div className={d.cardFoot}>
            <a className={d.bigLink} href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
          </div>
        </section>

        <section className={cx(d.card, d.cardSupport)} aria-labelledby="c-support">
          <MeridianIcon name="help" size={24} className={d.cardIcon} />
          <h2 id="c-support" className={d.cardTitle}>
            Support
          </h2>
          <p className={d.cardText}>
            Already building with Meridian? Email us from your account address and we’ll route it to the right place. Most questions get a same-day
            reply.
          </p>
          <div className={d.cardFoot}>
            <a className={d.textLink} href={`mailto:${CONTACT_EMAIL}?subject=Support`}>
              {CONTACT_EMAIL}
            </a>
          </div>
        </section>

        <section className={cx(d.card, d.cardFollow)} aria-labelledby="c-follow">
          <MeridianIcon name="share" size={24} className={d.cardIcon} />
          <h2 id="c-follow" className={d.cardTitle}>
            Follow along
          </h2>
          <p className={d.cardText}>Product updates, launches, and the occasional founder note. Find us on the channels below.</p>
          <div className={d.cardFoot}>
            {SOCIAL.map((s) => (
              <a key={s.href} className={d.textLink} href={s.href} target="_blank" rel="noopener noreferrer">
                {s.label}
                <MeridianIcon name="arrow-up-right" size={16} />
                <span className={l.srOnly}> (opens in a new tab)</span>
              </a>
            ))}
          </div>
        </section>

        <section className={cx(d.card, d.cardOffice)} aria-labelledby="c-office">
          <MeridianIcon name="home" size={24} className={d.cardIcon} />
          <h2 id="c-office" className={d.cardTitle}>
            Registered office
          </h2>
          <address className={d.address}>
            Nestafar Technologies Private Limited
            <br />
            CIN: U79110KA2024PTC190444 · GSTIN: 29AAJCN7311D1ZI
            <br />
            2nd Floor, 235 Binnamangala, ProWorks, 13th Cross Road, Indiranagar, Bengaluru — 560038, Karnataka, India
          </address>
        </section>

        <section className={cx(d.card, d.cardStart)} aria-labelledby="c-start">
          <MeridianIcon name="idea" size={24} className={d.cardIcon} />
          <h2 id="c-start" className={d.cardTitle}>
            Just start
          </h2>
          <p className={d.cardText}>
            The best way to understand Meridian is to use it. Start a venture and let Astra validate what pays — an idea is all you need.
          </p>
          <div className={d.cardFoot}>
            <AppLink href={START_URL} className={cx(ds.btn, ds.primary)}>
              Start your Venture
            </AppLink>
          </div>
        </section>
      </div>
      <DocCta cta={cta} />
    </DocShell>
  );
}
