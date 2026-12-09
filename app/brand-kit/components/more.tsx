import { SAMPLE_RUN, SHOWCASES } from "../../_brand/content";
import { Button, ds, Ground, IconButton, Spinner, Tag, VerdictMark } from "../../_ds/components";
import { Avatar, AvatarGroup, Badge, Count, List, ListItem, Stat, Table } from "../../_ds/data";
import { Banner, Progress, Skeleton, SkeletonText, StepProgress, Toast, Tooltip } from "../../_ds/feedback";
import { StagePlayground, VerdictPlayground } from "../../_ds/interactive";
import { Stepper } from "../../_ds/nav";
import { CommandPalette, DialogPanel, MenuPanel } from "../../_ds/overlays";
import { ArtifactChip, ChatDivider, DateCard, Message, Prompt, ShowcaseCard, Thinking, VerdictCard, VerdictTally } from "../../_ds/product";
import { Do, Dont, Grid, Note, Rules, Section, SpecTable, Specimen, Sub } from "../_bk/bk";
import c from "./c.module.css";
import { BannerDemo, CommandDemo, DialogDemo, IdeasTable, MenuDemo, ProgressDemo, PromptDemo, ToastDemo } from "./demos";
import { COMMANDS, IDEA_MENU } from "./fixtures";
import { I } from "./ic";
import { Live, Pair, Sheet } from "./sheet";

const CH = "components";

/* ================= 10.5 Feedback ================= */

