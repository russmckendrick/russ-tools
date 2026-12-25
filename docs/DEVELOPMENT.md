# Development

How to work on russ.tools. For how the site is put together, read
[`ARCHITECTURE.md`](ARCHITECTURE.md) first; for anything touching styling, read
[`DESIGN.md`](../DESIGN.md) in the repo root, which is the authority for colour, type,
layout, shape and components.

## Prerequisites

- **Node 22** with the latest patches, as used by CI and `.nvmrc`. The pinned Astro package requires at least 22.23.4 even though the root manifest still lists 20.
- **pnpm** — `packageManager` pins `pnpm@11.14.0`, and the lockfile is `pnpm-lock.yaml`.
  A stale, gitignored `package-lock.json` may linger in a working copy; ignore it.

```bash
git clone https://github.com/russmckendrick/russ-tools.git
cd russ-tools
pnpm install
pnpm dev
```

`pnpm install` builds one dependency (`esbuild`, so Vite has its native binary). pnpm 11
reads that from `pnpm-workspace.yaml` — `allowBuilds` / `onlyBuiltDependencies` — not from
a `pnpm` field in `package.json`. `msw` is deliberately not built: its postinstall only
prepares the browser service-worker artefact, and the tests use `msw/node`. If a bare `pnpm <script>` fails with a `runDepsStatusCheck`
or ignored-builds error, run the binary directly (`./node_modules/.bin/eslint .`) or
`pnpm approve-builds`.

## Scripts

Every script below exists in `package.json`.

