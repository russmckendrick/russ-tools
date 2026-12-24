function initAppearanceControls() {
  const modeButton = document.querySelector('[data-theme-toggle]');
  const trigger = document.querySelector('.rt-palette-trigger');
  const dialog = document.querySelector('#rt-themes');
  if (!modeButton || !dialog || !trigger) return;

  const root = document.documentElement;
  const modes = ['system', 'light', 'dark'];
  const labels = {
    system: 'Theme: follow system. Switch to light.',
    light: 'Theme: light. Switch to dark.',
    dark: 'Theme: dark. Follow the system instead.',
  };
  const media = window.matchMedia('(prefers-color-scheme: light)');
  const colours = [...dialog.querySelectorAll('[name="palette"]')];
  const keys = { mode: 'vite-ui-theme', palette: 'rt:shell:palette' };
  let mode = root.dataset.themePref;
  let palette = root.dataset.palette;

  function apply() {
    const light = mode === 'light' || (mode === 'system' && media.matches);
    root.classList.toggle('light', light);
    root.classList.toggle('dark', !light);
    root.dataset.themePref = mode;
    root.dataset.palette = palette;
    modeButton.setAttribute('aria-label', labels[mode]);
    modeButton.title = labels[mode];
    for (const input of dialog.querySelectorAll('input')) {
      input.checked = input.value === (input.name === 'mode' ? mode : palette);
    }
    const selected = colours.find((input) => input.checked);
    trigger.title = 'Themes · ' + selected.parentElement.textContent.trim();
    document.querySelector('meta[name="theme-color"]').content =
      getComputedStyle(root).getPropertyValue('--color-surface').trim();
  }

  function choose(name, value) {
    if (name === 'mode') mode = value;
    else palette = value;
    try {
      localStorage.setItem(keys[name], value);
    } catch {}
    apply();
  }

  trigger.addEventListener('click', () => {
    dialog.showModal();
    dialog.querySelector('[name="palette"]:checked').focus({ preventScroll: true });
  });
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('change', ({ target }) => choose(target.name, target.value));
  modeButton.addEventListener('click', () => choose('mode', modes[(modes.indexOf(mode) + 1) % modes.length]));
  media.addEventListener('change', apply);
  window.addEventListener('storage', ({ key, newValue }) => {
    if (key !== null && !Object.values(keys).includes(key)) return;
    if (!key || key === keys.mode) mode = modes.includes(newValue) ? newValue : 'system';
    if (!key || key === keys.palette) {
      palette = colours.some((input) => input.value === newValue) ? newValue : 'field-guide';
    }
    apply();
  });
  apply();
}

initAppearanceControls();