export function Feedback() {
  return (
    <Section
      chapter={CH}
      id="feedback"
      lead="How the product talks back. Four tones and no more: info in indigo, success on the lime mark, waiting on the lilac mark, errors in red. There is no green and no yellow."
    >
      <Sub title="Toasts" note="A short confirmation of something someone just did. White, lifted, at the bottom right. One line of title, at most one line of detail, at most one action.">
        <Pair ratio="1fr 1.15fr">
          <div className={c.toastCol}>
            <Toast tone="success" title="Link copied">
              Anyone with the link can read this report.
            </Toast>
            <Toast tone="info" title="Idea archived" action="Undo">
              It is in Archive for 30 days.
            </Toast>
            <Toast tone="waiting" title="Run queued">
              Astra starts when the current run ends.
            </Toast>
            <Toast tone="error" title="Run stopped" action="Retry">
              Astra lost the connection. Answers so far are saved.
            </Toast>
          </div>
          <Live ground="haze" title="Try it" hint="Live" pad={36}>
            <ToastDemo />
          </Live>
        </Pair>
      </Sub>

      <Sub title="Banners" note="Inline, inside the page, for something true of the whole view. They stay until dismissed or fixed. Use the tone's tint, never a solid fill.">
        <div className={c.stack}>
          <Banner tone="info" title="Synthetic customers are on">
            Half of the 40 people asked are synthetic, synced to what real users say. Their answers are marked in the report.
          </Banner>
          <Banner tone="success" title="Verdicts are ready" action={<Button size={36} variant="secondary">Open the report</Button>}>
            Astra finished asking 40 people. One feature is a build, two wait, one is cut.
          </Banner>
          <Banner tone="waiting" title="Waiting for 6 answers">
            Real customers answer within a day. The verdicts update when they do.
          </Banner>
          <Banner tone="error" title="The deploy failed" action={<Button size={36} variant="secondary" icon={<I.refresh />}>Try again</Button>}>
            The build stopped at step 3 of 5: a missing environment value, STRIPE_KEY. Add it in Settings, then try again.
          </Banner>
          <Live ground="white" title="Dismissable" hint="Live" pad={28}>
            <BannerDemo />
          </Live>
        </div>
      </Sub>

      <Sub title="Tooltips" note="Ink, 8px corners, caption type, an arrow toward what it names. They label icons and explain a number; they never hold an action. Hover or focus the buttons.">
        <Specimen name="tooltip" note="Top, right, bottom, left. Hover for the live ones." height={220}>
          <div className={c.tipGrid}>
            <Tooltip label="Copy link" side="top" open>
              <IconButton label="Copy link" icon={<I.link />} size={36} />
            </Tooltip>
            <Tooltip label="Shared with 2 people" side="right" open>
              <IconButton label="Share" icon={<I.share />} size={36} />
            </Tooltip>
            <Tooltip label="31 of the 40 asked for it first" side="bottom" open>
              <span className={ds.titleMd}>
                <VerdictMark verdict="build">Class booking</VerdictMark>
              </span>
            </Tooltip>
            <Tooltip label="Download as PDF" side="top">
              <IconButton label="Download" icon={<I.download />} size={36} />
            </Tooltip>
          </div>
        </Specimen>
      </Sub>

      <Sub title="Progress, spinners and skeletons" note="Progress when the amount is known (people answered, steps done). A spinner when it is not and it is short. A skeleton when a whole card is loading.">
        <Grid cols={2}>
          <Specimen name="progress" note="6px track in neutral 100, indigo fill. The detail counts real things." height={300}>
            <div className={c.stack} style={{ width: "100%" }}>
              <Progress value={0} max={40} label="Asking gym owners" detail="0 of 40" />
              <Progress value={24} max={40} label="Asking gym owners" detail="24 of 40" />
              <Progress value={40} max={40} label="Everyone answered" detail="40 of 40" />
              <Progress indeterminate label="Preparing the run" />
            </div>
          </Specimen>
          <Live ground="white" title="Try it" hint="Live" pad={32}>
            <ProgressDemo />
          </Live>
          <Specimen name="step progress" note="For the seven stages at small size: done in ink, current in indigo." height={180}>
            <div className={c.stack} style={{ width: "100%" }}>
              <div className={c.stackTight}>
                <span className={ds.label}>Stage 3 of 7: Build positioning</span>
                <StepProgress steps={7} current={3} />
              </div>
              <div className={c.stackTight}>
                <span className={ds.label}>Stage 6 of 7: Deploy and release</span>
                <StepProgress steps={7} current={6} />
              </div>
            </div>
          </Specimen>
          <Specimen name="progress on indigo" ground="noon" height={180}>
            <div style={{ width: "100%" }}>
              <Progress onIndigo value={31} max={40} label="Asking gym owners" detail="31 of 40" />
            </div>
          </Specimen>
          <Specimen name="spinner" note="16 in buttons, 20 in the send circle, 24 in lists, 32 alone. Current colour." height={180}>
            <div className={c.spinRow}>
              {[16, 20, 24, 32].map((n) => (
                <span key={n} className={c.spinCell} style={{ color: "var(--color-indigo)" }}>
                  <Spinner size={n} />
                  {n}px
                </span>
              ))}
              <span className={c.spinCell}>
                <Button size={36} loading>
                  Saving
                </Button>
                in a button
              </span>
            </div>
          </Specimen>
          <Specimen name="skeleton" note="The shape of what is coming, in neutral 100 with a slow shimmer. Still with reduced motion." height={180}>
            <div className={c.skelCard}>
              <div className={c.cardHeadRow}>
                <Skeleton width={180} height={18} />
                <Skeleton width={90} height={24} radius="var(--radius-pill)" />
              </div>
              {[0, 1].map((i) => (
                <div key={i} className={c.skelRow}>
                  <Skeleton width={i ? "70%" : "55%"} height={20} />
                  <SkeletonText lines={1} />
                </div>
              ))}
            </div>
          </Specimen>
        </Grid>
      </Sub>

      <Sub title="Rules">
        <Rules cols={3}>
          <Do note="Say what happened and what to do next, in the product's voice.">
            <Banner tone="error" title="Run stopped">
              Answers so far are saved. Retry when you are back online.
            </Banner>
          </Do>
          <Dont note="Green for success or yellow for warnings. Success is lime; waiting is lilac.">
            <span className={c.row}>
              <span style={{ padding: "10px 14px", borderRadius: 14, background: "mediumseagreen", color: "white", fontSize: 14 }}>Success!</span>
              <span style={{ padding: "10px 14px", borderRadius: 14, background: "gold", fontSize: 14 }}>Warning</span>
            </span>
          </Dont>
          <Dont note="Apologies and vague words. “Oops, something went wrong” helps nobody.">
            <span className={ds.bodySm}>Oops! Something went wrong 😕 Please try again later.</span>
          </Dont>
        </Rules>
      </Sub>
    </Section>
  );
}

/* ================= 10.6 Overlays ================= */

