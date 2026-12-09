import type { Metadata } from "next";
import { Cover, DocShell, LegalBody } from "../_site/Doc";
import { privacy } from "./content";

/* Carried over word for word from product_intelligence_engine/marketing/privacy.html. */
export const metadata: Metadata = privacy.meta;

export default function Page() {
  return (
    <DocShell>
      <Cover kicker={privacy.kicker} title={privacy.title} date={privacy.date} />
      <LegalBody sections={privacy.sections} />
    </DocShell>
  );
}
