---
version: field-guide-1
name: russ.tools
description: >-
  Field Guide pairs illustrated chapter headings with a compact tool index.
  Warm paper, ink rules and orange actions connect the catalogue to the working pages.
colors:
  surface: "#211f1a"
  surface-raised: "#2c2923"
  surface-inset: "#353129"
  outline: "#554e42"
  outline-strong: "#988e7c"
  rule: "#968b76"
  on-surface: "#fff8e6"
  on-surface-muted: "#d6cdbb"
  on-surface-faint: "#c5bca9"
  on-surface-dim: "#a89b82"
  primary: "#ff8958"
  primary-hover: "#ffa076"
  on-primary: "#221b15"
  primary-subtle: "#413127"
  footer: "#211f1a"
  success: "#91ddab"
  warning: "#ffc857"
  error: "#ff8980"
  info: "#88bfff"
  success-subtle: "#17301f"
  warning-subtle: "#332b17"
  info-subtle: "#17263a"
  error-subtle: "#3a1d1b"
  category-network: "#ff9a70"
  category-azure: "#ff9a70"
  category-microsoft: "#ff9a70"
  category-security: "#ff9a70"
  category-developer: "#ff9a70"
  category-content: "#ff9a70"

  surface-light: "#faf6ec"
  surface-raised-light: "#fffcf5"
  surface-inset-light: "#f2ecdf"
  outline-light: "#d4cbb9"
  outline-strong-light: "#847867"
  rule-light: "#8b806c"
  on-surface-light: "#262620"
  on-surface-muted-light: "#564f43"
  on-surface-faint-light: "#655e51"
  on-surface-dim-light: "#807767"
  primary-light: "#ef6435"
  primary-hover-light: "#ff8052"
  on-primary-light: "#221b15"
  primary-subtle-light: "#f6e4d5"
  footer-light: "#faf6ec"
  success-light: "#146635"
  warning-light: "#834c04"
  error-light: "#bb2424"
  info-light: "#2050ba"
  success-subtle-light: "#e2efe0"
  warning-subtle-light: "#f4ead6"
  info-subtle-light: "#e4eafb"
  error-subtle-light: "#f8e6e0"
  category-network-light: "#ac3915"
  category-azure-light: "#ac3915"
  category-microsoft-light: "#ac3915"
  category-security-light: "#ac3915"
  category-developer-light: "#ac3915"
  category-content-light: "#ac3915"

  category-fill-network: "#ff9a70"
  category-fill-azure: "#ff9a70"
  category-fill-microsoft: "#ff9a70"
  category-fill-security: "#ff9a70"
  category-fill-developer: "#ff9a70"
  category-fill-content: "#ff9a70"
  on-category-fill: "#221b15"

  primary-text: "#ff9a70"
  primary-text-light: "#ac3915"

  on-status: "#191813"
  on-status-light: "#ffffff"

  shadow-ink: "#110f0c"
  shadow-ink-light: "#262620"

  on-footer: "#fff8e6"
  on-footer-muted: "#c5bca9"
  on-footer-light: "#262620"
  on-footer-muted-light: "#655e51"

  accent-bright: "#ff9665"
  on-accent-bright: "#211912"

typography:
  display:
    fontFamily: Georgia
    fontSize: 56px
    fontWeight: 400
    lineHeight: 1
    letterSpacing: -0.03em
  headline-lg:
    fontFamily: Georgia
    fontSize: 40px
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: -0.025em
  headline-md:
    fontFamily: IBM Plex Sans
    fontSize: 22px
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: -0.015em
  title-sm:
    fontFamily: IBM Plex Sans
    fontSize: 16px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: -0.005em
  body-lg:
    fontFamily: IBM Plex Sans
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  body-md:
    fontFamily: IBM Plex Sans
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: IBM Plex Sans
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.45
  label-caps:
    fontFamily: IBM Plex Sans
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: 0.06em
  label-caps-sm:
    fontFamily: IBM Plex Sans
    fontSize: 10px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: 0.06em
  data-xl:
    fontFamily: IBM Plex Mono
    fontSize: 30px
    fontWeight: 500
    lineHeight: 1.2
  data-lg:
    fontFamily: IBM Plex Mono
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.4
  data-md:
    fontFamily: IBM Plex Mono
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
  data-sm:
    fontFamily: IBM Plex Mono
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.4
  verdict:
    fontFamily: IBM Plex Sans
    fontSize: 96px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: -0.04em

rounded:
  sm: 4px
  md: 6px
  lg: 8px
  xl: 12px
  full: 9999px

borderWidth:
  hairline: 1px
  control: 1px
  structural: 1px

shadow:
  press-sm: 0px 1px 0
  press: 0px 1px 0
  press-lg: 0px 2px 0

spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  2xl: 28px
  3xl: 36px
  4xl: 56px
  5xl: 88px
  gutter: 32px
  max-width: 1200px

