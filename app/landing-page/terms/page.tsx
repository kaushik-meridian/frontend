import type { Metadata } from "next";
import { Cover, DocShell, LegalBody } from "../_site/Doc";
import { terms } from "./content";

/* Carried over word for word from product_intelligence_engine/marketing/terms.html. */
export const metadata: Metadata = terms.meta;

export default function Page() {
  return (
    <DocShell>
      <Cover kicker={terms.kicker} title={terms.title} date={terms.date} />
      <LegalBody sections={terms.sections} />
    </DocShell>
  );
}
