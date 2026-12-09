import Link from "next/link";
import { LOOKS, PALETTES, THEME_IDS, type ThemeId } from "../_brand/themes";
import s from "./mix.module.css";

/** A slim neutral bar for switching palette and look. */
export function MixBar({ palette, look }: { palette: ThemeId; look: ThemeId }) {
  return (
    <div className={s.bar}>
      <div className={s.group}>
        <span className={s.groupName}>Palette</span>
        {THEME_IDS.map((p) => (
          <Link key={p} href={`/mix/${p}/${look}`} className={`${s.opt} ${p === palette ? s.current : ""}`}>
            {PALETTES[p].name}
          </Link>
        ))}
      </div>
      <div className={s.group}>
        <span className={s.groupName}>Look</span>
        {THEME_IDS.map((l) => (
          <Link key={l} href={`/mix/${palette}/${l}`} className={`${s.opt} ${l === look ? s.current : ""}`}>
            {LOOKS[l].name}
          </Link>
        ))}
      </div>
      <Link href="/mix" className={s.all}>
        All 16
      </Link>
    </div>
  );
}
