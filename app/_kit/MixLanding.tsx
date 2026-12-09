import { LINES, PRODUCT } from "../_brand/content";
import { ThemeScope } from "../_brand/ThemeScope";
import { LOOKS, PALETTES, type ThemeId } from "../_brand/themes";
import { Capsules } from "./Capsules";
import { Band, Bento, Close, Hero, SectionHead } from "./Kit";
import s from "./kit.module.css";

/**
 * One small landing page built only from kit components. It wears any palette
 * with any look. `top` renders just the first screen, for miniatures.
 */
export function MixLanding({ palette, look, top = false }: { palette: ThemeId; look: ThemeId; top?: boolean }) {
  return (
    <ThemeScope palette={palette} look={look} className={`${s.page} ${top ? s.pageTop : ""}`}>
      <Hero />
      {!top && (
        <>
          <section className={`${s.section} ${s.alt}`}>
            <div className={s.wrap}>
              <SectionHead title={LINES.oneLoop} line={LINES.sevenStages} />
              <Capsules />
            </div>
          </section>
          <section className={s.section}>
            <div className={s.wrap}>
              <SectionHead title="Know before you build." line={PRODUCT.customers} />
              <Bento />
            </div>
          </section>
          <section className={`${s.section} ${s.alt}`}>
            <div className={s.wrap}>
              <SectionHead
                title="Built with Meridian."
                line="Real products from the showcase. Each one started as a sentence typed into the prompt."
              />
            </div>
            <Band />
          </section>
          <Close />
          <Caption palette={palette} look={look} />
        </>
      )}
    </ThemeScope>
  );
}

function Caption({ palette, look }: { palette: ThemeId; look: ThemeId }) {
  const c = PALETTES[palette].colors;
  const roles: [string, string][] = [
    ["ground", c.ground],
    ["ink", c.ink],
    ["action", c.action],
    ["brand", c.brand],
    ["accent", c.accent],
    ["field", c.field],
    ["build", c.build],
    ["defer", c.defer],
    ["kill", c.kill],
  ];
  return (
    <div className={`${s.wrap} ${s.caption}`}>
      <span className={s.captionName}>
        Palette {palette}, {PALETTES[palette].name} · Look {look}, {LOOKS[look].name}
      </span>
      {roles.map(([role, value]) => (
        <span key={role}>
          <span className={s.swatch} style={{ background: value }} />
          {role} {value}
        </span>
      ))}
    </div>
  );
}
