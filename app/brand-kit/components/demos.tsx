"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { EXAMPLE_IDEAS, STAGES } from "../../_brand/content";
import { Button, IconButton, Tag } from "../../_ds/components";
import { Checkbox, Chip, Radio, Segmented, Select, TextArea, TextField, Toggle } from "../../_ds/controls";
import { Badge, Table, type Column } from "../../_ds/data";
import { Banner, Progress, ToastStack, type ToastItem } from "../../_ds/feedback";
import { CommandPalette, Dialog, MenuButton } from "../../_ds/overlays";
import { Message, Prompt, Thinking } from "../../_ds/product";
import c from "./c.module.css";
import { COMMANDS, IDEA_MENU, IDEAS } from "./fixtures";
import { I } from "./ic";

/* Live demos for the components chapter. Each one really works. */

/** A button that saves: idle, loading for a moment, then done. */
export function SaveDemo() {
  const [phase, setPhase] = useState<"idle" | "saving" | "saved">("idle");
  const [copied, setCopied] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  return (
    <div className={c.saveBar}>
      <span className={c.saveText}>
        <b>GymSlot settings</b>
        <span className={c.result}>{phase === "saved" ? "All changes saved." : "2 unsaved changes. Example."}</span>
      </span>
      <div className={c.row} style={{ gap: 10 }}>
        <Button variant="quiet">Discard</Button>
        <IconButton
          label={copied ? "Link copied" : "Copy link"}
          icon={copied ? <I.check /> : <I.link />}
          onClick={() => {
            setCopied(true);
            later(() => setCopied(false), 1600);
          }}
        />
        <Button
          loading={phase === "saving"}
          icon={phase === "saved" ? <I.check /> : undefined}
          onClick={() => {
            if (phase !== "idle") return;
            setPhase("saving");
            later(() => setPhase("saved"), 1400);
            later(() => setPhase("idle"), 3200);
          }}
        >
          {phase === "saving" ? "Saving changes" : phase === "saved" ? "Saved" : "Save changes"}
        </Button>
      </div>
    </div>
  );
}

const PAYERS = ["Gym owners", "Gym members", "Personal trainers", "Not sure yet"] as const;

/** A short form with real validation: the email is checked when you leave the field. */
export function IdeaForm() {
  const [email, setEmail] = useState("founder@");
  const [touched, setTouched] = useState(true);
  const [sent, setSent] = useState<"idle" | "sending" | "sent">("idle");
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  const error = touched && !valid ? (email.includes("@") ? "That email is missing its domain, such as name@company.com." : "Add an email so we can send the report.") : undefined;
  return (
    <form
      className={c.formCard}
      onSubmit={(e) => {
        e.preventDefault();
        setTouched(true);
        if (!valid) return;
        setSent("sending");
        window.setTimeout(() => setSent("sent"), 1200);
      }}
    >
      <div className={c.formHead}>
        <div>
          <p style={{ margin: 0, fontStretch: "112%", fontSize: "var(--text-title-lg)", fontWeight: 500, letterSpacing: "-0.02em" }}>Tell Astra about your idea</p>
          <p className={c.result} style={{ margin: "6px 0 0" }}>
            Four fields. The rest comes up in chat.
          </p>
        </div>
        <Tag>Example</Tag>
      </div>
      <TextField label="Working name" defaultValue="GymSlot" help="You can change it any time." />
      <Select label="Who pays" options={PAYERS} defaultValue="Gym owners" />
      <TextArea
        label="The idea in a few lines"
        maxLength={280}
        rows={3}
        defaultValue="A booking tool for indie gyms: members book classes, owners see who is coming."
      />
      <TextField
        label="Email for the report"
        type="email"
        value={email}
        onChange={(v) => {
          setEmail(v);
          if (sent === "sent") setSent("idle");
        }}
        onBlur={() => setTouched(true)}
        error={error}
        autoComplete="off"
      />
      <div className={c.formFoot}>
        <span className={c.result} aria-live="polite">
          {sent === "sent" ? "Sent. Astra will start the run." : valid ? "Looks good." : "Fix the email to continue."}
        </span>
        <Button type="submit" loading={sent === "sending"} disabled={sent === "sent"} icon={sent === "sent" ? <I.check /> : undefined}>
          {sent === "sending" ? "Starting run" : sent === "sent" ? "Run started" : "Start the run"}
        </Button>
      </div>
    </form>
  );
}

