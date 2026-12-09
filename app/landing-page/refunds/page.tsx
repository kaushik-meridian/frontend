import type { Metadata } from "next";
import { Cover, DocShell, LegalBody } from "../_site/Doc";
import { refunds } from "./content";

/* Carried over word for word from product_intelligence_engine/marketing/refund.html. */
export const metadata: Metadata = refunds.meta;

export default function Page() {
  return (
    <DocShell>
      <Cover kicker={refunds.kicker} title={refunds.title} date={refunds.date} />
      <LegalBody sections={refunds.sections} />
    </DocShell>
  );
}
