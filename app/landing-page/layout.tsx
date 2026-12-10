import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SmoothScroll } from "./_lib/SmoothScroll";

// The line and the description are Meridian's own (DESIGN.md, Messaging).
export const metadata: Metadata = {
  title: "Meridian · Build anything",
  description:
    "Meridian takes a founder from one sentence to a launched product. Validate ideas. Launch your MVP. Get pilot users. Know your idea, before you build.",
};

export default function LandingLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SmoothScroll />
      {children}
    </>
  );
}