/** Run settings: toggles, checkboxes, radios and a segmented control working together. */
export function SettingsDemo() {
  const [real, setReal] = useState(true);
  const [synthetic, setSynthetic] = useState(true);
  const [depth, setDepth] = useState("40");
  const [notify, setNotify] = useState(true);
  const [view, setView] = useState("list");
  const both = real && synthetic;
  const some = (real || synthetic) && !both;
  return (
    <div className={c.settings}>
      <div className={c.settingsRow}>
        <div className={c.formHead}>
          <span className={c.settingsTitle}>Who Astra asks</span>
          <Tag>Example settings</Tag>
        </div>
        <Checkbox
          label="All customers"
          checked={both}
          indeterminate={some}
          onChange={(on) => {
            setReal(on);
            setSynthetic(on);
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: 12, paddingLeft: 32 }}>
          <Checkbox label="Real customers" description="People who match your ideal user, reached by Astra." checked={real} onChange={setReal} />
          <Checkbox label="Synthetic customers" description="A synthetic market, synced to what real users say." checked={synthetic} onChange={setSynthetic} />
        </div>
      </div>
      <div className={c.settingsRow}>
        <span className={c.settingsTitle}>How many to ask</span>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {[
            ["20", "Quick", "About an hour. Enough for a first read."],
            ["40", "Standard", "The default. Verdicts you can act on."],
            ["100", "Deep", "For crowded markets. Takes a day."],
          ].map(([v, l, d]) => (
            <Radio key={v} name="depth" value={v} label={`${l}: ${v} people`} description={d} checked={depth === v} onChange={setDepth} />
          ))}
        </div>
      </div>
      <div className={c.settingsRow}>
        <Toggle labelFirst label="Email me when the run finishes" description="One email with the verdicts and the date." checked={notify} onChange={setNotify} />
      </div>
      <div className={c.settingsRow} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <span className={c.settingsTitle}>Show verdicts as</span>
        <Segmented
          label="Show verdicts as"
          value={view}
          onChange={setView}
          options={[
            { value: "list", label: "List" },
            { value: "board", label: "Board" },
            { value: "table", label: "Table" },
          ]}
        />
      </div>
      <div className={c.settingsRow} style={{ background: "var(--color-paper)", borderRadius: "0 0 var(--radius-xl) var(--radius-xl)" }}>
        <span className={c.result} aria-live="polite">
          Astra will ask {depth} {both ? "real and synthetic" : real ? "real" : synthetic ? "synthetic" : "no"} customers
          {notify ? " and email you when it finishes" : ""}. Verdicts show as a {view}.
        </span>
      </div>
    </div>
  );
}

/** Filter chips that really filter, plus input chips you can remove. */
export function ChipsDemo() {
  const [tags, setTags] = useState(["Gym owners", "India", "Under ₹2,000 a month"]);
  return (
    <div className={c.stack}>
      <div className={c.chipsRow}>
        <Chip count={2} defaultSelected>
          Build
        </Chip>
        <Chip count={2}>Defer</Chip>
        <Chip count={1}>Kill</Chip>
        <Chip icon={<I.users size={16} />}>Real customers only</Chip>
      </div>
      <div className={c.chipsRow}>
        {tags.map((t) => (
          <Chip key={t} kind="input" onRemove={() => setTags((all) => all.filter((x) => x !== t))}>
            {t}
          </Chip>
        ))}
        {tags.length === 0 && (
          <Button variant="quiet" size={36} icon={<I.refresh />} onClick={() => setTags(["Gym owners", "India", "Under ₹2,000 a month"])}>
            Put them back
          </Button>
        )}
      </div>
    </div>
  );
}

