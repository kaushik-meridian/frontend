import type { Metadata } from "next";
import { CinemaLab } from "../Lab";

/* Lab route for the cinema stream: the light ground, if the hero takes the page's indigo field. */

export const metadata: Metadata = {
  title: "Inner workings lab, haze ground · Meridian",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <CinemaLab ground="haze" note="Haze ground: the variant for a page whose hero is indigo." />;
}
