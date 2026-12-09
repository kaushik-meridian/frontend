"use client";

import { useEffect, useRef, useState } from "react";
import t from "./tokens.module.css";

/** A token name as a small code pill. Click to copy it. */
export function Copy({ text, quiet = false }: { text: string; quiet?: boolean }) {
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  return (
    <button
      type="button"
      className={`${t.copy} ${quiet ? t.copyQuiet : ""} ${done ? t.copied : ""}`}
      title={`Copy ${text}`}
      onClick={() => {
        navigator.clipboard?.writeText(text).catch(() => {});
        setDone(true);
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setDone(false), 1200);
      }}
    >
      <code>{text}</code>
      <span className={t.copyNote} aria-live="polite">
        {done ? "Copied" : ""}
      </span>
    </button>
  );
}