export function Overlays() {
  return (
    <Section
      chapter={CH}
      id="overlays"
      lead="Things that sit above the page: a dialog when a decision cannot wait, a menu for actions on one thing, the command palette for everything. White panels with the lifted shadow over an ink scrim at 32%; never glass, never blur."
    >
      <Sub title="Dialog" note="A title that asks the question, a body that says what will happen, and the actions at the bottom right: the safe one quiet, the committing one filled. Escape and the scrim close it.">
        <Pair ratio="1.3fr 1fr">
          <div className={c.scrimStage}>
            <div className={c.ghostApp} aria-hidden>
              <div className={c.ghostSide} />
              <div className={c.ghostMain}>
                <Skeleton width="40%" height={22} />
                <Skeleton width="100%" height={120} radius="var(--radius-lg)" />
                <Skeleton width="100%" height={120} radius="var(--radius-lg)" />
              </div>
            </div>
            <div className={c.scrimLayer}>
              <DialogPanel
                title="Delete this idea?"
                width={420}
                actions={
                  <>
                    <Button variant="quiet">Keep it</Button>
                    <Button variant="destructive">Delete idea</Button>
                  </>
                }
              >
                <p>“A booking tool for indie gyms”, its 4 verdicts and the answers from 40 people will be deleted. This cannot be undone.</p>
              </DialogPanel>
            </div>
          </div>
          <div className={c.stack}>
            <Live ground="haze" title="Try it" hint="Live" pad={32}>
              <DialogDemo />
            </Live>
            <SpecTable
              compact
              head={["Part", "Specification"]}
              rows={[
                ["Panel", "surface, radius lg 22px, 32px padding, 420 to 560px wide"],
                ["Title", "title-lg 24 / 500 at 112% width, a question"],
                ["Body", "body-sm 15px in ink 2"],
                ["Actions", "right-aligned, 12px apart, 48px"],
                ["Scrim", "ink at 32%, no blur"],
                ["Motion", "enters on duration-slow, ease-enter"],
              ]}
            />
          </div>
        </Pair>
      </Sub>

      <Sub title="Menu" note="Actions on one thing, opened from a button. 40px rows with 20px icons; shortcuts in keys at the right; destructive last, after a rule, in red.">
        <Pair ratio="1fr 1fr">
          <Specimen name="menu at rest" note="With one item highlighted, as when hovered or reached by arrow keys." height={420}>
            <div className={c.menuStage}>
              <Button variant="secondary" size={36} iconAfter={<I.chevronDown />} state="pressed">
                Idea actions
              </Button>
              <MenuPanel items={IDEA_MENU} active="Share report" />
            </div>
          </Specimen>
          <Live ground="white" title="Try it" hint="Live" pad={32}>
            <MenuDemo />
          </Live>
        </Pair>
      </Sub>

      <Sub title="Command palette" note="Everything in the product in one search: ideas, stages and actions. Opens with ⌘K anywhere. Results are grouped; the highlighted row is indigo soft.">
        <Grid cols={2}>
          <Specimen name="at rest, searching “pos”" ground="mist" height={520}>
            <CommandPalette className={c.paletteFit} commands={COMMANDS} query="pos" />
          </Specimen>
          <Specimen name="live" note="Type, move with the arrow keys, open with Enter." ground="dawn" height={520}>
            <CommandDemo />
          </Specimen>
        </Grid>
      </Sub>

      <Sub title="Rules">
        <Rules cols={3}>
          <Do note="The dialog's button repeats the verb of the question.">
            <DialogPanel title="Delete this idea?" width={250} actions={<Button size={36} variant="destructive">Delete idea</Button>} />
          </Do>
          <Dont note="Yes and No, OK and Cancel: people answer without reading.">
            <DialogPanel
              title="Are you sure?"
              width={250}
              actions={
                <>
                  <Button size={36} variant="quiet">
                    No
                  </Button>
                  <Button size={36}>Yes</Button>
                </>
              }
            />
          </Dont>
          <Dont note="A dialog for something that can be undone. Do it, then offer Undo in a toast.">
            <DialogPanel title="Archive this idea?" width={250} actions={<Button size={36}>Archive</Button>} />
          </Dont>
        </Rules>
      </Sub>
    </Section>
  );
}

/* ================= 10.7 Data display ================= */

