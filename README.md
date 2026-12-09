# Meridian frontend

Meridian's design work as a Next.js app: the brand guidelines (v3), the new landing page, and the explorations behind them.

## Getting started

The project uses [Bun](https://bun.sh) (see `packageManager` in `package.json`).

```bash
bun install
cp .env.example .env.local   # optional: use the live API
bun dev
```

Open [http://localhost:3000](http://localhost:3000). The index there links to every page. The two main ones are:

- **Brand guidelines:** [http://localhost:3000/brand-kit](http://localhost:3000/brand-kit)
- **Landing page:** [http://localhost:3000/landing-page](http://localhost:3000/landing-page)

The landing page fetches its showcase and media feeds, and posts demo requests, through `/api/*`. `next.config.ts` forwards those calls to `MERIDIAN_API_ORIGIN`. If that variable isn't set, they go to the local backend at `http://localhost:8001` (the FastAPI app in `../product_intelligence_engine`). `.env.example` sets it to the live API.

| Script | What it does |
| --- | --- |
| `bun dev` | Development server |
| `bun run build` | Production build |
| `bun start` | Serve the production build |
| `bun run lint` | ESLint |

## Pages

| Route | What it is |
| --- | --- |
| `/` | Index of all the design work |
| `/brand-kit` | Brand guidelines v3, in twelve chapters. Also available as a PDF: `public/meridian-brand-kit-v3.pdf` |
| `/landing-page` | The new landing page. Its plan and status are in `app/landing-page/LANDING_PLAN.md` |
| `/moods/1` to `/moods/4` | The four brand mood studies |
| `/mix` | Four palettes combined with four looks |
| `/brand` | The v2 "Noon" palette in use, an early draft |
| `/light-lab` | The light-field presets side by side |

Folders whose names start with `_` (`_ds`, `_brand`, `_kit` and so on) hold shared code and aren't routes.

## Design system

All UI follows `../DESIGN.md` at the workspace root.

- The tokens are in `app/design-tokens.css`. Use them as Tailwind classes or CSS variables, and never hard-code hex, px or font values.
- The shared components are in `app/_ds/`.

## Next.js version

This is Next.js 16.5 with React 19.3, and some of its APIs and conventions differ from older versions. Its docs are in `node_modules/next/dist/docs/`. See `AGENTS.md` for more.
