import type { ComponentProps } from "react";
import { LOOKS, themeVars, type ThemeId } from "./themes";

/**
 * Puts one palette and one look on everything inside it, as CSS custom
 * properties (--m-ground, --m-ink, --m-r-card and the rest; see themes.ts).
 * The look defaults to the palette's own. `data-texture` tells components
 * which surface texture the look asks for.
 */
export function ThemeScope({
  palette,
  look = palette,
  style,
  ...props
}: ComponentProps<"div"> & { palette: ThemeId; look?: ThemeId }) {
  return (
    <div
      data-palette={palette}
      data-look={look}
      data-texture={LOOKS[look].texture}
      {...props}
      style={{ ...themeVars(palette, look), ...style }}
    />
  );
}
