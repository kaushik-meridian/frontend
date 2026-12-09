import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Button, ds, Ground, IconButton, Tag, Wordmark } from "../../_ds/components";
import { Avatar } from "../../_ds/data";
import { Checkbox, Chip, Radio, SearchField, Segmented, Select, TextArea, TextField, Toggle } from "../../_ds/controls";
import { AppBar, Breadcrumb, Pagination, SideNav, Stepper, Tabs, TopNav } from "../../_ds/nav";
import { Do, Dont, Grid, Note, Rules, Section, Shell, SpecTable, Specimen, Sub } from "../_bk/bk";
import c from "./c.module.css";
import { ChipsDemo, IdeaForm, SaveDemo, SettingsDemo, SuggestionDemo } from "./demos";
import { I } from "./ic";
import { DataDisplay, Feedback, Overlays, Product } from "./more";
import { Dim, Live, NA, Pair, Sheet } from "./sheet";

export const metadata: Metadata = {
  title: "Components. Meridian brand guidelines",
};

const CH = "components";

export default function Page() {
  return (
    <Shell slug={CH}>
      <Buttons />
      <Inputs />
      <Selection />
      <Navigation />
      <Feedback />
      <Overlays />
      <DataDisplay />
      <Product />
    </Shell>
  );
}

/* ================= 10.1 Buttons ================= */

const STATES = ["Default", "Hover", "Pressed", "Focus", "Disabled", "Loading"];

function stateCells(variant: "primary" | "secondary" | "quiet" | "destructive" | "onIndigo" | "secondaryOnIndigo" | "quietOnIndigo", label: string) {
  return [
    <Button key="d" variant={variant}>
      {label}
    </Button>,
    <Button key="h" variant={variant} state="hover">
      {label}
    </Button>,
    <Button key="p" variant={variant} state="pressed">
      {label}
    </Button>,
    <Button key="f" variant={variant} state="focus">
      {label}
    </Button>,
    <Button key="x" variant={variant} disabled>
      {label}
    </Button>,
    <Button key="l" variant={variant} loading>
      {label}
    </Button>,
  ];
}