components:
  site-header:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
  nav-item:
    typography: "{typography.body-md}"
    textColor: "{colors.on-surface-muted}"
  nav-item-active:
    textColor: "{colors.primary-text}"

  band:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
  paste-panel:
    backgroundColor: "{colors.surface-raised}"
    borderColor: "{colors.on-surface}"
    borderWidth: 1px
    rounded: "{rounded.md}"
  tool-row:
    borderBottomColor: "{colors.outline}"
    borderBottomWidth: 1px
    padding: 10px 0
  tool-row-hover:
    textColor: "{colors.primary-text}"
  section-head:
    borderBottomColor: "{colors.on-surface}"
    borderBottomWidth: 1px
  panel:
    backgroundColor: "{colors.surface}"
    borderBottomColor: "{colors.rule}"
    borderBottomWidth: 1px
  panel-emphasis:
    borderBottomColor: "{colors.on-surface}"
  control-group:
    borderColor: "{colors.outline}"
    borderWidth: 1px
  read-only-field:
    backgroundColor: "{colors.surface-inset}"
    borderColor: "{colors.outline}"
    borderWidth: 1px
    rounded: "{rounded.md}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
  button-secondary:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.on-surface}"
    borderColor: "{colors.outline-strong}"
    borderWidth: 1px
    rounded: "{rounded.md}"
  input:
    backgroundColor: "{colors.surface-raised}"
    borderColor: "{colors.outline-strong}"
    borderWidth: 1px
    typography: "{typography.data-md}"
    rounded: "{rounded.md}"
  chip:
    textColor: "{colors.on-surface-muted}"
  chip-active:
    textColor: "{colors.primary-text}"
  badge-category:
    backgroundColor: "{colors.category-fill-network}"
    textColor: "{colors.on-category-fill}"
    typography: "{typography.label-caps-sm}"
    rounded: "{rounded.sm}"

motion:
  duration-fast: 90ms
  duration-base: 140ms
  duration-settle: 240ms
  easing: ease-out
---

# Field Guide

The index is a directory. A reader who knows the name can jump straight to a tool.
A reader who knows the task can open a chapter and compare short descriptions.
Once a tool is open the work comes first. Keep the same type, paper and illustration
in its Help page so people can recognise where they are.

This is the design contract for the site. See the [maintenance guide](docs/FIELD_GUIDE.md)
for the file map, interactions, artwork recipe, testing and regeneration commands.
The [proposals](design/proposals/2026-12-layouts/index.html) record earlier decisions.
Their sample data, alternate marks and layout switcher belong to the proposal.

## Colour and contrast

The YAML above is the source for the generated CSS. Unsuffixed colours describe the
dark theme. The light theme switches in the `-light` peers. Choose by role.

| Role | Use |
| --- | --- |
| `surface` | Paper behind the entire page, including the masthead and title |
| `surface-raised` | Editable fields, selects, dialogs and popovers |
| `surface-inset` | Read-only output, code, recessed detail and the tint behind grouped controls |
| `on-surface` | Headings, values, important labels and strong rules |
| `on-surface-muted`, `on-surface-faint` | Descriptions, supporting text, metadata and placeholders |
| `outline` | Decorative dividers between rows and inside cards |
| `outline-strong`, `rule` | Controls and boundaries needed to identify an element |
| `primary` with `on-primary` | Orange action with dark lettering in either theme |
| `primary-text` | Links, selected labels, italic emphasis and the focus ring |
| `on-status` | Text on solid success, warning, info and error backgrounds |
| `primary-subtle` | Light orange tint behind an emphasised diagram node or interactive selection |

Light paper is `#faf6ec` with `#262620` ink. The orange button is `#ef6435`.
Small coloured type on paper needs the deeper `#ac3915`. Dark paper is `#211f1a`
with `#fff8e6` lettering, `#ff8958` buttons and `#ff9a70` emphasis. Hard-coded
colours belong in the token source and the standalone SVG palettes. In the UI use
semantic utility classes or CSS variables. A tinted line may separate rows because
the names and spacing already identify them. A field border must be visible on
its own. Check 4.5:1 for ordinary text and 3:1 for essential graphical boundaries.
A status always needs a word or symbol alongside its colour.

The manifest still selects `--cat` for inline labels and `--cat-fill` for badges.
The category aliases share orange in this edition. Retaining the separate roles keeps
a future change to a badge from recolouring an action. Pair solid badges with
`on-category-fill`. The Astro slot called `band` is a placement hook and inherits the
page surface.

## Editor palettes

Field Guide remains the default. The optional editor palettes adapt familiar
editor colours to the same roles in both modes. This table supplies the
additional inputs to `pnpm generate:tokens`. Derive secondary ink, outlines
and tints from each row. Use the active accent for the site mark, controls,
category labels, illustrations and diagrams. Standalone SVGs retain their
own light and dark colours for file previews.

