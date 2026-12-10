# Meridian landing page: plan and build record

The brief is in `design/landing/BRIEF.md`. On 9 December 2026 the client said to build directly and improve afterwards, so this file records what was decided and built, what is still open, and the checklist for parity with the current page. Status: **first full pass built; polish pending.**

## 1. Where it lives and how it reaches the old app

- **Route:** `frontend/app/landing-page/` → `/landing-page` (Next.js 16.5, React 19.3, Tailwind 4, CSS modules). `frontend/landing-page` in the brief does not exist. Folders starting with `_` are private (not routes).
- **Two separate apps.** The current landing is `product_intelligence_engine/frontend/src/pages/LandingPro.jsx` (CRA) plus the static `product_intelligence_engine/marketing/` site. That repo was not changed.
- **API:** the page calls `/api/*` on its own origin; `next.config.ts` rewrites that to the backend named by `MERIDIAN_API_ORIGIN` (default `http://localhost:8001`). `frontend/.env.local` (git-ignored) points it at `https://api.getmeridian.tech` so local runs show live showcases. No CORS change is needed.
- **Videos:** the 16 clip and poster files were copied to `frontend/public/landing/video/` (13 MB). The originals are untouched. The clips have no sound, so no captions are needed.
- **Showcase images:** never copied. They load at run time from each item's `preview_image_url` (`https://api.getmeridian.tech/api/media/<file>`).
- **Dependencies:** `gsap` 3.15.1 added with bun. `@fiddle-digital/string-tune` 1.3.1 was already installed. `motion` is in `package.json` but nothing imports it, so the reel is GSAP. No shadcn, no `@gsap/react` (a small `useGsap` hook wraps `gsap.context`).
- **One shared file changed:** `app/_nav/IndexLink.tsx` hides the "All work" pill on `/landing-page`.

## 2. Sources confirmed