/** The live site's own suggestion chips. Clicking one fills the prompt. */
export function SuggestionDemo() {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div className={c.stack} style={{ alignItems: "flex-start" }}>
      <div className={c.chipsRow}>
        {EXAMPLE_IDEAS.map((idea) => (
          <Chip key={idea} kind="suggestion" onClick={() => setPicked(idea)}>
            {idea}
          </Chip>
        ))}
      </div>
      <span className={c.result} aria-live="polite">
        {picked ? `The prompt now reads: “${picked}”.` : "Click an example to put it in the prompt."}
      </span>
    </div>
  );
}

/* ---------- Feedback ---------- */

const TOASTS: Record<string, Omit<ToastItem, "id">> = {
  copy: { tone: "success", title: "Link copied", body: "Anyone with the link can read this report." },
  archive: { tone: "info", title: "Idea archived", body: "It is in Archive for 30 days.", action: "Undo" },
  queue: { tone: "waiting", title: "Run queued", body: "Astra starts when the current run ends." },
  fail: { tone: "error", title: "Run stopped", body: "Astra lost the connection. Answers so far are saved.", action: "Retry" },
};

export function ToastDemo() {
  const [items, setItems] = useState<ToastItem[]>([]);
  const n = useRef(0);
  const push = (k: keyof typeof TOASTS) => {
    n.current += 1;
    const id = n.current;
    setItems((all) => [...all.slice(-2), { id, ...TOASTS[k] }]);
  };
  return (
    <div className={c.toastStage}>
      <div className={c.demoRow} style={{ justifyContent: "flex-start" }}>
        <Button variant="secondary" size={36} icon={<I.link />} onClick={() => push("copy")}>
          Copy link
        </Button>
        <Button variant="secondary" size={36} icon={<I.folder />} onClick={() => push("archive")}>
          Archive idea
        </Button>
        <Button variant="secondary" size={36} icon={<I.refresh />} onClick={() => push("queue")}>
          Run again
        </Button>
        <Button variant="quiet" size={36} icon={<I.alert />} onClick={() => push("fail")}>
          Make it fail
        </Button>
      </div>
      <p className={c.result}>Toasts arrive at the bottom right, stack up to three, and leave after five seconds or when dismissed.</p>
      <ToastStack items={items} onDismiss={(id) => setItems((all) => all.filter((x) => x.id !== id))} />
    </div>
  );
}

export function ProgressDemo() {
  const [asked, setAsked] = useState(0);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => {
      setAsked((a) => {
        if (a >= 40) {
          window.clearInterval(t);
          setRunning(false);
          return 40;
        }
        return a + 1;
      });
    }, 90);
    return () => window.clearInterval(t);
  }, [running]);
  return (
    <div className={c.stack} style={{ width: "100%" }}>
      <Progress value={asked} max={40} label={asked >= 40 ? "Everyone answered" : "Asking gym owners"} detail={`${asked} of 40`} />
      <div className={c.row}>
        <Button
          size={36}
          icon={<I.play />}
          disabled={running}
          onClick={() => {
            setAsked(0);
            setRunning(true);
          }}
        >
          {asked >= 40 ? "Run it again" : "Start asking"}
        </Button>
        <span className={c.result}>Example: a run asks 40 people; the bar counts answers, not time.</span>
      </div>
    </div>
  );
}

/* ---------- Overlays ---------- */

