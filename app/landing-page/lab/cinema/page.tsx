import type { Metadata } from "next";
import { CinemaLab } from "./Lab";

/* Lab route for the cinema stream. Not linked from anywhere. */

export const metadata: Metadata = {
  title: "Inner workings lab · Meridian",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <CinemaLab note="Inner workings lab: the section as it ships. Scroll down." />;
}