| Thing | Path |
| --- | --- |
| Brand kit | `/DESIGN.md` (rules), `frontend/app/design-tokens.css` (tokens), `frontend/app/_ds/` (components), `/brand-kit` pages |
| Section components for bento | `frontend/app/_ds/sections.tsx` (`VerdictInLight`, `DayItPays`, `LightBox`, `StatInLight`) and the product pieces in `_ds/product.tsx` (the kit's version of mood 4) |
| Existing electronic diagram | `frontend/app/brand/Diagram.tsx` (`LanyardDiagram`, shown on `/brand`). Left intact |
| The hero the kit recommends | `hero-noon` in DESIGN.md (Surfaces), drawn in `brand-kit/applications/website.tsx`: the 50/50 noon split with the white line, a headline crossing it, the prompt bottom left and a product card on the indigo side. Not used in any form. Hero studies A to E on `/brand-kit/studies` are not used as heroes either |

## 3. Page order and what each section is

| # | Section | File (`_sections/`) | Ground | Signature moment |
| --- | --- | --- | --- | --- |
| 1 | Header | `Header.tsx` | paper once scrolled | Full-screen menu wipes down on small screens |
| 2 | Hero | `Hero.tsx` | dawn | "Build [window] anything.": a pill window in the headline slides through real showcase screens; a reel below names them |
| 3 | Backers and partners | `Marquee.tsx` | paper | Seamless drift, one colour |
| 4 | What we do | `WhatWeDo.tsx` | paper | The statement inks in word by word on scroll, with build / defer / kill set into the line |
| 6 | Inner workings (`#how`) | `InnerWorkings.tsx` | indigo (the page's one indigo field) | The field opens from a rounded card to full bleed; featured stage with a chapter rail |
| 7 | Bento (`#inside`) | `Bento.tsx` | paper | Kit product pieces on calm grounds; click a feature to change its verdict; one light moment |
| 5 + 8 | Possibilities reel and showcases (`#showcases`) | `Showcase.tsx`, `ShowcaseDialog.tsx`, `Reel.tsx` | mist | The reel is the headline ("Founders built …"); a curved strip of real screens turns in bursts (pin 18); a tile opens into the project |
| 9 | Hardware (`#hardware`) | `Hardware.tsx`, `DiagramV2.tsx` | tinted sheet + orange band | Orange floods in and pulls back to the band; the drawing assembles on scroll |
| – | In the media (`#media`) | `Media.tsx` | paper | Carried over from the current page |
| 10 | Testimonials | `Testimonials.tsx` | mist | Connected carousel. Demo MVP: real quotes, invented demo quotes and the media feed's real posts, taking turns (`SHOW_DEMO_QUOTES` in `_config/testimonials.ts`; turn off before the page goes public) |
| 11 | Closing (`#book`) and footer | `Closing.tsx`, `Footer.tsx` | dusk, paper | Book a call: email, then Calendly in place |

The reel moved up into the showcase headline (and a small one sits in the hero), instead of being a section of its own.

## 4. Hero

**Mood 3, worth keeping:** a headline that is itself the interaction; real things inside the type; the prompt as the way in.
**Why mood 3 reads childish, and the fix every direction keeps:** cartoon faces and blobby shapes (→ real product screens only); many saturated flat colours at once (→ ink on Haze with one accent, light only in the corners); bouncy, looping motion (→ the kit's enter curve, no overshoot, rest between moves); the noon band as the idea (→ no divider at all); crowding (→ one headline, one action, a lot of air).

- **A. The slot (built, at `/landing-page`).** "Build anything." at hero size with one pill window cut into the line; the window slides through real showcase screens, in step with a reel that names each product. Prompt bar below; a proof line along the bottom.
- **B. The sentence (not built).** One long sentence set in display type that the visitor completes: "Build ⟨reel⟩ from one sentence." with the reel as the only moving word and the prompt bar directly under it; on first scroll the sentence shrinks into the header.
- **C. The wall (not built).** The headline over a full-bleed, slowly turning strip of showcase screens (the pin 18 strip as the hero itself), with the prompt bar floating over it.

B and C can be built as `/landing-page/hero/b` and `/c` for comparison when wanted.

## 5. Inner workings

Built: **a featured stage with an episode rail.** One clip plays at a time (muted, inline, `preload="metadata"`), only while on screen; when it ends the next starts; the rail shows progress; arrow keys move between chapters. Reduced motion: poster and a play button. A missing file shows a designed poster state.
Other options, not built: **pinned scroll-driven chapters** (more cinematic, but pinning fights touch and seven chapters make a long pin) and **hover-to-preview cards** (lighter, weak on phones).
**Manifest:** `_config/videos.ts`: `{ id, stage?, title, caption, src?, poster?, captions?, aspect?, loop? }`. Seeded with the seven stages from the current page's copy. `hero.mp4` (a 66 s film) is defined as `FILM` but not shown; say if it should open the section. There is no step-6 clip: "Deploy and release" reuses the vibe clip, as today.

## 6. Hardware and the diagram

A build sheet per DESIGN.md: header cells, a 120px orange band with a vertical word, text column with a stage table, the drawing with a parts table, a title block. The sheet ground is the kit's drafting grey mixed with 7% of the band orange.
`DiagramV2.tsx` is new and sits beside the untouched original. Same projection and layers; each layer is its own group, each leader one path, callouts are numbered tags, and the parts table shares ids with the drawing (hover or focus either one). On scroll the stack opens, leaders draw, numbers and rows arrive in order.
Copy is the earlier `/brand` draft, with the kit's wording "Coming with Armature Labs". **All of it is DRAFT.** The drawing has no measured specs, so the table lists each part's job and no numbers.

## 7. Showcase data

`GET /api/public/showcases` → `{ showcases: Showcase[], starred: Showcase[] }` (6 and 3 on 9 Dec). Fields used: `slug, name, tagline, problem_statement, stage, users_label, ideas[], features[], metrics{signals_validated, signals_total, features_built, features_total, real_users, market_size_label}, preview_image_url, live_url, preview_url, page_url, starred`. Types are in `_lib/api.ts`; a saved copy of the feed is in `design/landing/research/data/`.
**There is one image per showcase.** No endpoint returns a set of images, so the detail view shows that image, the project's details, and links to the live app and the showcase's own page. A gallery needs a backend field.
States: loading (skeleton strip), empty (a line of text), error (message and retry). Deep link: `?showcase=<slug>`. "Fork & start this project" puts the tagline in the hero prompt.
`GET /api/public/media` → `{ media: MediaEntry[] }` feeds "In the media" (3 entries).

## 8. Motion system

- **Tokens:** durations and easings are read from the kit's CSS variables (`_lib/motion.ts`) and turned into GSAP eases; rise 28px and the 80ms stagger are defined once in `landing.module.css`.
- **Scroll owner: Lenis on the window.** Lenis (`_lib/SmoothScroll.tsx`, started in the landing layout) smooths wheel scrolling by animating the real scroll position, on GSAP's ticker, updating ScrollTrigger each frame. Touch stays native; reduced motion tracks the wheel 1:1. StringTune is set to `default` mode on desktop and touch so it never smooths a second time, and it and ScrollTrigger read native scroll. Programmatic scrolls go through `_lib/smooth.ts` (`scrollToY`, `scrollToElement`); the header menu pauses Lenis while open; the showcase dialog is `data-lenis-prevent`.
- **Who does what:** StringTune writes scroll progress as CSS variables (hero drift, the indigo opening, the orange flood) and does the magnetic button. GSAP does timelines, the reel, the strip, the diagram (DrawSVG), headline line reveals (SplitText, the only splitter). CSS does hovers, the marquee, the hero entrance (so the hero waits on no script).
- **Clean-up:** every GSAP use goes through `useGsap` (a `gsap.context` reverted on unmount); StringTune is destroyed when the page unmounts.
- **Reduced motion:** every moving piece has a still end state. **Phones:** no pinning anywhere; the diagram plays once instead of scrubbing.

Transition map (as built): hero → marquee: hero copy drifts and dims while the page slides on · what we do → inner workings: the indigo field opens from a rounded card · inner workings → bento: plain cut back to paper · bento → showcases: ground change to mist · showcases → hardware: the orange flood · hardware → media → closing: ground changes, headline line reveals.
The three reference sites (emblematica, savvia, itsasidejob) were not torn down with reanimate: the study agents were cut off. Still to do.

## 9. Parity checklist (current page → new page)

| Current | New | State |
| --- | --- | --- |
| Nav: How it works, Showcases, Media | Header (plus Hardware) | done |
| Nav: Sign in → `app.getmeridian.tech/login` | Header and footer | done |
| Nav: Schedule a demo | "Book a call" → `#book` | done |
| Nav: light / dark switch | none | **dropped, needs your OK** (the kit: "no dark mode for marketing") |
| "Meridian PRO" lockup | "Meridian" (kit naming rule) | **changed, needs your OK** |
| Hero line "Vibe your business." | "Build anything." (the kit's signature line) | **changed, needs your OK** |
| Hero lead "Validate ideas. Launch your MVP. Get pilot users. Know your idea, before you build." | Hero | done |
| Hero prompt, placeholder, 3 suggestion chips, "An idea is all you need" | Hero | done; submitting goes to `app.getmeridian.tech/?prompt=…`, where the existing chat opens with it sent, instead of running the chat inside this page |
| Hero: starred showcases, "All showcases" | Hero proof line and window | done |
| How it works: 7 stages with clips | Inner workings | done |
| Showcases grid and dialog (stats, lists, Fork, live app, showcase page), `/showcase/:slug` | Showcase section; deep link is `?showcase=<slug>` | done; the live-iframe preview is replaced by the picture |
| In the media carousel | Media cards | done (cards, not a drifting carousel) |
| Contact: email → `POST /api/waitlist/demo-request` → Calendly embed; direct Calendly link | Closing | done (`source` is `meridian-landing`) |
| Footer: About, Blog, FAQ, Terms, Privacy, email | Footer, plus Contact, Refunds, Shipping from the marketing site | done; they link to `getmeridian.tech/...` |
| Copyright line | Footer, word for word | done |
| `?prompt=` / `?fork=` links, signed-in visitors sent to the app | not handled here | **open**: they still work on the app host |
| GA4, Microsoft Clarity, cookie consent | not added | **open** |
| Legal, about, FAQ, contact pages and the blog as pages of this app | linked, not rebuilt | **open**: they are static pages in `marketing/` and a Hashnode-fed blog |
| Title and meta description | `layout.tsx` | done (new wording) |

## 10. Components: reused and new

Reused from the kit: grounds (`dawn`, `noon`, `haze`, `dusk`, grain), type classes, `btn` variants, prompt bar, send button, tags, wordmark, spec table, `VerdictCard`, `VerdictPlayground`, `DateCard`, `Message`, `Thinking`, `VerdictInLight`.
New in `landing-page/`: `Reel`, `Marquee`, `InnerWorkings`, `Showcase` strip and list, `ShowcaseDialog`, `DiagramV2`, `Hardware` sheet, `Media`, `Testimonials`, `Closing`, `Header`, `Footer`, and the `_lib` helpers (`motion`, `useGsap`, `MotionRoot`, `store`, `api`).

## 11. Assets

Logos in `public/logos/`, each from the company's own site: `razorpay-rize.svg` (the lockup on razorpay.com/rize), `claude.svg` (one-colour logo from anthropic.com/press-kit), `elevenlabs.svg` (black logo from elevenlabs.io/brand). They are painted in one colour through a CSS mask.
No Lummi pictures are used: every ground is drawn with the kit's own light.

## 12. Checks run on 9 December 2026

- `tsc` and `eslint` clean for the landing folder; `next build` passes and prerenders `/landing-page` and `/landing-page/diagram` as static pages.
- Desktop (1440) and phone (390): no console errors, no sideways scroll, one `h1`, headings in order, every `img` has an `alt`.
- Reduced motion: nothing stays hidden, no clip plays by itself, the marquee is still.
- Leaving with the client router and coming back, twice: 14 ScrollTriggers while on the page, 0 after leaving, 14 again on return (no build-up).
- StringTune's progress variables measured at 0, 25, 50, 75 and 100% of each entrance, including after a direct jump.
- Not yet measured: LCP, CLS and INP on a real phone; keyboard pass through the whole page; Safari and Firefox.
- Known gaps on a phone: the `VerdictInLight` tile is hidden below 768px (the kit has not drawn it for phones); the verdict card is shown at 74%.
- The diagram compare page is `/landing-page/diagram`.

## 13. Open questions

1. The three items marked "needs your OK" above (theme switch dropped, "Meridian" not "Meridian PRO", "Build anything." as the hero line).
2. **Logos:** Anthropic's trademark guidelines forbid changing the logo's colour and ask for permission before a use that suggests partnership. The marquee recolours all three to ink as the brief asked. Confirm, or the marks go in their own colours. Also confirm what each relationship is, the heading ("Backed by and built with" is a placeholder) and the other names.
3. **Armature Labs:** confirm the wording, what may be claimed, and whether real spec values exist for the drawing.
4. **Testimonials:** none real yet; the demo shows invented quotes. Send real ones (quote, name, role, permission, and a photo if they agree) and each replaces an invented one.
5. Hero: keep A, or build B and C to compare?
6. Should the legal pages, about, FAQ, contact and the blog be rebuilt inside this app, or stay where they are and be linked?
7. Analytics and cookie consent: carry over GA4, Clarity and the consent banner?
8. Should `hero.mp4` open the inner-workings section?
