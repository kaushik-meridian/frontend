import { STAGES } from "../../_brand/content";
import type { Command, MenuItem } from "../../_ds/overlays";
import { I } from "./ic";

/* Shared example data for the components chapter. Server-safe. */

export const IDEA_MENU: MenuItem[] = [
  { label: "Rename", icon: <I.edit />, shortcut: "R" },
  { label: "Duplicate", icon: <I.copy /> },
  { label: "Share report", icon: <I.share />, shortcut: "S" },
  { label: "Download as PDF", icon: <I.download /> },
  { kind: "separator" },
  { label: "Archive", icon: <I.folder /> },
  { label: "Delete idea", icon: <I.trash />, danger: true },
];

export const COMMANDS: Command[] = [
  { id: "new", label: "New idea", group: "Actions", icon: <I.plus />, shortcut: "N" },
  { id: "share", label: "Share report", group: "Actions", icon: <I.share />, shortcut: "S" },
  { id: "run", label: "Run again with 100 people", group: "Actions", icon: <I.refresh /> },
  { id: "gym", label: "A booking tool for indie gyms", group: "Ideas", icon: <I.idea />, meta: "Stage 3" },
  { id: "skin", label: "D2C skincare brand", group: "Ideas", icon: <I.idea />, meta: "Stage 1" },
  { id: "tutor", label: "AI tutor for CBSE math", group: "Ideas", icon: <I.idea />, meta: "Stage 5" },
  ...STAGES.map((st) => ({ id: `stage-${st.n}`, label: st.name, group: "Stages", icon: <I.arrowRight />, meta: `Stage ${st.n}` })),
];

export type IdeaRow = { idea: string; stage: number; build: number; defer: number; kill: number; days: number | null; status: "Running" | "Report ready" | "Draft" };

export const IDEAS: IdeaRow[] = [
  { idea: "A booking tool for indie gyms", stage: 3, build: 1, defer: 2, kill: 1, days: 96, status: "Report ready" },
  { idea: "AI tutor for CBSE math", stage: 5, build: 3, defer: 1, kill: 2, days: 142, status: "Running" },
  { idea: "D2C skincare brand", stage: 1, build: 0, defer: 0, kill: 0, days: null, status: "Draft" },
  { idea: "Shared kitchen rota for flatmates", stage: 2, build: 2, defer: 2, kill: 0, days: 210, status: "Running" },
];

