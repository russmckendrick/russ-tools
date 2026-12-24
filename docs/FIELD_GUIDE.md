# Maintaining Field Guide

[Design contract](../DESIGN.md) · [Architecture](ARCHITECTURE.md) · [Development](DEVELOPMENT.md) · [Decision log](plans/redesign-plan.md)

Field Guide is the production theme in the Astro source. The [layout comparison](../design/proposals/2026-12-layouts/index.html)
and [art sheet](../design/proposals/2026-12-layouts/illustrations.html) are historical snapshots.
Edit the files below to change the site. The comparison uses its own artwork and sample
data so you can still see the alternatives.

## Try it locally

Use `pnpm dev` for normal design work. Open the local URL printed by Astro.
Start `pnpm dev:api` in another terminal if a tool needs a Pages Function.
For parameterised paths, use the Cloudflare preview described under [checks](#checks).
Astro serves flat files and the Cloudflare runtime applies the path rewrites.

| Location | What to try |
| --- | --- |
| `/` | Press `/` and type `subnet`. Press Escape to restore the index. |
| `/?q=dns` | Compare the matching tools. Enter opens the first name match. |
| `/#microsoft-azure` | Open the combined chapter, then use the arrows on the category row. |
| `/subnet-calculator` | Enter `192.168.1.130/25`. Adjust the slider and check the CIDR and result. |
| `/azure-kql` | Check the tool action, bookmark and Help together. |
| `/azure-rbac/help` | Follow the contents links and check the long permission strings on a phone. |
| `/delete` | Inspect the saved-data list. Clearing it removes data from this browser. |
| `/subnet-calcualtor` | In the Pages preview, check the real 404 and the suggested correction. |

## Find the right file

| Change | Source |
| --- | --- |
| Masthead, skip link, footer, early theme and metadata | [BaseLayout](../src/layouts/BaseLayout.astro) |
| Identity and navigation | [SiteMark](../src/shell/SiteMark.astro), [HeaderActions](../src/shell/HeaderActions.astro), [AppearanceControls](../src/shell/AppearanceControls.astro) |
| Grouping, sort order and static list | [index](../src/pages/index.astro), [categories](../src/shell/categories.mjs), [registry](../src/tools/registry.mjs) |
| Chapter selection, filters, history and keyboard shortcuts | [catalogue](../src/shell/catalogue.js) |
| Input, suggestions and parsing | [PastePanel](../src/shell/PastePanel.astro), [pastePanel.js](../src/lib/pastePanel.js), [paste.js](../src/lib/paste.js) |
| Tool link, bookmark, recent shortcuts | [ToolCard](../src/shell/ToolCard.astro), [ToolRow](../src/shell/ToolRow.astro), [PinButton](../src/shell/PinButton.astro), [YourTools](../src/shell/YourTools.astro) |
| Remembered state and event handling | [yourTools](../src/shell/yourTools.js), [yourToolsStrip](../src/shell/yourToolsStrip.js) |
| Tool and Help headers | [ToolLayout](../src/layouts/ToolLayout.astro), [help.astro](../src/pages/%5Btool%5D/help.astro) |
| SVG placement and originals | [Illustration](../src/shell/Illustration.astro), [public/art](../public/art/) |
| Page geometry, rules, headings, navigation, mobile layouts | [field-guide.css](../src/styles/field-guide.css) |
| Container, skip link, diagram, Help, loading and empty result treatment | [shell.css](../src/styles/shell.css) |
| Shell motion | [motion.css](../src/styles/motion.css) |
| Typography aliases, theme, focus, touch area and reduced motion | [globals.css](../src/styles/globals.css) |
| Working controls and panels across all islands | [shared UI](../src/components/ui/) |

The shell stylesheet imports the layout and motion files. These rules are unlayered
and take precedence over layered Tailwind utilities. Prefix classes with `rt-` and
scope element selectors. A global `.grid` rule once changed grid layouts in every
tool. Check the computed value of a utility in a real browser after changing an alias.

## The directory

Astro emits ordinary tool links grouped from the registry. Microsoft and Azure keep
their own schema and manifest categories and share the `microsoft-azure` group ID.
The first link in each group carries its fragment ID. This gives the breadcrumb and
external links a real target when scripts are unavailable. The static document shows
the complete directory. Search, category controls and bookmarks appear when their
handlers are ready.

`#board` uses `data-view` to choose the presentation. A hidden tool also hides its
row so the bookmark cannot remain in the keyboard order. Empty groups disappear.
The title and chapter art update separately from the list.

| View | Rendering and navigation |
| --- | --- |
| `index` | Chapter headings and compact ruled links. A heading or filter opens a chapter. |
| `chapter` | Selected title and artwork beside the search. The repeated section heading disappears. |
| `search` | Matching rows include art and descriptions. Recognised values can offer direct links above the list. |

The category row is a radio group with one tab stop. Arrows wrap, Home and End jump
to an edge. Each radio exposes its result count by accessible name. A horizontal
fade signals hidden choices on narrow screens. Selection moves the active choice
into view. Activating a chapter creates a history entry. Back and Forward reconstruct
the view from the URL. A nonempty `q` takes precedence over the fragment.

### Search and pasted values

`wirePastePanel` owns the field and form. The index supplies a resolver. The 404
uses the same suggestions without a directory resolver. Editing the input runs
`suggest` locally. A tool name wins over automatic detection. Other text can match
a description or badge. A recognised value such as a domain or CIDR offers tools
with the value already included in their links. A generic text fallback can still
offer Base64. Keep those suggestions distinct from an empty directory result.

The optional second pass over a GUID loads a local ID index. Only a result for the
current field value can replace the displayed suggestions. Enter awaits that pass.
Do not log the field or put raw input into HTML. Labels use `textContent`.

The index updates the current URL after 250ms. It writes `q` only for a lowercase
name substring beginning with a letter and containing letters, spaces or hyphens.
A paste or drop suppresses writing until the field is emptied. An existing shared
`q` is read on load. Other query parameters survive. Actual tool links keep their
own path, fragment or compressed configuration contracts. **Opening a suggestion
can put the value in a URL and browser history.** The receiving tool may make its
documented lookup. Test with example values.

Azure resource IDs, separated MAC addresses, Set-Cookie headers and Content-Security-Policy
headers use the same one-use transfer as JWTs. The directory offers a clean tool link.
Only same-tab activation stages a value, keyed by the receiving tool. The destination
removes it immediately and rejects values aged a minute or more.

The JWT suggestion always links to `/jwt`. Same-tab activation by click or Enter
uses the [one-use handoff](../src/lib/jwtHandoff.js) in session storage.
Opening a new tab or blocking storage leaves the decoder empty. The
[JWT browser tests](../e2e/jwt-paste.spec.js) check both activation paths,
request URLs and navigation history.

### Bookmarks and visits

The row link and bookmark are siblings. The tool header uses the same toggle.
`aria-pressed` reports state and the filled ribbon gives a persistent visual cue.
Stored values are tool IDs. Help does not count as a visit.

| Storage key | Behaviour |
| --- | --- |
| `rt:shell:pinned` | Explicit bookmarks in pin order |
| `rt:shell:recent` | Newest visits first, deduplicated. Store up to twelve, display up to six after removing pins and unknown IDs. |
| `rt:shell:palette` | Field Guide or an editor palette. The header picker applies changes immediately and synchronises tabs. |
| `vite-ui-theme` | System, light or dark. Apply before paint and follow OS changes in system mode. |

The first paint uses a template of links. `stripBootSource` serialises `paintStrip`,
`planStrip` and `parseIds` into the page. Give them everything they need as arguments.
A reference to an imported helper will fail in this isolated script. Later changes
use the same functions. Repaint on cross-tab storage updates and back/forward cache
restores. With unavailable storage, keep pins hidden and leave ordinary navigation
usable. Clearing recent tools preserves pins and returns focus to a remaining link
or the selected category.

## Adding or changing artwork

Start with the manifest ID. A route can differ from the ID. The UI and card
generator both use the ID for the file stem.

| Asset | Canvas | Used by |
| --- | --- | --- |
| `index.svg` | 400 × 252 | Home and default share image |
| `network.svg`, `developer.svg`, `security.svg`, `cloud.svg`, `content.svg` | 200 × 136 | Chapter headings and selected chapter |
| `<manifest-id>.svg` | 200 × 136 | Chapter and search rows, shortcuts, tool and Help heads, social cards |
| `pins.svg`, `matches.svg` | 200 × 136 | Saved data and 404 respectively |
| `octopus.svg`, `wordmark.svg` | 122 × 101 and 348 × 52 | Masthead, footer and social cards. The octopus also supplies the browser icons. |

Use `var(--print)` for the accent on the subject. For tool drawings, centre the subject within
roughly 92% of the width and 88% of the height, preserving its proportions.
Leave out the background disc, scattered marks and dotted ground. The home
and chapter scenes keep their small marks and ground texture.

Use a transparent viewBox with a short title. Draw paths and simple geometry in
place. Define the hatch and dot patterns inside the file and reference local IDs.
Leave air around the contour. Test at 40px, 80px and full size. Use a silhouette
that survives when the tiny details disappear. Keep the paper, ink and orange
variables inside the SVG. Standalone images have their own CSS scope and inherit
the embedding page’s colour scheme through the media query. Test a manual dark
selection on a light OS as well as an OS-driven theme. Avoid external resources,
embedded raster images, scripts and fonts that depend on the host.

The header and footer share [SiteMark](../src/shell/SiteMark.astro). At build
time, `markDrawing` takes the paths and motion rules after the first style block
in each logo SVG. Keep the standalone palette in that first block. The lettering
and orange follow the selected theme. The mascot keeps its dark outline and
cream spanner in both themes.
Use prefixed classes and keyframe names for the mascot because both copies
share the page's CSS scope. The combined mark has one accessible name.

`Illustration.astro` reserves dimensions, marks decorative art as such, and loads
list art lazily. Use `eager` for the main drawing. The combined chapter maps to
`cloud.svg`. When adding a chapter update the sequence, group mapping, artwork
coverage and responsive spans together. Keep the separate small icon key in the
manifest for controls that need an interface glyph.

## SVG charts

[FlowDiagram and TreeDiagram](../src/components/ui/tree-diagram.jsx) draw inline
SVG with Pele. These are live results. The files in `public/art/` illustrate the
page headings. Editing a heading illustration has no effect on the chart.

[The shared diagram rules](../src/styles/shell.css) map Pele variables to the same
semantic colours as the surrounding tool. This lets a theme change repaint a
result in place. Use `surface` on the canvas and behind edge labels, `surface-raised`
on nodes and `primary-text` for lines and arrowheads. A pale dot grid sits on the
scrollable area. The caption wraps below it and stays still as the graph pans.

Use [PathDiagram](../src/components/ui/path-diagram.jsx) for independent
paths and [BranchDiagram](../src/components/ui/branch-diagram.jsx) for a
tree whose branches readers can inspect individually. At 740px and below,
the path selector shows one vertical route. The tree selector includes
**All branches**. Keep interactive trees such as the subnet editor intact.
[ComparisonBars](../src/components/ui/comparison-bars.jsx) compares values
on a shared scale using the same Pele renderer as the CIDR charts.

For wide drawings, FlowDiagram centres the first node of a top-down graph
and adds scroll buttons below the canvas. The caption and buttons stay in
place as the drawing moves. In browser tests, use `.rt-diagram-scroll > svg`
to target the drawing because the controls also contain SVG icons. The
Azure region map uses the same dotted canvas and caption with its own
geographic pan and zoom controls.

| Check | Expected result |
| --- | --- |
| CIDR Workbench sample | Outlined input ranges and an orange result for both address families |
| CIDR Workbench with `192.0.2.0/30` and `192.0.2.255/32` on separate lines | Short bars with readable labels alongside them in either theme |
| BGP & ASN Explorer | Tinted root, readable second line, visible connectors and dashed overflow node |
| Subnet Calculator | Keyboard focus strengthens a node outline. Enter or Space activates the focused node. |
| DNS Lookup | Sequence labels, lifelines and arrowheads follow the selected theme. |

Pele sets a `fill` attribute on labels placed inside bars. Only those result
labels use `on-primary`. The remaining labels sit on the canvas and need the normal
foreground, especially in dark mode. All labels can have a middle text anchor.
If upgrading Pele, verify the generated attributes and the actual text positions. Set the label size in the renderer config so the layout engine
measures it before placing bars and labels. Keep the minimum scale and horizontal
scroll inside the figure for broad trees.

[Diagram browser tests](../e2e/diagrams.spec.js) exercise the rendered SVGs, including
a local routing fixture. [Contrast checks](../src/styles/tokens.contrast.test.js)
measure text against the canvas, raised nodes and tinted selection in both themes.

## Motion

| Cue | Trigger | Timing |
| --- | --- | --- |
| Small rise | Page heading and sections enter | 320ms, 45ms stagger between sections |
| Illustration print | Large page art enters | 460ms clip reveal |
| Computer | Index SVG loads | Typing starts at 620ms, plant settles at 3.7s |
| Octopus nod | Pointer hover or keyboard focus on the home link | 480ms |
| Drawing tilt, field arrow and theme icon | Interaction | 240ms settle |
| Bookmark stamp | Pressed state becomes visible | 330ms |
| Directory reflow | Chapter or saved-list change | Native View Transitions where supported |

Rows get a unique view transition name from the manifest ID. Never apply the same
name to a shortcut visible at the same time. Keep simple changes inside one update
callback. The callback also runs directly when transitions are unavailable or
motion is reduced. The state change must work in both paths. Filtering as you type
does not wait for a page transition.

### Inside the SVGs

The artwork in [public/art](../public/art/) uses local CSS keyframes. The paths
at rest form the complete drawing. Keep the whole sequence under five seconds,
including delays, and leave the results and controls available throughout.

| Drawing | Motion |
| --- | --- |
| Octopus | Turns the spanner and blinks |
| Tool index | Types `rt`, presses the spacebar and sways the plant |
| Network | Sends a pulse from the router and lights a port |
| Developer | Draws the code symbol and taps a key |
| Security | Turns the safe dial and swings the key |
| Microsoft & Azure | Moves the clouds and glides the bird across the mountains |
| Content | Strikes the typewriter keys and feeds the paper |
| BGP & ASN Explorer | Traces a packet along the links and lights the receiving screens |
| CIDR Workbench | Splits a block into smaller ranges in stages |

Keep each animation in a separate `<style data-motion="">` block and include
`@media (prefers-reduced-motion: no-preference)` for direct visits to the SVG.
Register the name in [artwork.mjs](../src/shell/artwork.mjs). Its `stillArt`
helper strips the motion block while preserving both colour schemes and all
the drawing geometry. [Astro](../src/pages/art/still/[name].svg.js) generates
`/art/still/<name>.svg` at build time. There is only one drawing to maintain.
The inline mascot uses the page's reduced-motion media query directly.
The icon generator requests its still paths from `markDrawing`.

[Illustration.astro](../src/shell/Illustration.astro) defines each drawing
once per page. The index reuses the same SVG symbols for the hero, chapters,
cards, pinned and recent tools. `drawingSymbol` scopes local IDs, pattern
references and animations. Keep the palette in the first style block of each
source file. The page supplies ink, paper and the active accent through
`currentColor`, `--paper`, `--print` and the older `--orange` alias. The
motion block uses the page’s reduced-motion preference directly.

The [social card generator](../scripts/generate-og.mjs) and
[icon generator](../scripts/generate-icons.mjs) use the same `stillArt` helper.
Keep the mascot’s resting pose in the geometry so exported icons work
without any animation rules.

## Forms and cards

Use [Card](../src/components/ui/card.jsx) with `CardHeader`, `CardTitle` and
`CardContent` for a ruled section. Put header actions beside the title in a
wrapping row. The `emphasis` prop strengthens the rule below the heading.
Use a monospace heading for a technical identifier. A card with just
`CardContent` gets the tinted background and horizontal rules automatically.
The same styling is available as `rt-control-group` for a stand-alone toolbar.
Keep sticky sections opaque while content scrolls beneath them.

[Input](../src/components/ui/input.jsx), [Textarea](../src/components/ui/textarea.jsx)
and [SelectTrigger](../src/components/ui/select.jsx) share `rt-field` in
[globals.css](../src/styles/globals.css). Use that class on native selects and
on the outer element of a layered editor. The wrapper owns focus for the entire
editor. Set `readOnly` on the text control and `data-readonly` on a wrapper
when it draws the field. Omit the attribute when editable. Use a matching
`htmlFor` and `id` on the label and control.

The [browser tests](../e2e/working-surfaces.spec.js) compare input and output
positions before and after encoding, keyboard focus in both themes, select
heights on touch screens and the font metrics of the Data Converter overlay.
Also try long lines in Regex Tester and Write KQL.

## Working results

The [shared statistics strip](../src/components/ui/stat-strip.jsx) keeps four IPv4
values on one row at wide desktop sizes. It falls back to two columns below
1170px and one below 620px. Each value gets a smaller type step if its own
container is narrower than 240px. Compact strips, including IPv6, retain their
smaller type. Check with `192.168.123.130/25` to catch a suffix or final octet
wrapping onto a second line.

In the Subnet Calculator the prefix slider and dropdown call the same handler.
A change writes the chosen prefix back into a valid address and runs the existing
calculation. Recalculation resets any split tree and labels. The Help page
recommends saving a share link before changing a planned network. A page load
with `?config` restores its saved plan. Ignore the empty selection event Radix
can send during that restoration.

## Help pages

Edit the block between `<!-- help:start -->` and `<!-- help:end -->` in
`docs/tools/<id>/README.md`. Both the prerendered article and the discovery
text use that block. Keep second-level headings plain and unique so each
contents link lands on the right section.

Start with numbered steps under **Quick start**. For a diagram, map or chart,
put **Visual guide** next. Explain how to read one path or comparison, where
the full values live and what changes on a phone. Follow with **Try an example**
and any tool-specific reference sections. Finish with privacy and
**Troubleshooting**. Mention saved values, shared URLs and external requests
where they apply.

The contents open beside the article on wide screens. Below 960px they start
collapsed with a direct link to the visual guide when present. Check both the
expanded list and the shortcut when changing navigation.

## Generated files

| Change | Run | Inspect |
| --- | --- | --- |
| YAML colour, type, radius, spacing or editor palette table | `pnpm generate:tokens` | `src/styles/tokens.generated.css`, all palettes and contrast tests |
| Mascot or icon colours | `pnpm generate:icons` | `public/assets/logo.svg`, `favicon.ico`, Apple and Android PNGs |
| Title, description, illustration, identity or card palette | `pnpm generate:og` | `public/og/default.png` and affected tool cards |
| Tool catalogue, summaries, mascot, wordmark or default colours | `pnpm generate:docs` | Both README catalogues and `docs/assets/russ-tools.svg` |

Regenerate tokens before dependent images. The icon generator extracts the artwork
following the style block and gives it fixed light colours. The SVG favicon and
all three ICO sizes have a transparent background. Touch and maskable PNGs keep
the paper background and leave space for the OS mask. The social generator embeds
the SVGs and local Plex fonts in a 1200 × 630 document, waits for fonts, checks
fit and captures it with Chromium. Georgia uses the local system fallback chain.
Check long heading wraps when generating on a different OS. Commit generated
assets with the source change. A normal build copies them.

## Checks

```sh
pnpm build
pnpm lint
pnpm test
PW_PORT=8798 pnpm test:e2e
```

Build first so the emitted HTML, redirects, structured metadata and artwork are
checked. Use a free port. Playwright reuses an existing server on that port.
For manual review of the same output, run
`pnpm dlx wrangler pages dev dist --port 8798 --compatibility-date 2025-05-05`
after the test server stops.

- [Illustration coverage](../src/shell/illustrations.test.js) checks standalone
  SVGs and the art used by each built page.
- [Contrast](../src/styles/tokens.contrast.test.js) covers token drift and foreground
  pairs. Also inspect hover states and selection in both themes.
- [Interaction tests](../e2e/field-guide.spec.js) cover chapters, history, input
  privacy, bookmarks, reduced motion, the prefix controls and long Help strings.
- [Deep links](../e2e/deeplinks.spec.js) cover the dispatcher, redirects, saved
  state and island behaviour. [Help checks](../e2e/help.spec.js) cover documentation
  links, section anchors, mobile navigation, page width and action placement.

For a visual pass check 320px, 390px, tablet widths on both sides of 740px and
900px, and a wide desktop. Tab through the shell, open and dismiss the menu, use a
chapter link, pin an item and reload. Try blocked storage and JavaScript disabled.
Inspect a working result, a loading state and an error. Confirm focus stays visible,
images resolve, the document has no horizontal scroll and an open menu clears the
artwork. With reduced motion on, repeat the same actions and check the end states.
