import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, ROUTES } from "../_config/site";
import { cx } from "../_lib/dom";
import { Cover, DocCta, DocShell } from "../_site/Doc";
import d from "../_site/doc.module.css";
import l from "../landing.module.css";
import { faq } from "./content";

/* Carried over word for word from product_intelligence_engine/marketing/faq.html, structured data included. */
export const metadata: Metadata = faq.meta;

const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

const structured = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: plain(i.a) } })),
};

export default function Page() {
  return (
    <DocShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }} />
      <Cover kicker={faq.kicker} title={faq.title} lead={faq.lead} />
      <div className={cx(l.wrap, d.faq)}>
        <div className={d.faqList}>
          {faq.items.map((item) => (
            <details key={item.id} id={item.id} className={d.faqItem}>
              <summary className={d.faqQ}>
                <h2 className={d.faqQText}>{item.q}</h2>
                <span className={d.faqIcon} aria-hidden />
              </summary>
              <p className={d.faqA} dangerouslySetInnerHTML={{ __html: item.a }} />
            </details>
          ))}
        </div>
        {/* DRAFT: the lead's own invitation, kept beside the list. */}
        <aside className={d.faqAside} aria-label="Still stuck">
          <p>Still stuck?</p>
          <Link className={d.textLink} href={ROUTES.contact}>
            Get in touch
          </Link>
          <a className={d.textLink} href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
        </aside>
      </div>
      <DocCta cta={faq.cta} />
    </DocShell>
  );
}