function Buttons() {
  return (
    <Section
      chapter={CH}
      id="buttons"
      lead="Pills, always. One indigo primary per view says what happens next; everything else steps back. Labels are verbs in sentence case."
    >
      <Sub title="Variants and states" note="Every state drawn by the real component. Hover and pressed darken one step on the indigo scale; focus adds a 2px ring outside a 2px gap; disabled turns every filled button the same quiet grey.">
        <Sheet
          cols={STATES}
          rows={[
            { name: "Primary", token: "button-primary", note: "One per view", cells: stateCells("primary", "Continue") },
            { name: "Secondary", token: "button-secondary", note: "The other choice", cells: stateCells("secondary", "Continue") },
            { name: "Quiet", token: "button-quiet", note: "Cancel, back, less", cells: stateCells("quiet", "Continue") },
            { name: "Destructive", token: "button-destructive", note: "App only", cells: stateCells("destructive", "Delete") },
          ]}
        />
        <div className={c.spaced}>
          <Sheet
            ground="noon"
            cols={STATES}
            rows={[
              { name: "On indigo", token: "button-on-indigo", cells: stateCells("onIndigo", "Continue") },
              { name: "Secondary on indigo", token: "button-secondary", cells: stateCells("secondaryOnIndigo", "Continue") },
              { name: "Quiet on indigo", token: "button-quiet", cells: stateCells("quietOnIndigo", "Continue") },
            ]}
          />
        </div>
      </Sub>

      <Sub title="Sizes and icons" note="Three heights on the 4px grid. 56 for the hero and the close, 48 everywhere else on the website, 36 in dense product UI: tables, toolbars, app bars.">
        <Sheet
          cols={["Label", "Icon first", "Icon after", "Icon only"]}
          rows={([56, 48, 36] as const).map((size) => ({
            name: `${size}px`,
            note: size === 56 ? "Hero, close" : size === 48 ? "Default" : "Dense UI",
            cells: [
              <Button key="a" size={size}>
                Start building
              </Button>,
              <Button key="b" size={size} icon={<I.plus />}>
                New idea
              </Button>,
              <Button key="c" size={size} variant="secondary" iconAfter={<I.arrowUpRight />}>
                Open site
              </Button>,
              <span key="d" className={c.row}>
                <IconButton size={size} variant="primary" label="New idea" icon={<I.plus />} />
                <IconButton size={size} label="More" icon={<I.more />} />
              </span>,
            ],
          }))}
        />
      </Sub>

      <Sub title="Anatomy" note="Measured on the 48px primary, drawn at twice its size.">
        <Pair ratio="1.35fr 1fr">
          <div className={c.anatomy}>
            <div className={c.zoom}>
              <span className={c.zoomTarget}>
                <Button icon={<I.plus />}>New idea</Button>
                <span className={c.hatch} style={{ left: 0, width: 24, borderRadius: "24px 0 0 24px" }} />
                <span className={c.hatch} style={{ right: 0, width: 24, borderRadius: "0 24px 24px 0" }} />
                <span className={c.iconBox} style={{ left: 24 }} />
                <Dim style={{ left: 0, width: 24, bottom: "calc(100% + 4px)" }}>24</Dim>
                <Dim style={{ left: 24, width: 20, bottom: "calc(100% + 4px)" }}>20</Dim>
                <Dim style={{ left: 44, width: 8, bottom: "calc(100% + 4px)" }}>8</Dim>
                <Dim style={{ right: 0, width: 24, bottom: "calc(100% + 4px)" }}>24</Dim>
                <Dim vertical style={{ right: "calc(100% + 6px)", top: 0, height: 48 }}>
                  48
                </Dim>
                <span className={`${c.callout} ${c.calloutDown}`} style={{ left: 34, top: "calc(100% + 12px)" }}>
                  <b>Icon</b>
                  20px, 1.5px stroke
                </span>
                <span className={`${c.callout} ${c.calloutDown}`} style={{ left: 74, top: "calc(100% + 38px)" }}>
                  <b>Label</b>
                  button 15 / 600, sentence case
                </span>
                <span className={`${c.callout} ${c.calloutSide}`} style={{ left: "calc(100% + 16px)", top: 14 }}>
                  <b>Shape</b>
                  pill, 999px
                </span>
              </span>
            </div>
          </div>
          <SpecTable
            compact
            head={["", "36", "48", "56"]}
            rows={[
              ["Height", "36", "48", "56"],
              ["Padding", "16", "24", "32"],
              ["Icon", "18", "20", "20"],
              ["Gap", "6", "8", "10"],
              ["Type", "label 14 / 500", "button 15 / 600", "body-md 17 / 600"],
              ["Shape", "pill", "pill", "pill"],
              ["Hover", "one step deeper", "indigo-600", "indigo-600"],
              ["Pressed", "indigo-deep, 98.5%", "indigo-deep, 98.5%", "indigo-deep, 98.5%"],
              ["Motion", "duration-fast, ease-standard", "", ""],
            ]}
          />
        </Pair>
      </Sub>

      <Sub title="Try it" note="Save shows the loading state, then confirms in the same place. The icon button copies a link and says so.">
        <Live ground="haze" pad={48}>
          <SaveDemo />
        </Live>
      </Sub>

      <Sub title="Rules">
        <Rules cols={4}>
          <Do note="One primary per view. The rest are secondary or quiet.">
            <div className={c.row}>
              <Button variant="quiet" size={36}>
                Back
              </Button>
              <Button size={36}>Start run</Button>
            </div>
          </Do>
          <Dont note="Two primaries side by side: nobody knows which matters.">
            <div className={c.row}>
              <Button size={36}>Save</Button>
              <Button size={36}>Start</Button>
            </div>
          </Dont>
          <Do note="Say what happens. The button that deletes says Delete idea.">
            <Button variant="destructive" size={36} icon={<I.trash />}>
              Delete idea
            </Button>
          </Do>
          <Dont note="Capitals, vague verbs, or a light colour as a fill.">
            <span className={ds.btn} style={{ height: 36, background: "var(--color-light-peach)", textTransform: "uppercase", letterSpacing: "0.08em", fontSize: 12 }}>
              Submit
            </span>
          </Dont>
        </Rules>
      </Sub>
    </Section>
  );
}

