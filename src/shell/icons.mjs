/**
 * The shared tool icon set — drawn for this site, not taken from a library.
 *
 * Every glyph sits on a 24px grid and is built from the same few moves:
 * square-cornered boxes, circles, and straight strokes with round caps, at a
 * 1.75px `currentColor` line. Squared boxes rather than Lucide's rounded
 * ones are what make the set read as one family.
 *
 * The SVG child markup lives here so Astro and React render exactly the same
 * drawing; the stroke attributes live on the wrapper (`iconSvg` below and
 * `ui/tool-icon.jsx`), which must stay in agreement.
 *
 * The KEYS are the kebab-cased Lucide names the manifests already declared
 * under Stacks. They are kept as identifiers only, so no manifest and no
 * `<Tool>Icon.jsx` had to change — the comment beside each says which tool
 * it is drawn for. Generic interface glyphs inside the tools still come from
 * lucide-react.
 */

export const TOOL_ICONS = {
  'markdown-editor': '<path d="M2 5h20v14H2zM5 15V9l3 4 3-4v6M17 9v6m-2-2 2 2 2-2"/>',
  'text-toolbox': '<path d="M3 7V4h12v3M9 4v16m-4 0h8M15 12h6m-6 4h4m-4 4h6"/>',
  'diagram-playground': '<path d="M8 2h8v6H8zM2 16h7v6H2zM15 16h7v6h-7zM12 8v4H5v4m7-4h7v4"/>',
  'image-optimiser': '<path d="M3 7V3h4m10 0h4v4m0 10v4h-4M7 21H3v-4M6 6h12v12H6zM6 16l5-5 3 3 2-2 2 2M15 9h.1"/>',
  'qr-code': '<path d="M2 2h7v7H2zM15 2h7v7h-7zM2 15h7v7H2zM13 13h4v4h-4v5m9-9v4m-4 4h4M5 5h1m12 0h1M5 18h1"/>',
  'markdown-links': '<path d="M3 5h7M3 10h5M3 15h4m5-1 5-5a3 3 0 0 1 4 4l-3 3m-2-2-5 5a3 3 0 0 1-4-4l3-3"/>',
  'front-matter': '<path d="M4 2h16v20H4zM4 11h16M8 6h2m4 0h2M8 15h8m-8 3h5"/>',
  'social-card': '<path d="M2 4h20v16H2zM2 14h20M5 17h9M7 11l4-4 5 5"/>',
  'fake-data': '<path d="M3 3h18v18H3zM7 7h.1M17 7h.1M7 17h.1M17 17h.1M12 12h.1"/>',
  'email-headers': '<path d="M2 5h20v14H2zM2 5l10 8L22 5M2 19l7-8m6 0 7 8"/>',
  'bandwidth': '<path d="M3 18a10 10 0 1 1 18 0H3zM12 16l5-7M5 13h2m5-8v2m7 6h-1"/>',
  'dns-propagation': '<path d="M2 4h6v6H2zM16 4h6v6h-6zM9 16h6v6H9zM5 10v3h14v-3m-7 3v3M10 6h4"/>',
  'mac-lookup': '<path d="M4 5h16v14H4zM8 9h8v6H8zM8 2v3m4-3v3m4-3v3M8 19v3m4-3v3m4-3v3M1 9h3m-3 5h3m16-5h3m-3 5h3"/>',
  'redactor': '<path d="M4 2h16v20H4zM7 6h8m-8 4h10v2H7zM7 16h6v2H7z"/>',
  'csp': '<path d="M12 2l9 4v5q0 7-9 11-9-4-9-11V6zM8 11l3 3 5-6"/>',
  'cookie-inspector': '<path d="M21 13A9 9 0 1 1 11 3q-1 5 4 5 0 5 6 5zM8 9h.2m4 5h.2M8 16h.2M17 4h.2m4 4h.2"/>',
  'metadata': '<path d="M4 2h10l5 5v4M14 2v6h5M4 2v19h6m7-3 5 4M18 15a4 4 0 1 1-8 0 4 4 0 1 1 8 0"/>',
  'azure-resource-id': '<path d="M2 4h8v6H2zM14 14h8v6h-8zM6 10v7h8M15 4l-2 5m6-5-2 5"/>',
  'azure-nsg': '<path d="M2 5h20M2 12h20M2 19h20M7 2v6m10 1v6M9 16v6"/>',
  'azure-policy': '<path d="M6 4H3v18h18V4h-3M8 2h8v5H8zM7 12l2 2 3-4m2 3h3M7 18h10"/>',
  'graph-permissions': '<path d="M6 5h12L12 19zM9 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0m12 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0M15 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0"/>',
  'dynamic-groups': '<path d="M11 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M1 21v-3q6-8 12 0v3M16 8h6m-3-3v6m-3 6h6"/>',
  'license-comparison': '<path d="M2 3h8v18H2zM14 3h8v18h-8zM5 7h2m-2 4h2m-2 4h2m9-8h2m-2 4h2"/>',
  'json-query': '<path d="M8 3H5v6l-3 3 3 3v6h3M16 3h3v6l3 3-3 3v6h-3M9 12h6m-3-3 3 3-3 3"/>',
  'compose': '<path d="M2 11h20l-4 8H6zM4 11V6h5v5m0-5h5v5m0-5h5v5M9 6V2h5v4"/>',
  'env-editor': '<path d="M3 4h18v16H3zM6 8l4 4-4 4m7-6h5m-5 4h5"/>',
  'semver': '<path d="M3 6h18M3 18h18M6 3v6m12 6v6M7 12h10m-3-3 3 3-3 3"/>',
  // bgp-explorer: three peers, fully meshed
  route:
    '<circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="12" cy="18" r="2"/><path d="M7 6h10M6 7.7l5 8.6M18 7.7l-5 8.6"/>',
  // cidr-workbench: two overlapping sets
  combine:
    '<path d="M4 4h11v11H4z"/><path d="M9 9h11v11H9z"/>',
  // dns-lookup
  globe:
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  // zone-file-linter: a file that passed
  'file-diff':
    '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 14l2 2 4-4"/>',
  // email-dns-analyser
  'mail-check':
    '<path d="M3 6h18v12H3z"/><path d="M3 7l9 6 9-6"/>',
  // subnet-calculator: one block divided in two
  network:
    '<path d="M8 3h8v5H8z"/><path d="M3 16h7v5H3z"/><path d="M14 16h7v5h-7z"/><path d="M12 8v4M6.5 16v-4h11v4"/>',
  // whois-lookup
  'id-card':
    '<path d="M3 5h18v14H3z"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16c.6-1.6 5.4-1.6 6 0M14 10h4M14 14h4"/>',
  // azure-kql: a query over rows
  'search-code':
    '<path d="M4 6h9M4 11h5M4 16h5"/><circle cx="15.5" cy="14.5" r="3.5"/><path d="M18 17l3 3"/>',
  // azure-rbac
  'shield-user':
    '<path d="M12 3l7 3v5c0 5-3 8-7 10c-4-2-7-5-7-10V6z"/><circle cx="12" cy="10" r="2"/><path d="M8.5 16c1-2.5 6-2.5 7 0"/>',
  // azure-naming
  tag:
    '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
  // azure-service-tags
  tags:
    '<path d="M3 11V5h6l9 9-6 6z"/><path d="M13 5l8 8-6 7"/><circle cx="6.5" cy="8.5" r="1"/>',
  // azure-regions: a pin over the ground it marks
  'map-pinned':
    '<path d="M12 14c-2.5-3-4-5-4-7a4 4 0 0 1 8 0c0 2-1.5 4-4 7z"/><circle cx="12" cy="7" r="1.2"/><path d="M7 14H4v7h16v-7h-3"/><path d="M4 17.5h16"/>',
  // conditional-access
  'file-lock-2':
    '<path d="M6 11h12v9H6z"/><path d="M9 11V8a3 3 0 0 1 6 0v3"/><path d="M12 14.5v2.5"/>',
  // entra-ids: an identifier read inside a frame
  'scan-text':
    '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/><path d="M8 10h8M8 14h5"/>',
  // m365-licenses
  'receipt-text':
    '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  // microsoft-portals
  'layout-grid':
    '<path d="M4 4h7v7H4z"/><path d="M13 4h7v7h-7z"/><path d="M4 13h7v7H4z"/><path d="M13 13h7v7h-7z"/>',
  // tenant-lookup
  'building-2':
    '<path d="M5 21V4h9v17"/><path d="M14 9h5v12"/><path d="M3 21h18M8 8h3M8 12h3M8 16h3"/>',
  // dnssec-checker: a chain of trust
  'globe-lock':
    '<path d="M10 14a4 4 0 0 1 0-5.6l3-3a4 4 0 0 1 5.6 5.6l-1.5 1.5"/><path d="M14 10a4 4 0 0 1 0 5.6l-3 3a4 4 0 0 1-5.6-5.6l1.5-1.5"/>',
  // jwt: three parts between braces
  braces:
    '<path d="M8 4c-2 0-3 1-3 3v2c0 1.5-1 3-2 3c1 0 2 1.5 2 3v2c0 2 1 3 3 3"/><path d="M16 4c2 0 3 1 3 3v2c0 1.5 1 3 2 3c-1 0-2 1.5-2 3v2c0 2-1 3-3 3"/><path d="M12 8h.01M12 12h.01M12 16h.01"/>',
  // password-generator
  'key-round':
    '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M13.5 9.5l2 2"/>',
  // cert-decoder: a certificate with its seal and ribbon
  'file-badge':
    '<path d="M12.5 17H3V4h18v6.5"/><path d="M7 8.5h7M7 12h3.5"/><circle cx="17" cy="14" r="3.2"/><path d="M15 16.6V21l2-1.4 2 1.4v-4.4"/>',
  // ssl-checker
  'shield-check':
    '<path d="M12 3l7 3v5c0 5-3 8-7 10c-4-2-7-5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
  // http-headers: a response, its lines ticked off
  'list-checks':
    '<path d="M3 6.5l1.8 1.8L8 5M3 12.5l1.8 1.8L8 11M3 18.5l1.8 1.8L8 17"/><path d="M12 6.5h9M12 12.5h9M12 18.5h6"/>',
  // saml: an identity carried inside angle brackets
  'code-xml':
    '<path d="M7 7l-4 5 4 5M17 7l4 5-4 5"/><circle cx="12" cy="9.5" r="2"/><path d="M8.5 16.5c.8-2.6 6.2-2.6 7 0"/>',
  // base64
  binary:
    '<path d="M6 4v6M18 4v6M14 14v6M18 14v6"/><path d="M10 4h4v6h-4z"/><path d="M6 14h4v6H6z"/>',
  // hash: the sign itself
  hash:
    '<path d="M9.5 4L7.5 20M16.5 4l-2 16M4.5 9h15.5M4 15h15.5"/>',
  // uuid: a die, because a version 4 is a roll
  dices:
    '<path d="M4 4h16v16H4z"/><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01"/>',
  // timestamp: an hourglass, so it is not a second clock beside cron's
  hourglass:
    '<path d="M6 3h12M6 21h12"/><path d="M7.5 3v3.5l4.5 5.5 4.5-5.5V3"/><path d="M7.5 21v-3.5l4.5-5.5 4.5 5.5V21"/>',
  // cron-builder
  'calendar-clock':
    '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  // data-converter
  'arrow-right-left':
    '<path d="M4 8h14M15 5l3 3-3 3"/><path d="M20 16H6M9 13l-3 3 3 3"/>',
  // url: an address bar holding the "://" every URL has
  link:
    '<path d="M3 7h18v10H3z"/><path d="M7 10.5h.01M7 13.5h.01M10.5 14.5l2-5M14.5 14.5l2-5"/>',
  // regex: ".*", any character any number of times
  regex:
    '<path d="M16 4v9M12.1 6.25l7.8 4.5M19.9 6.25l-7.8 4.5"/><path d="M4 15h5v5H4z"/>',
  // diff: two versions side by side, a line removed and a line added
  diff:
    '<path d="M3 4h18v16H3z"/><path d="M12 4v16M5.5 12h4M14.5 12h4M16.5 10v4"/>',
  // markdown-table-tool
  table:
    '<path d="M3 5h18v14H3z"/><path d="M3 10h18M9 5v14M15 5v14"/>',
  // buzzword-ipsum: a speech bubble of filler
  megaphone:
    '<path d="M4 5h16v11H10l-4 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',
};