export function DataDisplay() {
  return (
    <Section
      chapter={CH}
      id="data-display"
      lead="Numbers set wide and large, tables ruled with hairlines, people shown by their initials. Verdict colours appear in data only as verdicts."
    >
      <Sub title="Table" note="Rows 60px (44 when dense), hairline rules, numbers right-aligned in tabular figures. Hover is neutral 50; a selected row is indigo 50 with a indigo edge. Sort and select are live.">
        <div className={c.whiteCard}>
          <div className={c.cardHeadRow}>
            <span className={ds.titleMd}>Your ideas</span>
            <Tag>Example</Tag>
          </div>
          <IdeasTable />
        </div>
        <div className={c.spaced}>
          <Specimen name="table, dense, with a hover row" note="44px rows for long lists inside the product." pad>
            <div style={{ width: "100%" }}>
              <Table
                dense
                hover={1}
                columns={[{ label: "Person" }, { label: "Kind", width: 140 }, { label: "Answered", width: 140 }, { label: "Wants class booking", align: "right", width: 180 }]}
                rows={[
                  [<PersonCell key="a" name="Gym owner 01" />, "Real", "2 hours ago", <Badge key="b" tone="indigo">Yes</Badge>],
                  [<PersonCell key="a" name="Gym owner 02" />, "Synthetic", "2 hours ago", <Badge key="b" tone="indigo">Yes</Badge>],
                  [<PersonCell key="a" name="Gym owner 03" />, "Real", "Yesterday", <Badge key="b">Not asked yet</Badge>],
                ]}
                caption="Example: three of the 40 people asked in a sample run."
              />
            </div>
          </Specimen>
        </div>
      </Sub>

      <Sub title="Badges" note="Small, sentence case, 24px pills. Each tone has one meaning; never mix them for decoration.">
        <Sheet
          label={210}
          cols={["Badge", "Use"]}
          align="start"
          rows={[
            { name: "Status", token: "tone indigo", cells: [<span key="a" className={c.badgeCell}><Badge tone="indigo" dot>Report ready</Badge></span>, <span key="b" className={c.result}>A real status of something real</span>] },
            { name: "Neutral", token: "tone neutral", cells: [<span key="a" className={c.badgeCell}><Badge dot>Running</Badge></span>, <span key="b" className={c.result}>Counts and plain facts</span>] },
            { name: "Example", token: "tone outline", cells: [<span key="a" className={c.badgeCell}><Badge tone="outline">Example</Badge></span>, <span key="b" className={c.result}>On every invented sample</span>] },
            {
              name: "Verdicts",
              token: "build, defer, kill",
              cells: [
                <span key="a" className={c.badgeCell}>
                  <Badge tone="build">2 build</Badge>
                  <Badge tone="defer">1 defer</Badge>
                  <Badge tone="kill">1 kill</Badge>
                </span>,
                <span key="b" className={c.result}>Verdict counts only. Build keeps its square highlighter ends.</span>,
              ],
            },
            { name: "Error", token: "tone error", cells: [<span key="a" className={c.badgeCell}><Badge tone="error" dot>Deploy failed</Badge></span>, <span key="b" className={c.result}>Something failed and needs a person</span>] },
            {
              name: "Count",
              token: "Count",
              cells: [
                <span key="a" className={c.badgeCell} style={{ gap: 20, alignItems: "center" }}>
                  <span style={{ position: "relative", display: "inline-flex" }}>
                    <IconButton size={36} variant="quiet" label="Notifications" icon={<I.bell />} />
                    <span style={{ position: "absolute", top: -2, right: -4 }}>
                      <Count n={3} />
                    </span>
                  </span>
                  <Count n={128} />
                </span>,
                <span key="b" className={c.result}>Unread things, on an icon; caps at 99+</span>,
              ],
            },
          ]}
        />
      </Sub>

      <Sub title="Avatars" note="People by their initials, on indigo and neutral tints picked from the name; no invented faces. Astra is indigo with a wide A. Groups show four, then a count.">
        <Specimen name="avatar and avatar-group" height={200}>
          <div className={c.avatarRow}>
            {([24, 32, 40, 56] as const).map((n) => (
              <span key={n} className={c.avatarCell}>
                <Avatar name="Your Name" size={n} />
                {n}px
              </span>
            ))}
            <span className={c.avatarCell}>
              <Avatar name="Astra" astra size={56} />
              Astra
            </span>
            <span className={c.avatarCell}>
              <Avatar name="Your Name" size={40} status="online" />
              Online
            </span>
            <span className={c.avatarCell}>
              <AvatarGroup names={["Your Name", "Co Founder", "Design Lead", "Growth Lead", "Advisor One", "Advisor Two"]} max={4} size={40} />
              Group of six
            </span>
          </div>
        </Specimen>
      </Sub>

      <Sub title="Stats" note="One number per idea, set wide at display size with its unit beside it. The one that matters most on a screen is indigo; the rest are ink.">
        <div className={c.statsCard}>
          <Stat size="lg" value="96" unit="days" label="To viability" note="Example forecast" tone="indigo" />
          <Stat size="lg" value="31" unit="of 40" label="Asked for class booking" note="Sample run on an example idea" />
          <Stat size="lg" value="3" unit="of 7" label="Stage" note="Build positioning" />
        </div>
      </Sub>

      <Sub title="List" note="64px rows: a lead (icon, avatar or stage dot), a title in ink, a meta line in ink 2, and one trailing thing.">
        <div className={c.whiteCard}>
          <div className={c.cardHeadRow}>
            <span className={ds.titleMd}>Recent activity</span>
            <Tag>Example</Tag>
          </div>
          <List>
            <ListItem lead={<Avatar name="Astra" astra size={40} />} title="Verdicts ready for A booking tool for indie gyms" meta="1 build, 2 defer, 1 kill, from 40 people" trailing={<Badge tone="indigo" dot>New</Badge>} />
            <ListItem lead={<span className={c.listIcon}><I.forecast /></span>} title="Forecast updated: 96 days to viability" meta="Up from 104 after 6 more answers" trailing="2h ago" hover />
            <ListItem lead={<span className={c.listIcon}><I.deploy /></span>} title="AI tutor for CBSE math deployed" meta="Version 0.3, changelog written" trailing="Yesterday" selected />
            <ListItem lead={<Avatar name="Your Name" size={40} />} title="You started D2C skincare brand" meta="Stage 1: Brainstorm idea" trailing={<IconButton size={36} variant="quiet" label="More" icon={<I.more />} />} />
          </List>
        </div>
      </Sub>

      <Note title="Numbers">
        Every number in a sample is labelled as an example. Counts of people say who they were (“40 gym owners, real and synthetic”). Days are whole days; no decimals for
        anything a founder reads.
      </Note>
    </Section>
  );
}