export function DialogDemo() {
  const [open, setOpen] = useState<"delete" | "share" | null>(null);
  const [result, setResult] = useState("Nothing yet.");
  return (
    <div className={c.stack} style={{ alignItems: "center" }}>
      <div className={c.demoRow}>
        <Button variant="destructive" icon={<I.trash />} onClick={() => setOpen("delete")}>
          Delete idea
        </Button>
        <Button variant="secondary" icon={<I.share />} onClick={() => setOpen("share")}>
          Share report
        </Button>
      </div>
      <span className={c.result} aria-live="polite">
        {result}
      </span>
      <Dialog
        open={open === "delete"}
        onClose={() => setOpen(null)}
        title="Delete this idea?"
        actions={
          <>
            <Button variant="quiet" onClick={() => setOpen(null)}>
              Keep it
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setOpen(null);
                setResult("Deleted “A booking tool for indie gyms” (example).");
              }}
            >
              Delete idea
            </Button>
          </>
        }
      >
        <p>“A booking tool for indie gyms”, its 4 verdicts and the answers from 40 people will be deleted. This cannot be undone.</p>
      </Dialog>
      <Dialog
        open={open === "share"}
        onClose={() => setOpen(null)}
        title="Share the verdict report"
        actions={
          <>
            <Button variant="quiet" onClick={() => setOpen(null)}>
              Close
            </Button>
            <Button
              icon={<I.copy />}
              onClick={() => {
                setOpen(null);
                setResult("Link copied (example).");
              }}
            >
              Copy link
            </Button>
          </>
        }
      >
        <p>Anyone with the link can read the report. They cannot change it or see your other ideas.</p>
        <TextField label="Link" defaultValue="meridian.app/r/indie-gyms-4f2a" />
      </Dialog>
    </div>
  );
}

export function MenuDemo() {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div className={c.stack} style={{ alignItems: "flex-start", minHeight: 340 }}>
      <div className={c.row}>
        <MenuButton
          items={IDEA_MENU}
          onPick={setPicked}
          trigger={(p) => (
            <Button variant="secondary" size={36} iconAfter={<I.chevronDown />} onClick={p.onClick} aria-expanded={p["aria-expanded"]} aria-haspopup="menu">
              Idea actions
            </Button>
          )}
        />
        <MenuButton
          items={[
            { kind: "title", label: "Show verdicts" },
            { label: "Build", checked: true },
            { label: "Defer", checked: true },
            { label: "Kill", checked: false },
          ]}
          onPick={setPicked}
          width={220}
          trigger={(p) => <IconButton size={36} label="Filter" icon={<I.filter />} onClick={p.onClick} />}
        />
      </div>
      <span className={c.result} aria-live="polite">
        {picked ? `Picked: ${picked}.` : "Open a menu; arrow keys move, Enter picks, Escape closes."}
      </span>
    </div>
  );
}

export function CommandDemo() {
  const [ran, setRan] = useState<string | null>(null);
  return (
    <div className={c.stack} style={{ alignItems: "center", width: "100%" }}>
      <CommandPalette className={c.paletteFit} commands={COMMANDS} onRun={(cmd) => setRan(cmd.label)} />
      <span className={c.result} aria-live="polite">
        {ran ? `Would open: ${ran}.` : "Type “pos” or “share”. Arrow keys move; Enter opens. Examples."}
      </span>
    </div>
  );
}

/* ---------- Data ---------- */

type SortKey = "idea" | "stage" | "days";