/* ================= 10.2 Inputs ================= */

function Inputs() {
  const FIELD_STATES: { name: string; note: string; cells: ReactNode[] }[] = [
    {
      name: "Default",
      note: "Placeholder in ink 2",
      cells: [
        <TextField key="a" label="Working name" placeholder="Give it a name" />,
        <TextArea key="b" label="The idea" placeholder="One or two lines" rows={2} />,
        <Select key="c" label="Who pays" placeholder="Choose one" options={PAYERS} />,
        <div key="d" className={c.searchCell}>
          <SearchField placeholder="Search" shortcut="⌘K" />
        </div>,
      ],
    },
    {
      name: "Hover",
      note: "Border to rule strong",
      cells: [
        <TextField key="a" label="Working name" placeholder="Give it a name" state="hover" />,
        <TextArea key="b" label="The idea" placeholder="One or two lines" rows={2} state="hover" />,
        <Select key="c" label="Who pays" placeholder="Choose one" options={PAYERS} state="hover" />,
        <div key="d" className={c.searchCell}>
          <SearchField placeholder="Search" shortcut="⌘K" state="hover" />
        </div>,
      ],
    },
    {
      name: "Focus",
      note: "Indigo border and ring",
      cells: [
        <TextField key="a" label="Working name" defaultValue="GymSl" state="focus" />,
        <TextArea key="b" label="The idea" defaultValue="A booking tool for" rows={2} state="focus" />,
        <Select key="c" label="Who pays" options={PAYERS} defaultValue="Gym owners" state="focus" />,
        <div key="d" className={c.searchCell}>
          <SearchField defaultValue="gym" state="focus" />
        </div>,
      ],
    },
    {
      name: "Filled",
      note: "Value in ink",
      cells: [
        <TextField key="a" label="Working name" defaultValue="GymSlot" help="You can change it any time." />,
        <TextArea key="b" label="The idea" defaultValue="A booking tool for indie gyms." rows={2} maxLength={280} />,
        <Select key="c" label="Who pays" options={PAYERS} defaultValue="Gym owners" />,
        <div key="d" className={c.searchCell}>
          <SearchField defaultValue="booking" />
        </div>,
      ],
    },
    {
      name: "Error",
      note: "Says how to fix it",
      cells: [
        <TextField key="a" label="Email" defaultValue="founder@" error="Add the domain, such as name@company.com." />,
        <TextArea key="b" label="The idea" defaultValue="" rows={2} error="Write at least one line." />,
        <Select key="c" label="Who pays" placeholder="Choose one" options={PAYERS} error="Choose who pays first." />,
        <NA key="d" />,
      ],
    },
    {
      name: "Disabled",
      note: "Paper fill, ink 3",
      cells: [
        <TextField key="a" label="Working name" defaultValue="GymSlot" disabled />,
        <TextArea key="b" label="The idea" placeholder="Locked while Astra runs" rows={2} disabled />,
        <Select key="c" label="Who pays" options={PAYERS} defaultValue="Gym owners" disabled />,
        <div key="d" className={c.searchCell}>
          <SearchField placeholder="Search" disabled />
        </div>,
      ],
    },
  ];
  return (
    <Section
      chapter={CH}
      id="inputs"
      lead="White fields with 14px corners and a hairline, labels always above, help below. Focus is the same indigo ring as everywhere in the kit; red is kept for errors."
    >
      <Sub title="Fields and states" note="Text, text area, select and search, each in all six states. Search is a pill, like the prompt bar, because it asks a question rather than records an answer.">
        <Sheet align="start" label={150} cols={["Text", "Text area", "Select", "Search"]} rows={FIELD_STATES} />
      </Sub>

      <Sub title="In a form" note="Real validation: the email is checked when you leave the field, and the error says how to fix it. Submit to see the loading state.">
        <Pair ratio="1.4fr 1fr">
          <Live ground="dawn" pad={48}>
            <IdeaForm />
          </Live>
          <div className={c.stack}>
            <SpecTable
              compact
              head={["Part", "Specification"]}
              rows={[
                ["Label", "label 14 / 500, ink, above the field, 8px gap"],
                ["Field", "48px, surface, 1px rule, radius md 14px, 16px padding"],
                ["Text", "body-md 17px, ink; placeholder ink 2"],
                ["Help", "caption 13px, ink 2, 8px below"],
                ["Error", "1.5px error border, caption in error with an icon"],
                ["Focus", "indigo border, 2px gap, 2px indigo ring"],
                ["Text area", "3 to 6 rows, resizes down only, count of the limit"],
                ["Search", "44px pill, magnifier, clear button once filled"],
              ]}
            />
            <Note title="Words">Labels are nouns (“Working name”). Help says what happens with the answer. Errors say what to do, never “Invalid input”.</Note>
          </div>
        </Pair>
      </Sub>

      <Sub title="Rules">
        <Rules cols={3}>
          <Do note="The label stays above the field, even when it is filled.">
            <div style={{ width: 240 }}>
              <TextField label="Working name" defaultValue="GymSlot" />
            </div>
          </Do>
          <Dont note="A placeholder as the only label disappears as soon as someone types.">
            <div className={c.fakeField}>Working name</div>
          </Dont>
          <Dont note="Red for anything but an error. A required field is not an error until it is left empty.">
            <div style={{ width: 240 }}>
              <TextField label="Working name *" placeholder="Required" error="Required" />
            </div>
          </Dont>
        </Rules>
      </Sub>
    </Section>
  );
}

