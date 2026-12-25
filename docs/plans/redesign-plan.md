# russ-tools Redesign — Plan of Attack

**Date:** 2026-07-19
**Status:** Phase 0 complete · **Phase 1 complete (design direction reversed once — see below)**
· branch `redesign/phase-0` (no PR) · next decision point: start Phase 2 (Astro shell + legacy bridge)
**Owner directive:** start-from-scratch redesign, keep all functionality; nothing off limits framework-wise or CSS-wise; modern and useful.

> **This is a living document.** Update the [Session Log](#session-log) and the current
> phase's task board at the end of each working session. The plan body above the log is
> the stable reference; the log is the running record.
>
> **Companion documents:**
> - [`DESIGN.md`](../../DESIGN.md) (repo root) — **the authoritative design system.**
>   Follows the [Stitch DESIGN.md spec](https://stitch.withgoogle.com/docs/design-md/specification):
>   YAML design tokens + prose rationale. Read this before any styling work.
> - [`docs/BEHAVIOR_CHANGES.md`](../BEHAVIOR_CHANGES.md) — frozen contract #6's ledger.
> - [`docs/DESIGN_SPEC.md`](../DESIGN_SPEC.md) — **superseded.** Phase 1's Solarized
>   spec, kept for its method (derived accents, enforced contrast floor), not its palette.

---

## How this plan was made

A knowledge graph of the full repo (955 nodes, 2,005 edges — `graphify-out/`) fed a 7-dimension audit (dependencies/build, architecture/state, cross-tool duplication, heavy-tool deep dives, API/Workers layer, docs drift, UX consistency). Five complete redesign proposals were then generated independently and judged adversarially through three lenses: solo-maintainer realism, functionality preservation, and the owner's modern-and-useful directive.

| Proposal | Shape | Maintainer | Functionality | Modern+Useful |
|---|---|---|---|---|
| Trellis | React strangler-fig, in place | **9** | **9** | 5 |
| Manifest Monolith | React 3-package workspace, legacy bridges | 7 | 8 | 6 |
| **Archipelago** | Astro static shell + one React island per tool | 6 | 7 | **8** |
| Clean-Room "toolbelt" | New repo, TypeScript + TanStack Router | 4 | 6.5 | 6.5 |
| Runeforge | Svelte 5 + SvelteKit rewrite | 3.5 | 4.5 | 7 |

**The chosen plan merges the top scorers:** Trellis's opening (ship fixes and safety nets to the live site first) + Archipelago's destination (prerendered Astro shell, tools as React islands) + Manifest Monolith's delivery mechanism (legacy bridges, so the new shell reaches production early with unported tools still working inside it). This removes Archipelago's only structural weakness — the big-bang cutover — and delivers a genuinely visible redesign, which pure Trellis by its own rules never does.

### What was evaluated and rejected (the "nothing off limits" receipts)

- **Svelte 5 / SvelteKit, SolidStart, Qwik** — rejected on port-cost evidence, not incumbency. All ~123 JSX components would be hand-rewritten in a new component language, @dnd-kit and every Radix primitive replaced, with parity verifiable only by manual checklist (characterization tests cover ~7% of the code — the pure cores). Solid 2.0 was mid-beta at evaluation; Qwik's resumability optimizes a problem this client-side app doesn't have. The islands *architecture* won; the non-React *runtimes* lost.
- **TypeScript + TanStack Router clean-room rewrite** — best verification apparatus, worst delivery shape: all-or-nothing cutover after ~20+ sessions, two new mental models, and a router swap whose param-encoding edge cases (`/jwt/:token`, `/base64/:input`) are exactly where deep links break silently. react-router is removed anyway in this plan (Astro file routes replace it), without adopting a second router to learn.
- **pnpm 3-package workspace** — the physical import firewall is nice but `eslint-plugin-boundaries` gets ~90% of it with zero ceremony for a solo maintainer with one deploy target.
- **UnoCSS / Panda CSS / StyleX / plain-CSS-only** — all 123 components are already Tailwind-classed; every alternative forces a full className rewrite for no user-visible gain. Tailwind 4 stays *on merit*. What was actually broken in the styling layer — missing semantic tokens, three conflicting dark palettes, no a11y floor — gets rebuilt (see Phase 1).
- **Preact/compat islands** — ~40 kB cached-once saving in exchange for debugging Radix portals and @dnd-kit sensors under a compat shim, alone. No.
- **shadcn/ui replacement (Base UI, Ark, hand-rolled)** — shadcn survives because it's vendored owned code, regenerated fresh from the current CLI. Base UI 1.0 (MUI-maintained, ex-Radix team) is the named watch item: because primitives are vendored, any single one can be swapped later without a flag-day if Radix maintenance keeps decaying.

---

## The decision

**Architecture:** static Astro shell, one React island per tool, everything derived from per-tool manifests.

**Design system:** [`DESIGN.md`](../../DESIGN.md) — dark-first, panelled, six category hues
driven by each tool's `category`. Inter for prose, JetBrains Mono for data only, no serif.
Authored to the Stitch DESIGN.md spec, so `pnpm dlx @google/design.md export DESIGN.md
--format css-tailwind` emits the Tailwind 4 `@theme` block directly — **the token layer is
generated from it, not retyped.**

**Stack (versions current as of 2026-07):**

- **Astro 7.0.x** (`output: 'static'`, pinned patch; Astro 6.x is the proven fallback — the design uses nothing 7-specific) with **@astrojs/react**, React 19.2.x as the sole island framework
- **Tailwind CSS 4.3.x** via `@tailwindcss/vite`; **shadcn/ui** regenerated fresh into `src/primitives/` (never copied from the old tree); **lucide-react 1.x** as the only icon library
- **zustand 5 + persist** as the single state recipe (kills the four coexisting patterns)
- **JavaScript stays** (owner convention). JSDoc typedefs + `checkJs` on exactly two surfaces: the manifest contract and `core/` public APIs — most of TS's contract value, zero convention breach
- **Vitest 4.x + Playwright**, ESLint 10 flat config (drop the `varsIgnorePattern: '^[A-Z_]'` that hides dead imports) + eslint-plugin-boundaries + Prettier, GitHub Actions CI, npm (matches the lockfile), `engines`/`packageManager`/`.nvmrc` pinned
- **Kept verbatim:** pako, netmask, jose, jwt-decode, js-yaml(+source-map), @ltd/j-toml, ajv family, @dnd-kit, sonner, react-dropzone, exceljs (dynamic import), prismjs (shiki swap is an optional follow-up)
- **Deleted:** react-router-dom (Astro file routes replace it), dayjs, framer-motion, d3-force, @svgdotjs/svg.js, next-themes, tailwindcss-animate, uuid (→ `crypto.randomUUID`), autoprefixer, @tabler/icons-react (by end of tool ports)

**Why this wins the brief:** it is modern where users and crawlers can see it — every tool page becomes real prerendered HTML with an actual `h1`, description, OG/schema.org markup (today: empty div, no h1, on a site whose owner cares about SEO) — while keeping 100% of the React component code, so port cost scales with ~20 pages rather than 123 components. There is no app root, so the class of bug where azure-naming's provider fetches a Terraform file on every page load for every visitor becomes *unrepresentable*, not just discouraged. And per-island framework choice stays open forever — the only reading of "nothing is off limits" that holds as an ongoing property.

### Source layout

```
src/
  core/            # framework-agnostic plain JS: sharelink codec (verbatim), storage
                   # (namespaced + migration shim), api client (real timeouts, retry
                   # 5xx/network only), clipboard, downloadFile, cache-with-TTL,
                   # history-with-undo, domain validation
  primitives/      # regenerated shadcn + IconButton (aria-label required) + FormRow
  tools/<id>/      # manifest.mjs, island.jsx, components/, lib/ (pure core), store.js,
                   # __tests__/
  layouts/         # ToolLayout.astro — h1, description, badges, action slot, SEO head;
                   # consumes manifests; tools never import layout/SEO/config
  pages/           # [...tool].astro + index.astro, fully derived from the registry
workers/           # unchanged until the final phase
```

### The tool-module contract

Each tool declares one `manifest.mjs`:

```js
export default {
  id: 'ssl-checker',
  path: '/ssl-checker',
  title: 'SSL Certificate Checker',
  description: '…', shortDescription: '…',
  icon: 'shield-check', iconColor: 'green', category: 'network', badges: [...],
  seo: { title: '…', keywords: [...] },
  params: ['domain'],                       // deep-link segments → generated _redirects
  storageKeys: ['state', 'history', 'cache'],  // rt:<id>:<slot>
  legacyKeys: ['ssl-checker-history', 'ssl-checker-cache'],
  island: () => import('./island.jsx'),
  hydrate: 'load',
}
```

The registry (`import.meta.glob` over manifests) drives `getStaticPaths`, the sidebar, home cards, sitemap, `_redirects`, and the storage-clear UI. A Vitest contract test asserts every manifest's shape, unique ids, unique paths. **Tool #16 = one new folder. Nothing else is touched.**

**`category`, `shortDescription` and `icon` are required, not optional** — `DESIGN.md` makes
them load-bearing. `category` selects the tool's hue (one of six) everywhere it appears, so a
tool never picks its own colour; `shortDescription` is rendered on the card, so a tool cannot
ship as a bare icon and a name; `icon` names one of the bespoke set. The contract test enforces
all three, and that `category` is one of the six known values. Note `iconColor` is **not** in
the manifest: it was a dead prop in the old `ToolHeader` and colour now derives from category.

---

## The six frozen contracts ("keep the functionality" made precise)

1. **Deep links** — all 26 current routes preserved verbatim, including `/ssl-checker/:domain`, `/jwt/:token`, `/base64/:input`, `/whois-lookup/:query`, `/tenant-lookup/:domain`, `/microsoft-portals/:domain`, `/azure-kql/:service(/:template)`. Param routes served via `_redirects` 200-rewrites *generated from manifest `params`*, read by one shared `useDeepLinkParam` helper. Gates: a route-table snapshot test frozen from today's `App.jsx`, plus a Playwright matrix that loads every param route with realistic values (a real JWT, a real domain) and asserts the param is applied.
2. **Share URLs** — the wire format is `safeStringify → pako.deflate` (**raw zlib, NOT gzip** — confirmed by reading `sharelink.js`; "fixing" this to gzip breaks every existing link) `→ URL-safe base64`, plus the legacy uncompressed-`btoa` fallback branch (sharelink.js ~138–152), plus `safeStringify`'s object-dropping quirks — all of it is the contract. Golden fixtures are *generated by executing the old `sharelink.js` under Node* and committed; the codec ports byte-for-byte. Per-tool shape-upgrade functions with old-URL→new-state fixtures whenever a tool's internal state model changes (e.g. network-designer's Mantine `{name,index}` colors → hex).
3. **localStorage** — one-time migration shim maps all ~26 legacy keys (four naming conventions) to `rt:<toolId>:<slot>`; read-old-if-new-missing, write-new, never delete; shim stays **≥ 12 months** (the owner's own return cadence). Tested against an export of real production localStorage — saved networks are the most valuable user data in the app.
4. **SEO** — identical URLs; crawler-visible HTML strictly *improves* (real h1/content vs empty div). Gates: URL-by-URL rendered-meta diff against production before cutover; sitemap URL-set diff (lastmod derived from git history per tool dir, not build date); Search Console monitoring for 4–6 weeks after.
5. **Cloudflare Workers** — request/response schemas untouched until the final phase. Response-shape fixtures are captured from the **live** endpoints (repo-vs-deployed drift is proven — the deleted certificate worker still routes) and reused as MSW mocks so all five lookup tools are testable offline.
6. **Behavior at large** — characterization tests over the five pure cores (subnet allocator + Terraform generators, sharelink codec, markdown-table parse/format, data-converter tri-format, azure-kql template pipeline) written against the **old** code before anything moves, annotated `KEEP` vs `KNOWN-BUG` at capture time. Every deliberate divergence updates its fixture in the same PR and is logged in `BEHAVIOR_CHANGES.md`.

---

## Phases

Rules that hold throughout: main is always deployable; after Phase 2 starts, only P0 fixes touch unported code (freeze rule); every replaced duplicate is deleted in the PR that replaces it; boundaries lint (tools import only `core/`, `primitives/`, their own folder; only the registry reads manifests; no tool-to-tool imports).

### Phase 0 — Stabilize the live site (2–3 weekends, ships to prod immediately)

1. **CI first:** GitHub Actions running lint + test + build on PR (the repo has no `.github/` at all today).
2. **Characterization tests** (Vitest) over the five pure cores; golden share-URL fixtures generated from old `sharelink.js`; live worker fixtures → MSW mocks.
3. **Fix the five confirmed live bugs, each its own PR:** microsoft-portals `undefined/...` base URL (24 of 31 Azure links broken today — one-liner), azure-kql store not wrapped in `persist()` (history/favorites silently lost), markdown-table undo/redo off-by-one + literal `'\t'` CSV delimiter, sharelink's un-imported Mantine `notifications` ReferenceError, password generator on `Math.random()` → `crypto.getRandomValues` (the home-page widget already does it right).
4. **Dead-code purge (~3,500 lines), build-verified per PR:** the entire azure-kql parallel Shadcn stack (~2,980 lines, unrouted), `cron.js` TODO stubs, `_iconImports.js`/`toolsUtils.js`/`generateSitemap.js` dead chain, ui-demo, certificate-chain-analyzer remnants in `apiConfig.json` and docs.
5. **Dependency purge (verified zero imports):** dayjs, framer-motion, d3-force, @svgdotjs/svg.js, next-themes, tailwindcss-animate, uuid, autoprefixer. Fix CLAUDE.md's dependency section, which currently instructs agents that several of these are in use.

*Abandonment check: stopping here still leaves the repo strictly better — tested, CI'd, five bugs fixed, 3,500 lines lighter.*

### Phase 1 — Design the redesign (1 weekend) — **DONE**

The gap every judge flagged: no proposal actually *designs* the new look — all deliver "fresh" as a side effect of regenerating shadcn. Before any porting: pick one dark palette (today Blueprint-light vs Solarized-dark are two different design languages — decide, once); define semantic status tokens (`--color-success/-warning/-info` + foregrounds) and ban raw palette classes (`bg-green-50`) in tools via ESLint; typography scale, spacing density, tool-page rhythm (h1 + description + action slot + card structure), home-page identity; self-hosted Inter (makes the privacy claim true); focus-visible fixed to `var(--color-ring)`; `prefers-reduced-motion` wrapping all ambient animation. Output: a one-page design spec + the actual `globals.css` token layer the shell will use.

**Outcome: the first attempt was rejected and redone.** Worth recording in full, because the
failure was structural rather than a matter of taste.

*Attempt 1 — Solarized, both modes* (owner's call). Delivered `docs/DESIGN_SPEC.md` and a
rebuilt `globals.css`. Rejected on sight: *"I hate the look and colors — it all feels off and
disconnected."*

**The diagnosis: Phase 1 as originally written was scoped wrong.** It treated "pick a palette"
as *the* design decision and explicitly deferred home-page identity to Phase 6. But the site's
problem was never the palette — it was fifteen tools rendered identically in one hue, on a
layout with no hierarchy, with `category` and `shortDescription` sitting unused in
`toolsConfig.json`. Recolouring an undesigned layout yields a recoloured undesigned layout.
Two aggravating faults: Solarized is a *syntax* palette whose `base2`/`base3` were drawn as
editor background and go muddy across large UI surfaces; and `ToolHeader` accepts an
`iconColor` prop that fourteen tools pass and it never reads, so what colour variety existed
in the data was being thrown away.

*Attempt 2 — three directions pitched against the real 15 tools* (Console / Drafting /
Catalogue). Catalogue chosen, then **spoiled by rebuilding it rather than extending it** — the
ask was "add icons", and what came back changed palette, ground and typography too. Corrected
by keeping Catalogue's substance (six categories, real descriptions, quiet ground) and changing
only what was actually flagged: serif → sans, index rows → panels, icons integrated into cards.

**Final: [`DESIGN.md`](../../DESIGN.md)** — dark-first, panelled; Linear-grade surface,
Grafana-grade density. Validated with the official `@google/design.md lint`: **0 errors**.

**Lesson carried into Phase 2: composition is not a colour problem.** Hierarchy, density and
the category system get decided in the phase that builds `ToolLayout.astro` — not in a token
pass, and not deferred to the end.

### Phase 2 — Astro shell + legacy bridge → production (2–3 weekends)

**Opening move — reconcile the token layer with `DESIGN.md`.** Phase 1 left a known
inconsistency: `src/styles/globals.css` and `src/styles/tokens.contrast.test.js` still carry
the abandoned Solarized palette, and 63 of the 127 passing tests assert it. Deliberately not
fixed at the time, because Phase 2 rebuilds the shell anyway and doing it twice is waste.
Generate the `@theme` block (`pnpm dlx @google/design.md export DESIGN.md --format
css-tailwind`) rather than retyping it, and repoint the contrast test at the new token names —
keeping the test's *structure*, which is palette-independent and is what caught three real
contrast failures in the approved mockup.

**Then the composition work Phase 1 should have carried** (see the Phase 1 note above): the
tool-card grid, category grouping and filter chips, the stat strip, and the panel system —
all of it derived from `category` + `shortDescription` in the manifest. This is the phase where
the redesign becomes visible, so `ToolLayout.astro` is a design deliverable, not just plumbing.

Scaffold Astro 7 (React integration, Tailwind 4.3, regenerated primitives, theme via inline data-attr script — works before hydration, no provider). Build `ToolLayout.astro`, the registry, `[...tool].astro`, generated `_redirects`, `@astrojs/sitemap`, and `core/` (storage + migration shim, clipboard, download, cache, api client, history-with-undo with debounced persistence built in, sharelink verbatim).

**The bridge:** all 15 tools get thin bridge manifests whose islands lazy-load the *existing old components* nearly unchanged (old tree stays in the Tailwind content globs; token names stay shadcn-compatible, so old components render under the new theme — visual diffs are expected, it *is* a redesign; functional behavior is unchanged and smoke-tested).

**Gates before flipping production:** route-snapshot test green, Playwright deep-link matrix green on a Pages preview (this proves `_redirects` param handling early — the plan's riskiest platform assumption), share-URL fixtures decode, rendered-meta diff acceptable, exceljs dynamic-import smoke test (its `global: 'globalThis'` hack must be re-checked under the new toolchain).

*From here the redesigned shell — new nav, real h1s, prerendered HTML, new tokens — is live, and every subsequent weekend ships an increment.*

### Phase 3 — Simple tools (6) (≈3 weekends)

`base64` first as the pilot (deep link + share + clipboard — exercises every seam). **Its first task is extracting `lib/base64.js` and writing its suite — see [Deferred test coverage](#deferred-test-coverage--the-two-missing-suites) §B; the codec has no Phase 0 cover, and the `escape`/`unescape` UTF-8 path must be pinned before it is modernised.** Then password-generator, cron, jwt, buzzword-ipsum, markdown-table (adopts the shared history utility — undo fixed by construction). Per-tool PR checklist: move into `src/tools/<id>/`, real manifest replaces bridge manifest, delete the tool's SEO/header ritual + hand-rolled clipboard/download/storage code *in the same PR*, migrate storage keys, drop the Shadcn suffix, **draw the tool's bespoke icon and convert its raw palette classes to semantic tokens (flip the ESLint rule to `error` for that folder)**, dark/light manual pass, tests green.

### Phase 4 — The lookup family (5) on one hook (≈3–4 weekends)

Build `useLookupTool({toolId, fetcher, cacheTTL, maxHistory, urlParam})` — loading/error, TTL cache with eviction, history, deep-link-on-mount, toasts — then port dns-lookup, whois, ssl-checker, tenant-lookup, microsoft-portals. This deletes the six hand-rolled cache/history subsystems (structurally the same tool, written six times). Deliberate behavior changes, logged: ssl-checker's fabricated-certificate fallback is replaced with an honest "analysis unavailable — HTTPS connectivity verified" state; dns-lookup's OpenDNS option either becomes real OpenDNS DoH or is removed (today it silently queries Google).

### Phase 5 — Heavy tools (4) (≈4–5 weekends)

- **data-converter:** debounce validate-on-type (today: re-parses up to 3× and rewrites up to 5 MB of localStorage per keystroke), decouple history from auto-convert, move the ~450 lines of suggestion string tables to data files.
- **azure-naming:** provider moves inside the island (the root-mount bug dies structurally); rules engine + CAF data untouched under Phase 0 tests.
- **azure-kql:** port the *live* zustand implementation only (beware the naming trap: `AzureKQLTool.jsx` is real, the Shadcn-suffixed file was the dead one); make custom templates round-trip (today the Templates tab is write-only); fix the FILTER_PRIORITY case-mismatch that leaves filter ordering inert.
- **network-designer last** (highest risk, most user data, 2 weekends alone): **first task is extracting `lib/allocator.js` and writing its suite — see [Deferred test coverage](#deferred-test-coverage--the-two-missing-suites) §A. There is no Phase 0 cover for this code; nothing else in this tool should move until that suite is green,** including the differential test proving the two duplicate allocator copies agree. Then: split the 1,088-line monolith, fix the aligned-block CIDR-size bug (compute per-gap largest *aligned* block, not `floor(log2(gap))`), kill the multi-million-entry candidate arrays, stable subnet ids, hex colors (with the share-URL shape-upgrade function for old `{name,index}` payloads), @dnd-kit unchanged inside the island.

### Phase 6 — Finish (≈2 weekends)

Home page (static cards from registry + the password widget as a tiny island), storage-clear page driven by declared `storageKeys`, delete the old `src/` tree and @tabler (**by this point every tool has a bespoke icon, so @tabler has no remaining callers**), retire `docs/DESIGN_SPEC.md` once nothing references it, regenerate ARCHITECTURE/DEVELOPMENT/CLAUDE.md from the new code (tool inventories *generated* from the registry — ends the 13-vs-14-vs-15 drift; the current docs are half-Mantine and produce uncompilable code if followed), rewrite the workers README from source (the current one documents KV caching, rate limiting, and API keys that don't exist). Workers hygiene: shared CORS module, stop logging secrets/stack traces, wrangler-action deploy CI (diff live behavior per endpoint first — deployed drift is proven), decommission or re-source `certificate.russ.tools`. Search Console monitoring begins. Optional follow-ups, each its own PR, only if appetite remains: prismjs → shiki (port the custom KQL grammar), html2canvas → html-to-image, worker consolidation into one router, per-primitive Base UI swaps.

**Total: ~17–21 weekends, with production improving from weekend one and a visible redesign live from roughly weekend six.**

---

## Top risks

| Risk | Mitigation |
|---|---|
| Astro 7.0 is weeks old | Pin patch; Astro 6 fallback supports the identical architecture |
| `_redirects` param-route edge cases | Proven on a real Pages preview in Phase 2 before anything depends on it; fallback: `@astrojs/cloudflare` adapter with `prerender=false` for those routes only |
| Share-codec drift (the least forgiving contract) | Node-generated golden fixtures from old code, byte-for-byte port, legacy-btoa branch + `safeStringify` quirks pinned as fixtures |
| localStorage data loss (saved networks) | Never-delete migration, ≥12-month shim, tested on real production export |
| Old components under new tokens during the bridge | Same shadcn variable names; per-tool smoke + dark/light pass; visual diffs accepted as part of the redesign |
| **Design churn** — the direction was already rejected once | `DESIGN.md` is now a written, linted contract rather than taste held in someone's head. Anything new gets mocked against the **real 15 tools** and approved *before* it is built. Corollary learned the hard way: when feedback asks for one change, make that change — do not take it as licence to redesign. |
| **Token layer contradicts `DESIGN.md`** (globals.css + 63 tests still Solarized) | Known and recorded, not hidden — flagged in CLAUDE.md and in `DESIGN_SPEC.md`'s superseded banner. Fixed as Phase 2's opening move, by *generating* the `@theme` block from `DESIGN.md` rather than retyping it. |
| Solo-maintainer stall | Every phase ends shippable; a stall after Phase 2 still leaves a redesigned, working, live site |
| MPA remounts (SPA→MPA is observable) | zustand-persist covers cross-page state (matches current localStorage behavior); view-transitions deliberately out of scope |
| Characterization tests freeze bugs as spec | `KEEP` / `KNOWN-BUG` annotations + `BEHAVIOR_CHANGES.md` |

---

## Start here

**Phases 0 and 1 are done. Phase 2's shell, bridge and design-system work are done** —
every tool page mounts its real React component through `src/bridge/ToolIsland.jsx`, and
`src/components/ui/` is now one implementation of each component written against
`DESIGN.md`, so all fifteen tools share their card, button, input, select, tabs, dialog,
sheet, toaster, help affordance and icon set. Raw palette classes and off-scale typography
in tools are both at zero, enforced by ESLint.

**Read [Session 5](#2026-07-19--session-5-the-bridge-and-the-consistency-sweep) before
touching styling.** It records six faults, five of which were silent — three of them the
same underlying cause: DESIGN.md's token names collide with Tailwind's own scales, and
Tailwind resolves that quietly in its own favour. All three are fixed in
`scripts/generate-tokens.mjs` / `src/lib/utils.js` and pinned by tests. The rule that came
out of it: **`pnpm lint` proves a class was written; only the rendered DOM proves it was
applied.** Verify computed styles in a browser, not the source.

What remains in Phase 2:

1. **`core/`** — storage + the non-destructive migration shim (`rt:<id>:<slot>`,
   read-old/write-new, never delete — frozen contract #3), sharelink ported **verbatim**
   (frozen contract #2), clipboard, download, cache-with-TTL, api client.
2. ~~**The two-column split.**~~ **Withdrawn — do not restart this.** Built, applied to
   ten tools, rejected as unbalanced and fully reverted in Session 6. `DESIGN.md`'s
   Layout section now carries the reasoning and the shell no longer has a `controls`
   slot. Page consistency comes from the shared header, panel, type, spacing and
   controls, all of which are already done.
3. **Theme toggle** in the shell (the pre-paint script exists; there is no control).
4. **`/delete`** storage-clear page, driven by declared `storageKeys`.
5. **The gates:** a real Pages preview deploy, the Playwright deep-link matrix against it,
   a rendered-meta diff against production, a sitemap URL-set diff, and the exceljs
   dynamic-import smoke test.
6. Carried from Phase 0: capture live worker response fixtures (ssl/whois/tenant) → MSW mocks.

<details>
<summary>Original Phase 0 starting steps (complete)</summary>

1. Phase 0.1: create `.github/workflows/ci.yml` (lint + build).
2. Phase 0.3 first PR: the microsoft-portals one-line base-URL fix — 24 broken links, live today.
3. Phase 0.2: Vitest + the sharelink round-trip suite with Node-generated golden fixtures (unblocks everything else).

</details>

---

## Phase 0 task board

Legend: `[x]` done · `[~]` in progress · `[ ]` not started.

- [x] Toolchain: adopt **pnpm** (machine blocks npm), pin `packageManager`/`engines`, make `build` script pnpm-native, add `pnpm-workspace.yaml` (`onlyBuiltDependencies: [esbuild]`)
- [x] CI: `.github/workflows/ci.yml` — install + test + build (blocking), lint (informational until Phase 1)
- [x] Vitest set up (`vitest.config.js`, `test`/`test:watch` scripts)
- [x] Characterization suite: **sharelink codec** — round-trips, legacy fallback, 4 v1 golden fixtures (11 tests, green)
- [x] Bug fix: **Microsoft Portals** `undefined/…` base URL → 24 Azure links restored (`PortalLinkGenerator.jsx`)
- [x] Bug fix: **sharelink** un-imported `notifications` ReferenceError removed (2 sites)
- [x] Rewrite **CLAUDE.md** to reality + plan-awareness (removes the dead-dep/14-tool/next-themes lies)
- [x] Bug fix: **azure-kql** wrap `useKQLStore` in `persist()` (history/favourites lost on refresh)
- [x] Bug fix: **markdown-table** undo/redo off-by-one + literal `'\t'` CSV delimiter
- [x] Bug fix: **Password Generator** → `crypto.getRandomValues` (+ unbiased Fisher–Yates shuffle)
- [x] Dead-code purge — 23 files / ~3,300 LOC, verified by transitive reachability (now zero unreachable files)
- [x] Dependency purge — 9 packages removed; `uuid` → `crypto.randomUUID`
- [x] Characterization tests — **64 tests / 7 files**: sharelink codec, markdown-table `csvParser` + `tableFormatter`, Terraform export (AWS/Azure/VCD), data-converter tri-format validators, Azure CAF naming rules, Microsoft Portals link generator
- [x] Bug fix (found while testing): **AWS Terraform export** emitted `cidr_block = "24"` (bare prefix length) — invalid Terraform
- [ ] **Two test sets still missing — see [Deferred test coverage](#deferred-test-coverage--the-two-missing-suites)**: the **subnet allocator** and **base64 codec**. Both are blocked on extraction, not on effort, and both are the *first* task of their respective ports.

**Carried into Phase 1 (small housekeeping, none blocking):**

- [x] Purge certificate-chain-analyzer remnants from `src/utils/api/apiConfig.json` (`certificate`, `hackertarget_ssl`) — neither key was referenced by any code
- [x] Investigate the 1 remaining ESLint parse-error file — **it was never a parse error**: an unused `eslint-disable` directive in `Base64ToolShadcn.jsx`, misreported because the old config had no `reportUnusedDisableDirectives` setting
- [x] Add `BEHAVIOR_CHANGES.md` ledger → [`docs/BEHAVIOR_CHANGES.md`](../BEHAVIOR_CHANGES.md)
- [x] Flip CI lint to blocking once the Phase 1 ESLint overhaul clears the 83 remaining errors
- [ ] Capture live worker response fixtures (ssl/whois/tenant) → MSW mocks — **still open, carried into Phase 2**; it is a prerequisite for testing the five lookup tools offline, not for the shell itself

---

## Phase 1 task board

**Design system — the durable output:**

- [x] **[`DESIGN.md`](../../DESIGN.md)** authored to the Stitch spec, `@google/design.md lint` clean (0 errors)
- [x] Direction settled: dark-first, panelled, six category hues, Inter + JetBrains Mono, no serif
- [x] Bespoke per-tool icon set specified (24px grid, 1.6px stroke, `currentColor`) — replaces the 15 `@tabler` wrappers
- [x] Every colour pair measured before being written down — **caught three real faults** (white-on-accent buttons at 1.67–2.72:1 in dark; light teal at 3.74:1; input border indistinguishable from a decorative hairline)
- [x] `docs/DESIGN_SPEC.md` marked **superseded**; CLAUDE.md records the inconsistency rather than hiding it

**Toolchain and a11y — unaffected by the palette reversal:**

- [x] ESLint: raw-palette ban (warn in tools, error in `ui/` + `layout/`)
- [x] ESLint: add `eslint-plugin-react`, drop `varsIgnorePattern`, clear **all** errors (0 remaining)
- [x] CI lint blocking
- [x] Self-host Inter (`@fontsource-variable/inter`); drop the Google Fonts `@import`
- [x] Fix `:focus-visible` (pointed at `hsl(var(--primary))`, a token that has never existed)
- [x] `prefers-reduced-motion` over all ambient animation
- [x] Merge the duplicate `global.css` into `globals.css`
- [x] Three latent bugs fixed: `useTLDs()` inside `try/catch` (×2), hooks called from a JSX IIFE

**Superseded by the reversal — done as Phase 2's opening move (session 4):**

- [x] `src/styles/globals.css` — regenerated from `DESIGN.md` via the CLI export (`pnpm generate:tokens` → `src/styles/tokens.generated.css`)
- [x] `tokens.contrast.test.js` — structure kept, repointed and extended; a new test asserts the generated file still matches `DESIGN.md`
- [x] Semantic status tokens — the names survive; the values are now derived from `DESIGN.md`

**Still deferred, deliberately:**

- [ ] Converting the 505 raw palette occurrences across 31 tool files — each tool converts during its own port, when it can be checked visually
- [ ] Spacing-density enforcement — `DESIGN.md` sets the 4px scale; snapping every component to it happens per port

---

## Phase 2 task board

- [x] **Opening move — token layer reconciled with `DESIGN.md`**, generated rather than retyped; two more contrast faults found and corrected in `DESIGN.md`
- [x] Self-host JetBrains Mono (DESIGN.md's data-only mono family)
- [x] Scaffold Astro 7.1.1 + `@astrojs/react` 6 + `@astrojs/sitemap` + Tailwind 4.3 alongside the Vite SPA, into `dist-astro/`
- [x] Bespoke icon set — 15 icons, 24px grid, 1.6px stroke, `currentColor` (`src/shell/icons.mjs`)
- [x] Manifest registry + plain-Node twin + contract test (which caught an invented deep-link route)
- [x] `ToolLayout.astro`, `BaseLayout.astro`, `[tool].astro`, `index.astro`, `404.astro`
- [x] Generated `_redirects` from manifest `params`
- [x] **Prove `_redirects` param handling** — all 8 rewrites correct against Cloudflare's runtime; the `@astrojs/cloudflare` fallback is not needed
- [x] The bridge — each manifest's `island` lazy-loads its existing component
- [x] Shared component layer rebuilt against `DESIGN.md` (`src/components/ui/`) — one card,
      button, input, select, tabs, dialog, sheet, tooltip, table, alert, badge; one toaster;
      one help affordance; one tool-icon source shared with the shell
- [x] Every tool has docs-backed help — its manifest lazily imports the canonical per-tool
      README, and the shared sheet renders the marked user-guide section
- [x] Page furniture owned by the shell — `ToolHeader`/`SEOHead` stand down under it; pills,
      hero, stat strip and footer pitch removed
- [x] Raw Tailwind palette classes in tools: 205 → 0
- [x] Off-scale typography in tools → the `DESIGN.md` ten-step scale: 497 → 0, ESLint rule added
- [x] Shared `--cat` rule settled: **the accent acts, the category labels** — buttons,
      toggles, sliders and focus rings are `primary`; `--cat` keeps the icon tile, badges,
      borders, small type and the hover glow
- [x] `data-lg` type step added for the one artefact a tool exists to produce
- [x] Three silent token/merge collisions fixed and pinned by tests (`--spacing-*` vs
      Tailwind's container scale, `font-<scale>` vs the family namespace, `cn()` filing
      type steps as colours)
- [x] `core/` — storage + migration shim, sharelink verbatim, clipboard, download, cache, api client
- [x] Theme toggle in the new shell (three states, no island — the stored key already had three)
- [x] ~~Two-column control/result split~~ — **withdrawn, not deferred.** Built, applied to
      ten tools, rejected and fully reverted in Session 6; `DESIGN.md` and `ToolLayout`
      no longer carry the rule or the slot. A tool page is one full-width column and the
      tool composes its own body
- [x] Remaining bespoke per-tool chrome — 12 copies of `rounded-xl shadow-sm
      ring-1 ring-border/60` removed across three tools, portals' second ornament
      bar removed, data-converter's `ControlPanel` stops restating the page title
- [x] Last `@tabler` import in a tool file — markdown-table's 13 generic glyphs to
      lucide, `IconBrandTerraform` drawn locally as `TerraformMark.jsx`. @tabler now
      survives only in the two SPA-only layout files Phase 6 deletes
- [x] `/delete` storage-clear page driven by declared `storageKeys`
- [x] Real Pages preview deploy + Playwright deep-link matrix — **done, session 8.**
      `russ-tools-preview.pages.dev` (throwaway direct-upload project), 19/19
      against it; the session-4 caveat is closed
- [x] Rendered-meta diff against production (**found a real canonical fault**);
      sitemap URL-set diff, now pinned as `sitemap.test.js`
- [x] exceljs dynamic-import smoke test under the new toolchain — **found a real
      bug**: `.xlsx` import threw under the Astro build
- [x] Display vs SEO titles — display titles kept; SEO titles brought into line with them, pinned by tests

---

## Deferred test coverage — the two missing suites

Phase 0 characterized five pure cores (64 tests). **Two of the six named in frozen contract #6
are still uncovered**, and both for the same structural reason: the logic is not a module, it
is inline inside a large component, so there is nothing importable to test. Writing the tests
therefore *is* the extraction — which is why each is scheduled as the **first task of its own
port**, before any behaviour moves.

This matters more than the count suggests: these are the two cores whose failure modes are
silent. A broken allocator produces a plausible-looking but overlapping network plan; a broken
codec produces a string that looks like base64 and isn't.

### A. Subnet allocator (network-designer) — owed by Phase 5

**Where it lives now:** `src/components/tools/network-designer/NetworkDesignerShadcn.jsx`
(1,089 lines). The algorithm exists **twice**, and the two copies are not identical:

| Concern | Location | Notes |
|---|---|---|
| Primary allocator | `handleAddSubnet` (~L513) | first-fit, aligned; overlap-checks against sorted used ranges |
| Duplicate allocator | `handleReorderSubnets` (~L651, loop ~L680–715) | re-places *every* subnet after a drag reorder; has its own `safetyCounter`/`maxIterations` guard the primary lacks |
| Size picker | `SubnetForm.cidrOptions` (~L241) | decides which `/n` options the user is offered |

**Extract to** `src/tools/network-designer/lib/allocator.js` — pure, `netmask`-only, no React:

```js
export function allocateSubnet(parent, existingSubnets, prefixLength) // -> baseIp | null
export function availablePrefixLengths(parent, existingSubnets)       // -> number[]
export function reallocateAll(parent, orderedSubnets)                 // -> subnets[]
```

**Tests the suite must contain:**

1. **First-fit alignment** — into an empty `10.0.0.0/24`, a `/26` lands at `10.0.0.0`; the next `/26` at `10.0.0.64`; the next at `.128`.
2. **Gap reuse** — remove the middle subnet, and the next allocation of that size fills the hole rather than appending at the end.
3. **Alignment is enforced, not just size** — a `/25` must never be placed at `10.0.0.64`; only `.0` or `.128` are legal starts.
4. **Exhaustion** — returns `null` (today this surfaces only as a toast, so the contract is currently untested).
5. **Differential test between the two copies** — `reallocateAll(parent, [a,b,c])` must produce exactly the same placements as adding `a`, then `b`, then `c` sequentially. *This test is the whole point of the extraction:* it is the only thing that proves the duplicate implementations agree, and it will very likely fail first time.
6. **KNOWN-BUG to pin, then fix:** `cidrOptions` computes `32 - Math.floor(Math.log2(largestGapSize))` — it sizes options against the largest gap's **length while ignoring its alignment**. A 128-address gap starting at `.64` cannot hold a `/25`, but `/25` is still offered; selecting it then fails with "No available space for this subnet size." Capture the current (wrong) option list, then fix by computing, per gap, the largest *aligned* block that fits.
7. **Off-by-one in gap measurement:** middle gaps use `next.start - prev.end - 1`, but the trailing gap uses `parentEnd - lastEnd` (no `- 1`). Pin both, then reconcile.
8. **Performance guard:** both copies materialise every candidate address into an array before scanning (`for (addr = parentStart; …; addr += subnetSize) candidates.push(addr)`). For a `/8` parent with a `/30` subnet that is ~4M entries. Add a large-parent case that would be intolerably slow pre-fix, so the early-exit rewrite is verified rather than assumed.

### B. Base64 codec — owed by Phase 3

**Where it lives now:** `src/components/tools/base64/Base64ToolShadcn.jsx` (796 lines):

| Concern | Location |
|---|---|
| `encodeBase64(text, type)` | ~L219 — `standard` / URL-safe / `mime` |
| `decodeBase64(text, type)` | ~L248 |
| `isValidBase64` | ~L106 — separate standard and URL-safe regexes |
| Image signature detection | `FILE_TYPES` ~L40, `createImagePreviewUrl` ~L170 |
| Double-encoding detection | ~L416 |

**Extract to** `src/tools/base64/lib/base64.js` (pure; no DOM beyond `btoa`/`atob`).

**Tests the suite must contain:**

1. **Round-trip per mode** — `standard`, URL-safe and `mime`, for ASCII *and* multi-byte unicode (`café — ☕`).
2. **Pin the UTF-8 mechanism.** Encoding goes through `btoa(unescape(encodeURIComponent(text)))`. `escape`/`unescape` are deprecated and a future rewrite will reach for `TextEncoder` — which is **not** byte-identical for lone surrogates and other edge inputs. Pin the current output for a surrogate case *before* touching it, or the "cleanup" silently changes encoded output.
3. **URL-safe alphabet** — output contains no `+`, `/` or `=`, and decodes back to the original.
4. **MIME line breaks** — 76-character wrapping is present, and the decoder tolerates embedded whitespace/newlines.
5. **Validation** — accepts both standard and URL-safe input, rejects wrong-length and invalid-character strings.
6. **Image signature detection** — `/9j/` → JPEG, `iVBORw0KGgo` → PNG, and a non-image string is not misidentified.
7. **Deep-link contract** — `/base64/:input` decodes on mount. This is a frozen contract (#1) and currently has no test at any level.

### Why these were not simply done in Phase 0

Extracting either module is a real refactor of a large component with no test cover — exactly
the change the plan says must happen *inside* a port PR, with the tool's own smoke tests
around it, not as a drive-by during a stabilisation phase. Doing it early would have meant
refactoring the riskiest file in the repo (`NetworkDesignerShadcn.jsx`) with nothing to catch
a mistake. Listing them as blocked is the honest state, not a deferral of effort.

---

## Session Log

### 2026-07-19 — Session 1 (setup, toolchain, first fixes)

**Model:** Opus 4.8. **Branch:** `redesign/phase-0` (off `main`).

**Decisions**
- **Package manager: pnpm** (was an open question in the plan). This machine hard-blocks
  `npm` (aliased to an error) and ships pnpm 11 + Node 26; `package-lock.json` is gitignored
  (never tracked), so the "matches the npm lockfile" argument was moot. Committed
  `pnpm-lock.yaml`. This **supersedes** the plan body's "npm (matches the lockfile)" note.
- esbuild is the one dependency allowed to run its install script
  (`pnpm-workspace.yaml` → `onlyBuiltDependencies`; a local guardrail hook also records the
  approval under `allowBuilds`). Without it, `pnpm`'s pre-command dep check fails.

**Done**
- `package.json`: added `packageManager: pnpm@11.14.0`, `engines.node >=20`; changed `build`
  from `npm run generate:sitemap && …` to `pnpm generate:sitemap && …`; added `test` /
  `test:watch` scripts.
- `pnpm-workspace.yaml` created; `pnpm-lock.yaml` generated.
- Rewrote `CLAUDE.md` — accurate current-state (15 tools not 14, custom theme provider not
  next-themes, hand-maintained routes, dead utils flagged), frozen-contract list, pnpm
  commands, "do not re-adopt" dead-dep list, known-bugs list, and a pointer to this plan.
- `.github/workflows/ci.yml` — pnpm + Node 22; `pnpm install --frozen-lockfile`, `test`,
  `build` blocking; `lint` `continue-on-error` (96 pre-existing errors, cleared in Phase 1).
- Vitest 4.1.10 + `vitest.config.js` (node env). `src/utils/sharelink.test.js`: 11 tests
  green — round-trips (simple/nested/unicode), legacy uncompressed-base64 fallback, malformed
  input returns null, and 4 committed v1 golden encoded strings that must keep decoding.
  Confirmed the codec is **raw zlib deflate, not gzip** (frozen contract #2).
- **Bug fix — Microsoft Portals:** `PortalLinkGenerator.jsx` used `getApiEndpoint('external').azure_portal`,
  which is `undefined` (the helper returns a `{url,…}` wrapper). Changed to
  `getApiEndpoint('external', 'azure_portal').url`. Verified: 24/31 Azure portals were
  producing `undefined/…`; now 0. (Note for Phase 4: the no-tenant `.path` branch yields a
  cosmetic `//` double-slash — pre-existing, Azure tolerates it; clean up during the port.)
- **Bug fix — sharelink:** removed two `notifications.show(...)` calls (un-imported Mantine
  leftover) that threw `ReferenceError` on error paths; the existing `console.error` +
  `return null` is the intended behavior.

**State at session end**
- `pnpm test` → 11 passing. `pnpm build` → green (~4.7s). `pnpm lint` → 96 errors
  (baseline: 74 no-unused-vars, 15 exhaustive-deps, 15 react-refresh, 8 case-declarations,
  8 no-empty, 5 rules-of-hooks, 1 no-undef remaining, 1 parse error) — all Phase-0/1 cleanup.
- Nothing committed yet (awaiting owner review). Working tree on `redesign/phase-0`.

**Next session**
- Commit this foundation, then continue Phase 0 bug fixes: azure-kql `persist`, markdown-table
  undo/`\t`, password-generator crypto. Add characterization tests alongside each core before
  touching it. Investigate the 1 ESLint parse-error file. Then begin the dead-code purge.

### 2026-07-19 — Session 1 (continued): remaining bug fixes + the purges

**Model:** Opus 4.8. Committed as 8 commits on `redesign/phase-0`.

**Bug fixes (each its own commit)**
- **azure-kql `persist`:** the store imported `persist` but was never wrapped in it, so
  `queryHistory` / `favorites` / `customTemplates` died on every reload. Wrapped and
  `partialize`d to those three durable slices (selection + generated query stay transient),
  keyed `rt:azure-kql:store` — already in the redesign's target namespace, so it needs no
  later migration.
- **password-generator:** replaced all six `Math.random()` draws with `secureRandomInt`
  (rejection sampling over `Uint32Array` to avoid modulo bias) and swapped the
  `sort(() => Math.random() - 0.5)` shuffle — which is neither secure nor unbiased — for
  Fisher–Yates.
- **markdown-table undo/redo:** root cause was that history recorded the state *before* each
  change and started empty, so `history[historyIndex]` was never the state on screen: `undo`
  jumped two steps back and the newest state was never stored at all. Fixed by seeding history
  with the initial state and recording the *resulting* state after each change — which makes
  the existing `undo`/`redo` symmetrical without touching them — plus a correct overflow cap.
- **markdown-table tab export:** `<SelectItem value="\t">` — JSX attribute literals don't
  process escapes, so "Tab" exported a literal backslash-t. Now `value={'\t'}`.

**Purges (verified, not assumed)**
- Wrote a transitive-reachability analyser (scratchpad) rather than trusting grep. First run
  reported 126 dead files — obviously wrong (it flagged live files), because the regex missed
  `lazy(() => import(...))`, so every lazily-routed tool cascaded. After fixing: **22 files /
  3,241 LOC genuinely unreachable**, matching the audit's ~3,500 estimate. Deleted those plus
  `demo.jsx` and its `/ui-demo` route (23 files). Post-purge the analyser reports **zero**
  unreachable files. Confirmed no `import.meta.glob` exists, so static analysis is complete.
- Removed 9 unused dependencies. **Gotcha:** removing `@svgdotjs/svg.js` broke the build —
  `vite.config.js` `manualChunks` still listed it as a chunk entry, which becomes a hard
  "Could not resolve entry module" error once the package is gone. Removed that entry.

**State at session end**
- `pnpm test` → 27 passing (2 files). `pnpm build` → green (~4.6s). `pnpm lint` → 94 errors.
- 8 commits on `redesign/phase-0`, working tree clean. Not pushed; no PR opened yet.
- Untracked `.gitattributes` is auto-generated by the local graphify hook (merge driver for
  the gitignored `graphify-out/`) — intentionally left untracked.

**Next session**
1. Finish the Phase 0 characterization tests — highest value first: **subnet allocator**
   (network-designer is the riskiest port and carries the most user data), then
   `tableFormatter`, data-converter tri-format, azure-naming rules, base64.
2. Purge the certificate-chain-analyzer remnants from `apiConfig.json` + docs.
3. Chase the single ESLint parse-error file, then decide whether to start Phase 1
   (toolchain to Vite 8 / ESLint 10 + flip CI lint to blocking) or go straight to the
   Phase 1 design pass.

### 2026-07-19 — Session 1 (continued): characterization suite + a third bug

Branch pushed to `origin/redesign/phase-0` (12 commits). Suite now **64 tests / 7 files**.

**Method:** rather than guessing expected values, I probed each real module and wrote the
observed output into assertions — characterization, not aspiration. The throwaway probe was
deleted afterwards.

**Covered:** sharelink codec · markdown-table `csvParser` + `tableFormatter` · Terraform
export (AWS/Azure/VCD) · data-converter tri-format validators · Azure CAF naming rules ·
Microsoft Portals link generator.

**Third live bug found (and fixed) while writing them — AWS Terraform export.** Subnets are
stored as `{ base: '10.0.1.0', cidr: 24 }` where `cidr` is the prefix *length*.
`generateAzureTerraform` resolved that correctly via a 4-branch chain, but
`generateAwsTerraform` interpolated `subnet.cidr` directly, so **every AWS subnet exported as
`cidr_block = "24"`** — invalid Terraform that would fail `terraform plan`. The two generators
silently disagreed on the subnet contract. Fixed by extracting Azure's chain into a shared
exported `resolveSubnetCidr()` used by both; Azure output is unchanged for real inputs.

**Two behaviours pinned deliberately (they will bite the port):**
- The JSON parser (`json-parse-even-better-errors`) attaches `Symbol(newline)` /
  `Symbol(indent)` metadata to parsed objects, so `toEqual` against a plain object fails.
- **`@ltd/j-toml` returns TOML integers as `BigInt`**, and `JSON.stringify` throws on BigInt.
  Any TOML→JSON conversion path in the redesign must coerce these.

**Not testable without extraction** (honest gap, deferred to their ports): the **subnet
allocator** is inline in `NetworkDesignerShadcn.jsx` (and duplicated twice), and **base64**
round-trip logic is inline in `Base64ToolShadcn.jsx`. Testing either means doing the
extraction that Phase 3/5 already schedules, so they are listed as blocked rather than done.
Both are now specified in full — locations, extraction signatures, and the exact cases each
suite must contain — under **[Deferred test coverage](#deferred-test-coverage--the-two-missing-suites)**,
and are wired in as the *first task* of Phases 3 and 5 respectively. Writing that section also
caught a stale claim in the plan body: Phase 5 previously said the allocator would be extracted
"under the Phase 0 characterization tests", which was never true — no such tests exist.

**State:** `pnpm test` → 64 passing · `pnpm build` → green (~4.7s) · `pnpm lint` → 83 errors
(down from 98 at the session start, mostly via the dead-code purge).

**Resolved:** the `git remote` pointed at the old `subnet-fit` URL; Russ has repointed it at
`git@github.com:russmckendrick/russ-tools.git`. Branch `redesign/phase-0` is pushed. No PR
opened — deliberate, this stays a branch for now.

### 2026-07-19 — Session 2: Phase 1 (design pass + ESLint to zero)

**Model:** Opus 4.8. **Branch:** `redesign/phase-0`. Phase 1 complete.

**Decision — Solarized in both modes** (owner's call). The alternatives offered were
Blueprint-both-ways and neutral-slate. This retires the Blueprint light theme; the light
mode is now Solarized-light (`base2` page, `base3` cards). Ambient home-page motion is
kept as-is but disabled under `prefers-reduced-motion` (also the owner's call).

**The finding that shaped the token layer.** Raw Solarized accents are **not usable as
text** on the surfaces this app puts them on — measured on the light card: green 2.97:1,
cyan 2.93:1, yellow 2.98:1, blue 3.41:1. Dark fails in the mirror image (red, orange,
violet, magenta all 2.8–3.0:1 on `base02`). So semantic tokens are *derived*: each accent
is pulled toward `base03` (light) or `base2` (dark) until it clears 4.5:1 on the page, on
a card, **and on its own subtle tint**. The untouched ramp stays exposed as
`--color-solar-*` for decoration, where 1.4.11 does not apply.

Consequence worth remembering: **`--color-ring` cannot be one value.** No blue clears 3:1
against both a light card and a dark card — the darkened one is 2.36:1 on dark cards, the
lightened one 2.72:1 on light cards. Light and dark ring values are permanently distinct.

**Three latent bugs found and fixed while doing this:**

1. **`:focus-visible` has never worked.** The rule was `outline: 2px solid hsl(var(--primary))`,
   but this codebase has no `--primary` (tokens are `--color-*`) and its values are hex/oklch,
   not HSL triplets. The declaration was invalid, so every focus ring fell back to the UA
   default. Now `var(--color-ring)`.
2. **`useTLDs()` was called inside a `try/catch`** in both dns-lookup and whois. The hook
   handles its own load failures and cannot throw synchronously, so the catch could never
   help — but had it ever fired, it would have changed the hook count between renders and
   crashed React. Removed.
3. **NewHomeView called `useRef`/`useState`/`useEffect` from inside an IIFE embedded in JSX.**
   It worked only because the IIFE happened to run unconditionally on every render. Extracted
   to a real `ToolIconGrid` component.

**The `varsIgnorePattern` story (the plan had this wrong).** The plan said to drop
`varsIgnorePattern: '^[A-Z_]'` because it "hides dead imports". It does — but that was not
why it was there. Without `eslint-plugin-react`'s `jsx-uses-vars`, ESLint cannot tell that
JSX *uses* an imported component, so every PascalCase import looks unused. Dropping the
pattern alone produced **1,273** false positives. Adding the plugin first gave the true
number: **137 errors**, of which ~54 were genuinely dead PascalCase imports the pattern had
been masking. All 137 are now fixed; `pnpm lint` is at **0 errors** and CI lint is blocking.

Similarly, the "1 remaining ESLint parse-error file" from Session 1 was **not a parse error** —
it was an unused `eslint-disable` directive in `Base64ToolShadcn.jsx`, misreported because the
old config never set `reportUnusedDisableDirectives`.

**Also done**
- Merged `global.css` into `globals.css`. Two near-identically-named stylesheets, one of which
  silently loaded first, was a standing footgun.
- Self-hosted Inter via `@fontsource-variable/inter`; dropped the Google Fonts `@import`. The
  site's "nothing leaves the browser" claim is now true on first paint. Verified: zero
  `googleapis` references remain in `dist/`.
- Added a `prefers-color-scheme` fallback on `:root:not(.light)` so first paint matches the OS
  before the theme provider mounts. `tokens.contrast.test.js` asserts it stays in sync with
  `.dark` — they are duplicated by necessity (a media query cannot reuse a class block).
- Raw-palette ESLint ban: **warn** in `src/components/tools/**` (505 occurrences, 31 files),
  **error** in `src/components/ui/**` and `src/components/layout/**`. Each tool flips to error
  as it is ported.
- Purged the certificate-chain-analyzer remnants from `apiConfig.json` (neither `certificate`
  nor `hackertarget_ssl` was referenced by any code).
- Added `docs/BEHAVIOR_CHANGES.md` with the `convertToCSV` KNOWN-BUG plus the two allocator
  bugs owed by Phase 5, and the three deliberate Phase 4/5 changes pre-declared so they are
  not mistaken for regressions.

**Notes for the ports (found in passing, not fixed)**
- `ToolHeader` accepts an **`iconColor` prop that 14 tools pass and it never reads**. Drop the
  prop at each tool's port, not in a drive-by.
- `dns-lookup` and `whois` compute autocomplete suggestions into state that **nothing renders**
  (`_autocompleteData`). Either wire up the autocomplete or delete the machinery during the
  Phase 4 lookup-hook port.
- `ToolHeader`'s alert slot was the one piece of shared chrome using raw palette classes; it is
  converted to `bg-info-subtle`/`text-info`/`border-info` as the worked example of the new
  contract.

**State at session end**
- `pnpm test` → **127 passing / 9 files** (64 characterization + 63 token-contrast).
- `pnpm build` → green (~4.6s). `pnpm lint` → **0 errors**, 234 warnings (205 raw-palette,
  15 react-refresh, 14 exhaustive-deps).
- Commits on `redesign/phase-0`; not pushed.

**Next session — Phase 2 (Astro shell + legacy bridge)**
1. Scaffold Astro 7 + `@astrojs/react` + Tailwind 4.3 alongside the existing Vite app.
2. Build the manifest registry, `ToolLayout.astro`, `[...tool].astro`, generated `_redirects`.
3. **Prove `_redirects` param handling on a real Pages preview early** — it is the plan's
   riskiest platform assumption (top-risks table).
4. Carry over: capture live worker response fixtures → MSW mocks.

### 2026-07-19 — Session 3: the design reversal, and DESIGN.md

**Model:** Opus 4.8. **Branch:** `redesign/phase-0`. Phase 1's design output was rejected,
redone, and has landed as a linted contract. Toolchain work from Session 2 was unaffected.

**What happened, in order**

1. Session 2 shipped Solarized (`DESIGN_SPEC.md` + rebuilt `globals.css`). Owner's verdict on
   seeing it live: *"I hate the look and colors — it all feels off and disconnected."*
2. Diagnosis (see the Phase 1 section for the full version): **the palette was never the
   problem.** Phase 1 rebuilt the token layer and left composition untouched — 15 tools in one
   hue, no hierarchy, `category` and `shortDescription` unused, an unlabelled icon map, ~700px
   of dead page. Correct colours on an undesigned layout still look undesigned.
3. Pitched **three directions** — Console (dark command palette), Drafting (engineering
   drawing), Catalogue (typographic index) — each rendering the real 15 tools so the comparison
   was concrete rather than a mood board. Catalogue chosen.
4. **Then made it worse.** Asked to add icons to Catalogue, I rebuilt it: new ground, new
   palette, serif display, ruled plates, "specimen" device. Verdict: *"that looks horrible"*.
   The lesson is exact and worth keeping: *when feedback asks for one change, make that change.*
   A request for icons is not licence to redesign.
5. Reset, asked directly what was wrong and for reference points. Answers: **not** the colours
   and **not** light mode; **yes** the serif typography and the bare index rows. References:
   **Linear/Raycast** and **Grafana/Datadog**. That resolved cleanly into a brief — keep
   Catalogue's substance, change only what was flagged, finish it to Linear's standard with
   Grafana's density. Approved: *"a lot better"*.
6. Wrote **[`DESIGN.md`](../../DESIGN.md)** to the
   [Stitch spec](https://stitch.withgoogle.com/docs/design-md/specification).

**On DESIGN.md**

Two layers: YAML design tokens (40 colours, 10 typography scales, 5 radii, 9 spacing tokens,
12 components) and prose rationale, in the spec's eight canonical sections, with `Iconography`
and `Accessibility` appended as extension sections.

Validated with the official CLI — `pnpm dlx @google/design.md lint DESIGN.md` → **0 errors**.
The 35 warnings are two deliberate kinds: 28 tokens not referenced by any component
(unavoidable for theme variants and six category hues) and 7 uses of `borderColor`, which the
spec itself documents as accept-with-warning and which a flat border-driven design cannot
express without.

The CLI also exports Tailwind 4 `@theme` directly, which is the format `globals.css` already
uses — **so the token layer becomes generated output, not a hand-maintained copy that drifts.**

**Measuring the palette before writing it down caught three real faults in the approved mockup**

- **White labels on filled buttons fail in dark mode** — 1.67–2.72:1 across every accent. The
  mockup did exactly this. `DESIGN.md` mandates near-black labels on accent fills in dark,
  white in light.
- Light-theme teal was **3.74:1** as text; darkened to `#0f766e` (5.47:1).
- The faint text step failed in both themes, and one border token was doing two incompatible
  jobs. Split into decorative `outline` and `outline-strong` (≥3:1, for control boundaries).

This is the Phase 1 method surviving the palette change: derive accessible values, measure, and
enforce with a test. That part was right even though the palette was wrong.

**Recorded rather than hidden**

`globals.css` and `tokens.contrast.test.js` still carry Solarized — 63 of the 127 passing tests
assert an abandoned palette. Deliberately not fixed now (Phase 2 rebuilds the shell anyway), but
`DESIGN_SPEC.md` carries a superseded banner and CLAUDE.md states the inconsistency outright.
This repo has been burned before by docs that lied to agents; a known-stale file with a warning
is safe, a silently-wrong one is not.

**Notes for the ports**
- `ToolHeader`'s `iconColor` prop — 14 tools pass it, it is never read. Colour now derives from
  `category`; drop the prop per tool during its port.
- The 15 "custom" tool icons are all thin `@tabler` wrappers. `DESIGN.md` specifies a bespoke
  set (24px grid, 1.6px stroke, `currentColor`); drawing each tool's icon is part of its port.

**State at session end**
- `pnpm test` → **127 passing / 8 files** · `pnpm lint` → **0 errors**, 234 warnings ·
  `pnpm build` → green.
- Commits on `redesign/phase-0`, working tree clean, not pushed.
- Design mockups live as Claude artifacts (three-direction pitch; approved panelled direction),
  not in the repo — `DESIGN.md` is the durable artefact.

**Next session — Phase 2.** See [Start here](#start-here); the token reconciliation is the
opening move, then the Astro scaffold and the `_redirects` proof on a Pages preview.

### 2026-07-19 — Session 4: Phase 2 opening — tokens, Astro shell, `_redirects` proof

**Model:** Opus 4.8. **Branch:** `redesign/phase-0`. Three commits; tree clean, not pushed.

**1. The token layer is now generated, not retyped.**

`pnpm generate:tokens` runs the official `@google/design.md` exporter over `DESIGN.md` into
`src/styles/tokens.generated.css`. `globals.css` does only the two jobs the exporter cannot:
switch the light peers in, and alias the shadcn token names the un-ported components still
render against.

The alias trick worth remembering: aliases are declared **by reference**
(`--color-card: var(--color-surface-raised)`), not by value, so the light-mode block remaps
twenty DESIGN.md tokens and every shadcn alias follows automatically. Verified against the
compiled output that Tailwind 4 does not tree-shake the `-light` peers, which the whole scheme
depends on.

**Measuring before writing down caught two more faults** — both `DESIGN.md` failing *its own*
stated 3:1 / 4.5:1 floor, and both only visible when checked against the **inset** surface
rather than only against white:

| Token | Was | Failed at | Now |
|---|---|---|---|
| `on-surface-faint-light` | `#6b737d` | 4.48:1 on `surface-inset` | `#69717b` (4.61:1) |
| `outline-strong-light` | `#8b939d` | 2.90:1 on `surface-inset`, 2.98:1 on the page | `#838a94` (3.25 / 3.34:1) |

Corrected in `DESIGN.md` itself, with a note recording why — this is applying the contract's
own rule, not overriding it. That makes **five** real contrast faults this method has caught
across two sessions.

The contrast test keeps its structure and gains: resolution of alias indirection, the
three-step text ramp on all three surfaces, every category hue as text in both themes, control
boundaries on the inset, and — importantly — a guard that `tokens.generated.css` still matches
`DESIGN.md`'s front matter, so a forgotten regenerate fails the build rather than drifting.

JetBrains Mono is now self-hosted alongside Inter, per DESIGN.md's data-only mono rule.

**2. Astro scaffolds alongside the SPA; the registry is real.**

Astro 7.1.1 + `@astrojs/react` 6 + `@astrojs/sitemap` + `@tailwindcss/vite` 4.3, into
`dist-astro/`. Nothing removed — `pnpm dev`/`pnpm build` still serve the live React app,
`pnpm dev:astro`/`pnpm build:astro` serve the shell.

Fifteen bridge manifests in `src/tools/<id>/manifest.mjs`; `registry.mjs` globs them and drives
`getStaticPaths`, the index, the category groups and `_redirects`. There is a second, plain-Node
loader (`loadManifests.mjs`) because build scripts run outside Vite where `import.meta.glob`
does not resolve; the contract test asserts the two agree, so the duplication cannot drift.

**The contract test earned its place immediately.** It failed on first run because I had given
`dns-lookup` a `:domain` param. The approved mockup shows a `/dns-lookup/:domain` badge — but
`App.jsx` has never served that route. The mockup was aspirational, the manifest was wrong, the
test was right. It reads the router table **out of `App.jsx`** rather than a hand-copied list,
and asserts the registry serves every route the SPA serves today *and adds none*.

**`ToolLayout.astro` is the visible redesign.** Every tool page is now prerendered HTML with a
real `h1`, its own description and schema.org markup — against today's empty div with no `h1`.
Breadcrumb, category icon tile and badges, all from the manifest. (It also shipped a 320px
control column beside a fluid result column — withdrawn in Session 6.) The category hue is set once and inherited, so nothing
downstream knows which of the six it is. The index carries the approved composition: stat strip,
filter chips, category groups, panelled cards with the hue-tinted hover glow. The bespoke icon
set (15 icons, 24px grid, 1.6px stroke, `currentColor`) is in `src/shell/icons.mjs`.

The island slot is deliberately empty — the bridge is the next step.

**Trap found:** `react({ include: ['**/tools/**'] })` hands every *stylesheet* under
`src/components/tools/` to the JSX transform. It only surfaces in `astro dev`; the production
build is clean, which makes it a nasty one. React is the sole island framework, so the filter
is unnecessary — drop it.

**3. `_redirects` param handling: proven, and it works.**

Run against Cloudflare's own runtime (`wrangler pages dev dist-astro`), which parsed all 8 rules
and served them correctly. **All eight param deep links 200-rewrite with the URL intact and no
redirect**, including the two-segment `/azure-kql/:service/:template`:

```
/ssl-checker/example.com      200  -  SSL Certificate Checker
/whois-lookup/example.com     200  -  WHOIS Lookup Tool
/base64/SGVsbG8gd29ybGQ%3D    200  -  Base64 Encoder/Decoder
/jwt/<a real HS256 token>     200  -  JWT Decoder/Validator
/microsoft-portals/contoso…   200  -  Microsoft Portals (GDAP)
/tenant-lookup/contoso.com    200  -  Microsoft Tenant Lookup
/azure-kql/azure-firewall     200  -  Azure KQL Query Builder
/azure-kql/azure-firewall/network-rules  200  -  Azure KQL Query Builder
```

**The plan's riskiest platform assumption holds.** The `@astrojs/cloudflare` fallback in the
top-risks table is not needed.

**A real bug the proof exposed:** with no `404.astro`, an unknown path returned **200 and the
index page** — a soft 404, precisely the shape frozen contract #4 exists to catch. Fixed; now a
genuine 404 with suggested tools.

*Caveat, honestly stated:* this is Cloudflare's runtime run locally, not a deployed preview.
`wrangler` is not authenticated on this machine, and deploying is the owner's call. The
remaining risk is small — `_redirects` parsing and rewrite semantics are the emulated part —
but a real preview should still be run before production depends on it.

**State at session end**
- `pnpm test` → **254 passing / 9 files** (was 127) · `pnpm lint` → **0 errors**, 234 warnings
- `pnpm build` (SPA) green · `pnpm build:astro` green, 17 pages
- 6 commits on `redesign/phase-0`, working tree clean, not pushed.

**Title question — resolved.** Raised as an open question (the index reads "DNS Lookup Tool"
where the mockup used "DNS Lookup"); the owner's call was to leave display titles alone and
bring the **SEO** titles into line with them. Five diverged — the card said "Network Designer"
while the SERP said "Network Subnet Designer" — which reads as two products. The rule is now
*SEO title = display title, optionally + " - " + earned keywords*, with no keyword lost (each
dropped term folded into the tail or already in `seoKeywords`) and all fifteen inside Google's
~60-character width. Two tests pin it, including one asserting each manifest mirrors its
`toolsConfig.json` entry while both registries are live. Also normalised
markdown-table-tool's `seoKeywords`, which was a comma-separated string where every other entry
is an array.

**Next session — Phase 2 continued**
1. The bridge: each manifest's `island` lazy-loads its existing component into `ToolLayout`.
   The seams to expect are react-router (`useParams`/`Link`), `ThemeProvider`, and `ToolHeader`.
2. `core/`: storage + migration shim, sharelink verbatim, clipboard, download, cache, api client.
3. A real Pages preview deploy, then the Playwright deep-link matrix against it.
4. Still carried over from Phase 0: live worker response fixtures → MSW mocks.

### 2026-07-19 — Session 5: the bridge, and the consistency sweep

**Model:** Opus 4.8. **Branch:** `redesign/phase-0`.

**1. The bridge landed, and the three predicted seams all closed cheaply.**

`src/bridge/ToolIsland.jsx` mounts any tool's existing component into
`ToolLayout.astro`. The plan predicted react-router, `ThemeProvider` and
`ToolHeader`; the actual resolutions were smaller than expected:

- **react-router** — rather than editing the nine tools that call `useParams`,
  the island mounts a real `BrowserRouter` whose routes are *generated from the
  manifest's `params`* — the same source `_redirects` comes from, so a deep link
  cannot match in one place and miss in the other. Zero tool edits.
- **ThemeProvider** — not needed at all. The theme is a class on `<html>` from
  BaseLayout's pre-paint script, and no tool consumes `useTheme`.
- **ToolHeader / SEOHead** — a React context (`ShellContext`), not a global, so
  the SPA is untouched: `useShell()` is `null` there. Under the shell both stand
  down, which is what removed the floating-globe artifact and the second `h1` on
  fourteen pages.

`client:only` rather than `client:load`: these components read `localStorage` and
`window.location` on first render, and the crawler-visible content comes from
ToolLayout, not the island.

**2. "Make it consistent" turned out to be mostly one file each.**

The owner's brief — *help, modals, forms, dropdowns, buttons, icons and toaster
usage 100% consistent; remove as much bespoke per-tool design as possible* —
resolved to changing shared components rather than fifteen tools, because 48
files already render `ui/card` and 47 `ui/button`. That layer is now written
against `DESIGN.md`, and the single highest-leverage change was making the
primary button, focus ring, active tab and default badge take `var(--cat)`:
ToolLayout sets it once per page from the manifest, so Network Designer's actions
are teal and Microsoft Portals' violet **without either tool naming a colour**.

One toaster (both apps import it), one help affordance, one tool-icon source
shared with the prerendered shell.

**3. Four real faults, three of them live in production.**

| Fault | Effect | Where it came from |
|---|---|---|
| `.grid` in `shell.css` collided with Tailwind's `grid` utility | every `grid grid-cols-*` **inside every tool** became a 3-column grid | unprefixed shell classes; now all `rt-` |
| `.shell` centred with `margin: 0 auto` inside a column flex `body` | `main` shrink-to-fit — the page rendered at 508px in a container claiming 1120px | session 4 |
| `--spacing-lg` shadowed Tailwind's *container* scale | `max-w-lg` meant 16px, `max-w-3xl` 48px — **every dialog in both apps was a sliver** | session 4's token generation |
| `font-title-sm` set `font-family: "Inter"` (not the self-hosted `"Inter Variable"`) | headings fell back to the browser default **serif**, in a system that bans serif | this session's own shared-layer rebuild |

The last three were invisible until the bridge put real tool bodies on the page,
which is the argument for bridging early rather than porting tool-by-tool first.

**The pattern worth carrying:** DESIGN.md's token *names* (`lg`, `2xl`,
`title-sm`) collide with Tailwind's own scales when emitted into Tailwind's
namespaces. The fix is in `scripts/generate-tokens.mjs`, never in DESIGN.md —
spacing moves to `--rt-space-*`, and each type step folds into one `--text-*`
token carrying its weight, line-height and tracking, with the per-step family
tokens deleted so the ambiguous `font-<scale>` cannot exist. Both are guarded by
tests, because both were silent.

**4. Lesson repeated from Phase 1, in a new costume.** The palette sweep mapped
raw classes to semantic tokens mechanically, which faithfully preserved a fault
it also made obvious: status colours were carrying *identity*. "Barracuda"
rendered as an error, "SPF record" and "TOML" and "Hybrid" as warnings, a
favourited star as a warning. Identity is `--cat` or neutral; DESIGN.md now says
so with the examples, because the mapping table alone would reproduce it.

**5. Six faults, five of them silent, and the pattern connecting them.**

| Fault | Effect | Caught by |
|---|---|---|
| `.grid` collided with Tailwind's `grid` utility | every `grid grid-cols-*` **inside every tool** became a 3-column grid | owner spotted the wrapped tab bar |
| `.shell` auto-margin in a column flex `body` | `main` shrink-to-fit — page rendered at 508px in a 1120px container | measuring geometry, not the screenshot |
| `--spacing-lg` shadowed Tailwind's *container* scale | `max-w-lg` = 16px, `max-w-3xl` = 48px — **every dialog in both apps a sliver** | testing the help panel |
| `font-title-sm` set `font-family: "Inter"` (not `"Inter Variable"`) | every heading fell back to the browser default **serif** | owner: "header fonts are horrible" |
| **`cn()` classified every type step as a colour** | tailwind-merge **deleted the size class**; the whole type scale was in the source and absent from the DOM | owner selected a Label and its class list was short |
| Select copied the Input contract verbatim | `h-9` clipped two-line options, `font-mono` set prose in mono | owner: "this looks terrible" |

**The connecting pattern, worth carrying into every later phase:** DESIGN.md's
token *names* (`lg`, `2xl`, `title-sm`, `body-sm`) collide with Tailwind's own
scales, and Tailwind resolves the collision silently and in Tailwind's favour.
Three separate bugs, one cause. The fixes belong in
`scripts/generate-tokens.mjs` and `src/lib/utils.js`, never in DESIGN.md — and
each is now pinned by a test, because **every one of these failed silently**:
lint was clean, the classes were in the files, the builds were green.

Corollary: `pnpm lint` proves a class was *written*. Only the rendered DOM
proves it was *applied*. Check computed styles in the browser, not the source.

**6. Lesson repeated from Phase 1, in a new costume.** The palette sweep mapped
raw classes to semantic tokens mechanically, which faithfully preserved a fault
it also made obvious: status colours were carrying *identity*. "Barracuda"
rendered as an error, "SPF record" and "TOML" and "Hybrid" as warnings, a
favourited star as a warning. Identity is `--cat` or neutral. Same shape as the
Phase 1 lesson: the mapping was applied correctly and was still wrong, because
the thing being mapped was wrong to begin with.

**7. The category hue stopped being a fill — the owner's call, and it was right.**
Driving the primary button from `--cat` made every security tool's main action
`#b45309`, which is what amber becomes once it clears 4.5:1. The constraint that
makes a category hue *legible* is the same one that makes it unpleasant as a
large fill. The rule is now: **the accent acts, the category labels.** Buttons,
toggles, sliders and focus rings are `primary`; `--cat` keeps the icon tile,
badges, borders, small type and the hover glow.

**Sweep totals**

| | session start | session end |
|---|---|---|
| Lint errors | 0 | 0 |
| Lint warnings | 234 | **29** (13 exhaustive-deps, 16 react-refresh) |
| Raw palette classes | 205 | **0** |
| Off-scale typography | 497 | **0** |
| Tests | 254 | **271** |
| Toasters / help affordances / icon sources | many | **1 / 1 / 1** |

**Also found, not fixed (logged for the ports):** ssl-checker's grade badges
shipped white-on-accent labels (~2:1) — fixed in passing since it was a
DESIGN.md violation; `MarkdownPreview.getValidationVariant` returns `'default'`
for warnings so a warning renders as info; `DNSAnalysisDisplay.getProviderColor`
takes a dead argument; `TenantLookupShadcn` and `TenantInfoDisplay` hold
byte-identical copies of `getTenantTypeColor`; `BuzzwordIpsum` has an inline
`style={{fontSize}}` ESLint cannot see; `IconBrandTerraform` is the last @tabler
import in a tool file (no lucide equivalent).

**State at session end:** 11 commits on `redesign/phase-0`, working tree clean,
not pushed. `pnpm test` 271 / 10 files · `pnpm lint` 0 errors, 29 warnings ·
`pnpm build` and `pnpm build:astro` green · `@google/design.md lint DESIGN.md`
0 errors.

**Next session — see the [Phase 2 task board](#phase-2-task-board).** The
shared layer and the sweep are done; what remains is `core/`, the theme toggle,
the `/delete` page, the two-column control/result split per tool, and the
deploy-and-verify gates. *(Session 6 note: the split was attempted and
withdrawn — see below.)*

### 2026-07-19 — Session 6: `core/`, the theme control, and the split half-landed

**Model:** Opus 4.8. **Branch:** `redesign/phase-0`. Seven commits, tree clean.

**1. `core/` is built — 58 tests, 271 → 329.**

Six modules in `src/core/`, framework-agnostic, backend/clock/fetch all injected so
the whole thing runs under Vitest's `node` environment.

- **`storage.js`** — frozen contract #3. `rt:<id>:<slot>`, read-old-if-new-missing,
  copy-forward on read, and the legacy key is **never** removed by a read. `clearTool()`
  is the only delete path and exists for `/delete`.
- **`sharelink.js`** — frozen contract #2, byte-for-byte. The fixtures now assert
  **re-encoding**, not only decoding. Pinning `safeStringify` turned up one worth
  remembering: **a `Date` survives as an ISO string**, because `toJSON()` runs before the
  replacer ever sees the value — so the constructor check that drops a `Map` or a class
  instance never applies to a Date. A future "serialise dates properly" cleanup would
  silently change the bytes of every link carrying one.
- **`api.js`** — the three faults in `apiUtils.js` that reach users: the configured
  timeout is never applied, a 404 is retried three times with backoff, and transport
  errors are detected by matching English message text only Chrome produces.
- **`cache.js`** (TTL + eviction), **`clipboard.js`**, **`download.js`**.

**Deliberately not done:** per-slot legacy mappings in the manifests. network-designer's
four slots are fed by nine legacy keys, and ssl-checker keeps a result history and a
domain-string history under names that look like a pair and are not. Those need a real
merge written against real data, which is port work. `legacyKeys` stays the enumeration
for clearing; the mapping is taken at the call site.

**2. Theme control.** Three states, because the stored key already has three and `system`
is what a first-time visitor gets. Not an island — chrome on every page, and React to
flip a class on `<html>` would cost more than the rest of the shell's JS. All three
glyphs ship in the markup; CSS reveals the live one from the `data-theme-pref` the
pre-paint script writes, so the button is never briefly wrong.

**3. The split — built, rejected, and withdrawn completely.**

`ToolSplit` was built and applied to ten tools. The owner's verdict on seeing the set:
*"the split looks terrible across most of the tools — it makes this look unbalanced."*
Four came off, then Microsoft Portals, then — *"lose the split full stop"* — all of them.
`src/components/ui/tool-split.jsx` is deleted, `ToolLayout`'s `controls` slot and the
320px grid rule in `shell.css` are gone, and `DESIGN.md`'s Layout section now says a tool
page is one full-width column, with the withdrawn rule and the reason recorded in place
so it is not proposed again.

**The structural finding, which is the durable part.** A fixed 320px control column
forces controls to be tall and narrow. That is right when the result is a **large body
that fills the height beside it** — a DNS record table, a certificate report, a decoded
token. It is wrong when the result is a **single artefact**, because you get a 450px
column of selects next to a 90px card and several hundred pixels of void. cron is the
clearest case: the expression is one line and always will be, and it belonged in the
full-width banner above the fields where it already was.

Microsoft Portals was the worst of them and is the clearest counter-example: its result
is 91 uniform cards, a **browse surface** rather than a report, so the split cost it a
whole column of tiles to give a search box and two selects their own column. A directory
wants the full width.

So DESIGN.md's *"controls left, output right, always"* describes a proportion, and it was
read as a structure. There are at least three legitimate compositions in this set —
**query → report** (the split), **form → artefact** (banner above, fields below) and
**browse → grid** (full width) — and forcing the first onto the others produced the
imbalance.

**Same shape as the Phase 1 lesson, third costume.** Phase 1: recolouring an undesigned
layout. Session 5: mapping status colours mechanically onto things carrying identity.
Here: applying a layout rule mechanically to content it does not fit. In all three the
mapping was applied correctly and was still wrong, because the thing being mapped was
wrong for the target.

**Also found:** the Astro `controls` slot **cannot** carry the split. A slot is filled at
build time and a tool's controls and results share React state, so they cannot be split
across two slots without splitting the island and inventing a channel between the halves.
The plan's "tools render into `ToolLayout`'s `controls` slot" is not reachable; the layout
lives inside the island and `ToolLayout` owns everything above it.

**State at session end**
- `pnpm test` → **329 passing / 14 files** (was 271) · `pnpm lint` → **0 errors, 29
  warnings** (unchanged floor) · `pnpm build` and `pnpm build:astro` green.
- Split: **gone everywhere.** All fifteen tools render exactly as they did at the start of
  the session; the net diff on `src/components/tools/` is zero.
- What survives the episode is the finding, now written into `DESIGN.md`: page consistency
  comes from the shared header, panel, type, spacing and controls — not from a shared
  column ratio.

**Dev-server note for the next session:** `astro dev` left running across sessions serves
a stale optimised-dep graph, and the symptom is an island reporting "failed to load" with
a 504 on `/node_modules/.vite/deps/*`. It is not a code fault. `rm -rf node_modules/.vite`
and restart.

### 2026-07-19 — Session 6 (continued): the gates, minus the deploy

Everything left in Phase 2 that does not require deploying. Two of the three
gates found real bugs, which is the argument for writing gates rather than
assuming.

**`/delete` — and it was a broken link.** The shell's nav has linked "Saved
data" → `/delete` from every page since session 4 and the route did not exist:
the SPA served it, the shell 404'd. The page it replaces offered one button
wired to `localStorage.clear()` beside a *hand-written* list of what that would
destroy — a list that had drifted, next to a button that took the theme
preference with it and could not clear one tool without clearing all of them.
Now derived entirely from the manifests: per-tool rows with real sizes, per-tool
delete via `core/`'s `clearTool`, and anything `localStorage` holds that no
manifest claims listed under its own heading — which is where an orphaned key
surfaces after a rename. One implementation for both apps; `ClearAllStorage.jsx`
is deleted.

**exceljs gate → a real bug.** exceljs ships a UMD bundle, so what
`await import('exceljs')` yields depends on the bundler. The Vite SPA build
emits Rollup's `_mergeNamespaces`, which copies the CJS exports onto the
namespace and makes a bare `ExcelJS.Workbook` work. The Astro build emits
`export default n()` and nothing else; Node likewise. `csvParser.parseExcelData`
used the namespace, so **dropping an .xlsx on the Markdown Table import dialog
threw `Workbook is not a constructor` under the new shell.** The other call site
already used `.default`, which is correct everywhere — the two had disagreed
since they were written and the SPA build papered over it. Only visible by
inspecting both builds' emitted chunks.

**Rendered-meta diff → a second real bug.** `Astro.url.pathname` is the *output
file* during a static build, so `BaseLayout`'s default canonical resolved to
`https://russ.tools/index.html` and `/delete.html`. Cloudflare Pages serves the
extensionless path, so both were self-referencing canonicals aimed at URLs
nothing links to. Tool pages pass their manifest path explicitly and were never
affected — which is why reading the layout would not have shown it. The 404 now
has no canonical at all and is `noindex`.

**And the headline the diff produced.** Production today serves
*"RussTools - Free Online Developer & DevOps Tools Collection"* as the title of
**every** URL, with no `h1` and no canonical, because a crawler receives the
SPA's index shell. The new shell gives each page its own title, description,
canonical, `h1` and schema.org markup. **Zero hard regressions across all
sixteen URLs.** This is the SEO case for the whole redesign, measured rather
than asserted.

**Gates that are now tests rather than one-off checks:** `sitemap.test.js` (the
registry covers exactly the SPA's committed sitemap, both directions),
`canonical.test.js` (asserts the *built* HTML, and CI gains a `pnpm build:astro`
step before `pnpm test` — without it the suite silently skips), and
`exceljs.smoke.test.js` (the interop shape, a real workbook round-trip through
the two operations the tools actually perform, and a guard on the call site).

**Also done:** twelve copies of `rounded-xl shadow-sm ring-1 ring-border/60`
removed — a ring and a resting drop shadow layered over the shared card, which
DESIGN.md's Elevation section rules out; Microsoft Portals' second, coloured
ornament bar removed (the lit top edge is described as *the* single ornament,
"must not be extended"); data-converter's `ControlPanel` no longer restates the
page's own title and description directly beneath them. @tabler is out of every
tool file.

**State:** `pnpm test` **340 / 17 files** (was 271 at session start) · `pnpm lint`
0 errors, 29 warnings · both builds green · `@google/design.md lint DESIGN.md`
0 errors.

**Left in Phase 2, and only this:** a real Pages preview deploy and the Playwright
deep-link matrix against it. Deliberately not done — the owner's call. `_redirects`
is already proven against Cloudflare's own runtime locally (session 4), so the
residual risk is the deploy itself, not the rewrite semantics. Also still carried
from Phase 0: live worker response fixtures → MSW mocks, which is a Phase 4
prerequisite rather than a shipping one.

### 2026-07-19 — Session 7: Phase 3 — the six simple tools ported

**Model:** Fable 5. **Branch:** `redesign/phase-0`. Six commits, one per tool.

**The pilot (base64) set the recipe, and the recipe is the deliverable.** A port
now means: extract anything pure into `lib/` *first* if the plan owes it tests;
move the component to `src/tools/<id>/island.jsx` and drop the Shadcn suffix;
delete the SEOHead/ToolHeader ritual outright; replace hand-rolled
clipboard/download/storage with `core/` calls; declare `storageKeys`/`legacyKeys`
in the manifest and read them through `createToolStorage`'s legacy fallback;
point the manifest's `island` at `./island.jsx`; swap the tool's `App.jsx` route
to `SpaToolPage`; delete the old folder. `pnpm test` + `pnpm lint` green, then a
browser pass in the shell against both themes.

**Two pieces of one-time scaffolding made the ritual deletion safe while the SPA
is still production:**

- **`SpaToolPage`** (`src/components/common/SpaToolPage.jsx`) — the SPA-side
  page furniture for a *ported* tool: SEOHead + ToolHeader + the island, all
  driven from the manifest, one implementation instead of fifteen copies of the
  ritual the ports delete. Dies with the SPA at cutover.
- **`toolIconMap`** (`src/components/common/toolIconMap.js`) — ToolHeader,
  Sidebar and NewHomeView each held a 15-import copy of the icon map. Now one
  registry-derived map, so every later port deletes its `<Tool>Icon.jsx` without
  touching chrome. (Also fixed in passing: Sidebar's map never had
  AzureNamingIcon, so azure-naming showed a generic file icon in the sidebar.)

**Deferred coverage §B is paid.** `src/tools/base64/lib/base64.js` extracted
verbatim under 27 characterization tests: the `escape`/`unescape` UTF-8
mechanism is pinned (a lone surrogate **throws**; TextEncoder would silently
emit U+FFFD — the exact modernisation trap §B predicted), urlsafe alphabet,
MIME 76-char wrapping, validation, image signatures, and the >1000-char
"likely image" quirk pinned as KNOWN-QUIRK.

**A live deep-link bug found by writing §B's mount test.** `/base64/:input`
processed the param with the component's *initial* mode (`encode`) while
auto-detect flipped the visible switch — so a shared base64 link showed a
Decode toggle over the payload *re-encoded* (verified against the running
component first: `SGVsbG8gd29ybGQ=` → output `U0dWc2JHOGdkMjl5YkdRPQ==`).
Fixed in the port — the mount effect now decides the operation the same way
auto-detect does — pinned by a jsdom mount test, logged in BEHAVIOR_CHANGES.md.
(`jsdom` + Testing Library joined the dev deps for exactly this class of test;
note vitest runs `globals: false`, so tests must register their own `cleanup`.)

**markdown-table's owed fixes landed with its port**, fixture updated in the
same commit and both ledgered: `convertToCSV` now blanks only
`null`/`undefined` (a numeric 0 and `false` are data — they exported as empty
cells before), and `MarkdownPreview` warnings render with the `warning` variant
instead of info. Its two localStorage keys moved to
`rt:markdown-table-tool:state/history` through `core/storage` — the first real
exercise of contract #3's read-old/write-new/never-delete outside a unit test,
verified in the browser against a seeded legacy key.

**buzzword-ipsum's invisible inline style** became `font-sans text-body-md` —
and the `font-sans` matters: the shared Textarea is the *Input* contract
(monospace data), while generated buzzwords are prose, which DESIGN.md says is
never monospace. The API Usage button moved from ToolHeader's `actions` into
the Options card header; markdown-table's Import/Export moved into its own
toolbar the same way. That retires the only two users of ToolHeader's action
slot.

**`core/clipboard` grew `readText()`** (+ tests) — base64, jwt and later
data-converter all paste; there is no fallback for paste off HTTPS, so it
returns `null` and the caller toasts.

**ESLint:** `src/tools/**` now holds the raw-palette and off-scale-type rules
at **error** — the checklist's "flip to error" done once for the destination
directory instead of per tool.

**The stale-dep trap bit twice, in a new costume each time** (plan already
documents it): the SPA dev server threw `require_react is not a function`
after `node_modules/.vite` was cleared under it, and `astro dev` threw
`Cannot read properties of null (reading 'useRef')` from a second React copy
when `@radix-ui/react-dialog` entered the island graph mid-session. Both cured
by `rm -rf node_modules/.vite` + restart, neither a code fault — but both
looked exactly like one.

**State at session end:** `pnpm test` **376 / 20 files** (was 340) · `pnpm lint`
0 errors, 29 warnings (floor held) · both builds green · six of fifteen tools
live in `src/tools/`, `src/components/tools/` down to the nine Phase 4/5 tools.

**Next: Phase 4.** First the prerequisite carried since Phase 0 — capture live
worker response fixtures (ssl/whois/tenant) and stand up MSW — then
`useLookupTool` on top of `core/`'s cache + api client, then the five lookup
tools. The two pre-declared behaviour changes (ssl-checker's honest fallback,
dns-lookup's OpenDNS label) land with their ports.

### 2026-07-19 — Session 7 (continued): Phase 4 — the lookup family on one hook

**Model:** Fable 5. **Branch:** `redesign/phase-0`. Six commits.

**The Phase 0 debt is paid first.** Worker response fixtures captured from the
**live** endpoints (whois domain + IP, tenant managed + unmanaged, ssl READY /
IN_PROGRESS / error, Google DoH A / MX / NXDOMAIN), committed under
`src/test/fixtures/workers/` with an MSW harness (`src/test/msw/`) whose own
suite pulls every fixture through `core/apiFetch` — the frozen-contract #5
tripwire. Two operational facts learned by doing it: the workers 403 any
unlisted `Origin` (fixtures were captured as `https://russ.tools`), and the
ssl worker's SSL Labs assessment takes minutes for a multi-endpoint host, so
the READY fixture came from a background polling loop.

**`useLookupTool` (`src/lib/`) is the deletion the phase promised.** The five
hand-rolled loading/cache/history/deep-link/toast subsystems are one hook on
`core/`'s cache and storage — with the per-tool differences expressed as
options rather than copies: compound cache/history keys (dns's
domain+type+provider), `maxHistory: 0` (tenant's list is explicit saves, not
history), a `cacheable` gate (ssl refuses to cache partial assessments), a
predicate form of `removeFromHistory` (legacy rows predate the `query`
field). Caches migrate cold; history reads its legacy key forward and never
deletes it. Nine hook tests, plus MSW-backed island tests per tool.

**Both pre-declared behaviour changes landed, ledgered:**

- **ssl-checker** no longer fabricates. The browser fallback used to return
  grade B, a made-up certificate and "Browser Verified Certificate Authority"
  for a check that never ran; it now returns `connectivityOnly` and the page
  says *"Analysis unavailable — HTTPS connectivity verified."* The rot went
  one level deeper than the plan knew: `isSSLDataComplete` counted browser
  checks "always complete", which is how fabricated data reached the cache
  and history. An island test kills the worker via MSW and asserts nothing
  invented renders and nothing is cached.
- **dns-lookup** drops OpenDNS and "Browser Default" — both silently queried
  Google (OpenDNS has no public DoH JSON API). `apiConfig.json` loses the
  aliases; the manifest's shortDescription stopped naming OpenDNS too (caught
  in the rendered page, not the diff). Old history rows replay via Google.

**The passing-fault list is cleared:** whois and dns `_autocompleteData` (and
with ssl's dead suggestion effect, the last `useTLDs` consumers in tools),
tenant-lookup's byte-identical `getTenantTypeColor` copies (now
`lib/tenantType`), `DNSAnalysisDisplay.getProviderColor`'s dead argument,
microsoft-portals' no-tenant `portal.azure.com//blade/…` double slash (fixed
with a regression test), and `iconColor` went with the ToolHeader ritual.

**Two environment traps worth recording:**

- **Node ≥22's experimental `localStorage` global shadows jsdom's** under
  vitest's jsdom environment and returns `undefined` — every storage-backed
  component test would have silently no-opped. `src/test/setup.js` repoints
  the globals at the real jsdom storage (exposed as `globalThis.jsdom`), and
  jsdom gets an explicit URL because opaque origins carry no storage at all.
- **The deployed workers' `ALLOWED_ORIGINS` allows `http://localhost:5173`
  but 403s `http://localhost:4321`** — set before the shell existed. The
  Astro dev server now runs on **5173** (`.claude/launch.json`), which is
  what makes live lookups work from the new site in dev. The durable fix is
  adding 4321 (or settling the dev port) in each worker's secret — owner's
  call, noted for the workers phase.

**State at session end:** `pnpm test` **401 / 26 files** · `pnpm lint` 0
errors, **15 warnings** (the floor fell — deleted tools took their
exhaustive-deps warnings with them) · both builds green · **eleven of fifteen
tools live in `src/tools/`**. Phase 4 complete.

**Next: Phase 5** — data-converter, azure-naming, azure-kql, then
network-designer last (allocator extraction + §A suite first).

### 2026-07-19 — Session 7 (continued): Phase 5 — three heavy tools, and §A paid

**Model:** Fable 5. **Branch:** `redesign/phase-0`. Four commits.

**data-converter.** The keystroke costs are gone: validate-on-type is
debounced (300 ms) and the auto-convert path records no history — only the
Convert button does, so the full history array stops being rewritten to
localStorage per character. Verified in the browser: typing auto-converts
with zero history writes; Convert records exactly one. The ~450 lines of
suggestion prose moved out of `validation.js` into `lib/errorSuggestions.js`
**verbatim** — the conditions and their ordering are behaviour under
`validation.test.js`, so they moved as blocks rather than being reshaped into
a cleverer engine (769 → 512 + 298 lines). Storage under
`rt:data-converter:*`, legacy keys read forward; the home page's saved-data
card prefers the new keys.

**azure-naming.** The port's whole point, done and proven in the browser:
the provider mounts inside the island, App.jsx loses the wrapper, and
`/azure-naming` fetches `azure-name-regions.tf` while `/base64` does not —
the root-mount bug is unrepresentable. Share moved onto `core/`'s codec +
clipboard (same wire format). Rules engine and CAF data untouched under
their Phase 0 tests.

**azure-kql.** Both owed fixes landed, ledgered, and pinned by a new suite:
the `FILTER_PRIORITY` case mismatch (camelCase table, PascalCase fields —
every lookup missed, ordering inert) is fixed with a first-letter
normalisation, and custom templates round-trip — saved templates appear in
their service's picker as category "Custom", load, and generate. Custom
templates persist as `rt:azure-kql:custom-templates` (legacy key read
forward); the zustand store was already `rt:azure-kql:store`. The `?config`
share param deliberately stays uncompressed btoa — that is this tool's own
existing wire format.

**network-designer: §A is paid; the component port is next session's work.**
`src/tools/network-designer/lib/allocator.js` + a 16-test suite covering all
eight §A cases. Three findings worth recording:

1. **The differential test passes.** The two inline copies share the same
   first-fit core; their divergences (safety counter, redundant `contains`
   checks) cannot change placements. The plan expected this test to fail —
   the honest outcome is agreement, now proven rather than assumed.
2. **The suspected middle-vs-trailing off-by-one is not a bug.** Measured
   inclusively, `next.start - prev.end - 1` and `parentEnd - lastEnd` are
   both correct counts. §A.7 pins the reconciled implementation;
   BEHAVIOR_CHANGES strikes the entry with the reasoning.
3. **The aligned-block bug is real and fixed in the lib** —
   `availablePrefixLengths` computes the largest *aligned* block per gap
   (§A.6 pins the plan's exact `/25`-offered-then-fails scenario, plus the
   invariant that every offered size must allocate). The candidate arrays are
   gone too: the scan jumps past blocking ranges, and §A.8 proves twenty
   `/30` allocations in a `/8` complete in milliseconds where the old code
   built a ~4M-entry array per allocation. **The component still runs its
   inline copies** — the ledger entry stays Open until the port wires it up.

**What remains for network-designer (deliberately not started):** split the
1,065-line monolith onto `lib/allocator`, stable subnet ids, hex colours with
the share-URL shape-upgrade for `{name,index}` payloads + fixtures (contract
#2), @dnd-kit unchanged — and the four-slot/nine-key storage migration,
which the plan says to write **against a real production localStorage
export**. That export has to come from the owner; synthetic fixtures can
cover the shapes, but the plan's bar is real data.

**State at session end:** `pnpm test` **421 / 28 files** · `pnpm lint` 0
errors, 14 warnings · both builds green · **fourteen of fifteen tools live in
`src/tools/`**; `src/components/tools/` holds only network-designer.

**For the next session:** the network-designer component port (above), then
the Phase 2 closers that were always the owner's call — the Pages preview
deploy + Playwright matrix — and the `ALLOWED_ORIGINS` decision for the
shell's dev origin.

### 2026-07-19 — Session 7 (continued): the owner retires the Network Designer

**Model:** Fable 5. **Branch:** `redesign/phase-0`.

**The decision.** Immediately after §A landed, the owner redirected: *"rip it
out and replace it with a subnet calculator"*, pointing at mxtoolbox,
subnet-calculator.com, calculator.net, davidc.net and SolarWinds as the
reference set. Three sub-decisions asked and answered: new honest path
(**`/subnet-calculator`**, with `/network-designer` as a 301), **pure
calculator** (the Terraform generators and their Phase 0 tests go too), and
**IPv4 + IPv6** from day one.

This supersedes the Phase 5 network-designer port wholesale — the monolith
split, hex-colour migration, share-URL shape upgrade and the nine-key
storage merge (and the request for a production localStorage export) are all
moot. §A's allocator lib and suite, green for a few hours, were deleted with
the component they were extracted from; the aligned-block bug cannot exist
in the new tool, whose divide table splits into exact halves. Sunk cost
acknowledged and not mourned. Every consequence a user can notice is
ledgered in BEHAVIOR_CHANGES.md — most importantly: **no saved-network data
is deleted** (the legacy keys go inert and surface on `/delete` as
unclaimed), but nothing reads it any more, and old designer share URLs no
longer restore.

**What was built.** `src/tools/subnet-calculator/` in the union shape of the
reference sites:

- **`lib/ipv4.js`** — pure 32-bit maths (`>>> 0` throughout): details panel
  (network/broadcast/ranges, RFC 3021 `/31`, netmask + wildcard, binary/hex/
  integer forms, classful letter, special-use classification, `in-addr.arpa`
  PTR).
- **`lib/ipv6.js`** — hand-rolled on **BigInt** rather than a dependency:
  parser (`::`, embedded IPv4 tails, zone ids rejected), RFC 5952 canonical
  formatting (longest run, leftmost tie, never a single group — all pinned),
  special-use classification, nibble PTR.
- **`lib/divide.js`** — the davidc-style split tree as a parent block plus a
  Set of split node keys, generic over family via `{bits, format}` (IPv4 and
  IPv6 share one implementation). Split, join-with-subtree-collapse, and a
  prune that keeps stale share payloads from corrupting the walk.
- **The island**: one input auto-detecting family, prefix select, details
  table, divide table with Split/Join, share links through the standard
  `?config` codec, and `/subnet-calculator/:ip/:prefix` deep links (IPv6
  colons are legal path characters).
- **`redirectFrom`** is now a manifest field: the `_redirects` generator
  emits real 301s (`/network-designer` and `/network-designer/*`), the SPA
  serves a `<Navigate>`, and the registry test treats declared redirect
  sources as served — plus a new assertion that a redirect source can never
  collide with a live route.

**Deleted:** both network-designer folders, `src/utils/network/` (Terraform
generators + diagram utils + their tests), the saved-networks block on the
home page's card, and — with no remaining consumers — `@dnd-kit/*`,
`netmask` and `html2canvas` (and the `vendor-ui` manualChunks entry, per the
Session 1 gotcha).

**Verified on the Astro shell:** IPv4 details for `192.168.1.130/25`
(netmask, wildcard, 126 usable, RFC 1918, PTR), the davidc workflow
(split → nested split → join collapses the pair and prunes descendants),
IPv6 for `2001:db8:abcd::/48` (2^80 totals, `/49` halves split at the top
bit of the fourth group), dark and light. 42 new tests across the three
libs and the island; suite total **437**.

**State:** `pnpm test` **437 / 30 files** · `pnpm lint` 0 errors, 13
warnings · both builds green · `_redirects` now carries 10 param rewrites +
1 retired path. **All fifteen tools live in `src/tools/`** —
`src/components/tools/` is empty, and the tool ports are done.

**Remaining, all owner-gated:** the Pages preview deploy + Playwright
deep-link matrix, and the worker `ALLOWED_ORIGINS` decision. Then Phase 6.

**Addendum — subnet-calculator polish, three owner-reported fixes.** All three
turned out to involve Radix Select's hidden native `<select>`, which is worth
knowing exists before writing any future form:

1. **The calculate row didn't sit on one baseline** — the hidden native select
   is a *sibling* of the trigger, so a `space-y-*` column gave the invisible
   element a real 8px margin and `items-end` aligned the ghost instead of the
   control. Columns holding a Select use `flex flex-col gap-2` (flex gap
   ignores out-of-flow children). dns-lookup's grid form was checked and is
   unaffected.
2. **Copy buttons**: "Copy details" copies the whole panel as a padded
   label/value block (verified by intercepting the clipboard write), and the
   CIDR copy gained a visible label.
3. **Share links opened onto a phantom error** — the payload restored
   perfectly, but setting the select's value programmatically makes Radix echo
   an **empty `onValueChange`** through the hidden native select; the handler
   recalculated with `"10.0.0.0/"` and blanked the prefix. The handler now
   ignores the empty echo. jsdom does not reproduce the echo, so the browser
   reproduction (before/after, plus a with-splits round-trip and a real
   dropdown selection) is the regression pin, recorded in the commit.
   *(Session 8: that pin is now a Playwright test, not a commit message.)*

### 2026-07-19 — Session 8: the gates — push, sitemap seam, and the matrix

**Model:** Fable 5. **Branch:** `redesign/phase-0`.

**Four owner decisions, asked early and answered:**

1. **Push only** — the 21 commits are pushed (`origin/redesign/phase-0`), no
   PR yet. Noted for later: CI triggers on PRs and pushes to `main` only, so
   the branch push ran nothing; CI's first real run comes with the PR.
2. **Preview host: a separate direct-upload Pages project**
   (`russ-tools-preview`). The production project is git-connected, wrangler
   direct-uploads into one are rejected, and a git preview of the branch
   would build the SPA (previews use the production build settings) — so a
   throwaway project is the only way to put `dist-astro` on real Cloudflare
   infrastructure before cutover. Deleted after.
3. **ALLOWED_ORIGINS gains the preview origin** alongside the two localhost
   ports, so ssl/whois/tenant lookups work on the deployed preview.
4. **The home-page password widget is dropped.** The shell home stays a pure
   static zero-JS index; the generator is one click away. This closes the
   plan's "password widget as a tiny island" line item as *won't-build* —
   log it in BEHAVIOR_CHANGES.md when the SPA home dies in Phase 6.

**The sitemap seam was a live cutover bug, found and fixed.**
`public/sitemap.xml` is generated and **gitignored** (the comment in
`sitemap.test.js` claiming it was committed was wrong), and only the SPA's
`pnpm build` wrote it. Two consequences: on a clean CI runner the sitemap
test would read a file that does not exist yet, and — the real one —
post-cutover Pages builds run `build:astro` alone, so production would have
served a `robots.txt` pointing at a 404 sitemap. `build:astro` now runs
`generate:sitemap` first (before Astro copies `public/`), which fixes both.
**Seam decision:** `/sitemap.xml` stays the canonical sitemap URL through
cutover — continuity with `robots.txt` and Search Console — and the
`@astrojs/sitemap` duplicate (`sitemap-index.xml`) retires in Phase 6, when
the generator is repointed from `toolsConfig.json` to `loadManifests`.

**The Playwright deep-link matrix exists and is green — 19 tests.**
`@playwright/test` + chromium, `e2e/deeplinks.spec.js`, `pnpm test:e2e`.
Against a `PW_BASE_URL` (the deployed preview — the real gate) or, with none
set, it auto-starts `wrangler pages dev dist-astro` — Cloudflare's engine
run locally. The matrix: all ten param rewrites with realistic values (a
real minted HS256 JWT, real domains, `2001:db8:abcd::/48` — the IPv6 deep
link's first proof through `_redirects`, which post-dates session 4's), URL
intact + prerendered `h1` + island param application per route, the
`/network-designer` 301 and its wildcard, follow-the-301 lands on the
calculator, a real 404, `/delete` + its `noindex`, the home index,
`/sitemap.xml` + `robots.txt` agreeing, and the subnet-calculator `?config`
restore asserting the phantom error's absence — the Radix empty-echo
regression's only pin, now a test. **19/19 green against `wrangler pages
dev`.** One test bug caught by the first run: a `/16` splits at the third
octet, not the second — the leaves are `10.0.64.0/18` / `10.0.128.0/17`,
verified against `lib/divide.js` directly.

**The owner runbook (gates 1–2, in order):**

```bash
# 0. once, if needed
pnpm dlx wrangler login

# 1. deploy the preview (gate 2)
pnpm build:astro
pnpm dlx wrangler pages project create russ-tools-preview --production-branch main
pnpm dlx wrangler pages deploy dist-astro --project-name russ-tools-preview --branch main --commit-dirty=true
#    → serves at https://russ-tools-preview.pages.dev

# 2. rotate the worker origin lists (gate 1) — values are the probed current
#    list + both localhost ports + the preview origin
echo 'https://russ.tools,https://www.russ.tools,http://localhost:3000,http://localhost:5173,http://localhost:4321,https://russ-tools-preview.pages.dev' | pnpm dlx wrangler secret put ALLOWED_ORIGINS --config cloudflare-worker/configs/wrangler-whois.toml
echo 'https://russ.tools,https://www.russ.tools,http://localhost:5173,http://localhost:4321,https://russ-tools-preview.pages.dev' | pnpm dlx wrangler secret put ALLOWED_ORIGINS --config cloudflare-worker/configs/wrangler-ssl.toml
echo 'https://russ.tools,https://www.russ.tools,http://localhost:5173,http://localhost:4321,https://russ-tools-preview.pages.dev' | pnpm dlx wrangler secret put ALLOWED_ORIGINS --config cloudflare-worker/configs/wrangler-tenant.toml
```

The per-worker values differ because the current lists were **probed, not
assumed** (OPTIONS preflights against the live workers): whois additionally
allows `localhost:3000`; all three 403 `localhost:4321` today. buzzwords
hardcodes its list in source and no tool calls it from the page, so it is
out of scope (edit + `wrangler deploy` only if its public API should admit
new origins). Then the matrix runs against the preview:
`PW_BASE_URL=https://russ-tools-preview.pages.dev pnpm test:e2e`.

**State:** `pnpm test` **437 / 30** · `pnpm test:e2e` **19/19** (local
Cloudflare runtime) · `pnpm lint` 0 errors, 13 warnings · both builds green
· branch pushed through commit `1c8cceb`, gate commits on top.

**The owner ran the runbook, and the gates are closed.**

- **Gate 1 verified by re-probe:** all three workers now 200 the OPTIONS
  preflight for `localhost:4321`, `localhost:5173` and the preview origin.
- **Gate 2 live:** `https://russ-tools-preview.pages.dev` serves
  `dist-astro` on real Pages infrastructure.
- **Gate 3 against the deployed preview: 19/19 in 2.7s.** Every param
  rewrite 200s with the URL intact, the 301 and its wildcard hold, the IPv6
  deep link routes, the `?config` restore renders three subnets and no
  phantom error. Browser pass on top of the tests: a live WHOIS lookup
  succeeds from the preview origin (worker CORS end-to-end), dark theme
  correct, share-restore divide table shows `10.0.0.0/18` / `10.0.64.0/18`
  / `10.0.128.0/17`.

The plan's riskiest platform assumption — `_redirects` param handling on
real Pages — is now proven **deployed**, closing the caveat session 4
recorded. Phase 2's task board is complete.

**Cutover is sequenced and deliberately on hold — the owner's call, made at
the ready point.** The sequence, for whichever session runs it:

1. **Open the PR** `redesign/phase-0` → `main` (~28 commits). This is CI's
   first-ever run (it triggers on PRs and `main` only). A first-run failure
   was already defused: `pnpm/action-setup` now reads the pnpm version from
   `packageManager` instead of carrying its own conflicting `version: 11`.
2. **Merge once CI is green.** Pages auto-builds `main` under the **old**
   settings, so production redeploys as the SPA — zero visible change, and
   the insurance the plan always intended: the SPA tree stays intact and
   deployable until the flip is confirmed.
3. **Owner flips the dashboard** (Workers & Pages → russ.tools → Settings →
   Builds): build command `pnpm build:astro`, output directory `dist-astro`.
   Check the build image's Node satisfies `engines` (≥20; CI uses 22 — set
   `NODE_VERSION` if needed). Trigger a redeploy.
4. **Verify live together:** rerun the matrix as
   `PW_BASE_URL=https://russ.tools pnpm test:e2e`, browser pass, meta/
   sitemap spot-checks. Rollback is the settings flipped back + redeploy.
5. **Aftermath:** Search Console monitoring starts (4–6 weeks); delete the
   `russ-tools-preview` project and drop its origin from `ALLOWED_ORIGINS`
   at leisure; CI's SPA build step dies with the SPA in Phase 6.

Then Phase 6 demolition, with the react-router/`useDeepLinkParam` question
asked before `src/bridge/` moves.

### 2026-07-19 — Session 9: pre-launch visual pass

The post-redesign polish pass is complete, driven from `DESIGN.md` rather than
per-page overrides.

- **Six selectable palette families, twelve audited themes:** Solarized
  Dark/Light, Catppuccin Mocha/Latte, Dracula/Alucard, Nord Polar Night/Snow
  Storm, Tokyo Night Night/Day and GitHub Dark/Light. Graphite was built during
  the pass and then removed at the owner's request. Catppuccin is the default;
  a stored removed/invalid palette falls back to Catppuccin without breaking
  the independent `vite-ui-theme` mode preference. Solarized keeps the official
  sixteen-colour ramp, while every rendered semantic value clears the existing
  text and control-boundary floors. The contrast matrix now runs 694 assertions
  across all twelve combinations.
- **The theme switcher is now a real menu:** a terminal icon opens an accessible
  radio menu of six miniature terminal previews, each drawn from generated
  palette tokens and labelled with its dark/light variant names. Selection,
  outside click, Escape, arrow keys, Home/End, focus restoration, storage and
  cross-tab storage updates are wired in plain shell JavaScript. The adjacent
  system/light/dark control remains independent.
- **Header and footer were rebuilt.** The header follows the owner's russ.cloud
  reference: a quiet brand at left and one icon toolbar at right. Toolbar icons
  reveal their text labels on hover and keyboard focus; the Source action uses
  the supplied GitHub silhouette. The footer stays compact and factual — mark,
  existing client-side/privacy properties and navigation only.
- **The site mark is the supplied toolbox silhouette.** `SiteMark.astro` uses
  `currentColor`, so every palette controls it automatically; the standalone
  SVG adapts to light/dark preference and the web manifest now uses the
  Catppuccin Mocha ground. The rejected `r.t` ligature was removed completely.
- **All fifteen tool icons were redrawn at their one shared source**
  (`src/shell/icons.mjs`), enlarged in cards and tool headers, and freed from
  the tinted tiles/borders visible in the review screenshot. Both Astro and
  React render the same 1.75px geometry. No hero copy, capability claims,
  slogans or other promotional content was added.
- **Motion is shared CSS, not a new runtime dependency:** inputs ease focus and
  boundary changes, buttons compress on press, tabs/results/alerts/cards and
  table rows enter over 180–240ms, and progress updates ease. The existing
  reduced-motion override disables the whole vocabulary.
- **A token export bug surfaced and was fixed:** generated Tailwind tokens now
  use `@theme static`, preventing runtime-selected category and palette custom
  properties from being pruned when their names do not appear literally in a
  utility class.

Final gates: `pnpm test` **1008 / 30** · palette contrast **694** ·
`pnpm test:e2e` **19/19** · `pnpm lint` 0 errors, 13 existing warnings · both
SPA and Astro production builds green. Browser QA covered all twelve rendered
palette/mode surfaces, picker mouse/keyboard behaviour, the tool index, a
representative subnet-calculator input/result flow, the freestanding icons,
toolbox mark and footer.

**Follow-up — index, mobile menu and saved-data scope.** Azure and Microsoft
now share one `Microsoft & Azure` presentation section and filter on the index;
their manifests and per-card category hues remain separate. Tool counts were
removed from the dividing rules (filter-chip counts remain). Below 720px the
header toolbar becomes a burger disclosure with full labels, the same
navigation and appearance controls, independent palette-menu Escape handling,
and outside-click dismissal. `BaseLayout.astro` was split onto shared
`HeaderActions` and `AppearanceControls` components while doing this, removing
the duplicated palette data and inline controller.

`/delete` now means tool data exactly: only manifest-declared storage keys are
shown, counted and cleared. Appearance preferences and any unrelated origin
storage are not surfaced under a "Not owned by a tool" section and survive the
all-tools delete action. Two jsdom tests pin the storage boundary; three new
Playwright cases pin the merged index/filter, divider rules, mobile disclosure,
and hidden/preserved preference data.

Follow-up gates: `pnpm test` **1010 / 31** · `pnpm test:e2e` **22/22** ·
`pnpm lint` 0 errors, 13 existing warnings · both production builds green.

### 2026-07-20 — Session 10: Phase 6 opens — SEO reworked, dead weight gone

**Model:** Opus 4.8. **Branch:** `redesign/phase-0`.

**Cutover is still deliberately on hold** (owner's call, unchanged since
session 8), and that fact sequences this phase. `main` is ~28 commits behind
and Cloudflare Pages still builds it with the *old* settings (`pnpm build` →
`dist/`), so deleting the SPA now would break the production build the moment
the branch merges. The split turned out cleaner than expected: the Astro side
is not live, so **everything except the SPA's own entry points is safe to do
now**. Demolition of `index.html` / `main.jsx` / `App.jsx` / `vite.config.js`
and the SPA-only components waits for the dashboard flip.

A repointing of `pnpm build` at Astro was considered — it would make the
merge itself the cutover and remove the one runbook step that cannot be
rehearsed. **Rejected:** it collapses "code on main" and "site changes" into
one event, and the separation is the insurance the plan always intended.
After the flip, `"build": "pnpm build:astro"` becomes an alias so the
dashboard setting stays valid.

**An audit first, not a rewrite.** Two mapping passes over the tree, because
`CLAUDE.md` could not be trusted on this: it describes tools living under
`src/components/tools/`, and **that directory does not exist** — all fifteen
are real implementations under `src/tools/<id>/`, no re-export shims. The
remaining SPA surface is 13 source files plus 4 root config/entry files.
`src/bridge/ToolIsland.jsx` is **load-bearing** despite its docblock saying
the directory dies at cutover; only `ShellContext.jsx` goes with the SPA.

**The SEO findings were worse than "needs a tidy".**

- **Three sitemaps shipped, all with the identical URL set** — verified
  byte-identical. `public/sitemap.xml` from `toolsConfig.json`, plus
  `sitemap-index.xml`/`sitemap-0.xml` from `@astrojs/sitemap`, of which
  `robots.txt` advertises only the first. The integration is removed and the
  generator now reads the manifests, which also severs the sitemap's last
  dependency on `toolsConfig.json` — unblocking its retirement without
  touching the SPA. `lastmod` now comes from each tool's last commit rather
  than the build clock; `changefreq`/`priority` dropped as Google ignores both.
- **No `og:image` existed anywhere.** The SPA had pointed at `/og-image.png`
  for years against a file that has never been in the repo, and the shell
  emitted nothing at all. Fifteen per-tool cards plus a default now ship.
- **The port had silently regressed the structured data**: all fifteen tools
  claimed `DeveloperApplication`, and `author`, `publisher`, `featureList`,
  `keywords` and `isPartOf` were gone. Restored with the SPA's category
  mapping. `features` moved from `toolsConfig.json` into the manifests to feed
  `featureList`. Breadcrumbs were rendered but never described; the index
  published no graph at all.
- Missing `theme-color` (and the two sources disagreed — `#1c7ed6` against the
  manifest's `#1e1e2e`), `author`, `twitter:creator`, webmanifest `start_url`.
- Param deep links were **already correct** and are unchanged: the 200 rewrite
  serves the base page's document, so they self-canonicalise and stay out of
  the sitemap. Recorded so it is not "fixed" later by mistake.

**The OG pipeline is Playwright, not sharp.** `@fontsource-variable/inter`
ships **woff2 only**; satori cannot read it and sharp/resvg need a TTF handed
to them, so build-time rasterising meant either three more packages or
trusting the build image's fonts — which fails as a silent fallback typeface,
not an error. Playwright's chromium is already a devDependency and reads the
same woff2 the site does. Cards are generated on demand (`pnpm generate:og`)
and committed; they change only when a tool's title, icon or hue does.

**`public/images/` was 80MB of unreferenced screenshots and videos** from June
2025 — including a set for the retired Network Designer — uploaded to Pages on
every deploy, referenced by nothing. Gone, along with the genuinely dead
modules: `src/utils/index.js` (already broken — it re-exported a
`getSubnetBgColorHex` that does not exist, harmless only because nothing
imports the barrel), `tldUtils`, `api/apiUtils`, the superseded
`utils/sharelink.js` + suite, the regions modules and their JSON, and
`prism-theme.css` (confirmed by running a conversion in the browser after
removing it, not by grep).

**A pre-existing e2e failure, found and fixed.** The mobile burger test
dismissed the menu by clicking the h1, but at 390px the open panel covers the
viewport past y≈240 — the h1 is *underneath* the menu, not outside it.
Deterministic 3/3, and it fails identically on this branch's base commit, so
session 9's "22/22" had already stopped being true. Verified in the browser
that dismissal itself works; the test now clicks a raw point in main's left
gutter, since every locator-based target gets scrolled under the sticky header.

**Documentation drift is now mechanical rather than moral.** The docs claimed
11, 14 *and* 15 tools in different places and still advertised the Network
Designer. `scripts/generate-docs.mjs` writes the inventory from the registry
into both READMEs and `src/tools/docs.test.js` fails on drift — it caught real
drift on its first run. `DESIGN_SPEC.md`, `DESIGN_SYSTEM.md` and
`STYLE_GUIDE.md` are deleted; `docs/tools/subnet-calculator/` is written from
the code; `docs/tools/markdown-table/` renamed to its manifest id.
ARCHITECTURE/DEVELOPMENT/DEPLOYMENT and the workers README are **deliberately
left** for the commit that deletes the SPA, rather than written twice.

**State:** `pnpm test` **1015 / 32** · `pnpm test:e2e` **22/22** · `pnpm lint`
0 errors, 13 warnings · both builds green. Four commits on
`redesign/phase-0`, not pushed.

**What remains in Phase 6** was, at the time of writing this entry, gated on
the owner's flip: delete the SPA tree and `toolsConfig.json`, collapse
`src/bridge/` to `ToolIsland.jsx`, drop CI's SPA build step and the stale
`src/components/tools/**` globs, alias `build` to `build:astro`, and regenerate
the four SPA-era documents. The owner then declined the two-step and it was all
done in the same session — see the entry below.

### 2026-07-20 — Session 10 (continued): the cutover, done in one step

**The owner asked why the flip had to be a separate event, and was right.**
The two-step sequence — merge as a no-op, then flip the Pages dashboard —
existed as insurance against the Astro build behaving differently on
Cloudflare than locally. **Gate 2 had already bought that risk down:**
`dist-astro` was deployed to real Pages infrastructure in session 8 and the
full matrix ran green against it. What remained was the ordinary risk of any
deploy, which Pages' one-click deployment rollback covers better than editing
build settings under pressure.

So Astro took the SPA's names. `pnpm dev` / `pnpm build` / `pnpm preview`,
output to `dist/`. **The hosting configuration does not change**, which makes
merging the cutover and rollback a Pages rollback. The `:astro` suffixed
scripts are gone. One caveat handed back to the owner: the Pages project's
build command and output directory need to read `pnpm build` and `dist` —
unverifiable from here.

**Deleted:** `index.html`, `main.jsx`, `App.jsx`, `vite.config.js`,
`postcss.config.js`, `src/components/layout/`, `SpaToolPage`, `SEOHead`,
`ToolHeader`, `toolIconMap`, `theme-provider`, `ui/theme-toggle`,
`seoUtils.js`, `toolsConfig.json`, and the two SPA-only favicons.
Dependencies: `@tabler/icons-react` (the two layout files were its last
callers — the `IconBrandTerraform` CLAUDE.md said had no lucide equivalent is
not in the tree at all), plus `postcss` and `@tailwindcss/postcss`, since
Tailwind arrives through `@tailwindcss/vite`. Styling was checked in a browser
afterwards, not just the build.

**`src/bridge/` did not die at cutover, contrary to its own docblock.**
`ShellContext` did — its only consumers were `SEOHead` and `ToolHeader`, whose
job was to stand down under the shell — but `ToolIsland` supplies the router
nine tools call `useParams` from, plus the toaster and the link interception
that stops a react-router `Link` swallowing a cross-tool navigation. Folding
it into `[tool].astro` would only move it. The docblock now says so.

**Frozen contract #1 nearly died quietly.** `registry.test.js` proved every
legacy route still resolved by parsing `App.jsx`'s live `<Route>` table —
deleting that file would have deleted the proof along with it, and the suite
would have gone green on nothing. The 26 routes are transcribed into the test,
extracted from `App.jsx` at the commit that removed it, with the rule written
next to them: **nothing comes off the list**; a retiring tool declares
`redirectFrom`.

**Two latent faults surfaced while regenerating the docs from source.**

- **`cloudflare-worker/buzzwords.js` would not have deployed.** It imported
  `../src/components/tools/buzzword-ipsum/data/buzzwords.json`, a path deleted
  when the tools moved. `wrangler deploy` would have failed to bundle. Fixed;
  the running worker predates the move and is unaffected until redeployed.
- The same worker advertises rate limiting in its file header and reports
  `services.rateLimit: "operational"` from `/health`, with no counter, binding
  or storage behind it. **Left as-is and documented** — it is a false claim in
  a public health endpoint, so it is the owner's call, not a drive-by.

Also recorded, not fixed: `ssl.js` logs `Object.keys(env)`, the SSL Labs
credentials and the whole upstream response, and returns `error.stack` in 500
bodies; `tenant.js` logs its full origin list. Worker hygiene has its own pass.

**`hydrate` was removed from the manifest.** All fifteen declared it and
`registry.test.js` validated it, but `[tool].astro` hard-codes
`client:only="react"` — so it was config shaped like a switch, wired to
nothing. The same trap as the `iconColor` prop fourteen tools passed to a
component that never read it.

**The four SPA-era documents were rewritten from source.** The workers README
was the worst: KV caching, TTL and invalidation, rate limiting with backoff,
`SSL_LABS_API_KEY`, `CACHE_TTL`, `DEBUG_MODE`, a `POST /analyze` endpoint and
separate dev/staging environments — none of which exist.

**State:** `pnpm test` **1000 / 32** · `pnpm test:e2e` **22/22** against
`dist` · `pnpm lint` 0 errors, 11 warnings (down from 13) · build green ·
index, a tool page and island hydration checked in the browser. Ten commits on
`redesign/phase-0`, not pushed.

**Phase 6 is complete bar the follow-ups it always listed as optional:** worker
hygiene (shared CORS module, the logging above, the false rate-limit claim),
wrangler-action deploy CI, decommissioning `certificate.russ.tools`, and
Search Console monitoring once the merge lands.

### 2026-07-20 — Session 11: bespoke tool icons replaced with Material glyphs

**Model:** GPT-5. **Branch:** `main`.

The owner rejected the bespoke line icon set and chose the filled baseline
Google Material Design family after reviewing the React Icons catalogue. All
fifteen tools now have distinct, literal glyphs: manage-search, new-label,
data-object, campaign, schedule, transform, DNS, token, table-view, apps,
password, policy, LAN, corporate-fare and badge. The manifest keys changed with
the drawings, including the password generator's in-island icon reference.

**No icon dependency was added.** The selected Material paths are vendored in
`src/shell/icons.mjs`, where the Astro shell and React islands already share one
definition. Both renderers changed from stroked linework to filled
`currentColor`, preserving category hues without creating an Astro/React split.
The Material Icons Apache 2.0 licence now ships at
`public/licenses/material-design-icons.txt`, and `DESIGN.md`, `AGENTS.md` and the
architecture/design references describe the new source of truth.

Every committed per-tool Open Graph card was regenerated because the icon is
part of its artwork. Browser verification covered the index and password tool
in both themes: the grid rendered 15 unique 25px glyphs with category-coloured
fills and no strokes, and the password drawing was identical in the 34px Astro
header and the 40px React island.

**State:** `pnpm test` **1006 / 32** · `pnpm test:e2e` **22/22** · `pnpm lint`
0 errors, 11 existing warnings · build green · Open Graph cards and dark/light
rendering visually checked.

### 2026-07-20 — Session 12: per-tool documentation becomes in-app help

**Model:** GPT-5. **Branch:** `main`.

The owner spotted that only Azure KQL and Tenant Lookup exposed tool-level help,
then used the gap to remove a deeper duplication: help copy and per-tool
documentation should not be separate bodies of text. All fifteen READMEs were
reviewed against the current implementations and rewritten as concise, accurate
guides. This removed thousands of lines of stale claims about retired routes,
storage behavior, APIs, packages, and UI that no longer exists.

Each README now contains a `help:start` / `help:end` block with quick-start,
feature guidance, practical tips, privacy/storage behavior, and troubleshooting.
The manifest contract gained a lazy raw-Markdown loader, and `ToolHelp` renders
that block through the shared right-hand sheet with `react-markdown`. The help
chunk is requested only when the sheet first opens. The two old bespoke help
components and their local trigger state were deleted, leaving one trigger,
placement, renderer, and content source across the site.

The registry contract now requires a help loader and executes every one during
tests, asserting that all fifteen documents contain a valid block with at least
four sections. A Playwright matrix opens and closes the sheet on every tool and
checks the tool-specific title plus rendered Quick start heading, which also
guards against duplicate triggers and Markdown-loading failures.

The KQL follow-up exposed one composition edge: its existing Share Configuration
button rendered in a second one-button row below the new shared Help row. A
shared action portal now lets a tool contribute an action to the shell-owned row;
KQL uses it for Share Configuration, preserving its state and handler while the
two buttons render together. Azure CAF Naming now contributes its Copy
Configuration Share URL action through the same slot. The browser matrix asserts
both pages' button positions match, so the empty-row regression is pinned.

**State:** `pnpm test` **1021 / 32** · `pnpm test:e2e` **39/39** · `pnpm lint`
0 errors, 11 existing warnings · build green.

### 2026-07-25 — Session 13: the breadcrumb Google could not read

**Model:** Opus 5. **Branch:** `main`.

Search Console reported *"Missing field 'item' (in 'itemListElement')"* against
the whole site. The cause was in `ToolLayout`'s `BreadcrumbList`: position 2, the
category, was a name with no `item`, because the category was a label with no
page behind it. Google requires `item` on every `ListItem` but the last, and one
missing value suppresses the entire trail rather than that one level — so no
tool page has ever shown a breadcrumb in results.

The fix gives the category a real destination instead of deleting the level. The
index already rendered a section per board group; each now carries an `id`, and
its filter script reads the fragment on load and on `hashchange`, so
`/#network` genuinely shows the network tools and degrades to an anchor scroll
without JavaScript. The visible crumb became a link to the same place, so the
rendered trail and the structured data now agree exactly. `categoryGroupId()` in
`categories.mjs` owns the one wrinkle — Azure and Microsoft share the
`microsoft-azure` group on the index — so the crumb cannot point at an anchor the
index does not render.

The new `seo.test.js` case is the durable part: it asserts every emitted
breadcrumb item has an `item`, that the URL is on-site and resolves to a built
page, that any fragment matches an `id` the page actually renders, and that
positions run 1..n. Verified by deleting one `item` from the built output — the
test reproduces Search Console's message.

Three smaller SEO faults went with it. The sitemap nominated
`https://russ.tools` while the index's canonical says `https://russ.tools/`.
The tool pages' `isPartOf` and the index's `WebSite` node shared a name but no
`@id`, so a crawler read sixteen unrelated sites rather than one — both now
carry `WEBSITE_ID`, and the index node gained the site description and
`inLanguage`. `og:locale` was absent.

**State:** `pnpm test` **1022 / 32** · `pnpm lint` 0 errors, 11 existing
warnings · build green · breadcrumb link and `/#network` filtering checked in
the browser.

---

### Session 8 — Signal: the visual language replaced

`design_handoff_signal/` arrived as a drop-in replacement for the root
`DESIGN.md` plus a hi-fi HTML prototype of the shell, the index, `/ssl-checker`
and `/cron`. Applied in full, including peripherals.

**What Signal is.** Square (`rounded: 0` at every step, no shadow scale at all),
structured by rule weight — 3px structural, 1px hairline — instead of radius and
elevation. Graphite `#16171b` with a bone light peer, one chartreuse accent
`#c6f232` that only appears on something you can press, Instrument Sans +
Red Hat Mono, and the index as one shared-edge ruled grid with no `gap`.

**The handoff did not drop in.** Two things had to be resolved before anything
could be applied, and both are the kind of fault this repo's tests exist to
catch:

1. **The palette failed 37 of the contrast assertions in
   `tokens.contrast.test.js`.** Worst was `outline-strong` at 1.50:1 — Signal
   assigns it to the `select` border, a WCAG 1.4.11 control boundary. Also:
   `ring` (the raw accent) at 1.18:1 on bone, every status `*-foreground` at
   ~3.3:1 in light because the handoff coupled them to `on-primary`, the whole
   light category set falling just short on the darker bone inset, and a footer
   that is dark in *both* themes with no ink role declared — `#16171b` text on a
   `#16171b` ground. Nine hues were corrected by moving lightness only, and
   three roles added (`on-status`, `on-footer`/`on-footer-muted`, and the
   `*-subtle` tints the handoff dropped while twelve tool files still used them).
2. **The exporter reads four front-matter keys and ignores the rest.**
   Confirmed by running it: `borderWidth`, `shadow`, `motion` and `components`
   produce no output whatsoever. Those are transcribed into `globals.css` by
   hand and pinned by a new test. The exporter is now version-pinned too.

**What got smaller.** 352 colour tokens → 71. `tokens.generated.css` 437 → 139
lines. `globals.css` 697 → 421. `shell.css` 1448 → 1046. Five separate
enumerations of the six palettes → none. The test count fell from ~1022 to 514
because the contrast matrix ran over 12 palette/mode combinations and now runs
over 2 — it measures *more* roles against fewer themes, and the base dark/light
pair it now covers was never actually measured before.

**Two judgement calls against the handoff**, both logged in
`docs/BEHAVIOR_CHANGES.md`: the 3px panel rule is opt-in (`<Card emphasis>`)
because a tool page stacks five to ten panels and the CRON builder came out as
six meaningless bright stripes; and `SiteMark` stays instead of the prototype's
plain accent square, which was a stand-in for a logo it had no access to.

**A pre-existing build failure fixed on the way.** `pnpm build` had been dying
in `generatePages` on `Named export 'parseCookie' not found` (noted in
`.design-sync/NOTES.md` as failing on `main`). Cause: an orphaned real
`node_modules/cookie@1.0.2` directory left by an old npm install, which Node
resolves ahead of pnpm's own copies when it imports the built prerender entry
from `dist/`. Removing it unblocked the build, and with it `seo.test.js`,
`canonical.test.js` and the whole e2e suite.

**Verified in the rendered DOM, not just the source** — the rule this repo
learned the hard way. A Playwright pass over both themes checked 41 computed
properties: the font families actually resolve to the self-hosted faces (the
serif-fallback collision), no stray radius survives anywhere, the grid has no
gap and the cells carry the hairlines, the badge is a solid fill behind graphite
ink in both themes, the footer keeps its dark ground and legible ink under
light, and the focus ring is olive rather than invisible chartreuse on bone.

**State:** `pnpm test` **514 / 33** · `pnpm test:e2e` **41** · `pnpm lint` 0
errors, 11 existing warnings · build green · OG cards regenerated · both themes
checked in a real browser.

### 2026-08-22 — Session 8 (Stacks: the second visual language)

**Model:** Fable 5. **Branch:** `design/signal` (continues; the branch name is now
historical).

**Decision** — Signal shipped but was rejected on look and feel ("functions great but
really not feeling it"). Four genuinely different directions were mocked on a Claude
Design canvas against the real homepage content (Broadsheet warm editorial / Lumen
soft-depth dark / Stacks playful-chunky / Ledger calm minimal); the user picked
**Stacks**, and a build-out page (Subnet Calculator tool page, dark homepage peer,
component sheet) settled the open questions before any code moved.

**The language** — `DESIGN.md` is rewritten as `stacks-1`. Chunky radii (8/10/14/18px)
always paired with a 2px `rule` border (ink on paper / cream on ink); a hard offset
shadow (`press-sm`/`press`/`press-lg` in the rule colour) that means *pressable* and
appears only on controls, hovered tiles and the one `panel-emphasis` per page —
`:active` sinks the element by the offset. Paper light is the house ground; ink dark is
the peer (the CSS keeps dark as the unsuffixed default purely as plumbing). Accent
green `#6ee787` (fills only; `primary-text` is `#1b7038` in light). Category hues went
candy: network `#2dd4bf`, azure `#5aa7ff`, microsoft `#b393ff`, security `#ffc857`,
**developer `#ff9f43` orange** — moved off green deliberately so a primary button never
reads as a category signal (the canvas mockups had it green; the design review caught
the collision). Type: Bricolage Grotesque (display/headings, 700–800), Space Grotesk
(body + all small labels — labels are sans now, not mono), Space Mono (data only).

**What carried over untouched** — every token *name* and type-step name (the five
load-bearing consumers needed zero edits), the category fill/text two-slot system and
both `category-accent.test.js` guards, `on-status`/`on-footer`, the two-theme economy,
the spacing scale, the stacked controls-above-results layout (the two-column split
stays withdrawn), and the entire contrast-floor test matrix — the new palette passed
all 514 tests on the first run after the two deliberate contract-pin updates (shape
scale + font families).

**Mechanics** — fonts swapped to `@fontsource-variable/bricolage-grotesque`,
`@fontsource-variable/space-grotesk`, `@fontsource/space-mono` (+700); `THEME_COLOR`
and the webmanifest moved to `#1a1812`; `generate-tokens.mjs` needed no changes (line
heights kept Signal's values by construction). The exporter exits non-zero if a
`{shadow.*}` reference appears in `components` — shadow values are stated as plain
offsets with the colour in prose. `globals.css` gained `--font-display` (headings get
Bricolage via element selectors since type steps deliberately carry no family) and the
three `--shadow-press*` tokens; `shell.css` restyled (pill nav, key-cap chips with
invert-on-active, gapped tile grid replacing the shared-edge grid, category icon tiles,
dark-mode tiles get category-hued hover shadows); all of `src/components/ui/` moved to
`border-2 border-rule` + radius + press shadows. Verified in a real browser via
Playwright against `pnpm dev` (port 4321): computed styles and screenshots in both
themes. Note `pnpm dev:astro`/port 5173 no longer exists — the script is `pnpm dev`.

### 2026-08-22 — Session 8b (header and footer rework)

The Stacks header was rejected as timid — a lone boxed brand chip next to naked
text links. Four header treatments were mocked on the design canvas; the user
chose **H3's signage combined with H4's folder tabs**: the brand is now the
toolbox mark (`primary-text`) plus `russ.tools` in Bricolage 800 with no box,
and the nav items are folder tabs standing on the header's 2px rule — bordered
three sides, top corners rounded, `nav-active` ground — with the active tab
taking the page ground and erasing the rule beneath itself (`margin-bottom:
-2px` + a surface-coloured bottom border). On tool pages every tab sits closed.
In the mobile dropdown the tab shape reverts to bordered rows. The Source link
carries a `</>` code glyph (the ↗ arrow was rejected).

The footer stopped being an ink slab: it is now a deepened band of each theme's
own ground (`footer-light #efe7d3`, `footer #14120e`), so `on-footer` /
`on-footer-muted` gained `-light` peers and joined the light remap — remember
that remap lives in TWO blocks with different indentation (`.light` at 4
spaces, the media fallback at 6) and the sync test catches a one-sided edit.
DESIGN.md's Navigation and footer sections, the component entries and the
contrast-test comment were updated to match. 514 unit + 41 e2e green.

### 2026-08-22 — Session 8c (Espresso: the dark theme rework)

The first Stacks dark was rejected: it inverted the materials (cream borders,
cream shadows on near-black) but kept card and page at almost the same value,
so every card collapsed into a wire outline. Three rethinks went on the design
canvas (K1 Espresso / K2 Toast / K3 Neon board); the user picked **K1**, whose
thesis is that dark should keep the LIGHT theme's physics: page lifts to warm
cocoa (`#241f18`), cards sit visibly lighter (`#2e2820`), and the press shadow
goes back to being darker than the ground.

That last point forced a new token pair: the shadow colour was `rule`, which
is cream in dark — a glow, not a press. `shadow-ink` / `shadow-ink-light`
(`#0f0c07` / `#17150f`) now feed the three `--shadow-press*` values, joined
the light remap (both blocks), and the contrast test asserts shadow-ink is
strictly darker than both grounds in both themes. The dark category-hued card
hover shadow is retired with the rework — the shadow is `shadow-ink`
everywhere. The whole dark neutral ramp, subtle tints, nav-active and footer
were retuned for the lifted grounds (faint and dim both needed lightening to
clear their floors on the new inset), and `THEME_COLOR` follows the new
surface. 514 unit + 41 e2e green.

### Session 9 — help leaves the drawer for its own page

Owner feedback on the post-redesign help drawer ("not a fan"): its section
headings were ALL-CAPS Space Mono — the exact Signal idiom Stacks retired
(mono is data only) — the copy was squeezed into a 448px sheet, and the
overlay dimmed the tool it was meant to be read alongside. Three directions
were mocked on a design canvas (in-page section, own page, restyled drawer);
the owner picked **help on its own page**.

Landed as `/​<tool>/help`: a new `src/pages/[tool]/help.astro` prerenders the
same `help:start`/`help:end` block of `docs/tools/<id>/README.md` the drawer
used to fetch, through a static (no client directive) `HelpArticle` React
component — react-markdown now runs at build only and ships no JS. The page
gets the standard tool furniture (`rt-tool-head`, crumb + Help level, icon,
`<h1>{title} help</h1>`), an "On this page" jump-chip row reusing `rt-chip`,
a `72ch` article styled by new `rt-help-*` rules, and a back link.
`ToolHelp.jsx` is now just an outline-button link; `ui/help-dialog.jsx` and
`ui/sheet.jsx` are deleted. Help URLs joined the sitemap (lastmod from
`docs/tools/<id>`), and `generate-redirects.mjs` emits a `/help`
self-rewrite ahead of each `/:param` rewrite — Cloudflare evaluates rules
before assets, so `/ssl-checker/:domain` would otherwise swallow
`/ssl-checker/help`. `e2e/help.spec.js` rewritten for the navigation;
ledger entry in `docs/BEHAVIOR_CHANGES.md`.

### Session 10 — the AI-agent surface (llms.txt + WebMCP)

The owner pointed at two integrations (`@adkinn/astro-ai-readiness`,
`astro-webmcp`) and asked for AI tools and compatibility. The first was
rejected on inspection: Astro `^5||^6` peer against our 7.2.0, Node ≥22.12,
and everything it generates beyond llms.txt already exists here better
(manifest-driven JSON-LD, robots.txt, the one-generator sitemap). Its useful
third is hand-rolled instead: `scripts/generate-llms.mjs` writes
`public/llms.txt` (llmstxt.org index, categories → `[title](url):
shortDescription`), `public/llms-full.txt` (per tool: manifest copy +
Features + the same `help:start`/`help:end` block `/​<tool>/help` renders)
and `public/agents.md`, at the head of `pnpm build`, pinned bidirectionally
against the registry by `src/tools/llms.test.js`.

`astro-webmcp@0.5.0` landed as-is in `astro.config.mjs` (manifest search
backend, outputs sanitised, 8192-char cap) — but its dist scan only reads
index.html-shaped documents, so under `build.format:'file'` every tool page
became a slug with an empty description. `scripts/patch-webmcp-manifest.mjs`
now runs as the build's last step and rewrites `dist/_webmcp/manifest.json`
(and the section list in `dist/.well-known/skills/index.json`) from
`loadManifests()`: real titles, shortDescriptions as the searchable field,
categories as collections, 404/delete dropped. Pinned by
`src/tools/webmcp.test.js`.

Custom tools went in at the island, not the config: the package's
`customTools` are stringified function bodies evaluated on every page, which
would duplicate tool logic outside the bundle and dodge ESLint. Instead
`src/lib/useWebMCPTool.js` (beside `useLookupTool`) registers a module-scope
descriptor via `document.modelContext.registerTool` (navigator fallback;
AbortSignal + unregister-handle + `unregisterTool` teardown; clean no-op
elsewhere — the same progressive enhancement as the package's own client).
Subnet Calculator registers `calculate_subnet` on `ipv4Details`/
`ipv6Details` (BigInt `totalAddresses` folded through the island's own
`formatTotal` — `JSON.stringify` throws on it, the TOML gotcha again);
Base64 registers `base64_encode`/`base64_decode` on the real codecs, enum'd
to `ENCODING_MODES`. Hook behaviour pinned by `src/lib/useWebMCPTool.test.jsx`.

Lint 0 errors / 11 warnings (unchanged), 534 vitest (+18), 41 e2e. Ledger
entry in `docs/BEHAVIOR_CHANGES.md`; AGENTS.md gained "The AI-agent surface".

### Session 10b — discovery statics (Link headers, catalogs, Content-Signals)

An isitagentready.com scan listed ten gaps. Four were real for a static,
no-auth site and landed as checked-in statics (the well-known files are
site-shaped, not tool-shaped, so no generator): `public/_headers` (Cloudflare
Pages) puts `Link: </.well-known/api-catalog>; rel="api-catalog",
</agents.md>; rel="service-doc"` on `/` and gives the catalog
`application/linkset+json` + `Access-Control-Allow-Origin: *`;
`public/.well-known/api-catalog` is an RFC 9727/9264 linkset anchoring
`ssl.`/`whois.`/`tenant.russ.tools` with service-doc links into the workers
README; `public/.well-known/ai-catalog.json` is the ARD manifest (urn:air
ids, representativeQueries) pointing at llms.txt, llms-full.txt, agents.md,
`_webmcp/manifest.json` and the api-catalog; `robots.txt` gained
`Content-Signal: search=yes, ai-input=yes` inside the wildcard group —
`ai-train` left undeclared on purpose, it's the owner's rights call.
All pinned against `apiConfig.json` and `site.mjs` by
`src/tools/agent-discovery.test.js` (+8), and verified on the wire through
`wrangler pages dev dist`.

Rejected as not applicable rather than unimplemented: OAuth/OIDC discovery,
protected-resource metadata and auth.md (no protected APIs — fabricated auth
metadata would misdirect agents) and the MCP server card (WebMCP is in-page;
there is no standalone MCP server). Remaining scan items live outside the
repo: DNS-AID SVCB records and Cloudflare's Markdown for Agents are zone /
dashboard changes.

Lint 0 errors / 11 warnings (unchanged), 542 vitest (+8), e2e untouched.

### 2026-08-22 — Session 11: the mobile review (390px sweep, every tool)

A phone screenshot of dns-lookup showed buttons hanging off card edges. A
Playwright sweep at 390×844 (all 16 pages, empty *and* interacted states,
with an offender scan for anything painting past the viewport) found the
one screenshot was ten distinct faults, each pinned and fixed:

- **password-generator island crashed everywhere** — `createToolIcon('password')`
  names an icon that isn't in `icons.mjs` (the manifest says `key-round`).
  The only tool whose island didn't mount; caught because the sweep looks
  at every page, not the one reported.
- **The index lost its category chips on phones** — the 600px media query
  set `flex-wrap: nowrap` on the whole `.rt-filters` band, so the find
  field's `flex: 1 0 100%` couldn't wrap and crushed the chip row to
  nothing. The nowrap belonged to `.rt-chips` alone (it already has it);
  the band wraps again.
- **`grid-cols-N` TabsLists overlap when labels outgrow their tracks** —
  Tailwind's tracks are `minmax(0, 1fr)`, so cells can't grow and the
  nowrap centered labels paint over their neighbours. `ui/tabs.jsx` now
  gives every TabsList `max-w-full overflow-x-auto`; the three lists whose
  labels genuinely can't fit at 390 (jwt ×3, azure-kql ×4, ssl-checker ×6)
  drop the grid below `sm`/`lg` and scroll at natural width; azure-naming's
  three icon+label tabs stack (`grid-cols-1 sm:grid-cols-3`).
- **The `justify-between` row with an unshrinkable left side** — the
  pattern behind the screenshot. History/list rows in dns-lookup,
  whois-lookup, tenant-lookup and ssl-checker pushed their trailing button
  past the card edge because the left flex block had no `min-w-0` and the
  badge row no wrap. All now `flex-wrap` + `gap-2` + `min-w-0`.
- **`break-all` split IPs mid-octet** (`142.251.29.13` / newline / `8`) —
  dns-lookup record rows now `break-words`, which wraps at the spaces the
  text already has.
- **Input+button lookup rows crushed the input to two characters**
  (ssl-checker, tenant-lookup, whois-lookup, microsoft-portals) — stacked
  `flex-col sm:flex-row`; ssl-checker's flush 3px-border object stacks
  inside its wrapper, seam intact.
- **markdown-table's toolbar forced the whole document to 698px** — the
  island toolbar and TableEditor controls rows now wrap.
- **azure-kql's service grid** — `grid-cols-2` at 390 with `whitespace-nowrap`
  buttons overlapped; now `grid-cols-1 sm:grid-cols-2` with
  `whitespace-normal` text.
- **data-converter's `justify-end` toolbar clipped its first chip** — wraps.

The sweep scripts live in the session scratchpad, not the repo; the
offender scan (any element whose rect leaves the viewport, minus those
inside a real `overflow-x` scroller) is the reusable trick. Remaining
flagged elements are deliberate scrollers (index chips, column-alignment
row) and sonner's fixed-position mobile wrapper (its toast compensates;
fixed elements don't scroll the document). 542 unit + 41 e2e green, lint
0 errors / the same 11 warnings.

### Session 11 — the index becomes a stream, and the front door grows a control

The homepage was reviewed as "too rigid and card based". The diagnosis was
repetition rather than the grid: the category was stated three times per card
(section heading, `category-fill` icon tile, `rt-card-badge`) on a row where
every card shared it; fifteen identically-sized tiles meant nothing was the
front door; and the fixed 3-track grid manufactured a hole at the tail of
Microsoft & Azure, Developer and Content. The page also spent none of the one
`panel-emphasis` DESIGN.md allows it.

Three directions were drawn on a Claude Design canvas — Ledger (no cards at
all, a hairline index), Shelf (tools standing on a rule, extending the nav's
own idiom) and Workbench. Workbench was chosen, then taken further: **lose the
sections entirely**, since the chips already name the categories and the icon
tile already carries the hue.

**The load-bearing detail is that the width steps are discrete.** The first
attempt scaled tile width continuously off title and description length. It
produced fifteen widths inside a 55px band, which packed straight back into a
perfect 3×5 — the grid, minus the headings. Three distinct steps
(`235 / 315 / 400px`) are what make rows break 3/2/3/3/4. There is an e2e test
whose only job is to fail if every row holds the same count, because every
other assertion about the index passes either way.

Tools stay in category order, so the hues cluster and drift teal → blue →
purple → amber → orange → pink down the stream: the grouping is drawn rather
than labelled. 1286px tall against 1612px before, at the same width.

The emphasis panel is spent on a **control, not a banner**: paste a domain,
IP, CIDR, JWT or cron expression and it opens the tool that reads it.
`src/lib/paste.js` ranks rather than routes — five tools accept a bare
hostname, so it returns five chips and Enter takes the first. It ships no
React; the detectors are the existing dependency-free `ipv4.js`/`ipv6.js`, the
newly-extracted `cron-builder/lib/cron.js`, and a new `src/lib/hostname.js`.

`hostname.js` exists because the repo already had **three** divergent domain
regexes (`sslUtils.js`, `tenantLookup.js`, and a third inlined in
`getTenantId`) and none of them can be used here: two drag `@/core` onto a page
that ships nothing, and all three call a bare word like `test` a domain — which
`detectBase64` also calls base64. Requiring a real dotted name is the tie-break
that lets `test` fall to the encoder. Consolidating the other three onto it is
left as a follow-up.

Traps hit and worth remembering:

- **`seo.test.js` walks every tool's BreadcrumbList against the built HTML**
  and fails unless `dist/index.html` carries a literal `id="<hash>"` for each
  `/#<group>`. The anchors moved onto the first tile of each run — which lands
  the reader on the tool rather than a heading — with a visually-hidden `h2`
  beside each so the rotor keeps more than one entry.
- **/404 reuses the index's old group markup.** `.rt-board`, `.rt-group*` and
  `.rt-grid` stay in `shell.css` and are not dead code; only the `is-filtered`
  and `[data-demoted]` machinery was deleted.
- **`.rt-card` must keep its class name.** `globals.css` pins
  `.rt-card:hover` to `transform: none` under `prefers-reduced-motion`, so
  renaming it to `.rt-tile` would have dropped the reduced-motion contract
  with clean lint.
- **`/cron/*%2F5%20*%20*%20*%20*` proves Pages preserves `%2F` through the
  rewrite.** Nothing had tested that; `/base64/:input` had been relying on it
  untested since it shipped.
- The e2e suite ran green against a stale `dist/` after an `index.astro` edit.
  `pnpm test:e2e` serves the build, not the source — rebuild first.

**/404 got the same panel, and a use for the URL that failed.** The panel is
now `shell/PastePanel.astro` + `lib/pastePanel.js`, shared by both pages so
they cannot drift. On /404 it asks a different question ("What were you
looking for?") and is seeded from the path: `/whois/example.com` arrives with
the domain in the field. `lib/nearestTool.js` ranks the catalogue against the
failed segment — containment scored separately from edit distance, because
`subnet` vs `subnetcalculator` is a terrible edit distance and an unambiguous
prefix, and "I typed the first word only" is the commonest way a tool URL is
got wrong. Below a 0.55 threshold it says nothing: a confident wrong guess on
a 404 is worse than silence.

The popular-tools list and the "URL may be mistyped" paragraph were removed at
the owner's request. Without JavaScript /404 is therefore the headline alone;
the header nav is the way out.

660 unit + 46 e2e green, lint 0 errors / the same 11 warnings.

### 2026-08-22 — Session 12: the index learns to move

The stream shipped static, and it read static. Not for want of animation —
for want of motion on the two things you actually *do* on the page:

1. **Filtering was a hard cut.** `card.hidden = !hit`, flex re-wraps, done.
   Fifteen tiles teleported into a new arrangement, which is the page's
   central interaction and had no continuity at all.
2. **The tool tile did not press.** `.rt-card` lifted on hover and then
   absorbed the click without moving. DESIGN.md's second rule is "shadow means
   pressable; pressing sinks it", and the homepage's primary pressable was the
   one pressable on the site exempt from it. Chips obeyed. The paste button
   obeyed. The tile did not.

**DESIGN.md's Motion section was amended**, deliberately and with the owner's
sign-off, having selected the entrance against a recommendation not to. It
said "no entrance animations, no ambient motion, no parallax, no glow"; it now
keeps the ambient/parallax/glow ban and admits three bounded exceptions, all
framed as *the object behaving like an object*: animated reflow, one entrance
per load, and a 90ms fade on a value swapped under the reader. `duration-settle`
(240ms) joins the front matter and `globals.css`, pinned by the same drift loop
in `tokens.contrast.test.js` that already guards `duration-fast`/`-base`.

**The refilter travels.** Each tile carries `view-transition-name: t-<id>`
(`ToolCard.astro`, only when `order` is passed — /404 renders without it and
gets neither hook). `setCategory` runs `render` inside
`document.startViewTransition`, so the browser FLIPs the reflow: survivors
slide to their new rows, leavers fade out where they stood. Measured, not
assumed — pressing "Microsoft & Azure" moves the surviving Azure tile 129px.

Three things it declines on, all landing on the old instant reflow: reduced
motion, no `startViewTransition`, and **every path that is not a discrete
choice**. Typing calls `render()` directly — a transition per keystroke
queues, skips and stutters. Verified: a chip press starts exactly 1, typing
"dns" starts 0. Chip presses, back/forward, Escape and "clear the filter" all
settle; keystrokes never do.

`shell.css` silences `::view-transition-*(root)`. Its default is a full-page
cross-fade that would dissolve the header, paste panel and chip row — none of
which changed — turning a precise rearrangement into a wash.

**The deal-in.** `@keyframes rt-card-in` starts each tile 3px raised carrying
the `press` shadow and lands it flat and shadowless — the press vocabulary run
backwards, so the page assembles out of visibly pressable things rather than
fading up like any other card grid. Pure CSS on prerendered markup: blocks no
content, needs no JS, cannot strand a tile invisible. `backwards` fill holds
the first frame through the stagger delay; without it every tile paints flat
then jumps back up to start. The 18ms stagger is capped at ten steps in CSS
(`min(var(--rt-i,0), 10)`), so tiles 11–15 land together and the last tile is
down inside 420ms however far the catalogue grows — verified, indices 10 and
14 both compute `0.18s`. An uncapped ramp is how tool #16 would have made the
page feel slower than #15.

**The count ticks.** `15 tools · nothing leaves the browser` never changed
while the page showed three; `#rt-status` was carrying the whole announcement
and only screen readers heard it. `#rt-count` now reads `4 / 15` when
filtered, `tabular-nums` so the tick does not shove the rest of the line
sideways. WAAPI rather than CSS — the element persists and only its text
changes, which re-triggers no keyframe — and therefore `matchMedia` is checked
in JS, since `globals.css`'s reduced-motion block cannot reach a script-driven
animation. Not a live region: `#rt-status` already says it, and two would say
it twice into the same ear.

**Two 90ms opacity fades.** The empty state (fifteen tiles replaced by one
sentence). And the paste panel's matches, which rebuild on every keystroke —
each keycap is a new node, so it starts on insertion with no re-trigger dance.
Scoped off `data-resting` so it is matches only: the resting examples are
prerendered markup restored into a panel that is `hidden` until its script
runs, and fading those would be a second entrance the page has not earned.

Reduced motion removes all of it — entrance, transition, both fades — rather
than shortening it. `globals.css` gained `.rt-card:active` to its `transform:
none` list and an `::view-transition-*` `animation: none` clause, because view
transition pseudo-elements live outside this document's cascade and the
blanket `animation-duration` override does not reach them. Verified under
Playwright's `reducedMotion: 'reduce'`: entrance duration `1e-05s`, 0
transitions started, count still updating.

Every claim above was checked against computed styles and instrumented
behaviour in Chromium, not against the source — this file's own standing
warning is that lint proves a class was written and only the DOM proves it was
applied.

660 unit + 46 e2e green, lint 0 errors / the same 11 warnings.

### 2026-08-22 — Session 12b: the header tab nobody was standing on

Reported from a tool page: the nav is drawn as folder tabs and none of them
was open. Confirmed and then found to be worse than reported.

**The reported half.** `HeaderActions` tested `currentPath === '/'` for the
Tools tab, so a tool page, its help page and every deep link opened nothing —
the bulk of the site rendering a header that said the reader was nowhere. Now
matched on the first path segment against the registry, which covers
`/dns-lookup`, `/dns-lookup/help` and `/ssl-checker/example.com` with one rule
and does not quietly claim /404.

**The half nobody could see.** The built site never opened the Tools tab *at
all*, including on the index. `Astro.url.pathname` is the **output file**
during a static build and `build.format` is `'file'`, so the index arrives as
`/index.html` and a tool as `/dns-lookup.html`: `=== '/'` has been false in
every build that ever shipped, and the tab only looked right under `pnpm dev`.
/delete escaped by luck — `startsWith('/delete')` survives a `.html` suffix.
Exactly the trap `canonical.test.js` was written for, biting a second time in
a different file. The path is normalised now, and /delete is an exact match
rather than a prefix that would also claim `/deleted-things`.

**Two ARIA values, deliberately.** `/` and `/delete` set `aria-current="page"`;
a tool page sets `aria-current="true"`. The Tools link points at the index, so
`page` on /dns-lookup would be a lie a screen reader repeats — `true` is the
same attribute's "current item of the set", which is what an open section tab
means. `shell.css` therefore keys the open-tab treatment on bare
`[aria-current]`, desktop and mobile; keying on the exact value is what would
have left the tab shut again.

`src/shell/nav-active.test.js` pins all of it against **built** HTML (33
tests): one tab open per page and never more, the right one, the right value,
every tool and every help page, and no tab on /404. Source-level tests would
have passed throughout the shipped-broken period, which is the point.

693 unit + 46 e2e green, lint 0 errors / the same 11 warnings.

### 2026-08-22 — Session 12c: ghost empty states, by rendering the real result

Six tools rest as a small control panel over a screenful of nothing. The
panels that fill it only exist after you press the button, so until then the
page gives no sign of what is coming or what shape it takes.

**Three attempts, and the first two failed the same way** — each invented a
second description of a shape the code already knew.

1. A prerendered Astro skeleton in the island's `fallback` slot. It answered
   the wrong question: hydration takes 82ms, while the dead space lasts until
   you press the button. Worse, it *jumped* — a hand-sized ghost never matches
   the real content, so it swapped 82ms after load with no user action to
   explain the movement. Owner: "it currently makes the screen jump around —
   so lose it." A jump nobody asked for is worse than a gap.
2. A generic `<ResultGhost rows={11} />`, with the row counts hand-measured
   per tool in a browser. dns-lookup's real result is a tab bar, a
   three-column query card and a records card; it got one striped box. Owner:
   "there are three boxes and you know the shape of them — so why is there a
   single ghost box?" The counting was the tell.

**What shipped.** `ui/ghost.jsx` wraps the tool's *real* result component,
rendered with a small sample, and `.rt-ghosted` in `shell.css` removes the
words. `<Ghost><DNSResultsDisplay results={GHOST_RESULTS} …/></Ghost>` — the
tab bar, the query card, the records card all come from the component that
replaces them, so the ghost cannot drift. No row counts, no manifest field, no
skeleton vocabulary, no prerender machinery. `result-ghost.jsx`, `skeleton.mjs`
and 225 lines of dead `rt-ghost-*` CSS were deleted.

**The redaction is a strike, not a background** — the one decision worth
recording. A background paints the element's *box*, and a box is the wrong
shape for a word: a `<p>` fills its column, so every value in a grid becomes an
identical full-width band; the `width: fit-content` that fixes that then breaks
centred text, right-aligned text, a `<td>` that owes its width to its column,
and any line that wraps. `text-decoration: line-through` at `1em` paints the
*text run* — it hugs the glyphs, follows the alignment, and breaks into one bar
per line as the text does.

It also dissolves the nesting problem instead of working around it: two
overlapping opaque strikes are one strike, so the rule can fire on a wrapper
*and* the span inside it at no cost. The box version needed an element
allowlist, a `:has(> *:not(svg))` leaf test and a `fit-content` rule — and
still left bare `<div>` text undrawn, which is how dns-lookup's answer records
came out blank. The strike needs none of them.

**The honesty bug this caught.** ssl-checker's grade badge is
`bg-success-subtle` — drawn in an empty state, the ghost showed **a green
grade A before any certificate had been checked**. dns-lookup tinted its record
badge teal for CNAME before a lookup. Both fixed at the wrapper: `--cat` and
`--cat-fill` are neutralised there, which reaches all fifteen tools without
this file knowing what any of them render, and status-tinted controls
(`button`, `[role=tab]`, `[role=alert]`, `[data-slot=badge]`) are flattened to
the raised ground. `badge.jsx` gained `data-slot="badge"` as the only stable
hook on a component that is otherwise pure cva output.

**Height comes from the data, not a number.** Rendering a real component with
real-shaped data reproduces the real height, which is right for four tools and
wrong for two. The rule stays: *the ghost fills the empty region; it does not
reserve the whole result.*

| tool | ghost | real | note |
|---|---|---|---|
| dns-lookup | 422px | 422px | exact |
| ssl-checker | 405px | 405px | exact |
| tenant-lookup | 448px | 448px | exact, after trimming the sample's optional fields |
| subnet-calculator | 771px | 755px | sample computed by `ipv4Details` |
| whois-lookup | 483px | 1268px | **capped** — fewer nameservers and dates |
| microsoft-portals | 430px | 5922px | **capped** — six portals of thirty-one |

**Three refactors came with it**, each an improvement on its own:

- `subnet-calculator` — details and divide panels extracted to
  `components/`, `FAMILIES`/`formatTotal`/`formatCount` and the 13-row
  `detailRowsFor` moved to `lib/format.js`. The ghost calls `detailRowsFor`
  and `ipv4Details`, so its labels *are* the tool's labels.
- `whois-lookup` — `WHOISInfoDisplay` was declared **inside** the tool's
  function body. That is a real bug independent of the ghost: a component
  redeclared each render is a new type each render, so React threw away and
  rebuilt the whole result subtree on every keystroke. Now a file, with its
  presenters in `lib/present.jsx`.
- `microsoft-portals` — the one place this departs from "render the real
  component": its result block takes eleven props from tool state, and a
  contract that size existing only to serve a placeholder is the worse trade.
  The wrapper is three lines of layout; the cards inside are real
  `PortalCard`s from `generateAllPortalLinks(null)`, which handles a null
  tenant by design and needs no network.

**Verified in the browser, all six, both themes:** ghost present, **zero**
text leaked past the redaction, **zero** focusable elements inside it. That
last one was a real bug — `inert=""` is falsy in React 19, so `removeAttribute`
ran and the ghost was `aria-hidden` with seven reachable controls inside it,
which is the axe `aria-hidden-focus` violation. `inert={true}` fixed it and
`ghost.test.jsx` pins it.

Two more traps worth remembering. `:has()` matches **descendants**, so an
icon's own `<rect>` and `<line>` children disqualified the heading containing
it — the child combinator was required. And **ESLint did not catch
`ReferenceError: Server is not defined`** after an over-trimmed icon import;
only loading the page did. Same lesson as the type-scale collisions: lint
proves a class or symbol was written, only the rendered DOM proves it works.

`DESIGN.md`'s "Loading, error and empty" section gained the ghost: no copy, no
colour that states anything, no animation, size from the sample.

**Two follow-ups from the owner's review.**

The whois and tenant ghosts were missing their tab tray. Both tools wrap their
result in a `Tabs` shell that lives in the *island*, not in the display
component, so ghosting the display alone drew the panels and not the row above
them — the one case where "render the real component" was not enough on its
own, because the component was not the whole result. whois now ghosts the real
two-tab tray; tenant ghosts the two tabs every lookup returns, the other three
being conditional on what came back.

And results **fade in** rather than being redrawn. `.rt-arrive` — opacity only,
`duration-settle`, on the way in only. Swapping a redacted panel for the real
one in a single frame reads as a flicker precisely *because* the ghost worked:
the layout is already correct, so the only thing that changes is the ink, and
an instant ink change over an unchanged shape looks like a glitch rather than
an answer. Nothing moves, because the ghost already put every panel where the
result was going. No fade-out to match it: the ghost is gone the moment React
swaps it, and holding both would put two copies of one layout on screen.

697 unit + 46 e2e green, lint 0 errors / the same 11 warnings.

### 2026-08-23 — Session 13: three Microsoft/Azure reference tools (15 → 18)

The Microsoft/Azure shelf covered conventions (naming), queries (KQL), discovery
(tenant lookup) and navigation (portals). It did not cover the reference lookup
that fills an admin's day: turning the GUIDs Graph and PowerShell return back
into names, working out which built-in role grants an action, and reading a CA
policy that arrived as JSON. All three are lookup-and-explain problems over
published data, so all three are client-side with no worker.

**`m365-licenses`** — 620 SKUs and 796 service plans, normalised from Microsoft's
licensing CSV (6,002 rows collapse to two tables plus a membership array). Search
by GUID, part number or name, and the reverse lookup answers "which SKUs include
this service plan", which the docs page cannot without a spreadsheet.

**`azure-rbac`** — 504 built-in roles parsed from the 19 `built-in-roles/*.md`
category files. Search by name or by action, with wildcards and NotActions
honoured.

**`conditional-access`** — no params and no storage on purpose: a policy is a
pasted blob and it is someone's tenant configuration. Accepts all three export
shapes, renders who/what/when/then, resolves 135 role template ids and the
common first-party app ids, and runs a gap checklist.

**Sizing was measured, not guessed, and the guess was wrong.** RBAC was assumed
to need an index/detail split at "1–2 MB". Parsed, it is 504 roles / 444 KB /
**58 KB gzipped** — smaller than the licensing dataset. No splitting was needed.
Both live in `src/data/` and are reached by a dynamic `await import()`, so Vite
emits each as its own lazy chunk instead of folding it into first paint.

**Four things that only showed up by running the code.**

*A module exporting `then` never finishes importing.* `explain.js` exported a
function called `then` to match the who/what/when/**then** framing. An ES module
namespace carrying a `then` is a thenable, so `await import(...)` hands the
module to the promise machinery, which calls `then(resolve, reject)`; the
function ignores both and returns an object, so the await never settles. Vitest
hung at collection with no error and no output. Renamed to `demands`, with a
regression test asserting the module has no `then`.

*Least privilege by pattern count ranks Owner first.* Owner holds one action —
`*`. Scoring by wildcards-and-depth instead then rewarded roles for having
*more* permissions and put VM Restore Operator (45 patterns) above Storage Blob
Data Reader (3) for a blob read. What works is counting the concrete operations
a role actually grants: Owner 2553, Contributor 2548 (exactly its five
Authorization exclusions), Reader 957, Storage Blob Data Reader 3. Computing it
live costs 2.3 s of blocked main thread, so `refresh-azure-rbac.mjs` precomputes
it — importing the tool's own matcher rather than reimplementing the semantics,
because a second copy would be free to disagree and nothing would catch it.

*Pattern overlap needs real intersection, not two literal tests.* Testing each
pattern against the other as a string misses the case where both carry a
wildcard in a different place: `Microsoft.Compute/virtualMachines/*` and
`Microsoft.Compute/*/read` share `.../virtualMachines/read` but neither matches
the other's text. Replaced with a small DP over the two patterns.

*The type step does not carry the font family.* `text-data-sm` set size, weight
and tracking, and the GUIDs rendered in the browser's default monospace.
`pnpm lint` was clean and the class was in the DOM. Every existing tool pairs it
with `font-mono`; the computed style is the only thing that says so. Exactly the
failure mode AGENTS.md warns about.

One incidental find, not fixed here: `microsoft-portals` hardcodes "31 portals"
in three places while its catalogues hold 91.

835 unit + 53 e2e green, lint 0 errors / the same 11 warnings.

### Session 13 — the cadence replaces the coincidence

The index was reviewed again: "the cards now look unbalanced". Measuring it at
1440px said exactly why, and it was not a matter of taste.

| Row | Cards | Widths | Right edge |
|---|---|---|---|
| 1 | 3 | 397 / 397 / 317 | 1288 ✓ |
| 2–4 | 2 | 500 / 500 | **1164** ✗ |
| 5–7 | 3 | ~370 | 1288 ✓ |

Three faults, one cause — Session 11's width steps were read off each tile's
own text, which is a fact no tile shares with the row it lands in:

1. **Three consecutive rows stopped 124px short of the right edge.**
   `.rt-card { max-width: 500px }` capped the stretch, so the whole Microsoft &
   Azure run read as a narrower table indented inside the catalogue.
2. **The cadence was a coincidence.** All seven Microsoft and Azure titles are
   long, so all seven took the 400px step together: the stream degenerated into
   `3 / 2 / 2 / 2 / 3 / 3 / 3`, a block of one shape rather than a varied break.
3. **The widest tiles were the emptiest.** A 500px tile holding a 57-character
   one-line description left ~200px unused, and one row collapsed to 98px
   against 117px everywhere else. Width was being awarded *for* long text and
   then not used *by* it.

**The fix is that width is now a ratio, not a pixel count.** `src/lib/rowCadence.js`
authors the break — a row of three thirds or two halves, each written as a
fraction of the row minus its gutters, so every row flushes to both edges by
construction and a mixed row is impossible. The pattern repeats `[3, 2, 3, 3, 2]`
(eighteen tools break `3,2,3,3,2,3,2`) and the index's client script re-runs the
same function over the *visible* tiles on every filter, so three Security tools
are one flush row of thirds rather than the middle of a cadence written for
eighteen. Measured after: `3@1288 2@1288 3@1288 3@1288 2@1288 3@1288 2@1288`,
and zero ragged rows at 1600 / 1440 / 1280 / 1100 / 1024 / 900 / 768 / 600 / 390.

*The responsive break has no breakpoint.* `min-width: 340px` is derived, not
chosen: the longest title ("Microsoft 365 License Decoder") measures 253px by
`Range.getBoundingClientRect()` and the tile spends 81px on its icon and
padding. Below that a third wraps its title onto two lines, which is what
actually makes a tile look cramped. 316px was tried first from an estimate and
wrapped at 1100px wide — measure the glyphs, do not count the characters.

*Two attempts to give the wide tile more to hold were built and withdrawn by
the owner.* First the manifest's `badges` as a row of keys under the
description — they read as chips you could press, one control grammar too many
on a page that opens with a chip row you can. Then the route path pushed to the
far bottom corner; the path came off every tile entirely, being a third
statement of what the title and the link already make. The wide step is
breathing room, and the cadence is what it is for.

*Motion.* The deal-in stagger is now diagonal — the delay is `--rt-r + --rt-c`
rather than a flat list index, so the catalogue crosses the page as a wave. The
tile's border also takes its category hue on hover: the only place `--cat`
leaves the icon tile, and it leaves it only under intent.

**The paste panel learned two more shapes** (owner request, same session). A
bare GUID is genuinely two answers — an Azure role definition id and a Microsoft
365 SKU id are the same 36 characters — so it offers both, RBAC first. A SKU
part number (`SPE_E3`, `ENTERPRISEPACK`) goes to the licence decoder with the
encoder kept behind it, because `detectQueryKind` is deliberately loose and
`DEADBEEF` is not a licence. `paste.js` imports that classifier from the tool's
own lib rather than copying its regex; the 426KB dataset stays behind the
dynamic import inside `loadLicenses()` and never reaches the index. Both deep
links are pinned in the e2e matrix by what they *resolve* to — Contributor and
Microsoft 365 E3 — not just by the rewrite landing.

*The licence branch widened to the shorthand people actually carry.* `SPE_E3`
was the only thing the first cut recognised; typing `E3` still fell to the
encoder. A licence code is one or two letters and one or two digits — `E3`,
`E5`, `F1`, `A5`, `G3`, `P2` — with the family prefix captured away, because
`/m365-licenses/m365 e3` finds nothing: the decoder searches by literal
substring, so the link carries the code alone. The digit is what makes the
shape safe to claim; `BP` for Business Premium is real shorthand but a bare
pair of letters is also `go`, `id` and `ok`, so it stays text. The encoder
stays behind every licence suggestion, because no test here consults the
dataset (426KB is not going on the homepage) and `E7` is code-shaped without
being a licence anyone sells.

*Which surfaced a ranking fault in the tool itself.* Sending short codes to the
decoder made `searchSkus` visibly wrong: a GUID is hex, two thirds of the
catalogue's ids contain "e3" somewhere and some **begin** with it, scoring
1036 against 2000-and-up for a name substring. Searching "E3" answered
"Microsoft Teams Phone Resource Account_USGOV_GCCHIGH" before "Microsoft 365
E3". An id is now matched only by a fragment of eight characters or more — a
length that could only have been copied from one — and an id-only match sorts
behind every name and part-number match instead of competing with them. Same
treatment for service-plan ids, which are GUIDs too.

**The CI failure was not any of this.** `pnpm build` failed on main 20 seconds
in with `Could not resolve './lib/sample.js'`, and the file is on disk: the
author's *global* gitignore carries `sample.*`, which silently swallowed
`src/tools/conditional-access/lib/sample.js` — a real source file the island
imports for its "load a sample" state. Every local build passed because the
file was there; CI checks out a tree without it. Reproduced by building
`git archive HEAD` in a scratch directory (same error) and again with the file
restored (39 pages, clean). A repo `.gitignore` outranks the global excludes
file, so `!src/**/sample.*` puts it back and makes the class of mistake
impossible for anything under `src/`. **The file still has to be committed.**
No other source file is ignored: `git status --ignored` over `src`, `scripts`,
`e2e` and `docs` returns one `.DS_Store` and nothing else.

853 unit + 57 e2e green, lint 0 errors / the same 11 warnings, from a clean
`dist` in CI's own order (install → build → test → lint).

### 2026-08-23 — Session 14: the network bench fills out (18 → 24)

The network shelf had three points: one-record DNS lookup, one-subnet
calculation and registration data. The missing work was what happens around
those answers — mail-policy evidence, DNSSEC chain evidence, set arithmetic,
route origin, cloud range reference data and the zone change before it ships.
Six manifest-driven tools now cover that work:

- **Email DNS Analyser** reads MX, SPF, DMARC, an optional DKIM selector,
  MTA-STS and TLS-RPT together. SPF follows include/redirect graphs, reports
  loops and the ten-query budget, and exposes the evidence instead of turning
  unlike findings into a synthetic score.
- **DNSSEC & Delegation Checker** calculates DNSKEY key tags and DS digests in
  the browser, matches the parent/child link cryptographically, reports the
  recursive AD flag, enumerates NS addresses and checks SOA visibility. Its
  copy is explicit that recursive evidence is not a direct authoritative-server
  probe, and a healthy unsigned delegation is informational rather than
  presented as DNSSEC success.
- **CIDR Workbench** accepts IPv4, IPv6, CIDRs and explicit ranges and performs
  exact BigInt-backed aggregation, range-to-CIDR conversion, subtraction,
  intersection, gap and overlap analysis.
- **BGP & ASN Explorer** separates registration from routing: RIPEstat provides
  origins, collector visibility, related/announced prefixes and RPKI state for
  an IP, prefix or ASN.
- **Azure Service Tags** searches a checked-in Azure Public snapshot by tag,
  region, service or IP and compares old Microsoft JSON releases locally. The
  refresh script records provenance and refuses a tag-count collapse greater
  than 20%. The 2026-08-17 snapshot contains 3,321 tags / 108,863 prefixes.
- **DNS Zone File Linter** parses common BIND master-file syntax, normalises
  record sets and finds SOA/NS, CNAME, MX/SRV target, alias-target, duplicate,
  TTL and CAA faults. Unsupported directives are findings rather than silently
  expanded. Diff compares canonical record sets so formatting does not mask
  the change.

**DNS Lookup became the shared front end for the same DNS core.** It now covers
Overview plus DS, DNSKEY, RRSIG, TLSA, SSHFP, SVCB and HTTPS, can compare Google
and Cloudflare, names RCODE and AD state, and exports raw evidence. DNSSEC-enabled
A responses surfaced a subtle presentation fault in the live browser: the
answer section also carries an RRSIG, which the first cut placed under an “A
records” heading. The panel is now an “A query” and every row carries its
actual type badge.

**The homepage dispatcher widened rather than guessing.** A domain offers DNS,
mail-DNS, DNSSEC, WHOIS, SSL and the Microsoft destinations; a CIDR offers the
calculator, workbench and BGP; a bare IP adds routing and Azure tag reverse
lookup; an ASN goes to BGP. The six new tools take the registry to 24 tools and
44 frozen routes. Documentation tables, sitemap, llms/agents catalogs, WebMCP,
Open Graph cards and help pages remain manifest-derived.

**Two build/runtime traps were caught at the boundary.** The redirect generator
aligned columns with `padEnd` but inserted no literal delimiter. Tool paths
longer than the chosen column fused `/help` and `200` into `/help200`; 66 browser
tests passed while two help routes failed. Redirect rules now always insert
spaces and a built-output test pins all three columns. The zone parser also
removed grouping parentheses with a global regular expression, which damaged
parentheses inside quoted TXT data; the remover now tracks quotes and escapes.

The privacy copy was corrected with the capability change: compute and pasted
data are local by default, while query tools name the public resolver/API or
Worker that receives the queried name or address. No design-system changes were
needed; the established Stacks components held on desktop and at 390×844 with
zero document overflow, and the Impeccable detector returned no findings.

The finish review tightened protocol edge cases before the final run: null MX
is now an explicit no-mail result; SPF ignores mechanisms after `all` and
reports include/redirect targets with no policy as permanent errors, caps the
shared traversal budget and aborts in-flight requests; multi-origin BGP prefixes
validate every origin; resolver comparison includes RCODE while preserving
case-sensitive opaque RDATA; and DNS deep links persist explicit A/Google
history defaults. DNSSEC no longer infers “unsigned” from a validating SERVFAIL.
Zone normalisation preserves quoted whitespace, resolves repeated relative
`$ORIGIN` directives against the origin active for each record, inherits omitted
TTL/class fields, rejects invalid common RDATA before export and clears a diff
as soon as either source changes.

Final verification: 933 Vitest assertions, 68 Playwright tests through
`wrangler pages dev`, production Astro build, live Google DoH / RIPEstat / mail
DNS / DNSSEC workflows, and ESLint at 0 errors / the same 11 warnings.

### 2026-11-13 — Datasheet replaces Stacks

The owner reviewed the site as "not professional enough", chose the Datasheet
direction from three mock-ups, and then steered it: no numbered sections, more
presence without gimmicks, motion, custom icons, and no marketing copy.

**What changed.** Tokens were retuned in `DESIGN.md` and regenerated (names
kept, values changed; new `band-*` and `accent-bright` tokens). Fonts moved to
self-hosted IBM Plex Sans / Mono. `shell.css` was rewritten: an ink band under
the header and page head, a home page of five headed sections of ruled rows
(replacing the flat tile stream and its row cadence, so `rowCadence.js` is
deleted), pill filter chips, a flat footer. `BaseLayout` gained a `band` slot
inside `<main>`. `ui/` components lost their 2px borders and offset shadows.
The icon set in `icons.mjs` is now custom-drawn under the existing keys, plus
`GROUP_ICONS`. Motion: `.rt-rise`, the subnet illustration, the paste-box
ticker, row hovers, and `.rt-enter-surface` re-enabled as a short rise.

**Deliberately kept.** Routes, the share codec, localStorage, the filter's URL
behaviour (`/#network`, `?q=`), the `rt-card` / `data-category` hooks the e2e
suite reads, and the category hues for badges inside tools.

**Tests.** `tokens.contrast.test.js` now pins the Datasheet radii, fonts and
flat lip, measures the band inks, and no longer requires `primary-text` to
differ from `primary` in light (they are the same deep green by design).
`registry.test.js` pins the 1.75px stroke. Two e2e tests were rewritten for
the sectioned index.

**Verified.** 963 Vitest assertions, 68 Playwright tests through
`wrangler pages dev`, the production build, ESLint at 0 errors / 11 warnings,
and the OG cards regenerated from the redrawn `scripts/generate-og.mjs`.

**Not done.** Tool bodies were restyled only through tokens and `ui/`; none
was recomposed.

### 2026-11-13 — One hue, and the first visual tools

**Category colours unified.** All six `category-*` text tokens and
`category-fill-*` blocks now resolve to the accent green, so badges inside
tools match the shell. The tokens and `--cat` plumbing are kept.

**Shared visual components** in `src/components/ui/`: `stat-strip.jsx` (a
ruled row of headline figures) and `validity-bar.jsx` (a lifetime with a "now"
marker). `.rt-grow` in `globals.css` grows a bar from its left edge once.
Filled chart pieces carry `data-viz-fill` so `.rt-ghosted` can neutralise them.
Tabs became underlined rather than a pill tray.

**Tools given a visual.** Subnet calculator: headline strip, a 32-cell prefix
bit map (a split bar for IPv6) and an address-space bar above the divide
table. CIDR workbench: input, comparison and result drawn as lanes on one
address line per family. JWT: the token's three parts in three inks with a
share bar, and a lifetime bar on the analysis tab. Cron: the five fields as
named cells. SSL checker: a validity bar per certificate.

Every chart restates data that is also present as text, and is `aria-hidden`.

**Verified.** 963 Vitest, 68 Playwright, build, lint 0 errors / 11 warnings,
and the subnet, CIDR, JWT and cron visuals in the browser. The SSL validity
bar was not seen with live data: it needs the certificate lookup.


**The ghost stays through a lookup.** WHOIS, DNS, SSL and tenant lookups used
to drop the ghost for a spinner card and then draw the result. `<Ghost>` now
takes `loading`, `label` and `hint`: the redacted shape stays, a mask sweep
runs across it, and the status line above it is the live region.

### 2026-11-13 — Diagrams in place of cards

The owner liked the index's subnet illustration and asked for the same idiom
inside tools. `ui/tree-diagram.jsx` draws a nested list as a tree on a piece of
the ink band (`.rt-diagram`, `.rt-tree`, `.rt-node` in shell.css); connectors
are pure CSS from the list structure, nodes arrive level by level, and a node
with an action is a real button. New tokens `band-warning` / `band-error`
carry status on the band.

- **Subnet calculator:** the divide is an interactive tree — press a block to
  split it, press a dashed parent to join. It replaces the address bar added
  earlier the same day (`AddressMap.jsx`, deleted). The table stays beneath.
- **DNSSEC checker:** parent zone, zone, then keys and name servers; the key
  the parent's DS matches is drawn in the accent.
- **BGP explorer:** covering prefix, the prefix, its origin AS with RPKI state
  and more specifics; for an ASN, the AS and its prefixes (capped at six).

The subnet island test now looks in the table for row text, since each block
appears in the tree as well, and gained a test that drives the tree.

**Diagrams moved to Pele.** At the owner's suggestion the hand-rolled CSS list
tree was replaced the same day by `pele` (flowchart type only, ~63 kB gzipped,
loaded only by tools that draw). `TreeDiagram` kept its props, so the subnet,
DNSSEC and BGP diagrams changed by a few lines each and gained edge labels and
second-line detail. `FlowDiagram` takes raw Mermaid, used first by the Email
DNS analyser: the six checks grouped as routing / authentication / transport,
with SPF and DKIM pointing at DMARC. Actionable nodes are given button
semantics after each render and answer click, Enter and Space.

**Diagrams everywhere they fit, and they move.** After adopting Pele the owner
asked for the rest. Added: Conditional Access (each policy as who → what → when
→ outcome, with exclusions and the policy state on the last link), SSL
(certificate chain ordered by issuer, days left per link), Tenant Lookup
(tenant → domains, sign-in, type), Microsoft Portals (tenant → portal families
with counts), Cron (the per-minute checks; day-of-month and day-of-week drawn
in parallel when both are set, because cron ORs them), JWT (format → algorithm
→ time claims → signature, with "not checked" drawn as plainly as "invalid"),
and DNS Lookup (a sequence diagram of each resolver query and answer). The
CIDR workbench's range lanes became a Pele Gantt chart with addresses for
dates. Sequence and Gantt are registered only by the tools that use them.

`FlowDiagram` now choreographs every drawing: nodes pop in order, solid
connectors draw themselves, dotted ones drift, Gantt bars grow. A redraw only
animates nodes whose text is new. All verified in the browser with live data.

### 2026-11-14 — Refinement pass: every page at 390px and 1440px

The owner asked for a full review on mobile and desktop. Every page was
captured at both widths with Playwright (deep-linked so results were on
screen), with an in-page audit for sideways overflow, touch targets and type
under 11px, and then read by eye. No page scrolled sideways; the faults were
elsewhere.

**Shell.**

- *Help pages clipped their prose on a phone.* `.rt-tool-body` is a grid with
  an implicit `auto` track, which is as wide as its widest unbreakable child;
  the jump-chip row is nowrap, so the article was laid out 512px wide inside a
  375px screen and cut off by an ancestor. Now `minmax(0, 1fr)`. The audit did
  not catch it (nothing overflowed the document) and lint could not.
- *Page actions moved onto the band.* Help was a button on a row of its own
  under the band on all 24 tools. `ToolLayout.astro` now prerenders the action
  row beside the breadcrumb with Help in it, and `ToolIsland` portals a tool's
  own action (the two share buttons) into the slot beside it.
  `src/bridge/ToolHelp.jsx` is deleted. The tool starts about 50px higher.
- *Phone gutter 32px to 20px*, tighter band and body padding below 600px.
- *Touch targets.* `.rt-tap` (globals.css) gives every `Button` and
  `TabsTrigger` an invisible 44px target on coarse pointers without changing
  how they are drawn. The switch, the breadcrumb links, the footer links and
  the toast close button got the same treatment.

**Shared UI.**

- *Diagrams.* Pele scales to the panel, so a seven-leaf tree was a 262px
  smudge on a phone. `FlowDiagram` now holds a floor of 85% and scrolls the
  panel, centred on the root; a top-down drawing is turned on its side only
  when that removes the scrolling.
- *Tabs.* `TabsList` owns its layout: full-width hairline, words ranged left,
  sideways scroll when too long. Eight call sites had overridden it with
  `grid grid-cols-N`, which stretched two tabs across 1200px on cron and
  stacked three on a phone on azure-naming.
- *Header rows.* 47 `flex justify-between` title-and-action rows now wrap.

**Tools.** See `docs/BEHAVIOR_CHANGES.md` for the user-visible ones. Also:
`break-all` in table cells replaced (it collapsed the M365 GUID column to one
character and made each row 130px tall, a 7,839px page; it split IPs
mid-octet in the subnet table); the SSL checker's 3px Stacks-era input frame
replaced with the standard field-and-button row; Microsoft Portals' nested
tenant card flattened to a ruled block and its `hover:shadow-md` removed;
password-generator card titles brought from `headline-md` to `title-sm`.

**Verified.** 965 Vitest, 68 Playwright, build, lint 0 errors / 11 warnings.
Every page re-captured at both widths in light, and a subset in dark.
WHOIS, SSL and tenant lookups could not be seen with live data locally: the
workers refuse the `127.0.0.1` origin.

**Not done, noted for later.** Form fields are 36px tall on touch (the 44px
target covers buttons and tabs only). The index's filter chips scroll sideways
on a phone with no edge fade to say so. Buzzword Ipsum still opens empty.
"Azure Cloud Shell" appears in two portal catalogues and so twice under "All".
The data converter's input is a screen tall on a phone before the output.

### 2026-11-14 — A new mark, on the same green

The owner asked for a new logo and colour scheme. A subagent produced three
directions under `design/proposals/2026-11-identity/` (Hex / Copper, Block /
Cyanotype, Ligature / Iris), each with SVG marks, a measured palette and a
preview page. The owner chose the Hex mark, kept Datasheet's green, and asked
for the hexagon to be a little larger.

`SiteMark.astro` is now two filled paths (key in `currentColor`, bolt in
`--rt-mark-bolt`) rather than a stroked outline. `scripts/generate-icons.mjs`
is new: it lifts the drawing from that file and the colours from the token
layer and writes `logo.svg`, `favicon.ico` (16/32/48) and the three PNGs, so
there is one drawing and no hand-kept copies. `generate-og.mjs` sets the two
inks instead of a stroke. None of the proposal's palettes was adopted, and its
Plex Mono wordmark was not either: the header keeps Plex Sans.

Seen in the header and footer in both themes, at 16-48px as a favicon, and on
an OG card. Not seen on a real phone home screen.

### 2026-11-14 — One same-origin API for the three lookups

The owner asked whether the WHOIS, SSL and tenant workers could become a
single API that works from the local dev server and is otherwise callable only
by the website. Until now they could not be exercised locally at all: each
worker refused `http://localhost:4321` and `http://127.0.0.1:8788`, so those
three tools were never seen working in development.

**What changed.** The three lookups are Cloudflare Pages Functions in
`functions/api/` (`ssl.js`, `whois.js`, `tenant.js`), served by the Pages
project itself at `/api/*`, with one shared guard in `functions-lib/http.js`.
`apiConfig.json` points at the relative paths and `buildUrl` learned to resolve
them. `astro dev` proxies `/api` to `pnpm dev:api` (`wrangler pages dev`);
secrets come from a gitignored `.dev.vars`. The API catalog, the generated
`agents.md` text, the docs and `AGENTS.md` describe the new layout. The old
workers and their configs were not touched and are still deployed.

**Checked against Cloudflare's documentation before building.** `_redirects`
is not applied to requests a Function serves, and no rule in the generated
file matches `/api/*`, so the param rewrites and the API do not meet. Pages
generates `_routes.json` from `functions/`; compiled locally it includes
exactly `/api/whois`, `/api/tenant` and `/api/ssl`, so every page and asset is
still a free static request. `build.format: 'file'` has no interaction with
Functions routing. Nothing blocked the recommended shape.

**Decisions worth keeping.**

- *The shared module is outside `functions/`.* Every file in that directory is
  a route; the docs give no convention for excluding helpers, and they do show
  importing from outside it. Tests live in `src/test/functions/` for the same
  reason, which also needed no Vitest config change.
- *No `ALLOWED_ORIGINS`.* "The site" is the origin of the request URL, so
  production, `www` and every preview accept exactly themselves. One secret
  per worker, set three times and able to drift, became none.
- *Local mode is read off the request, not configured.* A loopback `Origin` is
  accepted only when the function's own URL is loopback — true under
  `wrangler pages dev`, impossible once deployed. Nothing that mentions
  localhost ships.
- *No `wrangler.toml`.* With `pages_build_output_dir` it becomes the source of
  truth and locks the dashboard's fields; the build settings and secrets
  already live there.
- *The port is a replay, not a rewrite.* Each test rebuilds the upstream data
  from a response captured from the production worker and requires the handler
  to return that response. The suite passed on its first run against all seven
  fixtures, which is the evidence that the logic moved intact — and it is why
  several known quirks moved with it (see `BEHAVIOR_CHANGES.md`).
- *"Callable only by the site" is stated as what it is.* No CORS, plus
  `Sec-Fetch-Site` and `Origin` checks, keeps other sites out and is tested in
  a real browser. It is not privacy: `curl` can forge both headers. The docs
  say that in as many words and name rate limiting as the control.

**Verified.** `pnpm test` 1062 passing (91 of them new, in
`src/test/functions/`); `pnpm lint` 0 errors, 11 warnings; `pnpm build`;
`pnpm test:e2e` 90 passing on a fresh `wrangler pages dev dist`. In a browser
against that runtime: `/whois-lookup/github.com` returned the live RDAP record
through `/api/whois`; `/tenant-lookup/microsoft.com` and
`/ssl-checker/github.com` returned live results through their unauthenticated
paths (no Graph or SSL Labs credentials were available, so the tenant ID and
the SSL Labs grade were **not** seen locally — those paths are covered by the
replay tests only). `pnpm dev` with the proxy returned a live WHOIS result at
`localhost`. From another origin, Chromium sent `Sec-Fetch-Site: cross-site`,
the function answered 403 with no CORS header, and the page's `fetch` rejected.

**Left for the owner.** Add the five secrets to the Pages project and
redeploy; add a rate limiting rule for `/api/`; retire the three old workers
and their DNS records once their traffic has stopped; decide what to do about
`buzzwords.js`, a public API whose hard-coded allowlist still names
`localhost:5173` and `localhost:3000`. Not deployed and no secret set from
this session.

**Same day, after review: the port had carried a dead SSL Labs path.** The
session that asked for this work found that `/api/ssl` never reached SSL Labs:
`analyze` answers 400 without an `email` header, and the checked-in worker —
and so the port — read `SSL_LABS_EMAIL` without ever sending it. Reproduced
with one unauthenticated request, and confirmed against SSL Labs' v4
documentation (`email` mandatory on `analyze` and `getEndpointData`; 441 for an
unregistered address). The replay test had not caught it because it mocks SSL
Labs and the mock did not care about headers; it now asserts the header on
every call that needs it and its absence on `info`.

Two lessons for the record. The earlier note in this entry that the replay
passing "is the evidence that the logic moved intact" was true and beside the
point: the logic that moved was wrong, and only the *deployed* worker, which
has drifted from the source, was right. And the README had recorded "the email
is required to be set but is not sent anywhere" as a curiosity instead of
treating it as the fault it was.

Fixed in the function only: the email goes on the calls that need it and is
never logged; a fallback now carries a `statusMessage` when SSL Labs is
unconfigured or refuses the address, so the two failures an owner can fix no
longer look like a grade-`T` certificate. `cloudflare-worker/ssl.js` is left as
it is. Still not verified against the real SSL Labs API from this session —
that needs the registered address, which only the Pages project will hold.

### 2026-11-14 — Both changes live, and the old workers retired

PR 35 (the same-origin API) merged first and deployed; PR 34 (the refinement
pass and the hex mark) took `main` in, with one conflict in this log, and
merged after it.

Getting Graph working took three preview builds. The first was built before
`GRAPH_TENANT_ID` existed in the preview environment (Pages binds secrets at
deploy time). The second had all three values and Microsoft refused the token
with a bare 400, so the function was changed to log Microsoft's `error` and
`error_codes`. The third named it: `unauthorized_client` / `700016`, a client
ID that is not an application in the tenant. With the two IDs re-entered the
fourth preview returned a tenant ID, and production did the same after merge.

`ssl-checker`, `whois-lookup` and `microsoft-tenant-lookup` were then deleted
with `wrangler delete`, at the owner's instruction, and their sources and
configs removed from the repo. The three hostnames no longer resolve.
`buzzword-generator` is untouched and answers `/health`.

The Buzzword Ipsum tool's API panel showed `buzzwords.russmckendrick.com`,
which does not connect, and documented `/api/phrases`, `/api/adjectives` and
`/api/health`, none of which the worker serves. It now gives
`buzzwords.russ.tools` and the real routes (`/generate`, `/words`, `/health`)
with their parameters, each checked against the deployed worker. The rate-limit
claims were removed: the worker has no rate limiting.

### 2026-11-14 — The Subnet Calculator plans by size

The manifest has listed `vlsm calculator` as a keyword since the tool replaced
the Network Designer, and a gap analysis found nothing behind it: there was no
way to say "500, 120, 60 and 2 hosts" and be handed the subnets. The Divide
panel now has **Plan by size**.

- **The allocator is `lib/plan.js`, and it returns splits.** `planSubnets` sorts
  the requirements largest first and walks one cursor from the start of the
  parent. Because the sizes are descending powers of two the cursor is always
  aligned for the next block, so there is no search. The answer is the set of
  ancestor keys to split, which is the state `lib/divide.js` already holds. The
  tree, the table and the share link show a plan without knowing one was made,
  and splitting or joining by hand afterwards just works. The test replays every
  plan through `leaves` and `pruneSplits`.
- **Two hosts is a `/31`.** The brief was "usable = size minus 2, with /31 and /32
  as the tool already does", and `ipv4Details` calls a `/31` two usable hosts. That
  makes a `/30` unreachable by host count (2 fits a `/31`, 3 needs a `/29`), so a
  line may give a prefix instead: `link /30`. The same syntax is the whole of the
  IPv6 input.
- **Names are the only new state.** `names` is a map of leaf key to label, set by
  a plan, shown as a Label column and on the block in the tree, and added to the
  share payload only when a current leaf has one. An unnamed divide therefore
  encodes to the bytes it always did; the island test pins that against the
  captured `e2e` fixture, which was not edited. Names arrive from a URL, so they go
  through `cleanName` on the way in, CSV cells that a spreadsheet would run as a
  formula are quoted, and Pele was checked to escape label text before names were
  put in the diagram.
- **The planner is a disclosure, not a tab.** A "By hand / By size" tab pair would
  have one empty panel. The button sits beside Copy share link and opens the list
  above the tree. The list is a textarea, one requirement per line, because a
  column pasted from a spreadsheet is the common case and five small inputs on a
  phone is not.
- **Export** is `lib/planExport.js`: Download CSV and Copy as Markdown under the
  table, for every row of the divide as it stands.
- **`plan_subnets`** is the second WebMCP tool, in `lib/planTool.js`. Its result
  has no BigInt in it (totals are digit strings) and carries a share URL that
  reopens the plan. `parseInput` and the root derivation moved to `lib/parse.js`
  so the island and the tool share them.

Checked in Chromium at 390px and 1440px in both themes with a five-line plan in
a `/22` (12 blocks, 23 nodes). At 390px the tree holds at the 85% floor and
scrolls inside its panel, opening centred; the page does not scroll sideways.

A plan is a set of binary splits, so every allocation leaves the unused
siblings on its path as free blocks: three IPv6 lines ending in a `/127` inside
a `/48` make 80 rows. That is past the 32 blocks `SplitTree` draws, and it used
to return nothing; it now says how many blocks there are and that the table has
them.

Noticed and not changed: the table indents each row 16px per level, and a plan
ending in a `/31` is nine levels deep, so on a phone the deepest rows start
with the subnet off to the right until the table is scrolled. The indent
predates this work.


### 2026-11-14 — Certificate & CSR Decoder (24 → 25)

The gap: `ssl-checker` only reads a certificate off a live public host, through
the API. Nothing read one you already hold. `/cert-decoder` does, entirely in
the browser: paste or drop PEM (or bare base64, or a DER file) and it decodes
certificates, a chain, or a PKCS#10 request.

**The parser.** `@peculiar/asn1-schema` + `asn1-x509` + `asn1-csr`, with
`asn1js` as their peer. Measured by bundling each candidate with esbuild:

| Candidate | min+gzip |
|---|---|
| `asn1js` alone (generic tree, everything else by hand) | 17 kB |
| **`@peculiar/asn1-schema` + x509 + csr** | **26 kB** |
| `@lapo/asn1js` (ships its whole OID database) | 35 kB |
| `@peculiar/x509` (adds tsyringe and reflect-metadata) | 48 kB |
| `pkijs` | 86 kB |

The schema set is the smallest thing that gives typed names, times, general
names and extensions, and it is maintained (3.0.0 on 2026-10-26). The built
island chunk is 135 kB, 37.7 kB gzipped, parser and sample included. RSA
modulus length and the EC curve are read with `asn1js` directly instead of
adding `asn1-rsa` and `asn1-ecc`. The OID tables (`lib/names.js`) are ours and
deliberately short: an unknown OID is shown as the OID.

**Shape.** `lib/pem.js` is dependency-free because the index imports it;
`lib/x509.js` decodes; `lib/chain.js` orders and judges; `lib/decode.js` is the
one entry point the island and the WebMCP tool (`decode_certificate`) share.
The chain is ordered by following issuer names to subjects, so a bundle pasted
root first still reads leaf to root, and a link is broken when the names do
not match **or** when both key identifiers are present and disagree (the
renewed or cross-signed CA with the same name, which name matching alone
passes). Expiry, not-yet-valid, a 30-day warning, a bundle not sent leaf
first, MD5/SHA-1 signatures and RSA under 2048 bits are findings; a missing
root is a note, not a fault. **Signatures are not verified** and the page says
so in the diagram caption, the success finding and the help.

**Fixtures.** `src/tools/cert-decoder/fixtures/` holds a three-certificate
chain (RSA root, P-384 intermediate, P-256 leaf with every SAN form), an
unrelated Ed25519 root and an RSA request, made by `generate.sh` beside them
with the keys thrown away. Every expectation in `x509.test.js` was read off
`openssl x509 -text`, `-serial` and `-fingerprint`. The chain is also the
page's **Load sample**, so the leaf runs to 2036. The decoder was also run
over the live chains of github.com and wikipedia.org (41 SANs) and agreed
with openssl on subject, issuer, serial, dates and SHA-256.

**The paste panel.** A PEM block on the index dispatches here, and it is
tested *before* the 2000-character limit because a certificate is the one
thing pasted there that is legitimately longer. The single-line field strips
or spaces the newlines, so `splitPem` reads armour with any whitespace or
none. It travels as `/cert-decoder#pem=c.<base64url>~c.<…>~r.<…>` — in the
fragment, so the "nothing is uploaded" claim survives the hand-off — and
`toFragment` cannot carry a private key. **That fragment format is now a link
people can share, so treat it as frozen.**

**Private keys.** A `PRIVATE KEY` block is recognised, its body dropped at
once, never decoded, and reported as a warning.

**Phone.** The detail list is ruled rows: label beside value from `sm` up,
label above value below it. Every token that must not break is its own
`whitespace-nowrap` span — hex in eight-byte groups with a `<wbr>` between,
so a fingerprint wraps between bytes and nowhere else — and a value cell
scrolls inside itself when one token is wider than the screen (a 67-character
CA-issuers URL). Checked with Playwright at 390 and 1440 in both themes with
the fixture chain, a broken chain, a request and github.com's real chain:
`scrollWidth` equals the viewport everywhere, and a walk of every text node
found no word laid out on two lines.

**Counts that moved because a tool was added:** `registry.test.js` (25 tools,
45 frozen routes), `e2e/deeplinks.spec.js` (25 cards, "Security 5"),
AGENTS.md, PRODUCT.md and the workers README. A paramless tool adds no line
to `_redirects`; `/cert-decoder` and `/cert-decoder/help` are static files.

Noticed and not fixed: the paste panel offers a pasted private key to the
Base64 encoder like any other text, which puts it in a URL path; and the
panel's placeholder was already wider than the field at 390px before "PEM"
was added to it.

### 2026-11-14 — Four gaps filled inside existing tools

A review listed things the existing tools could not do. Four of them lived
inside tools that already exist, and each landed as one commit on
`feat/tool-gaps` with its logic in the tool's `lib/`, tests, a help-page
update and a `BEHAVIOR_CHANGES.md` entry. No package was added.

**CRON: upcoming run times.** `lib/schedule.js` is a pure function of
(expression, from-date): it expands each field to the set of values it
allows, then walks month, day, hour and minute in turn, in UTC, and stops
five years out. `0 0 30 2 *` therefore answers "never runs" at once
instead of scanning 2.6 million minutes. Both tabs show the next
five runs in local time with UTC beside each and the wait until the first.
Two decisions were not in the brief. The schedule is read against UTC by
default with a "This device" switch, because cron has no timezone and a list
of times is only true for one clock. And "restricted" follows Vixie cron: a
field that starts with `*` (so `*/2`) is not restricted, which changed what
`CronFlow` draws for that case so the diagram and the list cannot disagree.
The validator now reads `JAN`-`DEC` and `SUN`-`SAT`, and the Validator tab
checks what is typed rather than the builder's expression.

**Password Generator: passphrases.** The island had no `lib/`; generation
and the strength maths moved out verbatim into `random.js`, `password.js`
and `strength.js` and were pinned before anything was added. Passphrase mode
draws from the EFF large wordlist with the same rejection-sampled
`crypto.getRandomValues` helper, and its entropy is `words * log2(7776)`
(plus `log2(10)` for an appended digit), never the character-pool sum. The
list is committed byte for byte (SHA-256 in `public/licenses/`), loaded by
dynamic import, and checked on load to be 7,776 different words. A test also
proves no word begins another, so "no separator" loses nothing. The licence
needed one correction to the brief: the list was published under CC BY 3.0
US, but EFF's copyright page today says CC BY 4.0 International. The notice
records both; either way it is attribution, which is given. Moving the code
surfaced a real bug: the guaranteed character of each class ignored the
"exclude similar" and "exclude ambiguous" settings. It was pinned as
KNOWN-BUG in the feature commit and fixed in the next one on the same branch
(the guaranteed characters are drawn from the filtered classes, and a class
that filtering empties has its guarantee skipped).

**JWT: the issuer's published keys.** `lib/issuer.js` does OpenID discovery
and `lib/signature.js` verifies. The tool's promise is that tokens never
leave the tab, so the feature was built around what could be said truthfully
before the button is pressed: two GETs, no credentials, no referrer,
redirects refused, the token in neither. One thing could not be promised in
advance, that both requests go to the issuer's own host, because `jwks_uri`
is the issuer's choice (Google's is on `www.googleapis.com`). So the second
request is made automatically only when the host matches; otherwise the tool
stops, names the host and asks. Verification switched from `jwtVerify` to
`compactVerify` so an expired token with a good signature is "verified"
beside "expired", and the diagram's Signature step now has three honest
states. The old code reported an unsigned token as verified.

**Data Converter: CSV and XML.** CSV is a small state-machine parser in the
tool (the markdown table tool's parser splits on newlines first and is
pinned as it is, so nothing was lifted into `core/`). Quoting carries the
types: text that looks like a number is written quoted and a quoted cell is
never inferred, which makes JSON to CSV to JSON exact. XML uses `DOMParser`
and `XMLSerializer` with the `@name` / `#text` / repeated-siblings mapping.
One step past the brief: a top-level list is written as `<rows><row>`
rather than refused, because otherwise CSV could never become XML. The
BigInt gotcha turned out to be a live crash, not a caution: any TOML document
with a whole number failed to convert to JSON or YAML. `toPlainData` fixes
that for all five outputs.

Verified: `pnpm test` 1447 passing (was 1080), `pnpm lint` 0 errors and the
same 11 warnings, `pnpm build`, `PW_PORT=8818 pnpm test:e2e` 90 passing.
Each tool was driven in a browser at 390px and 1440px in both themes; the
JWT fetch was exercised against a live issuer (discovery, the cross-host
question, the key set) and against a refusal.

Left for whoever merges the parallel branches: the test and tool counts in
`AGENTS.md` (other branches add tests and tools too, so they want counting
once).

### 2026-11-14 — Three developer utilities: Hash & HMAC, UUID / GUID, Timestamp

A gap analysis found the Developer group held four tools and none of the three
utilities engineers reach for most. All three are added as ordinary manifest
folders (`hash`, `uuid`, `timestamp`), which takes the registry from 24 to 27
tools and the frozen route list from 44 to 50 (`/hash/:input`, `/uuid/:value`,
`/timestamp/:value` and their bare paths). No runtime dependency was added.

**Hash & HMAC (`/hash`).** SHA-1/256/384/512 and HMAC go through WebCrypto. MD5
is a small incremental implementation in `lib/md5.js`, tested against the RFC
1321 suite and against `node:crypto` at every length around the block and
padding boundaries; HMAC-MD5 is built on it. Results update as you type. A file
is read in 2 MB slices so the page stays responsive and MD5 is fed as it goes,
but `crypto.subtle.digest` is one-shot, so the whole file still has to be held
in memory for the SHA family. That is why there is a 512 MB limit, and the help
page says so instead of implying streaming. The compare field checks a pasted
digest against all five results in both encodings and, when nothing matches,
names the algorithm the value is the right length for.

**UUID / GUID (`/uuid`).** v4 from `crypto.randomUUID()`, v7 from a generator
that is strictly ascending inside one millisecond (a 12-bit sequence in
`rand_a`, borrowing the next millisecond when it is spent). The page opens with
one UUID already made. The decoder reads version and variant, the timestamp of
v1, v6 and v7, and the clock sequence and node of v1 and v6; its cases are the
examples in RFC 9562. `/uuid/:value` opens the decoder.

**Timestamp (`/timestamp`).** Seconds or milliseconds are chosen by digit count
and the choice is always stated under the field, with a unit override. Zone
arithmetic is `Intl.DateTimeFormat` only; `date-fns` (already a dependency)
parses ISO 8601 and words the relative time. A value with no offset is read in
the chosen zone, not the device's, so the picker and the note agree. With the
field empty the result follows the clock.

**Shared surface.** Two components were added to `src/components/ui/` because
all three tools needed them: `copy-button.jsx` (confirms in place with a tick;
only a failure toasts, so a page of ten copy buttons does not stack ten toasts)
and `value-list.jsx` (a ruled description list of named, copyable values).

**Paste panel.** A bare GUID gains a third chip (UUID Decoder, after Azure RBAC
and M365 Licences), and a bare 10- or 13-digit number is a timestamp. Ten
digits is also a legal 32-bit AS number, so BGP Explorer stays behind the
converter for those. Logged in `BEHAVIOR_CHANGES.md`.

**Found by looking, not by lint.** At 390px a braced UUID (38 characters at
13px mono) was 12px wider than its row and every row grew its own scrollbar;
the list's type now scales with its container between the `data-sm` and
`data-md` sizes. `ValueRow` first put the copy button beside the value, which
wrapped a plain UUID at its last hyphen on a phone; the button now sits on the
label line there, so the value has the full measure. The decoder also opened
with a `StatStrip` that restated the rows under it and stacked three tall cells
on a phone; it was removed.

Checked at 390px and 1440px in both themes. `pnpm test` 1247, `pnpm lint` 0
errors and 11 warnings, `pnpm build` clean, `pnpm test:e2e` 98 including the
help matrix and five new deep-link tests.

Not done: hashing files over 512 MB (would need pure-JS SHA to stream), a hex
or Base64 HMAC key, and UUID v1/v3/v5 generation.

**After taking `main` in.** This branch landed last of the day's wave, behind
the Subnet Calculator planner, the Certificate & CSR Decoder and the four gaps
filled in existing tools. The counts above were this branch alone; with
everything together the registry holds 28 tools and the frozen list 51 routes,
`pnpm test` is 1732 and `pnpm test:e2e` is 99. The overlaps were all additive:
the paste panel keeps the PEM rule and gains the GUID third chip and the
timestamp rule, and the placeholder now names both PEM and timestamp.

### 2026-11-14 — The Azure KQL Query Builder, rebuilt

The owner's brief was one line: the tool is horrible, rebuild it from the ground up.
No specifics, so the first job was finding out what "horrible" was made of.

**What was wrong.** Using it at 390px and 1440px turned up more than taste:

- Application Gateway could not produce a query at all. Its own default
  (`Category: ApplicationGatewayAccessLog`) failed its own validation, because the
  template's options were strings and the validator read `option.value`. The same
  mismatch drew two dropdowns with four blank options.
- The AVD client-address filter named `ClientIPAddress`, a column `WVDConnections` does
  not have.
- Nothing was escaped: a user name of `bob" or 1==1 //` closed the literal.
- Editing a favourite deleted it. The handler removed it from the store and pushed the
  edited copy onto the props array in a timeout.
- The flow was four tabs and a Generate button around four templates of one shape.
  At 390px the query began 1,474px down the page, after a button press.
- Labels were regexed out of column names ("Client I P Address", "http Status_d"), the
  query block was a hard-coded dark Prism theme in both site themes, and the page still
  used the two-column split that was withdrawn everywhere else.

**The shape of the replacement.** One column, no Generate button: service and scenario,
time range and rows, filters, and the query directly under them, rebuilt on every
change, with one sentence saying what it returns. A second tab, **Write KQL**, is a
plain editor with the same highlighting; **Edit as KQL** carries a built query into it.
Saved and recent queries sit below as two lists. The order is controls then query on
purpose: with the query above the filters, a filter becoming valid adds a line above
the field being typed in and moves it.

**Typed filters, from a schema that is data.** `scripts/refresh-kql-schemas.mjs` reads
each table's page in the Azure Monitor table reference on Microsoft Learn and writes
`src/data/microsoft/azure-monitor-tables.json`: 28 tables and 997 columns with their
types. `lib/columns.js` adds only what the reference cannot say in a type: which
string columns are IP addresses or ports, and which take one of a documented set of
values. Operators follow the type. A value that is wrong says why and its filter is
left out, so the output always parses; a value that is right is written through
`stringLiteral` or `verbatimLiteral`, which follow the Kusto string rules as Learn
states them. `catalog.test.js` fails if any scenario, filter or note names a column
the reference does not list, and it earned its place inside the first hour by catching
a `DestinationIp` note on `AZFWApplicationRule`, which has no such column.

**Coverage.** Twelve services and 73 scenarios at first (see the steer below), in three shapes: rows, top-N
summaries and time charts whose bucket follows the time range. Every scenario's exact
query is pinned in `lib/fixtures/scenarios.json`, read once by eye before pinning.

**Three things left out, each on the evidence.**

- *Open in Log Analytics.* Microsoft documents no deep-link format. The ones the
  portal emits (`.../LogsBlade/resourceId/<id>/source/LogsBlade.AnalyticsShareLinkToQuery/q/<gzip+base64>`)
  are known only from community posts and all need a workspace resource ID.
- *A pipeline diagram.* The query is already a top-to-bottom pipeline of five to
  eight lines and the sentence above it does the explaining. A diagram would restate
  it and push it off a phone.
- *NSG flow logs.* `AzureNetworkAnalytics_CL` is a custom table outside the table
  reference. VNet flow logs (`NTANetAnalytics`) are in.

**Where the documentation disagrees with itself, the query hedges.** The traffic
analytics schema page gives `FlowStatus` as both a letter and a word depending on the
section, so the denied-flows scenario filters `in ("Denied", "D")`. The activity log
schema says a status is `Failed`; workspaces also hold `Failure`. That scenario takes
both. Sets of values documented in lower case (`member`, `failure`) compare with `=~`
because the data is not reliably that case.

**Contracts.** The three routes and the four old ids resolve. A share link and a store
captured from the old tool in a browser, before a line changed, are a fixture replayed
by unit and e2e tests. Old data is read once into `rt:azure-kql:library` and left
where it was. Custom templates could not survive as templates, since their fields were
free-text column names with nothing behind them, so each becomes a saved KQL query.
The ledger entry lists every visible difference.

**Smaller things.** `build_kql_query` is registered through `useWebMCPTool` and lists
the catalogue when called with nothing. Radix's empty `onValueChange` echo, which bit
the Subnet Calculator, is guarded on every select here. `zustand` had no other user and
is removed, as is the shared `prism-kql.js` grammar nothing loaded. The five
`exhaustive-deps` warnings went with the old island: lint is 0 errors, 6 warnings.

**The owner's steer, the same day: more services, more interactive, slicker.**

- *More services.* 12 became 34, 73 scenarios became 181, over 69 tables and 2,729
  columns: Front Door, DNS query logs, Bastion, Entra ID Protection, Graph activity,
  Sentinel and Defender alerts, Windows security events, CEF, Defender XDR, Microsoft 365,
  Intune, Azure SQL, Cosmos DB, Backup, the workspace's own usage and query audit, the
  Windows event log, syslog, performance counters, updates, Application Insights, API
  Management, Functions, Container Apps and Container Registry. Front Door has no
  resource-specific table in the reference, so it is queried through `AzureDiagnostics`
  with the two category names Learn's Front Door page gives. The reference rarely lists a
  column's values, so the values new scenarios filter on (`LogonFailed`, `Closed`,
  `Needed`, `Failed`, syslog severities) come from each product's own documentation and
  are offered as suggestions, not enforced; where Learn does list them
  (`AADUserRiskEvents.RiskLevel`, `FunctionAppLogs.Level`) they are a set.
- *More interactive.* One searchable scenario field (`/` opens it) replaces two selects.
  Time is four one-tap buttons plus the rest. Any scenario can be counted by up to four
  columns or drawn over time. Filters are added from one-tap column chips and can be
  switched off without deleting them. Every line of the query is a control that jumps to
  what wrote it, which is the pipeline view the query already was.
- *Slicker.* The page opens on a real query and remembers the last one, so there is no
  empty state and the `<Ghost>` went. The query moved directly under the main controls
  and is pinned on a tall desktop window while the filters scroll; its block reserves
  seven lines so adding a filter does not move the page. A changed line is highlighted
  for under a second, new rows ease in over `--duration-settle`, and the copy button
  says "Copied" itself. All of it sits under the reduced-motion floor in `globals.css`.
  On a phone a filter row is about 100px, down from about 190.

Verified on the branch with `main` (through PR 41) merged in: `pnpm test` 2085 passing,
`pnpm lint` 0 errors and 6 warnings (was 11), `pnpm build`, `PW_PORT=8830 pnpm test:e2e`
94 passing, `pnpm generate:docs` and `pnpm generate:og` run (one card changed). The tool
was used in a browser at 390px and 1440px in both themes: building, an invalid then a
valid filter, a custom range, a time chart, saving, renaming, deleting, copying, sharing,
and opening the captured old share link and an old store with a favourite, a history
entry and a custom template.

After `main` moved again (PR 39, three more tools) it was merged in once more and the
checks re-run: 2251 unit tests, 0 lint errors and 6 warnings, a clean build, 102 e2e.

Not verified: no query was run against a real Log Analytics workspace. Names are from
Microsoft Learn; data in a given workspace depends on its diagnostic settings. The phone
checks were an emulated 390px touch viewport, not a handset.

Left for whoever merges the parallel branches: the test and tool counts in `AGENTS.md`.

### 2026-11-14 — The index gets a memory

A review of the index noted it knew nothing about the visitor: twenty-eight
tools, the same order for someone who uses three of them daily as for someone
arriving cold. It now keeps two lists, in `localStorage` and nowhere else:
tools the visitor pinned, and tools they recently opened.

**Storage.** `rt:shell:pinned` and `rt:shell:recent`, each a JSON array of tool
ids. Ids rather than paths, so a retired tool is skipped at draw time instead of
becoming a dead link, and comes back if the tool does. Recents are stored to
twelve and shown to six after the pinned ones are taken out: with a cap of six
on the stored list, someone with six pins would never see a recent at all.
`src/shell/yourTools.js` holds all of it and is unit-tested as a pure module
(35 tests). `ToolLayout.astro` records the visit from one small script, so no
tool knows about it; help pages use `BaseLayout` and so are not counted.

**The strip.** Between the band and the filter row: Pinned, then Recent, each a
labelled row of small links, with "Clear" ranged right on the Recent row. With
nothing to show it is `hidden` and takes no room, and the e2e suite measures
that the filter row still starts 36px under the band.

It is drawn **before first paint**. The links are prerendered into a
`<template>` and an inline script immediately after the strip's markup clones
the stored ones into place. That script is not a second implementation:
`YourTools.astro` stringifies `paintStrip`, `planStrip` and `parseIds` out of
the tested module, which is why each of the three takes everything it needs as
an argument. A unit test evaluates the inlined source on its own to hold that
line. Measured in Chromium, a load with stored tools reports the same
layout-shift score as a load without, at 1440px and at 390px.

Two things that looked simpler were tried on paper and rejected. Prerendering
the links as hidden anchors puts a second `a[href="/subnet-calculator"]` ahead
of the catalogue's, which fails the existing index tests in strict mode; the
template keeps them out of the document. And nesting the pin inside the row is
not possible, because the row is the link: `ToolRow.astro` wraps the row and
the pin as siblings in `.rt-row`, which also takes over the
`view-transition-name` so the pin travels with its row when a chip refilters.
`ToolCard`'s `travel` prop went with that; /404 never used it.

**The pin.** One per row, 32px with the 44px `.rt-tap` target, shown on hover or
focus where there is a pointer, always on touch, and always when pinned. It is
a real button in the tab order with `aria-pressed`, hidden until the page
script runs so there is no dead control without JavaScript or without storage.
Pinning appends, so unpin and pin again is the reorder. Drag to reorder was
left out.

**Edge fades.** The strip on a phone is one line that scrolls sideways, and it
fades at whichever edge has more behind it. The filter chips had the same
scroll and no such cue, so they share it now (`src/shell/edgeFade.js`). The mask
is applied only while a row actually overflows, because a mask clips the focus
ring of anything inside it.

**/delete.** Lists the pair as "Pinned and recent tools", clears it alone or
with everything else. Logged in `BEHAVIOR_CHANGES.md`, including that "Clear all
tool data" now reaches these two keys.

**Checked.** `pnpm test` 1769 (was 1732), `pnpm lint` 0 errors and the same 11
warnings, `pnpm build && pnpm test:e2e` 112 (was 99; the thirteen new cases
cover recording, pinning, the keyboard, unpinning, clearing, the untouched
empty state, a retired id, damaged storage, the filters, the pre-paint draw
with the page script blocked, the phone scroll and /delete). Driven in Chromium
at 1440px and 390px (touch), light and dark, with and without stored data, and
with `prefers-reduced-motion`, where pinning starts no view transition.

**Not checked, and known costs.** Safari and Firefox were not run; the mask and
`:has()` rules are standard but unverified there. A back-forward cache restore
repaints the strip on `pageshow`, which no test exercises. The index HTML grew
from about 61 kB to 96 kB (14.3 kB to 17.5 kB gzipped): the template of
twenty-eight links and twenty-eight pin buttons. Keyboard users get one more
tab stop per row.

**Noticed, not touched.** The phone index already reports a layout shift of
about 0.23 on load with nothing stored, from the shell below the band; and the
index's meta description still says "Twenty-four small utilities".

**After taking `main` in.** The Azure KQL rebuild landed first. Nothing
overlapped in code: the two logs conflicted only because both append. The
registry is still 28 tools, so the catalogue counts in the new e2e cases stand.
With both together `pnpm test` is 2288, `pnpm test:e2e` is 115 and `pnpm lint`
is 0 errors and 6 warnings.

### 2026-11-14 — Three more developer tools: URL, Regex, Text Diff (28 → 31)

Part of the second wave from the same review. Three new folders under
`src/tools/`, each the shape of `hash/`, `uuid/` and `timestamp/`: manifest,
island, `lib/` with tests, an island test, a help README and a WebMCP tool.
No dependency was added.

**URL Parser & Encoder** (`/url`, `/url/:input`). `lib/url.js` splits with the
RFC 3986 pattern rather than `new URL`, because the checks need the text as it
was written and `URL` normalises it away. Each part is kept twice, raw and
decoded, and **only the part that is edited is re-encoded**, so pasting a URL
and changing one parameter does not rewrite the rest of it. The path keeps
`%2F`, `%3F`, `%23` and `%25` escaped, since decoding those changes where the
path ends. `+` is read as a space only when the query uses one. Checks:
credentials (naming the real host), secret-looking parameter names, plain
http carrying either, double-encoding, characters that must be encoded, a
stray `%`, escapes that are not UTF-8, an unencoded inner URL, plus notes for
brackets, non-ASCII, repeated names, a default port and an IDN host. The
secret check is by name only and says so in the finding itself. `URL` does the
punycode encoding; `lib/punycode.js` is an RFC 3492 decoder (no browser API
goes that way), tested against the platform encoder.

One thing worth knowing: `useParams` hands back a URL whose own `%2F` has
become a slash. The segment arrives as `%252F`, and react-router appears to
decode it twice (once for the path, once for the param); the island test
caught it. The island
reads the raw segment off `useLocation().pathname` and decodes it once. The
e2e deep-link test carries a `%2F` to pin this through the Pages layer.

**Regex Tester** (`/regex`). The browser's own `RegExp`, and the page says the
flavour is ECMAScript and what that lacks. Matching runs in a module Worker
(`lib/regex.worker.js`, the repo's first) driven by `lib/runner.js`: a job
that has not answered after one second has its worker terminated and reports
a timeout, and a newer job supersedes one in flight. The clock starts when
the worker says it has loaded, so a slow first fetch is not a false timeout.
With no `Worker` at all (jsdom) it runs in place and flags the result
`unprotected`; a worker that fails to start is an error, never a silent
main-thread run. Highlighting is a transparent textarea over a mirrored
backdrop in one CSS grid cell, so the two wrap identically with no scroll
syncing; the backdrop copies the 16px touch font rule. Group names come from
scanning the pattern source, checked against the real group count. Eight
library patterns (IPv4, IPv6, IPv4 CIDR, MAC, GUID, FQDN, email, ISO 8601),
each anchored and each tested line by line against its own good and bad
samples, which are also the sample text it loads. State is shared as
`#config=` using `compressConfig` from `src/core/sharelink.js` unchanged, with
a captured link pinned in the tests. The hash is written only after the first
edit, and not at all past 6,000 characters.

**Text Diff** (`/diff`). `lib/myers.js` is Myers' algorithm in its
linear-space form (bidirectional search for a split point, then recursion),
written here rather than imported. A fuzz test checks 400 random pairs against
an LCS table for both validity and minimality. A budget on the search depth
keeps two large unrelated texts from hanging: past it the region is emitted
whole and the result is flagged, and the page says so. Hard caps of 1,000,000
characters and 20,000 lines a side refuse with a message. Changed lines are
paired by similarity before word-level highlighting, so a line inserted beside
a changed one does not knock the pairing out of step; pairs with little in
common are left unmarked. A last line with no final newline is a different
line from the same text with one, which is what makes the copied unified diff
apply: 199 random cases were fed to `patch` and all reproduced the changed
text. "Normalise JSON" appears only when both sides parse as an object or
array. Side by side is offered from 768px; below it the view is unified.

**Paste panel.** An `http(s)` URL with a path or query now offers the URL
parser first, with the host's tools behind it. The link uses the fragment
(`/url#url=`), as the certificate chip does, so a pasted URL is not sent to
the server. A bare host is unchanged. Logged in `BEHAVIOR_CHANGES.md`. The
change is a wrapper round the old `suggest` (now `route`), so the routing
branches other sessions are editing are untouched.

**Icons.** `link` (an address bar holding `://`), `regex` (`.*`) and `diff`
(two panes, a minus and a plus). The dnssec glyph is already a chain, so the
URL tool could not be one.

**Found by looking.** The match table was 28px wider than its panel at 390px;
cell padding now steps down on a phone and it fits. The diff collapsed two
unchanged lines into a "2 unchanged lines" row, which saved nothing; a run is
now collapsed only when it hides four or more.

Each tool was driven in Chromium at 390px (touch) and 1440px in both themes:
eleven scenes, no sideways page scroll, no console errors. `pnpm test` 2011,
`pnpm lint` 0 errors and 11 warnings, `pnpm build` clean, `pnpm test:e2e` 108
including the help matrix and six new tests, one of which runs `(a+)+$`
against a real worker and then shows the page still answers.

Not verified: Safari and Firefox (Chromium only), and a real phone. Not done:
a hex view of non-UTF-8 escapes, regex flavours other than the browser's, and
a diff of more than two texts or of files dropped onto the page.

**After taking `main` in.** The Azure KQL rebuild (PR 42) and the dependency
updates (PR 43) landed first. Only the two append-only logs conflicted and
both sides were kept. The counts above were this branch alone; on the merged
tree `pnpm test` is 2530, `pnpm lint` is 0 errors and 6 warnings, the build is
clean and `pnpm test:e2e` is 111. The generated README tables were unchanged.

**And again, behind the index's memory (PR 44).** The same two logs and the
counts in `AGENTS.md` conflicted; every entry kept. Six catalogue counts in
that branch's new index tests said 28 and now say 31. The three new rows carry
the pin control like every other row, and pinning and opening them fills the
"Your tools" strip, checked at 390px and 1440px. On this tree `pnpm test` is
2567, `pnpm lint` is 0 errors and 6 warnings, the build is clean and
`pnpm test:e2e` is 124.

### 2026-11-14 — HTTP Security Headers and SAML Decoder (28 → 30)

Two security tools from the 2026-11-14 gap review. One needs a server and one must not
have one.

**HTTP Security Headers (`/http-headers`, deep link `/http-headers/:domain`).** A browser
cannot read another site's response headers, so this is the fourth lookup behind the
site's API: `functions/api/headers.js`, on `lookupHandler` like the other three. It is a
function that fetches a URL the caller chooses, and was written as the SSRF surface that
makes it. `functions-lib/public-host.js` decides what may be fetched (http or https, port
80 or 443, a hostname and never an IP literal, no internal names, no credentials), the
handler resolves the name over Cloudflare DoH and refuses any private answer, and both are
applied again to every redirect, which it follows by hand to a limit of five. HEAD first,
GET if that is refused, body cancelled unread, eight seconds in all. Cookie values are
dropped in the function; only names and flags come back.

Two decisions the brief left open:

- **Every IP literal is refused, public ones too.** The brief asked for private and
  loopback literals to be refused. Refusing all of them removes the whole class of
  parser-differential tricks (decimal, hex, octal, IPv4-mapped, NAT64) at the cost of a
  case nobody needs: a security-headers check of a bare address.
- **The function returns facts and the browser grades them.** Pass, warning and fail are
  decided in `src/tools/http-headers/lib/analyse.js`, so rewording a finding or moving a
  threshold is not an API contract change. There is no letter grade: four counts (passed,
  warnings, failed, notes) and a specific sentence per header.

What it cannot promise is written in the API reference and not softened: the DNS check and
the fetch are two resolutions, so a rebinding name passes the check, and what covers that
on Cloudflare is that the function has no private network to be steered into. Under
`wrangler pages dev` the fetch leaves from the developer's machine, which is why
`localtest.me` (a public name for 127.0.0.1) was the manual test, and it is refused.

**SAML Decoder (`/saml`).** Entirely client-side. `lib/decode.js` detects raw XML, base64,
base64 over DEFLATE, URL encoding, or a whole redirect URL or form body, and says which it
found; `pako` (already here for the share-link codec) inflates, capped at 4 MB so a
compression bomb stops. `lib/parse.js` reads the result with the browser's `DOMParser`
and refuses any document with a DOCTYPE outright, since SAML never has one. The summary
covers issuer, subject and NameID format, audience, destination and recipient, the
validity window on the shared `ValidityBar`, authentication context, every attribute with
Entra ID claim URIs labelled, and the signature and digest algorithms. Findings: expired or
not yet valid, no audience restriction, SHA-1, nothing signed, an assertion signed only by
the response around it, and a signature whose Reference names some other element.
Signatures are reported and never verified, and the page says so in the signatures panel,
the help and the WebMCP tool's output.

The XML view is not Prism. `lib/pretty.js` walks the DOM into typed tokens and the
component renders spans, so there is no `innerHTML` anywhere near pasted markup, and the
colours are tokens (the existing Prism stylesheet in the data converter is raw hexes).

**Shared files touched.** `src/shell/icons.mjs` (`list-checks`, `code-xml`),
`src/lib/paste.js` (the headers checker joins the hostname list, sixth of eight),
`src/tools/registry.test.js` (30 tools, 54 frozen routes), `e2e/deeplinks.spec.js`,
`e2e/api.spec.js`, `src/utils/api/apiConfig.json`, `public/.well-known/api-catalog`,
`scripts/generate-llms.mjs`, `src/tools/agent-discovery.test.js`,
`src/test/functions/guard.test.js`, and the docs that listed three lookups. No dependency
was added.

**Found by looking.** A real CSP is two thousand characters, and Mozilla sends it twice
(enforced and report-only), which made the phone page 5,200px tall; values over 280
characters now open on request. "hello this is not saml" is made entirely of base64
characters, so the first error message claimed it had decoded; it now says it is neither
XML nor base64.

Checked at 390px and 1440px in both themes, against `wrangler pages dev dist`: a real
result for mozilla.org (two redirects), bing.com (cookies) and russ.tools, and refusals for
`http://127.0.0.1`, `http://169.254.169.254`, `http://10.1.2.3`, `http://192.168.0.1`,
`http://[::1]/` and `localtest.me`. `pnpm test` 2146, `pnpm lint` 0 errors and 11 warnings,
`pnpm build` clean, `pnpm test:e2e` 119.

Not verified: the function on Cloudflare's own network (only the local runtime was
available, and nothing was deployed), so whether Cloudflare's edge refuses a fetch to a
private address by itself is asserted from the platform's design and not observed here.
Not done: a `<meta http-equiv>` CSP (the body is never read), checking more than one URL
per site, SAML 1.1 and WS-Federation, decrypting an `EncryptedAssertion`, and verifying a
signature.

Left for the owner: `SITE_DESCRIPTION` in `src/shell/site.mjs` (and the copy of it in
`public/.well-known/ai-catalog.json`) still says "Twenty-four focused tools" and
"Everything runs in your browser ... nothing uploaded". The count was stale before this
branch and the second sentence was already untrue of the lookups; it is site-wide meta
copy, so it was not rewritten here.

**After taking `main` in.** The Azure KQL rebuild, the dependency updates and the
index's pinned and recent tools landed first. Three files conflicted, all of them
because both sides append: this log, `BEHAVIOR_CHANGES.md` and the count lines in
`AGENTS.md`. Every entry was kept. The five new index e2e cases counted 28 cards and
"All 28"; they now count 30. With everything together the registry holds 30 tools and
the frozen list 54 routes, `pnpm test` is 2702, `pnpm test:e2e` is 135 and `pnpm lint`
is 0 errors and 6 warnings.

**After taking `main` in again.** The URL parser, regex tester and text diff landed
just ahead (28 → 31), so with these two the registry holds 33 tools and the frozen list
58 routes. Eight files conflicted. Five were the usual ones: this log,
`BEHAVIOR_CHANGES.md`, the count lines in `AGENTS.md` and the two generated README tables
(regenerated, not merged by hand). `registry.test.js` and nine catalogue counts in
`e2e/deeplinks.spec.js` were recounted to 33.

The one real overlap was the paste panel, where both branches had a rule for a pasted
`http(s)://` URL. The order was decided, not left to whichever merged last:

- a URL with a path or query: **URL Parser, then HTTP Headers**, then the seven other host
  tools. The parser only reads the string; the checker sends the host to the site's server
  and requests it. Enter should take the step that touches nothing.
- a bare origin (`https://example.com`): nothing for the parser to take apart, so **HTTP
  Headers leads** and DNS Lookup follows. This changes what Enter opens for that input,
  which is logged in the ledger.
- a bare hostname with no scheme: unchanged, DNS Lookup first and the headers checker
  sixth of eight.

The headers chip still carries the host alone, so a pasted page URL checks the site's
root. `pnpm test` is 2982, `pnpm test:e2e` is 144, `pnpm lint` is 0 errors and 6 warnings,
and the build is clean.

### 2026-11-14 — Two reference tools: Azure Regions and VM Sizes, Entra ID Lookup (28 → 30)

Second wave of the tools the catalogue lacked. Both follow the snapshot pattern
of `azure-rbac`: a refresh script reads Microsoft's published pages, the output
is committed with its fetch date, and the browser searches it. Nothing in
either dataset is typed by hand.

**Azure Regions and VM Sizes (`/azure-regions`, `/azure-regions/:query`).**
`pnpm refresh:azure-regions` writes two files. `regions.json` (59 regions) comes
from the Learn regions list, requested with `Accept: text/markdown`: the
article's repository is private, but Learn serves any article as markdown on
that header, and the per-continent tabs on the page are where `area` comes
from. `vm-sizes.json` (1,274 sizes in 163 series) comes from the series
articles in `MicrosoftDocs/azure-compute-docs`, listed through one
unauthenticated GitHub tree request; each article's tables are merged by size
name. The letter meanings come from the naming-conventions article and the
family list from the sizes overview.

What is not there, and the tool says so on the page: which sizes a region
offers, zone restrictions and prices. Those need the Resource SKUs API and a
subscription. Sovereign-cloud regions are on other pages and are not read.

The decoder was checked against every published name, which found the case the
convention does not cover: Dv2, DSv2 and Av2 number their sizes, so
`Standard_D3_v2` has four vCPUs. `decodeSizeName` takes the published record
and reports a disagreeing number as a size number with the real count beside
it. A letter or segment the convention does not list (`cc`, `Promo`) is shown
as unlisted, not guessed.

Region short codes are the Azure Naming tool's, read through the module it
already used (`src/utils/azure/region-parser.js`, which now also returns the
file's `geo_code` map), so there is one list. Eleven newer regions have no
code in that file yet and the tool says so per region.

Upstream mistakes are kept visible, not patched: six names that appear only in
a storage or network table (a row missing its family letter, for instance) are
dropped by the script and logged; `Standard_B1ls2` and `Standard_L80s_v26` are
footnote digits glued to a name in the source and are published as they stand.

**Entra ID Lookup (`/entra-ids`, `/entra-ids/:query`).** One search over four
kinds of identifier, with a row of tabs to narrow it: 288 first-party
application IDs, 1,031 Microsoft Graph permissions (delegated, application and
resource-specific, each with its own ID), 139 directory role template IDs and
352 AADSTS codes. A pasted GUID gets a sentence saying what it is, including
which side of a permission. One unified list read better at 390px than three
separate tabbed tables, and the tabs scroll as a row there.

`scripts/refresh-entra-ids.mjs` was extended, not replaced. It still writes
`entra-well-known-ids.json` for the Conditional Access explainer, and now also
`entra-ids.json` and `entra-id-index.json`. AADSTS codes made it in because the
error-code reference is one markdown table that parses reliably.

Microsoft no longer publishes one list of first-party application IDs: the
support article that carried it now lists four. The applications are the union
of five documentation pages that tabulate IDs, plus Microsoft Graph's own ID
from the permissions reference. That is a few hundred of several thousand, and
the no-match state says a miss does not mean "not Microsoft". The script's
older inline application list stays out of the new dataset; eight of its 22
GUIDs are in none of the fetched pages, and the script prints them on each run.

**Paste panel.** A bare GUID now offers four tools. `suggest()` is unchanged in
kind (synchronous, lookup last); a new `refine()` loads the 65 kB id index the
first time a GUID is pasted and moves Entra ID Lookup to the front when the
GUID is one it holds. Enter waits for that. Logged in `BEHAVIOR_CHANGES.md`.

**Shared.** `scripts/lib/markdown-tables.mjs` holds the table parsing both
scripts need. Icons `map-pinned` and `scan-text` were drawn. Bundle cost, all
behind dynamic imports: regions 12.7 kB (2.0 kB gzip), VM sizes 222 kB
(16.7 kB), Entra dataset 629 kB (115 kB), Entra id index 65 kB (37.5 kB).

Checked at 390px and 1440px in both themes. `pnpm test` 1821, `pnpm lint` 0
errors and 11 warnings, `pnpm build` clean, `pnpm test:e2e` 106 with five new
deep-link tests. The frozen list is 55 routes.

Not done: per-region VM availability and prices (authenticated), sovereign
regions, GPU counts in the size table, permissions of APIs other than Graph,
and a complete first-party application list (not published).

**A map of the regions, added the same day.** The Regions view now opens on an
interactive map above the table: a marker per region (filled where there are
availability zones), a click selects the region, and its pair gets a dashed
ring and a line. Filtering the list zooms the map to what is left; three
buttons and a drag do the rest.

It is drawn without a mapping library and without map tiles. A tile server
would see every visitor's address, which the site promises not to do, and a
library is most of a megabyte to place fifty dots. Instead `lib/map.js` holds
an Equal Earth projection and the `viewBox` arithmetic; the refresh script
imports the same `project()` to turn Natural Earth's 1:110m land outline
(public domain) into one SVG path, `world-land.json`, 50 kB (19.8 kB gzip) and
loaded after the island. Markers and coastline therefore cannot disagree.

Coordinates are Microsoft's, from the data file behind its datacentre globe
(`datacenters.microsoft.com/globe/data/geo/regions.json`), matched by
programmatic name and then by display name. It places 48 of the 59 regions.
The other eleven, mostly restricted pairs, are listed under the map by name
and open from there; none was positioned by hand.

On a phone a world map 350px wide is 150px tall and its markers cannot be
pressed, so there the frame is a fixed 256px and `minZoom(aspect)` raises the
floor: the map fills the frame top to bottom, opens on Europe and Africa, and
pans sideways for the rest. At that floor the drawing only needs horizontal
drags, so `touch-action` is `pan-y` and the page still scrolls under a thumb;
it becomes `none` once zoomed in. The zoom buttons sit above the map, not on
it, after covering Japan in the first attempt. Markers are not tab stops: the
table under the map is the keyboard route to every region, and 48 extra stops
before it would be a worse one.

`pnpm test` 1844, `pnpm test:e2e` 107, lint unchanged. Checked at 390px and
1440px in both themes, including a real drag.

**Help tables.** Both new help blocks used a pipe table, and the help page
renders CommonMark without GFM, so each reached the reader as a paragraph of
pipes. They are lists now, and `docs.test.js` fails on a table row inside any
tool's `help:start` / `help:end` block. `pnpm test` is 1874 with that check.

**After taking `main` in.** This branch landed behind the Azure KQL rebuild,
the dependency updates, the index's pinned and recent strip, and the URL
Parser, Regex Tester and Text Diff. The counts above were this branch alone;
together the registry holds 33 tools and the frozen list 59 routes, `pnpm test`
is 2712 and `pnpm test:e2e` is 132. The overlaps were additive. In
`src/lib/paste.js`, `suggest()` became a wrapper over `route()` that offers the
URL Parser for an address with a path or query; `refine()` sits after it
unchanged, and the GUID branch it reorders now lives in `route()`. Both sides
had moved the frozen route count from 51 to 55, so git saw no conflict there
and the number was simply wrong until the test said 59.

**After taking `main` in a third time.** The HTTP Security Headers checker and
the SAML Decoder landed first, so this branch is the last of the wave. With
everything together the registry holds 35 tools and the frozen list 62 routes,
`pnpm test` is 3129 and `pnpm test:e2e` is 152. The same trap as before, twice
over: both branches had independently written 33 for the tool count in the
registry and e2e tests, so git merged them without complaint and every one of
those numbers was two short. The paste panel's GUID order is unchanged beside
the new URL and domain rules.

### 2026-11-14 — The Conditional Access application ids, checked against Microsoft

The previous entry left a loose end: eight of the 22 GUIDs typed into
`scripts/refresh-entra-ids.mjs` were in none of the fetched pages. Every row was
checked against Microsoft Learn and the MicrosoftDocs / microsoftgraph repos.

Five rows were wrong, not merely unlisted. The two `797f4846-ba00-4fd7-ba5e-…`
ids for Azure management do not exist anywhere Microsoft publishes; the real id
is `797f4846-ba00-4fd7-ba43-dac1f8f63013`, one application that Microsoft calls
both Windows Azure Service Management API and Azure Resource Manager. Three
other ids were real but carried another application's name: `9cdead84-…` is
Azure Virtual Desktop (not Intune enrolment, which is `d4ebce55-…`), `cf36b471-…`
is Microsoft Bing Search (the Syndication Partner Portal is `d176f6e7-…`) and
`66a88757-…` is Office 365 Search Service (Microsoft Forms is `c9a559d2-…`).
Each id now carries Microsoft's name and each intended application its real id.
The other four unlisted ids (SharePoint Online, Azure AD Graph, Skype for
Business Online, Intune) were right and now have a page.

**The list is still typed, but no longer trusted.** A row is
`[id, label, source, published]`, `source` names a page, and the run exits
before writing anything unless that page prints the id on the same line as the
published name. The five old rows fail it. The Dev Box
Conditional Access page tabulates its ids cleanly and joined `APP_SOURCES`, so
the Azure management and Azure Virtual Desktop ids are fetched and the lookup
gained seven applications (288 → 295). Five more pages are cited without being
merged, because they state an id in prose or in a property description.

Two judgement calls, both recorded in the script:

- **The service principal sign-in table is cited, not merged.** It is the only
  Learn page that tabulates SharePoint Online's id, but it gives one id to two
  different applications twice (Azure ESTS Service and Azure HDInsight Cluster
  API; CPIM Service and Dynamics Lifecycle services), and merging it would
  publish those pairs as aliases of each other in the lookup.
- **Six rows rest on `known-guids.json`**, the dictionary in
  `MicrosoftDocs/entra-docs` that Microsoft's docs tooling uses to recognise
  GUIDs in Learn content. It is Microsoft-published and states name beside id,
  but it is a tooling file, not an article. No article states those ids.

`None` stays in the application map. It was dropped at first, because Graph's
resource reference documents `All`, `Office365` and `MicrosoftAdminPortals` for
`includeApplications` and not `None`, and then restored: the portal offers None
as a target, and the Create conditionalAccessPolicy reference gives
`'includeApplications': 'none'` as its example of an application rule. That
page is now the row's citation, checked on every refresh like the rest.
Reserved words resolve whatever their case, since Microsoft writes it both
ways. Whether a portal export carries `None` was not checked against a tenant;
the two mistakes are not symmetric, and translating a value that never occurs
costs nothing. Labels
that were right about the id but differ from Microsoft's wording (Azure Active
Directory Graph (retired), Microsoft Office (legacy Office client), Dynamics
CRM Online, Power BI Service, Office 365 (OfficeHome)) were left as they were.

Logged in `BEHAVIOR_CHANGES.md`.

### 2026-11-14 — A weekly data refresh, and no more typed counts

The owner read the Azure Regions help, which told visitors to run
`pnpm refresh:azure-regions` and listed repository paths, and asked for that
section to go and for the data to refresh itself weekly.

`scripts/refresh-all.mjs` (`pnpm refresh:all`) runs every `refresh:*` script
found in package.json, so a new one needs no registration. A script that
fails has whatever it wrote under `src/data` put back, and the rest carry on.
`.github/workflows/refresh-data.yml` runs it on Mondays, regenerates the
tables and llms files, and if anything changed builds, tests and lints the
tree and opens (or updates) a pull request on `chore/data-refresh`. It is a
GitHub Actions schedule and not a Cloudflare Worker because the datasets are
files in the repository that the static build bundles: a Worker would have to
commit through the GitHub API to do the same thing, or the tools would have to
fetch their data at run time, which they deliberately do not.

The help pages for Azure Regions, RBAC, Service Tags and M365 Licences no
longer mention `pnpm` or repository paths; the regions source list moved to
that tool's implementation notes. The RBAC manifest said "504 built-in roles"
in three places; upstream is already at 506, so the count is gone from the
manifest and the tool reports the real number from the data.

Run locally: all six scripts complete without credentials in under a minute;
three datasets had changed upstream; build and tests pass on the refreshed
tree. The failure path was exercised with a script that wrote and then exited
non-zero. The workflow itself has not run on GitHub.

*Later the same day.* The workflow was merged and run by hand. Every step
passed and it opened #50 with the three changed datasets, which was merged.
One claim above and in the workflow was wrong: CI **did** run on that pull
request, through the ordinary `pull_request` event, although it was opened
with the workflow token. That run was started by a person; a scheduled one has
not happened yet, so whether CI runs then is still unknown. The in-job checks
stay as the guarantee, and the wording now says what was observed.

### 2026-12-05 — Keep JWTs out of paste-panel links

- The shared catalogue/404 paste panel opens `/jwt` and hands off a token only
  on same-tab activation. The decoder consumes and removes the tab-local copy.
- Explicit legacy deep links stay compatible; the JWT help warns against using
  them with credentials. Browser tests cover clean navigation by chip and Enter.

### 2026-12-12 — Catalogue and tool layout proposals

Reviewed the local build of the index, Subnet Calculator, Base64, DNS Lookup and
Azure RBAC. At a desktop width of 1360px the first catalogue row starts roughly
620px down. A visitor who knows the tool name has to look past a large paste
field to find the smaller name filter. The two fields can share one entry point
if tool names take priority over the paste dispatcher's plain-text Base64 fallback.

The [interactive comparison](../../design/proposals/2026-12-layouts/index.html)
uses a snapshot of the manifests and sample pins and history. Directory keeps
categories beside the active tool. Field Guide gives categories parallel columns
and reserves its illustration for the index. Patchbay gives each tool a key and
puts the subnet result above the controls. The calculator and text converter
are working examples. Other tools have a short description and a link to the
existing site. Inputs stay in the preview.

Checked the layouts in Chromium on desktop and phone widths. Field Guide is the
recommended direction for its compact index and readable results. No direction
has been chosen and the production site is unchanged.

The owner preferred Field Guide and asked for illustrated sections and tools.
The comparison now opens on that proposal. Selecting a category shows an
illustrated list, and opening a tool puts its drawing beside the title. The
[SVG gallery](../../design/proposals/2026-12-layouts/illustrations.html) includes
the index, pinned tools, search results, every category and every tool in the
manifest snapshot. The illustrations adapt to the page colour scheme.

After feedback on the logo and Microsoft & Azure artwork, Field Guide now
uses a spanner-carrying octopus and bold lettering with a hex nut for the
dot. The gallery includes separate SVGs for the mascot, lettering and full
logo. A vintage window frames a mountain scene in Microsoft & Azure. The
section pages now put the name and search field together beside the drawing.
Checked the revised header in both themes and at phone and desktop widths.
The proposal remains separate from the production site mark and generated icons.

### 2026-12-12 — Field Guide in the Astro site

The owner approved the octopus, wordmark and new Microsoft & Azure illustration
and requested the working site, motion and maintenance notes. Field Guide now
supersedes Datasheet in the shell and shared UI. The original alternatives remain
in the proposal directory. Production assets live under `public/art/`.

The index uses illustrated chapter headings, a compact directory, one field for
search and pasted values, and the existing local shortcuts. Opening a chapter
reveals the tool drawings and descriptions. The same drawings appear on the tool,
its Help page and the generated social card. The page header now offers a bookmark
beside Help. The Subnet Calculator carries over the prefix slider, and the shared
statistics strip keeps long IPv4 values together.

Added optional entrance, hover, focus and pin feedback, a short cursor blink and
native transitions for list changes. Reduced motion and ordinary static links have
separate browser checks. Updated [DESIGN.md](../../DESIGN.md), the
[maintenance guide](../FIELD_GUIDE.md), architecture, development notes and
[behaviour ledger](../BEHAVIOR_CHANGES.md). Regenerated tokens, browser icons,
home-screen assets and the social previews.

The browser pass caught a long operation string overflowing the Azure RBAC guide
and a hidden selected chapter on small screens. The Help article now wraps inline
identifiers and the horizontal row keeps the selected category in view. Checked
the built pages at 320px and the full directory with JavaScript disabled.

### 2026-12-12 — SVG charts follow the page theme

Feedback on CIDR Workbench and BGP & ASN Explorer identified the remaining fixed
dark panels. Replaced the shared Pele band palette with the page’s semantic
surface, foreground, outline and status colours. The active tint now has the
`primary-subtle` role. Charts have a faint dot grid, a separate caption and
outlined nodes. Range maps distinguish input bars from orange results.

Pele marks labels that fit inside a bar with a fill attribute. Even external
labels can be centre-anchored, so applying dark ink to every centred label
lost short CIDRs in dark mode. [Diagram tests](../../e2e/diagrams.spec.js)
check actual bar and label positions, manual and system theme changes, a
fixture-backed BGP tree and phone scrolling. Also checked CRON flow and
keyboard activation on the Subnet Calculator split tree. See the
[SVG chart guide](../FIELD_GUIDE.md#svg-charts) for renderer details.

### 2026-12-12 — Motion inside the illustrations

Added short CSS sequences to the octopus, index computer, chapter drawings,
BGP & ASN Explorer and CIDR Workbench. The artwork returns to its original
pose. Browser icons and social cards use the static artwork.

Chromium could animate external images under an emulated reduced-motion
preference and reuse a still frame when only the fragment changed. Astro
now generates files without animation rules from the same SVG sources.
The picture element selects those files when reduced motion is on.
The [browser checks](../../e2e/field-guide.spec.js) cover chapter changes,
switching motion preferences and the desktop grid. See the
[motion guide](../FIELD_GUIDE.md#inside-the-svgs) for the drawing list and
export details.

### 2026-12-12 — Azure Naming and weekly reference updates

Replaced the tabbed naming form with a single pattern and a list of live,
copyable results. The searchable picker has keyboard controls and workload
groups. Exports, saved history and validation use the same results. The island
reads the public Azure Regions dataset and both tools share short codes.
The old Terraform mapping survives as aliases for saved configurations.

The weekly refresh now combines the Azure CAF provider catalogue with Microsoft
Learn references for mapped services. It authenticates the GitHub tree request,
retries transient errors, preserves pending data when a source fails and filters
out date-only changes. Entra reads the published Teams client table. Updated
Microsoft Portal destinations and added checks for retired hosts.

Verified the strict refresh locally, the production build, unit tests and the
Chromium suite. Checked the naming layout at 320px and in both themes.
See [naming help](../tools/azure-naming/README.md) and the
[behaviour ledger](../BEHAVIOR_CHANGES.md).

### 2026-12-12 — Forms and cards on Field Guide paper

Replaced raised frames and contrasting header strips with serif headings and
single rules. Sections now align with the page edges. Compact groups of controls
sit on tinted paper between two rules. Inputs, selects and text areas share
one focus treatment. Read-only values use inset paper and remain selectable.

Aligned paired editors, brought native Azure Naming controls and layered code
editors into the same system, and moved Data Converter actions beside Help.
Touch checks exposed a collision between the history date and its Load action.
Small screens now stack them. Documented the patterns in the
[maintenance guide](../FIELD_GUIDE.md#forms-and-cards).

Checked every tool at seven widths from 320px to 1280px, light and dark examples,
the production build, lint, Vitest and the Chromium suite. Added
[form checks](../../e2e/working-surfaces.spec.js) for focus, alignment, touch
sizes and highlighting.

### 2026-12-12 — Transparent browser favicon

Removed the paper tile from the generated SVG and the 16px, 32px and 48px ICO
frames. The touch and maskable PNGs retain their paper background. Updated the
icon links to refresh cached favicons and advertise the actual ICO sizes.

Checked the built assets for transparent pixels around an opaque mascot and
viewed them on light and dark backgrounds. The production build, Vitest and
lint passed with the existing warnings.

### 2026-12-12 — The site mark follows the selected theme

The wordmark could keep its dark lettering after a switch to dark paper.
SiteMark now embeds the original vector drawings in the header and footer.
The lettering follows the page ink. After review, the octopus keeps a dark
outline and cream spanner in both themes. The mascot uses scoped class names for
the spanner and eyes so the two copies can animate without duplicate IDs.
The transparent favicon and social previews retain their appearance.

Verified manual overrides, reloads, system changes and reduced motion in
[Chromium](../../e2e/field-guide.spec.js). Checked the rendered header at
desktop and phone widths. Regenerated icons and social cards and ran the
production build, unit tests, lint and full browser suite.

### 2026-12-12 — Expand all five Field Guide chapters

Added 27 manifest-driven tools and moved Markdown Table Tool to Content with its
route and saved state intact. Each addition has an island, a glyph, two-theme art,
a Help page with an example and a generated social card. The new working surfaces
share ruled sections, labelled fields, example loaders, copy controls and downloads.
The diagram editor restricts source directives and sanitises Pele output. Markdown
preview keeps remote images offline.

The directory recognises resource IDs, MAC addresses and two HTTP header formats.
The JWT transfer now also serves those tools with separate one-use keys. Tightened
the 404 ranking after SemVer Calculator appeared for a Subnet Calculator typo.

The weekly refresh picks up IEEE MA-L, Azure built-in definitions and Microsoft
Graph operation mappings. Each dataset loads with the tool that uses it. DNS
Propagation Checker explicitly queries the two existing public DNS providers.
The new browser suite exercises both desktop and 320px layouts, exports, local
examples, DNS fixtures and the one-use paste path. It caught an NSG parser error
that treated scalar protocols as application security groups.

### 2026-12-21 — Read Microsoft sources from Learn after two repos went private

The weekly refresh failed because `MicrosoftDocs/azure-compute-docs` and
`MicrosoftDocs/power-platform` now return 404 on GitHub. The VM sizes, naming
letters and families are now read from Learn as markdown, and the series list
comes from the section's `toc.json` instead of the git-trees API. The Power
Platform first-party app list is read the same way. Learn escapes underscores in
its markdown, so `cleanCell` now removes backslash escapes. Learn answers about
two hundred reads and then refuses the address with a bare 429 for several
minutes, so `fetchText` retries 429 and 5xx responses for up to 7½ minutes and
pauses every request to that host meanwhile. Naming letters and families are
read from the rendered HTML, because Learn's markdown drops their `<br>` breaks.
The series articles are read as HTML too: in markdown, Learn writes footnote
markers as `^1^` inside size names, which lost fifteen Dv2 and Ev3 sizes, and
joins the feature lines into one. Mbdsv4 and Mbsv4 gained their feature lists,
which the GitHub source had on one line.
The retired NCv3 series left the dataset because Learn's TOC no longer lists it.

### 2026-12-24 — Illustration backgrounds

The homepage computer and chapter drawings keep their original framing,
ground texture and small marks without the orange backdrop (A). The sun
inside the Microsoft & Azure landscape stays. Tool illustrations use the
closer framing (B), with the subject centred in the existing viewBox and
the background marks and dotted ground removed. Regenerated the default
and per-tool social cards. Checked both themes and the built illustration tests.

### 2026-12-24 — Tool layout review and NSG traffic maps

Checked every manifest route in Chromium at 320, 390, 768 and 1280px in
light and dark themes, using initial states and available local examples.
No page-wide horizontal overflow appeared in those states. Wide tables
keep their own scroll area and the shared grid keeps column headings intact.
Standardised the Load example action, clarified empty editors and field labels,
and added a findings count above the Cookie Inspector table. Buzzword Ipsum
now places its controls above the editable result and uses shared copy feedback.

The NSG analyser previews an inbound example while the editor is empty.
Each direction has a Pele map of configured traffic in priority order, with
five paths per page or one selectable vertical path through 740px. The
complete rule table stays below each map. The existing pairwise analysis
still supplies the findings. Browser coverage checks direction separation,
paging, phone selection, invalid input and the Buzzword Ipsum layout.

### 2026-12-24 — Diagrams for paths and comparisons

The NSG map now shares PathDiagram with Azure Resource ID, email headers,
Graph permissions, dynamic groups, DNS propagation and the zone file linter.
Paths use existing parsed data and keep the detailed results available.
One selectable path runs vertically on phones. ComparisonBars uses the Pele
Gantt renderer for transfer estimates against a target and distinct service
plan counts under the current comparison filter.

The mail view exposed a trailing delimiter in the receiving hostname. The
parser now stops at the semicolon before the date. The zone map resolves
relative targets using the origin active on each record. No diagram performs
a lookup. Checked the eight tools and NSG at 320, 390, 768 and 1280px, including
light and dark themes. Added coverage for input changes, negative delays,
membership selection, DNS results, the product filter and transfer targets.

### 2026-12-24 — Existing diagram consistency pass

Checked the existing diagrams and Azure map at 320, 390, 768 and 1280px
with local examples and lookup fixtures. Wide drawings now have keyboard
and pointer controls, and top-down graphs open on the first node. Narrow
trees can focus on a branch. BGP still opens with the overview, and the
subnet tree still supports splitting and merging directly from a node.

DNS Overview compares one record type at a time from the completed lookup.
Compose can isolate a service and export the displayed connections. Mail DNS
offers individual checks on phones. Cron skips unrestricted fields there.
JWT uses the same path renderer as NSG. The other diagrams gained captions
or clearer detail, and the Azure map keeps its own pan, zoom and selection
on the shared canvas. Updated the maintenance guide and tool Help pages.

### 2026-12-24 — Tool Help review

Aligned all 62 Help blocks around numbered steps, a worked example, privacy
and troubleshooting. The 25 tools with diagrams, charts or maps explain how
to read them under Visual guide. Existing reference sections keep their
anchors. The page header uses the manifest summary.

Replaced the scrolling contents row with a ruled list beside the article.
On narrow screens the list folds away and a separate link opens the visual
guide directly. Checked built pages at 320px, 390px and 1280px. Added tests
for section order, working contents links and narrow-screen navigation.

### 2026-12-24 — Editor themes and illustration colours

Added the Themes dialog alongside the existing mode control. Field Guide stays
the default. Seven editor palettes have light and dark variants derived from
the DESIGN.md table. The picker stores `rt:shell:palette` separately from
`vite-ui-theme` and leaves the retired palette key alone. All variants run
through the contrast checks.

Illustrations now reuse inline SVG symbols so the active accent, ink and paper
reach the artwork, including the recent tools strip. Keeping the symbols in
the same document preserves the colour of pattern fills. The standalone SVGs
remain available for social cards and direct visits.

### 2026-12-24 — README and contributor guide review

Both READMEs now use a shared mark generated from the production octopus,
wordmark and Field Guide colours. The catalogue generator follows the site’s
chapter order and links to each tool, Help page and Markdown guide. Reviewed
local setup, lookup boundaries, sharing, saved data, artwork and testing.
Corrected the Node recommendation against the installed Astro package and
marked the retired TLD helper and old design proposal as historical.

### 2026-12-25 — Open Graph Preview & Linter

Kept the social-card route and local draft editor. Added a public URL lookup,
copyable metadata, image and tag diagnostics, and six approximate link previews
including Teams and Slack. The social and headers functions share DNS and
redirect checks. Verified the live homepage lookup and phone and desktop layouts.

Preview cards now sit in sample conversations and feed posts. Teams shows a
compact thumbnail inside a message bubble and Slack uses a ruled attachment.
The report distinguishes the service's 2 MiB download cap from site errors.

Raised the service cap to 5 MiB per image. Compare the original bytes with
LinkedIn’s 5 MB maximum and the archived X summary card guidance. Display
unverified limits explicitly and keep Discord’s fetch budget separate.