export function IdeasTable() {
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "stage", dir: "desc" });
  const [sel, setSel] = useState<string[]>(["AI tutor for CBSE math"]);
  const rows = useMemo(() => {
    const r = [...IDEAS];
    r.sort((a, b) => {
      const va = a[sort.key] ?? 9999;
      const vb = b[sort.key] ?? 9999;
      const d = typeof va === "string" ? va.localeCompare(vb as string) : (va as number) - (vb as number);
      return sort.dir === "asc" ? d : -d;
    });
    return r;
  }, [sort]);
  const by = (key: SortKey) => () => setSort((s) => ({ key, dir: s.key === key && s.dir === "asc" ? "desc" : "asc" }));
  const dir = (key: SortKey) => (sort.key === key ? sort.dir : "none");
  const all = sel.length === IDEAS.length;
  const cols: Column[] = [
    {
      label: (
        <Checkbox label={<span className={c.srOnly}>Select all</span>} checked={all} indeterminate={sel.length > 0 && !all} onChange={(on) => setSel(on ? IDEAS.map((i) => i.idea) : [])} />
      ),
      width: 44,
    },
    { label: "Idea", sort: dir("idea"), onSort: by("idea") },
    { label: "Stage", sort: dir("stage"), onSort: by("stage"), width: 196 },
    { label: "Verdicts", width: 232 },
    { label: "Forecast", sort: dir("days"), onSort: by("days"), align: "right", width: 100 },
    { label: "Status", width: 132 },
  ];
  return (
    <div className={c.stack}>
      <Table
        columns={cols}
        selected={rows.flatMap((r, i) => (sel.includes(r.idea) ? [i] : []))}
        rows={rows.map((r) => [
          <Checkbox
            key="c"
            label={<span className={c.srOnly}>Select {r.idea}</span>}
            checked={sel.includes(r.idea)}
            onChange={(on) => setSel((s) => (on ? [...s, r.idea] : s.filter((x) => x !== r.idea)))}
          />,
          <span key="i" className={c.cellIdea}>
            {r.idea}
          </span>,
          <span key="s" className={c.cellStage}>
            <span className={c.stageDot}>{r.stage}</span>
            {STAGES[r.stage - 1].short === "mvp" ? "MVP" : STAGES[r.stage - 1].short[0].toUpperCase() + STAGES[r.stage - 1].short.slice(1)}
          </span>,
          <span key="v" className={c.row} style={{ gap: 4, flexWrap: "nowrap" }}>
            {r.build + r.defer + r.kill === 0 ? (
              <span className={c.result}>None yet</span>
            ) : (
              <>
                <Badge tone="build">{r.build} build</Badge>
                <Badge tone="defer">{r.defer} defer</Badge>
                <Badge tone="kill">{r.kill} kill</Badge>
              </>
            )}
          </span>,
          <span key="d" className={c.cellNum}>
            {r.days === null ? "Not yet" : `${r.days} days`}
          </span>,
          <Badge key="t" tone={r.status === "Report ready" ? "indigo" : r.status === "Running" ? "neutral" : "outline"} dot={r.status !== "Draft"}>
            {r.status}
          </Badge>,
        ])}
      />
      <div className={c.tableFoot}>
        <span className={c.result}>{sel.length ? `${sel.length} selected` : "Click a column to sort."}</span>
        <div className={c.row} style={{ gap: 8 }}>
          <Button size={36} variant="secondary" disabled={!sel.length} icon={<I.folder />}>
            Archive
          </Button>
          <Button size={36} variant="destructive" disabled={!sel.length} icon={<I.trash />}>
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Product ---------- */

export function PromptDemo() {
  const [thread, setThread] = useState<string | null>(null);
  const [phase, setPhase] = useState<"idle" | "sending" | "thinking">("idle");
  return (
    <div className={c.promptDemo}>
      {thread && (
        <div className={c.stackTight}>
          <Message from="founder">{thread}</Message>
          {phase === "thinking" && <Thinking>Astra is reading your idea</Thinking>}
        </div>
      )}
      <Prompt
        busy={phase === "sending"}
        note={thread ? "Example: this demo stops here. In the product, Astra replies and the run begins." : undefined}
        onSubmit={(idea) => {
          setThread(idea);
          setPhase("sending");
          window.setTimeout(() => setPhase("thinking"), 900);
        }}
      />
    </div>
  );
}

export function BannerDemo() {
  const [show, setShow] = useState(true);
  return show ? (
    <Banner
      tone="info"
      title="Synthetic customers are on"
      onClose={() => setShow(false)}
      action={
        <Button size={36} variant="secondary" onClick={() => setShow(false)}>
          Got it
        </Button>
      }
    >
      Half of the 40 people asked are synthetic, synced to what real users say. Their answers are marked in the report.
    </Banner>
  ) : (
    <Button size={36} variant="quiet" icon={<I.refresh />} onClick={() => setShow(true)}>
      Show the banner again
    </Button>
  );
}
