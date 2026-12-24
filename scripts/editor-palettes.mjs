const roles = ['surface', 'surface-raised', 'surface-inset', 'on-surface', 'primary',
  'primary-text', 'success', 'warning', 'error', 'info'];

export function editorPalettes(design) {
  const table = design.split('## Editor palettes\n')[1].split('\n## ')[0];
  const palettes = new Map();
  for (const line of table.split('\n').filter((row) => row.startsWith('| ')).slice(2)) {
    const [name, mode, ...values] = line.split('|').slice(1, -1).map((cell) => cell.trim());
    const id = name.toLowerCase().replaceAll(' ', '-');
    if (!/^[a-z-]+$/.test(id) || !['light', 'dark'].includes(mode) ||
        values.length !== roles.length || values.some((value) => !/^#[\da-f]{6}$/i.test(value))) {
      throw new Error('Invalid editor palette row ' + line);
    }
    if (!palettes.has(id)) palettes.set(id, { id, name });
    palettes.get(id)[mode] = Object.fromEntries(roles.map((role, i) => [role, values[i]]));
  }
  return [...palettes.values()];
}

function mix(a, b, amount) {
  return '#' + [1, 3, 5].map((i) => {
    const from = parseInt(a.slice(i, i + 2), 16);
    const to = parseInt(b.slice(i, i + 2), 16);
    return Math.max(0, Math.round(from + (to - from) * amount)).toString(16).padStart(2, '0');
  }).join('');
}

function tokens(row, dark) {
  const { surface, primary, 'on-surface': ink } = row;
  const colours = {
    ...row,
    'on-surface-muted': mix(surface, ink, 0.89),
    'on-surface-faint': mix(surface, ink, 0.8),
    'on-surface-dim': mix(surface, ink, 0.67),
    outline: mix(surface, ink, 0.23),
    'outline-strong': mix(surface, ink, 0.64),
    rule: 'var(--color-outline-strong)',
    'on-primary': dark.surface,
    'primary-hover': mix(primary, dark['on-surface'], 0.22),
    'on-category-fill': 'var(--color-on-primary)',
    'accent-bright': 'var(--color-primary)',
    'on-accent-bright': 'var(--color-on-primary)',
    footer: 'var(--color-surface)',
    'on-footer': 'var(--color-on-surface)',
    'on-footer-muted': 'var(--color-on-surface-faint)',
    'shadow-ink': mix(dark.surface, dark['surface-inset'], -0.25),
  };
  for (const role of ['primary', 'success', 'warning', 'error', 'info']) {
    colours[role + '-subtle'] = mix(surface, row[role], 0.08);
  }
  for (const category of ['network', 'azure', 'microsoft', 'security', 'developer', 'content']) {
    colours['category-' + category] = 'var(--color-primary-text)';
    colours['category-fill-' + category] = 'var(--color-primary)';
  }
  return colours;
}

export function paletteCss(palettes) {
  const rules = palettes.flatMap(({ id, dark, light }) => {
    if (!dark || !light) throw new Error('Missing colour mode for ' + id);
    return Object.entries({ dark, light }).map(([mode, row]) => {
      const declarations = Object.entries(tokens(row, dark))
        .map(([role, value]) => '    --color-' + role + ': ' + value + ';');
      return ['  :root.' + mode + '[data-palette="' + id + '"] {', ...declarations, '  }'].join('\n');
    });
  });
  return '@layer theme {\n' + rules.join('\n') + '\n}';
}