| Palette | Mode | Surface | Raised | Inset | Ink | Primary | Links | Success | Warning | Error | Info |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| GitHub | dark | #0d1117 | #161b22 | #21262d | #e6edf3 | #58a6ff | #79c0ff | #56d364 | #e3b341 | #ff8585 | #79c0ff |
| GitHub | light | #ffffff | #f6f8fa | #eaeef2 | #1f2328 | #65acff | #0556b5 | #116329 | #794600 | #b62324 | #0556b5 |
| Dracula | dark | #282a36 | #303241 | #393b4c | #f8f8f2 | #bd93f9 | #d2afff | #50fa7b | #f1fa8c | #ff939f | #8be9fd |
| Dracula | light | #f8f6ff | #ffffff | #ece8f5 | #282a36 | #b48aee | #7134ab | #166336 | #804500 | #b01d52 | #155a86 |
| Monokai | dark | #272822 | #30312a | #383932 | #f8f8f2 | #f977a9 | #ff92be | #a6e22e | #e6db74 | #ff8888 | #66d9ef |
| Monokai | light | #faf9f4 | #fffffb | #efede5 | #272822 | #ff79a6 | #a40c52 | #396414 | #814708 | #ab2424 | #005d77 |
| Nord | dark | #2e3440 | #363d4b | #3b4252 | #eceff4 | #88c0d0 | #98d9e8 | #b3d59a | #ebcb8b | #ffacae | #9cc9fc |
| Nord | light | #eceff4 | #f8fafd | #e3e9f0 | #2e3440 | #88c0d0 | #205478 | #305f3c | #784410 | #9b2f42 | #234e88 |
| Solarized | dark | #002b36 | #073642 | #103f49 | #fdf6e3 | #42c8bf | #58dfd4 | #b1cf42 | #f2bd48 | #ff9086 | #74bcff |
| Solarized | light | #fdf6e3 | #fffbf0 | #eee8d5 | #073642 | #42c8bf | #00625e | #455e00 | #784600 | #a52725 | #095793 |
| Tokyo Night | dark | #1a1b26 | #202333 | #292e42 | #c0caf5 | #7aa2f7 | #9dbbff | #9ece6a | #e0af68 | #f7768e | #7dcfff |
| Tokyo Night | light | #e6e7ed | #f5f6fc | #dfe1ec | #252b48 | #87a7fc | #27479b | #345921 | #75420e | #a01d42 | #145586 |
| Catppuccin | dark | #1e1e2e | #262639 | #313244 | #cdd6f4 | #cba6f7 | #cba6f7 | #a6e3a1 | #f9e2af | #f38ba8 | #89dceb |
| Catppuccin | light | #eff1f5 | #ffffff | #e6e9ef | #34344b | #c29aff | #7022b8 | #27621e | #7b460e | #b10c40 | #134bc1 |

## Diagrams

Graphs follow the selected page theme, including when a reader overrides the
operating system. Use `surface` for the dotted canvas, `surface-raised` for nodes
and input bars, `outline-strong` for their edges and `primary-text` for connectors.
Emphasised nodes get a tinted background. Status outlines and detail text use the
matching success, warning or error role. Keep the status in the label as well.

