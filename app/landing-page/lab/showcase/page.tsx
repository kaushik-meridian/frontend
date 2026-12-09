import type { Metadata } from "next";
import { Suspense } from "react";
import { MotionRoot } from "../../_lib/MotionRoot";
import { LandingStore } from "../../_lib/store";
import { Showcase, ShowcaseFixture } from "../../_sections/Showcase";
import { ShowcaseDialog } from "../../_sections/ShowcaseDialog";
import l from "../../landing.module.css";
import s from "./lab.module.css";

/*
 * Lab route for the showcase-ref18 stream (design/landing/BUILD-2.md): the showcases section
 * (the pin 18 strip, the reel, the list) and its detail view, between stand-ins for the
 * sections around it on the page (bento on paper, hardware on the sheet). Not linked from
 * anywhere.
 *
 * ?fixture=ref18 renders the strip alone at the gif's proportions for the frame-by-frame
 * comparison in design/landing/reanimate/ref18/spec.md.
 */

export const metadata: Metadata = {
  title: "Showcase lab · Meridian",
  robots: { index: false, follow: false },
};

type Search = Promise<Record<string, string | string[] | undefined>>;

function Section() {
  return (
    <>
      <main id="main">
        <div className={`${s.neighbour} ${s.paper}`} aria-hidden>
          Bento (another stream)
        </div>
        <Showcase />
        <div className={`${s.neighbour} ${s.sheet}`} aria-hidden>
          Hardware (another stream)
        </div>
      </main>
      <ShowcaseDialog />
    </>
  );
}

async function Body({ searchParams }: { searchParams: Search }) {
  if ((await searchParams).fixture !== "ref18") return <Section />;
  return (
    <main id="main" className={s.fixture}>
      <ShowcaseFixture />
    </main>
  );
}

export default function ShowcaseLab({ searchParams }: { searchParams: Search }) {
  return (
    <div className={l.landing} data-landing>
      <LandingStore>
        <MotionRoot>
          <Suspense fallback={<Section />}>
            <Body searchParams={searchParams} />
          </Suspense>
        </MotionRoot>
      </LandingStore>
    </div>
  );
}