const PAYERS = ["Gym owners", "Gym members", "Personal trainers", "Not sure yet"] as const;

/* ================= 10.3 Selection ================= */

function Selection() {
  return (
    <Section
      chapter={CH}
      id="selection"
      lead="Checkboxes for many, radios for one, toggles for settings that apply at once, segmented controls for views, chips for filters and starting points. Indigo means on."
    >
      <Sub title="Checkbox, radio and toggle" note="20px targets inside a 40px hit area. Checked fills indigo; hover deepens one step; disabled keeps its shape and loses its colour.">
        <Sheet
          cols={["Off", "On", "Hover", "Focus", "Disabled", "Disabled on"]}
          rows={[
            {
              name: "Checkbox",
              note: "Many of many",
              cells: [
                <Checkbox key="a" label="Real" />,
                <Checkbox key="b" label="Real" defaultChecked />,
                <Checkbox key="c" label="Real" state="hover" />,
                <Checkbox key="d" label="Real" state="focus" defaultChecked />,
                <Checkbox key="e" label="Real" disabled />,
                <Checkbox key="f" label="Real" disabled defaultChecked />,
              ],
            },
            {
              name: "Checkbox, mixed",
              note: "Some children on",
              cells: [
                <NA key="a" />,
                <Checkbox key="b" label="All" indeterminate />,
                <Checkbox key="c" label="All" indeterminate state="hover" />,
                <Checkbox key="d" label="All" indeterminate state="focus" />,
                <NA key="e" />,
                <NA key="f" />,
              ],
            },
            {
              name: "Radio",
              note: "One of many",
              cells: [
                <Radio key="a" label="Quick" name="r1" />,
                <Radio key="b" label="Quick" name="r2" defaultChecked />,
                <Radio key="c" label="Quick" name="r3" state="hover" />,
                <Radio key="d" label="Quick" name="r4" state="focus" defaultChecked />,
                <Radio key="e" label="Quick" name="r5" disabled />,
                <Radio key="f" label="Quick" name="r6" disabled defaultChecked />,
              ],
            },
            {
              name: "Toggle",
              note: "Applies at once",
              cells: [
                <Toggle key="a" label="Email" />,
                <Toggle key="b" label="Email" defaultChecked />,
                <Toggle key="c" label="Email" state="hover" />,
                <Toggle key="d" label="Email" state="focus" defaultChecked />,
                <Toggle key="e" label="Email" disabled />,
                <Toggle key="f" label="Email" disabled defaultChecked />,
              ],
            },
          ]}
        />
      </Sub>

      <Sub title="Working together" note="Run settings for an example idea. The parent checkbox shows mixed when only some customers are asked; the summary updates as you change things.">
        <Live ground="haze" pad={48}>
          <SettingsDemo />
        </Live>
      </Sub>

      <Sub title="Segmented control" note="Two to five equal choices that switch a view. The white thumb slides on duration-base; it is a radio group underneath, so arrow keys move it.">
        <Sheet
          cols={["Default", "Hover", "Focus", "Disabled"]}
          rows={([36, 40, 48] as const).map((size) => ({
            name: `${size}px`,
            note: size === 40 ? "Default" : size === 36 ? "Toolbars" : "Settings pages",
            cells: [
              <Segmented key="a" size={size} label="View" options={VIEW} />,
              <Segmented key="b" size={size} label="View" options={VIEW} hover="board" />,
              <Segmented key="c" size={size} label="View" options={VIEW} focus />,
              <Segmented key="d" size={size} label="View" options={VIEW} disabled />,
            ],
          }))}
        />
      </Sub>

      <Sub title="Chips" note="Filter chips toggle and can carry a count; input chips hold something someone entered and can be removed; suggestion chips are starting points.">
        <Sheet
          cols={["Default", "Hover", "Selected", "Focus", "Disabled"]}
          rows={[
            {
              name: "Filter",
              cells: [
                <Chip key="a" count={2}>
                  Build
                </Chip>,
                <Chip key="b" count={2} state="hover">
                  Build
                </Chip>,
                <Chip key="c" count={2} defaultSelected>
                  Build
                </Chip>,
                <Chip key="d" count={2} state="focus">
                  Build
                </Chip>,
                <Chip key="e" count={2} disabled>
                  Build
                </Chip>,
              ],
            },
            {
              name: "Input",
              cells: [
                <Chip key="a" kind="input">
                  India
                </Chip>,
                <Chip key="b" kind="input" state="hover">
                  India
                </Chip>,
                <NA key="c" />,
                <Chip key="d" kind="input" state="focus">
                  India
                </Chip>,
                <Chip key="e" kind="input" disabled>
                  India
                </Chip>,
              ],
            },
          ]}
        />
        <Grid cols={2} style={{ marginTop: 20 }}>
          <Live ground="white" title="Filters and inputs" hint="Live: toggle a filter, remove a tag" pad={36}>
            <ChipsDemo />
          </Live>
          <Live ground="dawn" title={<span className={c.row}>Suggestions <Tag>Examples from the live site</Tag></span>} hint="Live" pad={36}>
            <SuggestionDemo />
          </Live>
        </Grid>
      </Sub>

      <Sub title="Rules">
        <Rules cols={3}>
          <Do note="A toggle for a setting that takes effect at once, with its label on the left.">
            <div style={{ width: 260 }}>
              <Toggle labelFirst label="Email me when it finishes" defaultChecked />
            </div>
          </Do>
          <Dont note="A toggle inside a form that needs a Save button. Use a checkbox there.">
            <div className={c.stackTight} style={{ alignItems: "center" }}>
              <Toggle label="Include synthetic customers" defaultChecked />
              <Button size={36}>Save</Button>
            </div>
          </Dont>
          <Dont note="Lime or lilac for a selected chip. Marks mean a verdict, not a selection.">
            <span className={c.row}>
              <span className={ds.tag} style={{ padding: "10px 14px", background: "var(--color-mark-lime)", fontSize: 14, fontWeight: 500 }}>
                Build
              </span>
              <span className={ds.tag} style={{ padding: "10px 14px", background: "var(--color-mark-lilac)", fontSize: 14, fontWeight: 500 }}>
                Defer
              </span>
            </span>
          </Dont>
        </Rules>
      </Sub>
    </Section>
  );
}

