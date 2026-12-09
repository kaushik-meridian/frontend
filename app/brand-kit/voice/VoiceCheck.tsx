"use client";

import { useMemo, useState, type ReactNode } from "react";
import v from "./voice.module.css";

/*
 * A small checker for the vocabulary and mechanics rules. It looks only for
 * what can be checked mechanically; tone still needs a person.
 */

export const AVOID: [RegExp, string, string][] = [
  [/\bleverag(e|es|ed|ing)\b/gi, "leverage", "use"],
  [/\bunlock(s|ed|ing)?\b/gi, "unlock", "get, open, or say what happens"],
  [/\bsupercharg(e|es|ed|ing)\b/gi, "supercharge", "cut it"],
  [/\bseamless(ly)?\b/gi, "seamless", "say what it does"],
  [/\brevolution(ary|ise|ize|ising|izing)\b/gi, "revolutionise", "cut it"],
  [/\bgame[- ]chang(er|ing)\b/gi, "game-changer", "cut it"],
  [/\bdisrupt(s|ed|ing|ive)?\b/gi, "disrupt", "cut it"],
  [/\bunleash(es|ed|ing)?\b/gi, "unleash", "cut it"],
  [/\bmagic(al|ally)?\b/gi, "magic", "say what happens"],
  [/\beffortless(ly)?\b/gi, "effortless", "cut it"],
  [/\bcutting[- ]edge\b/gi, "cutting-edge", "cut it"],
  [/\bAI[- ]powered\b/gi, "AI-powered", "name Astra, or cut it"],
  [/\bsolopreneurs?\b/gi, "solopreneur", "solo builder"],
  [/\bentrepreneurs?\b/gi, "entrepreneur", "founder"],
  [/\bjourney\b/gi, "journey", "cut it"],
  [/\boops\b/gi, "oops", "say what happened"],
  [/\bsorry\b/gi, "sorry", "say what happened and what to do"],
  [/\b(simply|just)\b/gi, "simply, just", "cut it"],
  [/\bRVD\b/g, "RVD", "Revenue Viability Date, then “the date”"],
  [/\bbreak[- ]even date\b/gi, "break-even date", "Revenue Viability Date"],
  [/\b(the )?bot\b/gi, "bot", "Astra"],
  [/\bcopilot\b/gi, "copilot", "Astra"],
  [/\bclick here\b/gi, "click here", "name the action"],
  [/\b10x\b/gi, "10x", "a real number, or nothing"],
  [/\bcase stud(y|ies)\b/gi, "case study", "showcase"],
];

const SHOUT_OK = new Set(["MVP", "AI", "IST", "CBSE", "GST", "UPI", "URL", "API", "PDF", "SDK", "IOT"]);

type Hit = { start: number; end: number; rule: string; fix: string };

function check(text: string): Hit[] {
  const hits: Hit[] = [];
  const add = (re: RegExp, rule: string, fix: string) => {
    for (const m of text.matchAll(re)) hits.push({ start: m.index ?? 0, end: (m.index ?? 0) + m[0].length, rule, fix });
  };
  for (const [re, word, fix] of AVOID) add(re, `“${word}”`, fix);
  add(/!/g, "Exclamation mark", "a full stop");
  add(/\p{Extended_Pictographic}/gu, "Emoji", "words");
  add(/\s[-–—]\s/g, "Dash between clauses", "a colon or a full stop");
  add(/&/g, "Ampersand", "“and”");
  add(/(?<=\w)'|'(?=\w)/g, "Straight apostrophe", "’");
  add(/"/g, "Straight quote", "“ ”");
  for (const m of text.matchAll(/\b[A-Z]{3,}\b/g))
    if (!SHOUT_OK.has(m[0])) hits.push({ start: m.index ?? 0, end: (m.index ?? 0) + m[0].length, rule: "Capitals for emphasis", fix: "sentence case" });
  for (const m of text.matchAll(/\b([A-Z][a-z]+)(\s+[A-Z][a-z]+){2,}/g)) {
    const w = m[0];
    if (/Revenue Viability Date|Armature Labs|SafeGuard Lanyard/.test(w)) continue;
    hits.push({ start: m.index ?? 0, end: (m.index ?? 0) + w.length, rule: "Title Case", fix: "sentence case" });
  }
  hits.sort((a, b) => a.start - b.start);
  return hits.filter((h, i) => !hits.slice(0, i).some((p) => h.start < p.end));
}

const SAMPLE = "Unleash The Power Of AI-powered validation to supercharge your startup journey! Click here - it's effortless 🚀";

export function VoiceCheck() {
  const [text, setText] = useState(SAMPLE);
  const hits = useMemo(() => check(text), [text]);

  const marked: ReactNode[] = [];
  let at = 0;
  hits.forEach((h, i) => {
    if (h.start > at) marked.push(text.slice(at, h.start));
    marked.push(
      <mark key={i} className={v.hit} title={`${h.rule}: use ${h.fix}`}>
        {text.slice(h.start, h.end)}
      </mark>,
    );
    at = h.end;
  });
  marked.push(text.slice(at));

  return (
    <div className={v.check}>
      <div className={v.checkIn}>
        <label htmlFor="voice-check" className={v.checkLabel}>
          Paste a line to check
        </label>
        <textarea id="voice-check" className={v.checkArea} value={text} onChange={(e) => setText(e.target.value)} rows={4} spellCheck={false} />
        <p className={v.checkPreview} aria-hidden>
          {marked}
        </p>
        <div className={v.checkButtons}>
          <button type="button" className={v.checkBtn} onClick={() => setText(SAMPLE)}>
            Load the bad example
          </button>
          <button type="button" className={v.checkBtn} onClick={() => setText("Know your idea, before you build. Describe it in one sentence; no account needed.")}>
            Load a good line
          </button>
        </div>
      </div>
      <div className={v.checkOut} aria-live="polite">
        <p className={v.checkCount}>
          {hits.length === 0 ? (
            <>
              <b className={v.clean}>Nothing to fix.</b> Now read it aloud: does it sound like a person who has built things before?
            </>
          ) : (
            <>
              <b>{hits.length}</b> {hits.length === 1 ? "thing" : "things"} to fix
            </>
          )}
        </p>
        <ul className={v.checkList}>
          {hits.map((h, i) => (
            <li key={i}>
              <span className={v.checkWord}>{text.slice(h.start, h.end)}</span>
              <span className={v.checkRule}>{h.rule}</span>
              <span className={v.checkFix}>Use {h.fix}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
