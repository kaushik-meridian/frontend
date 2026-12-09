import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LOOKS, PALETTES, THEME_IDS, isThemeId, type ThemeId } from "../../../_brand/themes";
import { MixLanding } from "../../../_kit/MixLanding";
import { MixBar } from "../../MixBar";

type Params = Promise<{ palette: string; look: string }>;

/** The whole page depends on the URL, and all sixteen pages are generated ahead, so blocking is fine. */
export const instant = false;

export function generateStaticParams() {
  return THEME_IDS.flatMap((p) => THEME_IDS.map((l) => ({ palette: String(p), look: String(l) })));
}

function parse(palette: string, look: string): [ThemeId, ThemeId] | null {
  const p = Number(palette);
  const l = Number(look);
  return isThemeId(p) && isThemeId(l) ? [p, l] : null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { palette, look } = await params;
  const ids = parse(palette, look);
  if (!ids) return { title: "Mix. Meridian" };
  return { title: `${PALETTES[ids[0]].name} with ${LOOKS[ids[1]].name}. Mix. Meridian` };
}

export default async function Page({ params }: { params: Params }) {
  const { palette, look } = await params;
  const ids = parse(palette, look);
  if (!ids) notFound();
  const [p, l] = ids;
  return (
    <main>
      <MixLanding palette={p} look={l} />
      <MixBar palette={p} look={l} />
    </main>
  );
}