function PersonCell({ name }: { name: string }) {
  return (
    <span className={c.row} style={{ gap: 10 }}>
      <Avatar name={name.replace(/\d+/, "")} size={24} />
      {name}
    </span>
  );
}

/* ================= 10.8 Product pieces ================= */

export function Product() {
  return (
    <Section
      chapter={CH}
      id="product"
      lead="The pieces only Meridian has, exactly as the product and the website show them: the prompt, the chat with Astra, verdicts, the seven stages, the date and the showcases. Colour appears only where Astra made a decision."
    >
      <Sub title="Prompt" note="The most important component: the way in. A 66px white pill, the placeholder in ink 2, a 50px indigo send circle, and “No account needed.” under it. 56px inside chat.">
        <Sheet
          label={150}
          cols={["On paper", "On the dawn ground"]}
          align="start"
          rows={[
            { name: "Default", cells: [<Prompt key="a" note={false} />, <PromptOnDawn key="b" />] },
            { name: "Hover", note: "Shadow deepens", cells: [<Prompt key="a" note={false} state="hover" />, <PromptOnDawn key="b" state="hover" />] },
            { name: "Focus", note: "Indigo ring and halo", cells: [<Prompt key="a" note={false} state="focus" defaultValue="A booking tool for indie" />, <PromptOnDawn key="b" state="focus" value="A booking tool for indie" />] },
            { name: "Sending", note: "Spinner in the circle", cells: [<Prompt key="a" note={false} state="sending" defaultValue="A booking tool for indie gyms" />, <PromptOnDawn key="b" state="sending" value="A booking tool for indie gyms" />] },
            { name: "Compact", note: "56px, in chat", cells: [<Prompt key="a" size="compact" note={false} attach placeholder="Reply to Astra…" />, <Prompt key="b" size="compact" note={false} attach state="disabled" placeholder="Astra is working…" />] },
          ]}
        />
        <div className={c.spaced}>
          <Live ground="dawn" title="Try it" hint="Live: type an idea and press Enter" pad={56} minHeight={320}>
            <PromptDemo />
          </Live>
        </div>
      </Sub>

      <Sub title="Chat with Astra" note="Astra speaks in white bubbles on the left, the founder in indigo soft on the right. 22px corners, the one nearest the speaker cut to 4px. Work Astra produces appears as a card inside its bubble.">
        <Pair ratio="1.2fr 1fr">
          <div className={c.chatCard}>
            <ChatDivider>Stage 2: Target ideal users</ChatDivider>
            <Message from="founder" time="10:02">
              A booking tool for indie gyms.
            </Message>
            <Message from="astra" time="10:02">
              Before anything is built: who pays, and how do members book today? I will put it to 40 gym owners, real and synthetic.
            </Message>
            <Message from="astra" time="10:41">
              31 of the 40 asked for class booking first. Here is who feels the pain most.
              <ArtifactChip icon={<I.users />} title="Ideal users: owners of gyms with 1 to 3 trainers" meta="Report, 6 pages" />
            </Message>
            <Thinking>Astra is mapping competitors</Thinking>
            <Prompt size="compact" note={false} attach placeholder="Reply to Astra…" />
          </div>
          <div className={c.stack}>
            <SpecTable
              compact
              head={["Part", "Specification"]}
              rows={[
                ["Astra", "surface, 1px ink 6% ring, radius lg with the bottom left 4px"],
                ["Founder", "indigo soft, radius lg with the bottom right 4px"],
                ["Text", "body-md 17px, 14 by 18px padding, at most 86% wide"],
                ["Speaker", "“Astra” in caption 600, ink 2, above its bubbles"],
                ["Time", "caption, ink 2, under the bubble"],
                ["Thinking", "three indigo dots that breathe, and what Astra is doing"],
                ["Divider", "a stage starting, centred on a hairline"],
              ]}
            />
            <Note title="Example">The conversation is an example. Astra never claims a number it did not measure.</Note>
          </div>
        </Pair>
      </Sub>

      <Sub title="Verdicts" note="Build is a lime highlighter stroke with square ends; defer is the feature in a lilac pill; kill is an ink pill with the feature struck through. Click a feature to change its verdict.">
        <Pair ratio="1.25fr 1fr">
          <VerdictCard>
            <VerdictPlayground />
          </VerdictCard>
          <div className={c.stack}>
            <Specimen name="the three marks" height={210}>
              <div className={c.marks}>
                <span className={ds.titleMd}>
                  <VerdictMark verdict="build">Class booking</VerdictMark>
                </span>
                <span className={ds.titleMd}>
                  <VerdictMark verdict="defer">Diet plans from trainers</VerdictMark>
                </span>
                <span className={ds.titleMd}>
                  <VerdictMark verdict="kill">A supplements marketplace</VerdictMark>
                </span>
              </div>
            </Specimen>
            <Specimen name="verdict tally" note="The three counts above every list." height={120}>
              <div style={{ width: "100%" }}>
                <VerdictTally />
              </div>
            </Specimen>
          </div>
        </Pair>
      </Sub>

      <Sub title="Stages and the date" note="The seven stages down the side of a run, or across its top. The Revenue Viability Date as one indigo numeral that rises out of a row of weeks.">
        <Grid cols={2}>
          <div className={c.whiteCard}>
            <div className={c.cardHeadRow}>
              <span className={ds.label}>Stages</span>
              <Tag>Click a stage</Tag>
            </div>
            <StagePlayground initial={3} />
          </div>
          <DateCard />
        </Grid>
        <div className={c.spaced}>
          <Specimen name="stages across, in a run header" height={150}>
            <div style={{ width: "100%" }}>
              <Stepper defaultCurrent={4} />
            </div>
          </Specimen>
        </div>
      </Sub>

      <Sub
        title="Showcase cards"
        onHold
        note="The three real products on the live site: the founder's idea, the product, its line and its real status. No invented screenshots. Drawn on the v2 split, before the line and after it."
      >
        <div className={c.stack}>
          {SHOWCASES.map((sc) => (
            <ShowcaseCard key={sc.name} showcase={sc} />
          ))}
        </div>
      </Sub>

      <Sub title="Rules">
        <Rules cols={3}>
          <Do note="Lime only on a feature that was kept.">
            <span className={ds.titleMd}>
              <VerdictMark verdict="build">Class booking</VerdictMark> stays.
            </span>
          </Do>
          <Dont note="A verdict mark as decoration on a headline or a button.">
            <span className={ds.dSm}>
              Build <mark className={ds.build}>anything.</mark>
            </span>
          </Dont>
          <Dont note="A sample run without its label. Every invented run says it is one.">
            <div className={c.stackTight} style={{ alignItems: "flex-start", textAlign: "left" }}>
              <span className={ds.label}>{SAMPLE_RUN.idea}</span>
              <span className={ds.caption}>31 of 40 asked for class booking</span>
            </div>
          </Dont>
        </Rules>
      </Sub>
    </Section>
  );
}

function PromptOnDawn({ state, value }: { state?: "hover" | "focus" | "sending"; value?: string }) {
  return (
    <Ground kind="dawn" grain className={c.promptDawn}>
      <Prompt note={false} state={state} defaultValue={value} />
    </Ground>
  );
}

