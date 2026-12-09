import type { Metadata } from "next";
import { Cover, DocShell, LegalBody } from "../_site/Doc";
import { shipping } from "./content";

/* Carried over word for word from product_intelligence_engine/marketing/shipping.html. */
export const metadata: Metadata = shipping.meta;

export default function Page() {
  return (
    <DocShell>
      <Cover kicker={shipping.kicker} title={shipping.title} date={shipping.date} />
      <LegalBody sections={shipping.sections} />
    </DocShell>
  );
}
