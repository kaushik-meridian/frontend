"use client";

import { LightField } from "../_brand/light/LightField";
import { LIGHT } from "../_brand/light/presets";

export default function LightLab() {
  return (
    <main style={{ padding: 40, paddingBottom: 96, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, background: "var(--color-paper)" }}>
      {Object.entries(LIGHT).map(([k, v]) => (
        <figure key={k} style={{ margin: 0 }} data-preset={k}>
          <div style={{ aspectRatio: "16 / 10", borderRadius: 14, overflow: "hidden" }}>
            <LightField spec={v.spec} label={v.name} />
          </div>
          <figcaption style={{ fontSize: 13, marginTop: 8 }}>
            {v.name}: {v.note}
          </figcaption>
        </figure>
      ))}
    </main>
  );
}