/**
 * One glyph per index group, keyed by `categoryGroupId`. These head the
 * sections of the catalogue, where a number or a coloured rule used to.
 */
export const GROUP_ICONS = {
  network:
    '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M12 7.5v4M12 11.5l-5.6 5.3M12 11.5l5.6 5.3"/>',
  'microsoft-azure':
    '<path d="M7 18a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 9.5a4.3 4.3 0 0 1 .5 8.5z"/>',
  security:
    '<path d="M12 3l7 3v5c0 5-3 8-7 10c-4-2-7-5-7-10V6z"/><circle cx="12" cy="10.5" r="1.5"/><path d="M12 12v3"/>',
  developer:
    '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14"/>',
  content:
    '<path d="M4 6h16M4 11h16M4 16h10"/>',
};

export const ICON_NAMES = Object.keys(TOOL_ICONS);

/**
 * Renders one icon as an inline SVG string.
 *
 * The wrapper carries the stroke contract — `fill="none"`, a 1.75px
 * `currentColor` stroke, round caps and joins.
 *
 * @param {string} name  a key of TOOL_ICONS (or of `set`)
 * @param {number} [size]
 * @param {Record<string, string>} [set]
 */
export function iconSvg(name, size = 17, set = TOOL_ICONS) {
  const paths = set[name];
  if (!paths) throw new Error(`unknown tool icon: ${name}`);
  return (
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" ` +
    `fill="none" stroke="currentColor" stroke-width="1.75" ` +
    `stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`
  );
}
