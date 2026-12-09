import type { Metadata } from "next";
import { CinemaLab, MISSING } from "../Lab";

/* Lab route for the cinema stream: the designed slate for clips whose files are missing. */

export const metadata: Metadata = {
  title: "Inner workings lab, missing files · Meridian",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <CinemaLab clips={MISSING} note="Missing files: stage 2 points at a file that is not there; stage 3 has no file or poster." />;
}