| Command | What it runs | When to use it |
|---|---|---|
| `pnpm dev` | `astro dev` | Day-to-day development. Note that param deep links 404 here — there is no `_redirects` layer in the dev server. |
| `pnpm dev:api` | `wrangler pages dev public --port 8788` | The lookup API for `pnpm dev`, in a second terminal — see [The lookup API locally](#the-lookup-api-locally). |
| `pnpm build` | `generate:sitemap` → `generate:llms` → `astro build` → `generate:redirects` → `patch:webmcp` | Produce `dist/`. Also required before the built-output test suites will run. |
| `pnpm preview` | `astro preview` | Serve the built `dist/` as static files. Still no `_redirects` handling — for that, use `wrangler pages dev dist`. |
| `pnpm test` | `vitest run` | The unit and contract suites. |
| `pnpm test:watch` | `vitest` | Iterating on a test. |
| `pnpm test:e2e` | `playwright test` | Browser tests for the directory, tools, Help, deep links and API. See [Playwright](#playwright). |
| `pnpm lint` | `eslint .` | Zero errors is enforced in CI. |
| `pnpm generate:sitemap` | `scripts/generate-sitemap.js` | Rewrite `public/sitemap.xml` from the manifests. Runs as part of `build`. |
| `pnpm generate:redirects` | `scripts/generate-redirects.mjs` | Rewrite `dist/_redirects` from the manifests. Runs as part of `build`; requires `dist/` to exist. |
| `pnpm generate:tokens` | `scripts/generate-tokens.mjs` | Regenerate `src/styles/tokens.generated.css` after editing `DESIGN.md`. Needs network access. |
| `pnpm generate:og` | `scripts/generate-og.mjs` | Regenerate the committed Open Graph cards in `public/og/`. |
| `pnpm generate:icons` | `scripts/generate-icons.mjs` | Regenerate `logo.svg`, `favicon.ico` and the touch and home-screen PNGs from `public/art/octopus.svg` and the theme tokens. |
| `pnpm refresh:azure-policies`, `pnpm refresh:graph-operations`, `pnpm refresh:mac-vendors` | `scripts/refresh-directory.mjs` | Rebuild the local Azure Policy, Microsoft Graph operation and IEEE MA-L snapshots. Each command updates only its own JSON file. |
| `pnpm refresh:all` | `scripts/refresh-all.mjs` | Run every `refresh:*` script and report what changed. The weekly `refresh-data` workflow runs this and opens a pull request. |
| `pnpm generate:docs` | `scripts/generate-docs.mjs` | Regenerate the two catalogues and their shared SVG logo. |

## The lookup API locally

WHOIS, SSL, tenant, Open Graph and HTTP header lookups call the site's own API — `/api/whois`,
`/api/ssl`, `/api/tenant`, `/api/social`, `/api/headers`, which are Cloudflare Pages Functions in `functions/api/`. `astro dev` does
not run Functions, so local development is two terminals:

```bash
# terminal 1 — the API, on http://127.0.0.1:8788
pnpm dev:api

# terminal 2 — the site, on http://localhost:4321
pnpm dev
```

`astro.config.mjs` gives the dev server a Vite proxy that forwards `/api` to
`http://127.0.0.1:8788`, so the browser still makes a same-origin request to
`localhost:4321/api/…` exactly as it would in production. The proxy exists only in
`astro dev`. If the API is on another port, say so in both places:

```bash
pnpm dlx wrangler pages dev public --port 8798 --compatibility-date 2025-05-05
API_DEV_TARGET=http://127.0.0.1:8798 pnpm dev
```

Without terminal 1 the proxy has nothing to forward to, so the lookup tools that use it show a
failed lookup; every other tool works, because nothing else touches `/api`.

`pnpm dev:api` serves `public/` only because `wrangler pages dev` wants a directory; the
part that matters is that it compiles `functions/` from the repository root and reloads on
change. To see the whole built site on the Cloudflare runtime instead — pages, param deep
links and API on one port — use `pnpm build && pnpm dlx wrangler pages dev dist`.

**Secrets.** Copy `.dev.vars.example` to `.dev.vars` (gitignored) and fill in what you
have. `wrangler pages dev` reads it from the repository root; nothing deploys it. Every
value is optional:

| Without | What you get |
|---|---|
| anything | `/api/whois` in full |
| `SSL_LABS_EMAIL` + `SSL_LABS_USER_AGENT` | `/api/ssl` skips SSL Labs: HackerTarget's summary, or a basic grade-`T` connectivity result, with a Status line saying SSL Labs is not configured. The email must be one registered with SSL Labs; an unregistered one gets the same fallback and says so. |
| `GRAPH_CLIENT_ID` + `GRAPH_CLIENT_SECRET` + `GRAPH_TENANT_ID` | `/api/tenant` skips Microsoft Graph: realm and DNS detail, no tenant ID |

**Why localhost is allowed.** The API refuses any `Origin` that is not its own. Locally the
browser's origin (`localhost:4321`) and wrangler's (`127.0.0.1:8788`) differ, so the guard
accepts a loopback `Origin` when — and only when — the function's own URL is a loopback
host, which is true under `wrangler pages dev` and never true once deployed. There is no
localhost entry in any deployed configuration. The full access model, and what it cannot
do, is in [`cloudflare-workers/README.md`](cloudflare-workers/README.md#who-can-call-it).

## Adding a tool

The registry discovers the tool folder automatically. Add the matching Help file, illustration and icon, and update the registry tests for the new inventory and routes.

```
src/tools/<id>/
  manifest.mjs          the contract
  island.jsx            the React entry component
  lib/                  pure logic, unit-testable without React
  components/           sub-components, if the island outgrows one file
  __tests__/            island tests
```

### 1. Write the manifest

`manifest.mjs` default-exports one plain object. Every field, and what it drives:

| Field | Type | What it drives |
|---|---|---|
| `id` | string | The folder name. Namespaces storage (`rt:<id>:<slot>`), names the Open Graph card, keys `TOOLS_BY_ID`. |
| `path` | `/kebab-case` | The URL, the prerendered page, the canonical, the sitemap entry, the router patterns. |
| `title` | string | The `h1`, the index card, the documentation tables, the schema `name`. |
| `shortDescription` | string, ≤ 80 chars | The index card and the sentence under the `h1`. |
| `description` | string | The meta description and the schema `description`. |
| `category` | one of `network`, `azure`, `microsoft`, `security`, `developer`, `content` | The hue, the index group, the breadcrumb label, the schema `applicationCategory`. |
| `icon` | key of `TOOL_ICONS` in `src/shell/icons.mjs` | Unique small interface glyph. The larger illustration uses the tool ID. |
| `badges` | string[] | Additional keywords for the directory search. |
| `params` | string[] | Deep-link segments, in order. Drives the `_redirects` rewrites and the island's router patterns. Empty array if the tool has none. |
| `redirectFrom` | string[], optional | Retired paths that 301 here. |
| `features` | string[] | The schema.org `featureList`. |
| `seo.title` | string, ≤ 65 chars | The `<title>`. Must equal `title` or start with `"<title> - "`. |
| `seo.keywords` | string[] | The keywords meta and the schema `keywords`. |
| `storageKeys` | string[] | The `rt:<id>:<slot>` slots the tool owns. Enumerated and cleared by `/delete`. |
| `legacyKeys` | string[] | Pre-rewrite localStorage keys read forward and also cleared by `/delete`. |
| `help` | function | Imports the Markdown guide as raw text for the Help page and discovery files. |
| `island` | `() => import('./island.jsx')` | The lazily loaded component. |

Copy an existing manifest as the starting point — `src/tools/azure-nsg/manifest.mjs` for
a tool with no params, `src/tools/subnet-calculator/manifest.mjs` for one with two.

### 2. Write the island

`island.jsx` default-exports a React component. It renders into `ToolLayout`'s slot, so it
must not render its own `h1`, description, breadcrumb or SEO — the shell already did.

- Import shared plumbing from `@/core` (`copyText`, `downloadFile`, `createToolStorage`,
  `createCache`, `apiFetch`, the share-link helpers) and UI from `@/components/ui/*`.
- Read deep-link segments with `useParams()` from `react-router-dom` — `ToolIsland`
  provides the router.
- For a lookup-shaped tool (query in, cached result out, history), use
  `useLookupTool` from `@/lib/useLookupTool.js` rather than hand-rolling loading state, a
  cache and a history.
- Never name a colour. The category hue arrives as `--cat`, already set by `ToolLayout`.

### Write the guide and add the illustration

Create `docs/tools/<id>/README.md` and follow the [Help structure](FIELD_GUIDE.md#help-pages).
Point the manifest’s `help` function at the raw Markdown. Register the small
interface glyph in `src/shell/icons.mjs`.

Draw `public/art/<id>.svg` using the manifest ID. Keep the manifest icon for small
interface glyphs. Follow the [Field Guide artwork recipe](FIELD_GUIDE.md#adding-or-changing-artwork)
for dimensions, dark mode and rendering tests. Check the chapter list, tool page,
Help page and social preview.

### 3. Regenerate and test

```bash
pnpm generate:docs     # tool tables in README.md and docs/README.md
pnpm generate:og       # the tool's Open Graph card
pnpm build             # sitemap and _redirects pick the tool up automatically
pnpm test
```

`registry.test.js` will reject a malformed manifest, a duplicate icon, an over-long
`shortDescription` or `seo.title`, and a route that is not on the frozen list —
adding a new URL means adding it to that list deliberately.

## Before pushing

Run `pnpm audit` with development dependencies included. Build and test tools
process project inputs too. A registry failure leaves the check incomplete.

1. For each affected package, use `pnpm why <package>` to identify its consumers.
2. Try `pnpm audit --fix=update` to update the lockfile within existing ranges.
   Check `git diff -- package.json pnpm-lock.yaml pnpm-workspace.yaml`.
   Remove unnecessary release-age exclusions and review any overrides.
3. If a vulnerable version remains, check for a compatible parent upgrade.
   Scope any required override to the affected dependency chain and exercise
   that code path. The `css-select@6>domutils` override covers Astro’s SVG
   optimiser. Revisit it when SVGO adopts a selector that accepts patched
   `domutils` versions directly.
4. Run `pnpm install --frozen-lockfile`, `pnpm build`, `pnpm test` and
   `pnpm lint`. Run the browser suite for changes to the build or interface.
5. Commit the reviewed changes and rerun `pnpm audit` before pushing.
   Report any unresolved advisories or registry errors before proceeding.

Keep fixes out of automatic Git hooks. A fix can change the working tree
without changing the commit Git is about to send.

## Testing

### Vitest

`vitest.config.js` runs with `environment: 'node'` by default; component tests opt into
jsdom per file. `src/test/setup.js` repoints Node's own experimental `localStorage` and
`sessionStorage` globals at jsdom's, because under Node ≥ 22 they shadow jsdom's
origin-scoped storage and every storage-backed test silently no-ops. jsdom is given a real
origin (`http://localhost/`) for the same reason — an opaque origin carries no storage.

`include` is `src/**/*.{test,spec}.{js,jsx}`, so the Playwright specs in `e2e/` are not
picked up.

Lookup responses are stubbed with MSW for the tool tests: handlers in
`src/test/msw/handlers.js`, fixtures captured from production in
`src/test/fixtures/workers/`. The API handlers themselves are tested in
`src/test/functions/` — they live there, not beside the code, because every file under
`functions/` becomes a route. Those suites stub `fetch`, rebuild each upstream's data from
the same fixtures, and require the handler to reproduce the captured response.

Roughly what the suites cover:

- **Contracts** — `src/tools/registry.test.js` (manifest shape, the frozen 26-route list,
  the two loaders agreeing), `src/tools/sitemap.test.js`, `src/tools/docs.test.js`,
  `src/core/sharelink.test.js` (golden fixtures for the share codec),
  `src/core/storage.test.js` (the never-delete migration).
- **Design tokens** — `src/styles/tokens.contrast.test.js` re-reads `DESIGN.md` and fails
  if `tokens.generated.css` has drifted or any pair drops below its WCAG floor.
  `src/lib/utils.test.js` pins the tailwind-merge type-scale fix.
- **Tools** — pure logic under each tool's `lib/`, plus island tests under `__tests__/`.

### The built-output suites, and why CI builds first

Three suites assert the contents of `dist/` rather than the source:

- `src/layouts/canonical.test.js` — the index canonical is the bare origin, no canonical
  anywhere carries a `.html` suffix, and each tool page is canonical to its manifest path.
- `src/layouts/seo.test.js` — the emitted head and JSON-LD: theme colour, description, Open
  Graph and Twitter tags, and the `SoftwareApplication`/`BreadcrumbList` nodes with their
  `author`, `publisher`, `featureList`, `keywords` and `isPartOf`.
- `src/tools/sitemap.test.js` — the generated `public/sitemap.xml` matches the registry
  exactly, in both directions.

They read the build because the faults they guard against are invisible in the source.
`Astro.url.pathname` is the *output filename* during a static build, so a canonical that
looks correct in the layout resolves to `/index.html`; and a structured-data regression
leaves valid JSON-LD on a page that looks identical.

Each is wrapped in `describe.runIf(built)` and skips when `dist/` is absent, so `pnpm test`
stays useful without a build. `.github/workflows/ci.yml` therefore runs **build → test →
lint**, in that order: without the build step those suites silently skip.

### Playwright

`pnpm test:e2e` runs the specs in `e2e/`. `deeplinks.spec.js` is the browser-level gate
for the deep-link contract. It proves what only the Cloudflare Pages layer can: that a param deep link
200-rewrites with the URL intact, that the prerendered page underneath is the right tool,
that `/network-designer` 301s to `/subnet-calculator`, and that the island applies the param
after hydration. It also covers the index grouping and the mobile navigation.

`astro dev` serves param routes as 404s by design, so the matrix never runs against it.
Two targets:

```bash
# Local Cloudflare runtime — the config auto-starts `wrangler pages dev dist` on :8788
pnpm build && pnpm test:e2e

# A deployed preview (the real gate)
PW_BASE_URL=https://russ-tools-preview.pages.dev pnpm test:e2e
```

The lookup tools fire a request on mount; the deep-link matrix stubs `/api/**` so a run
does not send real queries to SSL Labs, a registry and Microsoft. `e2e/api.spec.js` is the
gate for the API itself: `/api/*` reaches a Function, a same-origin browser fetch is
answered, and a browser on another origin is refused with a 403 it cannot read. Every
request in it is either missing its parameter or refused, so it never causes an upstream
lookup.

The config reuses a server already listening on `:8788`. If one is — an earlier
`pnpm dev:api`, or another checkout — it is that server that gets tested, not this build;
`PW_PORT=8798 pnpm test:e2e` starts a fresh one on another port.

## Linting

`pnpm lint` runs ESLint over the whole tree (`dist`, `.astro`, `.wrangler` and `coverage`
are ignored). **Zero errors, and CI blocks on that.** Warnings are permitted but the count
should not climb.

Base rules everywhere: `eslint:recommended`, the react-hooks recommended set,
`react/jsx-uses-vars` and `react/jsx-uses-react`, `no-unused-vars` with an `^_` ignore
pattern, `no-empty` with `allowEmptyCatch` (the house idiom for storage that may be
unavailable), and `react-refresh/only-export-components` as a warning.

Two restrictions come from `DESIGN.md` and are enforced as `no-restricted-syntax`, in both
string literals and template elements:

| Restriction | What it catches | Where it is an error |
|---|---|---|
| Raw Tailwind palette classes | `bg-green-50`, `text-red-500`, `hover:border-blue-300` and every prefixed variant | `src/components/ui/**` and `src/tools/**` |
| Off-scale typography | Tailwind's stock sizes (`text-xs`…`text-9xl`) and weights outside 400–660 (`font-bold`, `font-light`, …) | `src/components/ui/**` and `src/tools/**` |

Use semantic tokens instead of palette classes — `bg-success-subtle`, `text-danger`,
`border-info`, `text-muted-foreground`. Use the type steps `DESIGN.md` defines instead of
stock sizes: `text-display`, `text-headline-lg`, `text-headline-md`, `text-title-sm`,
`text-body-lg`, `text-body-md`, `text-body-sm`, `text-label-caps`, `text-data-lg`,
`text-data-md`, `text-data-sm`. Each step carries its own weight, line-height and tracking,
so it never takes a `font-*`, `leading-*` or `tracking-*` alongside it. (The ESLint message
lists ten of the eleven — `data-lg` is missing from it, but the step exists in `DESIGN.md`
and in `cn()`'s merge configuration.)

Both rules see source text only. A class written as a computed string, or an inline
`style={{ fontSize }}`, passes lint regardless — lint proves a class was written, only the
rendered DOM proves it was applied.

## Conventions

- **JavaScript and JSX only.** Not a TypeScript project. JSDoc is used on the framework,
  manifest and `core/` layers; full TypeScript is not on the table.
- `.jsx` for components, `.js` for utilities, `.mjs` for manifests and Node-side modules.
  PascalCase component files, camelCase utilities.
- Functional components with hooks. No class components — the one exception is the island
  error boundary in `src/bridge/ToolIsland.jsx`, because React offers no hook for it.
- **No code comments unless asked.** Where a comment does exist in this tree it explains
  why something is the way it is, usually because the obvious alternative was tried and
  broke something.
- Prefer editing an existing file to adding one. If a file passes roughly 200 lines, factor
  the addition into a component or a `lib/` module rather than growing it.
- Change the shared component, not the call site. `src/components/ui/` is the design
  surface and the one place a change reaches every tool at once.
- Shell CSS classes in `src/styles/shell.css` are `rt-`-prefixed. Do not add an unprefixed
  class there — it will collide with the Tailwind utility of the same name.
- Never hand-edit `src/styles/tokens.generated.css`. Edit `DESIGN.md`, run
  `pnpm generate:tokens`, run `pnpm test`.
- Documentation lives in `docs/` (see [`docs/README.md`](README.md)). Deliberate
  divergences from previously captured behaviour go in
  [`BEHAVIOR_CHANGES.md`](BEHAVIOR_CHANGES.md), in the change that makes them.

## The generator scripts

Page and catalogue generators load the manifests with `src/tools/loadManifests.mjs`.
The token generator reads `DESIGN.md`. The icon and README generators reuse
the production artwork.

| Script | Output | Committed? | Run by |
|---|---|---|---|
| `scripts/generate-sitemap.js` | `public/sitemap.xml` | No — gitignored | `pnpm build`, first step |
| `scripts/generate-redirects.mjs` | `dist/_redirects` | No — build artefact | `pnpm build`, after Astro |
| `scripts/generate-tokens.mjs` | `src/styles/tokens.generated.css` | Yes | On demand, after editing `DESIGN.md` |
| `scripts/generate-og.mjs` | `public/og/<id>.png` and `public/og/default.png` | Yes | On demand |
| `scripts/generate-docs.mjs` | Both README catalogues and `docs/assets/russ-tools.svg` | Yes | On demand |

Notes worth knowing before running them:

- **Tokens** shells out to `pnpm dlx @google/design.md`, so it needs network access on
  first run. That is why the output is committed and CI never regenerates it — the contrast
  test is what proves the committed file still matches `DESIGN.md`.
- **Open Graph cards** use headless Chromium, the production artwork and
  generated tokens. Install the browser with `pnpm exec playwright install chromium`.
  Run `pnpm generate:tokens` before regenerating cards if their colours change.

- **Docs tables** are pinned by `src/tools/docs.test.js`, so adding a tool without running
  `pnpm generate:docs` fails CI. The two tables differ only in link prefix (`docs/tools/…`
  from the root README, `tools/…` from `docs/README.md`). Each tool requires a guide.
- **Sitemap** takes `lastmod` from each tool's last commit date, not the build clock, and
  omits the field entirely outside a git checkout. Param routes are deliberately absent:
  a deep link is a link into a result, not a page worth indexing.
- **Redirects** exits non-zero if `dist/` is missing, so it cannot silently produce nothing
  when run outside `pnpm build`.
