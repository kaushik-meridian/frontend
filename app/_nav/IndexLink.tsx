"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import s from "./index-link.module.css";

/** A small way back to the index on pages that have no navigation of their own. */
export function IndexLink() {
  const path = usePathname();
  // The landing page has its own header and footer.
  if (path === "/" || path.startsWith("/brand-kit") || path.startsWith("/landing-page")) return null;
  return (
    <nav className={s.wrap} aria-label="Design work">
      <Link href="/" className={s.link}>
        ← All work
      </Link>
      <Link href="/brand-kit" className={s.link}>
        Brand guidelines
      </Link>
    </nav>
  );
}
