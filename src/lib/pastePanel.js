import { refine, suggest } from './paste.js';
import { stageToolHandoff } from './toolHandoff.js';

const usesHandoff = (match) => match.toolId === 'jwt' || match.handoff;

export function wirePastePanel({ autofocus = false, resolve } = {}) {
  const form = document.getElementById('rt-jump');
  if (!form) return;

  const input = document.getElementById('rt-jump-input');
  const hint = document.getElementById('rt-jump-hint');
  const go = form.querySelector('.rt-jump-go');

  const open = (match, value) => {
    if (usesHandoff(match) && input.value === value && stageToolHandoff(match.toolId, value.trim())) {
      // Don't leave the original value in the form on back navigation.
      input.value = '';
      render();
    }
    location.assign(match.href);
  };

  const draw = (matches, value) => {
    // The tool's own path, not the full href: five chips each repeating
    // `example.com` is five near-identical strings of noise, and the value is
    // already sitting in the field directly above them.
    hint.replaceChildren(
      ...matches.map((match, i) => {
        const link = document.createElement('a');
        link.className = 'rt-kbd';
        link.href = match.href;
        link.title = match.why;
        if (usesHandoff(match)) {
          link.addEventListener('click', (event) => {
            if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
                event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            open(match, value);
          });
        }
        link.textContent = `${match.label} → ${match.path}`;
        if (i === 0) link.setAttribute('data-first', '');
        return link;
      })
    );
  };

  const render = async () => {
    const value = input.value;
    const matches = suggest(value);
    const destination = resolve?.(value, matches);
    const choices = destination ? [] : matches;
    go.disabled = !destination && !choices.length;
    draw(choices, value);
    if (destination) return { href: destination };
    const ordered = await refine(value, choices);
    if (input.value !== value) return;
    if (ordered !== choices) draw(ordered, value);
    return ordered[0];
  };

  input.addEventListener('input', render);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const value = input.value;
    const match = await render();
    if (match && input.value === value) open(match, value);
  });

  form.hidden = false;
  render();
  if (autofocus) {
    input.focus();
    input.select();
  }
  return render;
}