CIDR results use `primary` with `on-primary` ink inside the bar. When a range is
too narrow, draw its label in `on-surface` on the surrounding canvas. Captions
sit below a fine rule and wrap independently of the scrollable drawing. The
[maintenance guide](docs/FIELD_GUIDE.md#svg-charts) covers the rendering details.

## Type

| Surface | Face | Treatment |
| --- | --- | --- |
| Index, chapter and tool titles | Georgia, Times New Roman, serif | Regular weight, tight spacing and balanced wrapping |
| Index emphasis | Same serif, italic | One short phrase in `primary-text`, such as “index” or “& Azure” |
| Chapter links, Help headings and shared card titles | `font-editorial` | Sentence or proper-name case |
| Navigation, labels, descriptions and working controls | IBM Plex Sans Variable | Use body and title steps from the scale |
| Identifiers, commands, time and compact metadata | IBM Plex Mono | Preserve punctuation and case, use tabular numbers where values align |

Georgia is a system face. The wordmark uses paths, so a missing local font never
changes its outlines. The two Plex families are served locally. `font-display` stays
available to existing Plex interfaces. `font-editorial` opts a heading into the
serif. A type step such as `text-title-sm` includes weight, tracking and line height.
Use one step at a time. The shell uses fluid headline sizes to accommodate long
names. Allow the title to wrap before sacrificing the size of controls.

## Layout

The shell is centred with a 1200px maximum outer width, 32px side gutters and
20px gutters through 600px. Header, page title, working surfaces and footer align
to the same edges. The masthead ends in one ink rule. The footer sits at the bottom
of short pages. Leave room for a focus outline and the mobile navigation flyout.

| Width | Index | Chapter and search | Other adjustments |
| --- | --- | --- | --- |
| Above 900px | Three columns, Microsoft & Azure spans two | Two columns within each group | Title and drawing side by side |
| 741–900px | Two columns | Two columns | One column inside the Microsoft & Azure group |
| 591–740px | Two columns | One column | Compact menu, full-width search below the title and artwork |
| Through 590px | One column | One column | Tool description below title and drawing, smaller row illustrations |

**Directory.** The heading, search field and computer drawing introduce the page.
Follow with any saved shortcuts, then the horizontal category controls and the ruled
lists. Every group has a clickable drawing and heading. Keep the initial rows to
a name and bookmark so the directory stays easy to scan. Chapter and search rows
gain an illustration and one sentence. Keep the full tool name and a normal link.
A bookmark is a separate toggle. Selected navigation has a visible underline.

**Working pages.** Place a breadcrumb above the title. Keep page actions, bookmark
and Help together, allowing the group to wrap. Keep the main task and results in
document order. A general two-column split between controls and results left too
much empty space in earlier trials. Matched panes such as a conversion input and
output can share a row where their content supports it. Use the shared Card and
Button components for changes that should reach every island.

**Cards.** Let the page paper show through. Align a serif title and its actions
above a single rule, as in the directory. Use `rule` below an ordinary heading
and `on-surface` below the main result heading. Keep technical values in mono.
Reserve at least 44px for the header so paired editors line up when only one
side has actions. A group without a heading sits on a 60% tint of
`surface-inset`, between two fine `outline` rules. Give it 16px of padding,
reducing the sides to 12px on phones. Keep the corners square.

**Phones.** A scrollable chip row, code block, wide table or diagram owns its
overflow. The page itself must fit at 320px. Give the tool body a `minmax(0,1fr)`
track. Let long prose identifiers wrap with `overflow-wrap:anywhere`. Preserve an
address as a unit in a scrolling table. Avoid `break-all` on auto-sized columns.
Keep `TabsList` in charge of its tracks. Preserve FlowDiagram’s minimum readable
scale and its internal scroll. Prefer a 44px touch area, including the invisible
`rt-tap` expansion on shared controls. Keep text inputs at a readable size.

## Identity and illustration

The octopus carries a spanner and sits to the left of the slanted lowercase
wordmark. The orange nut is the dot. Keep the two assets aligned in `SiteMark`,
with the mascot taking a quarter of the width. The pair has one accessible name.
Use the octopus alone on square canvases. Preserve the clear area around its arms
and the spanner when cropping for a home-screen mask.

Draw a recognisable object for each subject. The network router, terminal,
safe and desktop window with mountains identify chapters even when the headings
are small. Use a dark contour, paper cut-outs, one orange shape and fine hatch or
dot textures. In dark mode the contour becomes pale and the cut-outs match the
dark paper. Keep the silhouette readable at thumbnail size. Small interface
glyphs in a working tool use the existing icon system. An illustration beside a
label is decorative and has an empty `alt`.

## Controls, feedback and motion

Use a 1px rule for structure. The radius scale runs from small badges through
controls and popovers to sheets. A narrow solid lower edge gives the primary action
and search field a press state. A primary button moves down one pixel when pressed.
Preserve the focus outline independently of the pressed state.

Use a 36px height for single-line fields, selects and their neighbouring actions.
Let selects with a description grow. Leave 6–8px between a label and its field.
Give editable fields a raised surface, a strong outline and a 6px radius.
Strengthen the edge on hover and draw a 2px orange outline on focus with a
2px gap. Read-only output uses inset paper and a fine outline. Keep it focusable
and selectable. A code editor has one boundary around both the text and its
highlighting layer. Match the font, padding and line breaks on both layers.

On load the octopus turns its spanner and the computer types `rt`. Chapter
drawings and selected tool illustrations have short sequences tied to their
subject. Each runs once and settles within five seconds. The octopus also nods
on hover or keyboard focus, chapter drawings lift and a filled bookmark
settles into place. Never wait for an
animation before enabling a control or showing a result. Use the duration tokens
for feedback, keep data rows still, and restrict optional entrances and transforms
to `prefers-reduced-motion: no-preference`. The reduced-motion path should be a
complete, stable layout with the same visible information. See the
[motion notes](docs/FIELD_GUIDE.md#motion) for timings and fallback behaviour.

## Language

Use names people search for. Begin descriptions with the actual task. Keep product
names and acronyms accurate. Omit section numbers, slogans, ornamental labels and
promotional copy. Say what is stored or sent when it matters. Keep an empty state
brief and offer a way to recover, such as clearing a filter. A result, validation
error or selected state must make sense without its drawing.