const VIEW = [
  { value: "list", label: "List" },
  { value: "board", label: "Board" },
  { value: "table", label: "Table" },
];

/* ================= 10.4 Navigation ================= */

function Navigation() {
  return (
    <Section
      chapter={CH}
      id="navigation"
      lead="The website has one bar across the top; the product has a side nav on mist, an app bar, and the seven stages. Where you are is always shown in ink with a indigo cue."
    >
      <Sub title="Top nav, website" note="92px tall, the wordmark at the left, two links and one action. Over the v2 noon split it changes colour at the line: ink before, white after.">
        <div className={c.stack}>
          <Specimen name="top-nav on paper" pad={false} height={92}>
            <TopNav current="How it works" action={<Button size={36}>Start building</Button>} />
          </Specimen>
          <Specimen name="top-nav over the noon split" note="The action on the indigo side is white." onHold pad={false} height={92}>
            <div className={c.split}>
              <Ground kind="dawn" grain className={c.splitHalf} />
              <Ground kind="noon" grain className={c.splitHalf} />
              <span className={ds.noonLine} />
              <div className={c.splitNav}>
                <Wordmark />
                <span className={c.splitLinks}>
                  <span>How it works</span>
                  <span>Showcases</span>
                  <Button size={36} variant="onIndigo">
                    Start building
                  </Button>
                </span>
              </div>
            </div>
          </Specimen>
        </div>
      </Sub>

      <Sub title="Side nav and app bar" note="The product's frame. Click an item: the current one sits on a white pill with a indigo icon; hover is a 5% ink wash.">
        <div className={c.sideDemo}>
          <SideNav
            header={<Wordmark size={18} />}
            action={
              <Button size={36} icon={<I.plus />}>
                New idea
              </Button>
            }
            defaultValue="ideas"
            hover="reports"
            items={[
              { id: "home", label: "Home", icon: <I.home /> },
              { id: "ideas", label: "Ideas", icon: <I.idea />, count: 3 },
              { id: "reports", label: "Reports", icon: <I.file />, count: 2 },
              { id: "settings", label: "Settings", icon: <I.settings /> },
            ]}
            groups={[
              {
                title: "Recent ideas",
                items: [
                  { id: "gym", label: "A booking tool for indie gyms" },
                  { id: "skin", label: "D2C skincare brand" },
                  { id: "tutor", label: "AI tutor for CBSE math" },
                ],
              },
            ]}
            footer={
              <span className={c.userRow}>
                <Avatar name="Your Name" />
                <span>
                  <span>Your name</span>
                  <span className={ds.caption}>Free plan</span>
                </span>
              </span>
            }
          />
          <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
            <AppBar
              crumbs={<Breadcrumb items={["Ideas", "A booking tool for indie gyms"]} />}
              title="Verdict report"
              actions={
                <>
                  <Tag>Example</Tag>
                  <IconButton size={36} variant="quiet" label="Search" icon={<I.search />} />
                  <Button size={36} variant="secondary" icon={<I.share />}>
                    Share
                  </Button>
                </>
              }
            />
            <div className={c.sidePanel}>
              <ul className={c.callouts}>
                <li>
                  <span className={c.num}>1</span>
                  <span>
                    <b>Side nav, 264px on mist</b>
                    The wordmark, one primary action, four places, then recent ideas. Items are 40px tall with 20px icons.
                  </span>
                </li>
                <li>
                  <span className={c.num}>2</span>
                  <span>
                    <b>App bar, 72px on paper</b>
                    Breadcrumb above a title-lg title; actions at the right in 36px buttons. The example tag sits with them.
                  </span>
                </li>
                <li>
                  <span className={c.num}>3</span>
                  <span>
                    <b>Current place</b>
                    A white pill with a soft card shadow and a indigo icon. Never lime: lime means a verdict.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </Sub>

      <Sub title="Tabs" note="Underlined, sentence case, with an optional count. The indigo bar grows into place on duration-base; arrow keys move between tabs.">
        <Sheet
          align="start"
          label={150}
          cols={["States"]}
          rows={[
            {
              name: "Default and selected",
              cells: [<Tabs key="a" tabs={TABS} />],
            },
            {
              name: "Hover",
              cells: [<Tabs key="a" tabs={TABS} hover="customers" />],
            },
            {
              name: "Focus",
              cells: [<Tabs key="a" tabs={TABS} focus="verdicts" />],
            },
            {
              name: "Disabled tab",
              cells: [<Tabs key="a" tabs={TABS.map((t) => (t.id === "build" ? { ...t, disabled: true } : t))} />],
            },
          ]}
        />
      </Sub>

      <Sub title="Breadcrumb, pagination and stages">
        <Grid cols={2}>
          <Specimen name="breadcrumb" note="Ink 2 links, a chevron in ink 3, the current page in ink.">
            <Breadcrumb items={["Ideas", "A booking tool for indie gyms", "Verdict report"]} />
          </Specimen>
          <Specimen name="pagination" note="Live. The current page is an ink circle; arrows grey out at the ends.">
            <div style={{ width: "100%" }}>
              <Pagination pages={9} defaultPage={4} total={86} />
            </div>
          </Specimen>
        </Grid>
        <div className={c.spaced}>
          <Specimen name="stepper: the seven stages" note="Live: click a stage. Done in ink with a tick, current in indigo with its name on a lime stroke, next in outline." height={180}>
            <div style={{ width: "100%" }}>
              <Stepper interactive defaultCurrent={3} />
            </div>
          </Specimen>
        </div>
        <div className={c.spaced}>
          <Specimen name="stepper, compact" note="For app bars and run headers: one word per stage." height={120}>
            <div style={{ width: "100%", maxWidth: 620 }}>
              <Stepper compact defaultCurrent={5} />
            </div>
          </Specimen>
        </div>
      </Sub>

      <Sub title="Rules">
        <Rules cols={3}>
          <Do note="Show where someone is in two ways at once: weight and a indigo cue.">
            <div style={{ width: 240 }}>
              <Tabs tabs={TABS.slice(0, 3)} />
            </div>
          </Do>
          <Dont note="Capital labels and a lime highlight for the current tab.">
            <span className={c.row} style={{ gap: 18, fontSize: 12, letterSpacing: "0.12em", fontWeight: 600 }}>
              <span style={{ background: "var(--color-mark-lime)", padding: "4px 6px" }}>VERDICTS</span>
              <span>CUSTOMERS</span>
            </span>
          </Dont>
          <Do note="One top nav, two links and one action. The product itself carries the rest.">
            <span className={c.row} style={{ gap: 18 }}>
              <span className={ds.label}>How it works</span>
              <span className={ds.label}>Showcases</span>
              <Button size={36}>Start</Button>
            </span>
          </Do>
        </Rules>
      </Sub>
    </Section>
  );
}

const TABS = [
  { id: "verdicts", label: "Verdicts", count: 4 },
  { id: "customers", label: "Customers", count: 40 },
  { id: "forecast", label: "Forecast" },
  { id: "build", label: "Build" },
];
