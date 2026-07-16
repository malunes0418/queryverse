# Queryverse

An interactive atlas of SQL, NoSQL, and vector databases. One book-discovery
catalog runs through six database models — relational, document, key-value,
wide-column, graph, and vector — so the differences between them show up as
the *same* specimen taking different shapes, not as six unrelated demos.

The signature interaction is the **Query Observatory**: pick a model, pick a
book, and step through exactly how that model would answer "find this book
and what it's connected to." Everything is static and deterministic — there
is no backend, no database, no auth, and no analytics. All "queries" are pure
functions running against a fixed, in-memory catalog, entirely in the
browser.

## What's inside

- **Guided home page** — a numbered, narrative walkthrough: hero → Query
  Observatory → data-model morph → query-syntax comparison → indexing &
  retrieval → consistency & failure modes → scaling strategies → a scenario
  chooser wired to a real recommendation engine → polyglot architecture notes
  → myths → glossary preview → sources → next steps.
- **Deep-dive chapters** — `/relational`, `/nosql` (all four subtypes),
  `/vector` — full chapters with concepts, trade-offs, access patterns, use
  cases, failure modes, and citations.
- **`/compare`** — a cross-model comparison matrix, common myths corrected,
  polyglot/hybrid architecture guidance, and every source used across the
  site.
- **`/playground`** — every workload dial exposed directly, with presets
  from the built-in scenarios, running the same scoring engine live.
- **`/scenarios/[slug]`** — statically generated write-ups for each preset
  workload (book discovery, commerce, social/fraud graph, IoT telemetry,
  support RAG) with the engine's recommendation and reasoning.
- **`/glossary`** — every cross-database term used on the site, defined once
  and cross-linked.

## Tech stack

- **Next.js App Router** (Server Components by default; the Observatory,
  playground sliders, and a handful of other genuinely interactive widgets
  are the only Client Components).
- **TypeScript**, strict mode, no `any`.
- **Plain CSS Modules** on hand-picked OKLCH design tokens — no UI/component
  framework, no chart library. Diagrams are hand-built SVG.
- **Vitest** + **React Testing Library** for unit/component tests.
- **Playwright** + **axe-core** for end-to-end and accessibility tests.

See [`.impeccable.md`](./.impeccable.md) for the full design rationale
(typography, color system, spacing, motion, accessibility target, and
explicitly forbidden patterns).

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command                | Description                                              |
| ----------------------- | ---------------------------------------------------------- |
| `npm run dev`           | Start the dev server                                       |
| `npm run build`         | Production build (fully static/prerendered)                |
| `npm run start`         | Serve the production build                                  |
| `npm run lint`          | ESLint                                                      |
| `npm run typecheck`     | `tsc --noEmit`                                              |
| `npm run test`          | Unit + component tests (Vitest)                            |
| `npm run test:watch`    | Vitest in watch mode                                        |
| `npm run test:coverage` | Vitest with coverage report                                  |
| `npm run test:e2e`      | Playwright end-to-end + accessibility tests (builds & serves first) |
| `npm run test:e2e:ui`   | Playwright's interactive UI runner                            |
| `npm run verify`        | lint → typecheck → test → build, in order                    |

Playwright needs browser binaries once per machine:

```bash
npx playwright install chromium webkit
```

## Architecture notes

- `src/lib/content/**` — typed, cited educational content (database lenses,
  glossary, comparison matrix, myths, sources). Prose changes never require
  touching component code.
- `src/lib/scenarios/**` — the shared book-discovery catalog plus five
  preset workload scenarios (each with its own weight profile and
  narrative).
- `src/lib/simulation/**` — pure, deterministic functions: relational joins
  and query plans, NoSQL projections (document/KV/wide-column/graph),
  vector embeddings + exact/approximate k-NN, capability profiles, and the
  recommendation/scoring engine. All unit-tested independently of React.
- `src/components/observatory/**` — the Query Observatory: a `useReducer`
  state machine (`observatory-reducer.ts`, pure and unit-tested), URL
  state sync (`src/lib/url-state.ts`) for shareable links, and per-model
  renderers (schema/join SVG, NoSQL subtype switcher, vector similarity
  field) plus a keyboard-navigable step-through rail.
- Every route that can be statically generated is (`generateStaticParams`
  for `/scenarios/[slug]`); `npm run build` emits only static/prerendered
  routes with zero server runtime.

## Testing

```bash
npm run test        # 121 unit/component tests across simulation, reducer, and UI
npm run test:e2e    # Playwright: navigation, Observatory, recommendation engine, a11y
```

The Playwright suite runs against Chromium and Mobile Safari (WebKit) and
includes an axe-core accessibility scan of every top-level route. Two
WebKit-only checks are skipped with inline comments explaining why
(WebKit's headless Tab-to-link and clipboard-permission behavior differ from
real browser usage and aren't meaningful to assert there).

## Accessibility

Targets WCAG 2.1 AA: semantic landmarks and heading order on every page, a
skip-to-content link, keyboard-operable tabs/sliders/step-rail with visible
focus rings, text equivalents for every SVG diagram, `prefers-reduced-motion`
support, and verified color contrast. See the "Accessibility target" section
of [`.impeccable.md`](./.impeccable.md) for specifics.

## Deployment

This is a static site — `npm run build` followed by `npm run start` (or any
static host capable of serving the Next.js output) is sufficient. There is
no database, environment variable, or secret to configure.
