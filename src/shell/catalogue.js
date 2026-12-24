import { wirePastePanel } from '../lib/pastePanel.js';
import { wireYourTools } from './yourToolsStrip.js';
import { edgeFade } from './edgeFade.js';

export function wireCatalogue() {
  const filters = document.getElementById('filters');
  const chips = [...filters.querySelectorAll('[data-filter]')];
  const hero = document.getElementById('rt-hero');
  const title = hero.querySelector('h1');
  const illustration = hero.querySelector('.rt-illustration');
  const homeDrawing = illustration.cloneNode(true);
  const field = hero.querySelector('input');
  const board = document.getElementById('board');
  const sections = [...board.querySelectorAll('section')];
  const cards = [...board.querySelectorAll('.rt-card')];
  const empty = document.getElementById('rt-empty');
  const status = document.getElementById('rt-status');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const announce = (message) => { status.textContent = message; };
  const settle = (change) => {
    if (reduced.matches || !document.startViewTransition) return change();
    document.startViewTransition(change);
  };
  let category = 'all';
  let timer;
  let pasted = false;

  function showChapter(id) {
    const section = sections.find((s) => s.dataset.group === id);
    category = section ? id : 'all';
    hero.classList.toggle('rt-chapter', !!section);
    const emphasis = document.createElement('em');
    const heading = section?.querySelector('h2').textContent.trim();
    if (!section || id === 'microsoft-azure') {
      emphasis.textContent = section ? '& Azure' : 'index';
      title.replaceChildren(section ? 'Microsoft ' : 'Tool ', emphasis);
    } else {
      title.textContent = heading;
    }
    const drawing = section?.querySelector('h2 .rt-illustration') ?? homeDrawing;
    for (const attr of ['viewBox', 'width', 'height']) {
      illustration.setAttribute(attr, drawing.getAttribute(attr));
    }
    illustration.querySelector('use').setAttribute('href', drawing.querySelector('use').getAttribute('href'));
    for (const chip of chips) {
      const selected = chip.dataset.filter === category;
      chip.setAttribute('aria-checked', String(selected));
      chip.tabIndex = selected ? 0 : -1;
      if (selected && filters.scrollWidth > filters.clientWidth) {
        const offset = chip.getBoundingClientRect().left - filters.getBoundingClientRect().left;
        filters.scrollLeft += offset + (chip.offsetWidth - filters.clientWidth) / 2;
      }
    }
  }

  function filter(value, matches) {
    const q = value.trim().toLowerCase();
    const named = q && cards.find((card) => card.dataset.name.includes(q));
    const dispatched = !named && matches.length && matches[0].why !== 'text';
    const shown = [];
    for (const card of cards) {
      const hit = q ? !dispatched && card.dataset.search.includes(q)
        : category === 'all' || category === card.dataset.category;
      card.parentElement.hidden = card.hidden = !hit;
      if (hit) shown.push(card);
    }
    for (const section of sections) {
      section.hidden = !section.querySelector('.rt-card:not([hidden])');
    }
    board.dataset.view = q ? 'search' : category === 'all' ? 'index' : 'chapter';
    empty.hidden = !!(shown.length || dispatched);
    const label = value.trim().slice(0, 60);
    document.getElementById('rt-empty-q').textContent = empty.hidden ? '' : `“${label}”`;
    announce(dispatched ? 'Choose a tool above' : shown.length
      ? `${shown.length} ${shown.length === 1 ? 'tool' : 'tools'} shown`
      : `No tool matches “${label}”`);
    return q && (named || shown[0])?.getAttribute('href');
  }

  function writeUrl(push = false) {
    clearTimeout(timer);
    const url = new URL(location.href);
    const query = field.value.trim().toLowerCase();
    const shareable = !pasted && /^[a-z][a-z -]*$/.test(query)
      && cards.some((card) => card.dataset.name.includes(query));
    if (shareable) url.searchParams.set('q', query);
    else url.searchParams.delete('q');
    url.hash = category === 'all' || query ? '' : category;
    if (url.href !== location.href) history[push ? 'pushState' : 'replaceState'](null, '', url);
  }

  function readUrl() {
    clearTimeout(timer);
    field.value = new URL(location.href).searchParams.get('q') ?? '';
    pasted = false;
    showChapter(field.value ? 'all' : location.hash.slice(1));
  }
  filters.hidden = false;
  readUrl();
  const render = wirePastePanel({ resolve: filter });
  function select(id) {
    field.value = '';
    pasted = false;
    showChapter(id);
    writeUrl(true);
    settle(() => { render(); });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  for (const chip of chips) chip.addEventListener('click', () => select(chip.dataset.filter));
  filters.addEventListener('keydown', (event) => {
    const offset = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    const jump = event.key === 'Home' ? 0 : event.key === 'End' ? chips.length - 1 : null;
    if (offset === undefined && jump === null) return;
    event.preventDefault();
    const next = chips[jump ?? (chips.indexOf(event.target) + offset + chips.length) % chips.length];
    next.click();
    next.focus({ preventScroll: true });
  });
  for (const link of board.querySelectorAll('[data-browse]')) {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(link.dataset.browse);
      filters.querySelector('[aria-checked="true"]').focus({ preventScroll: true });
    });
  }
  field.addEventListener('paste', () => { pasted = true; });
  field.addEventListener('input', (event) => {
    if (field.value.trim() && category !== 'all') showChapter('all');
    if (!field.value) pasted = false;
    if (event.inputType === 'insertFromDrop') pasted = true;
    clearTimeout(timer);
    timer = setTimeout(writeUrl, 250);
  });
  function clear() {
    field.value = '';
    field.dispatchEvent(new Event('input'));
    field.focus();
  }
  document.getElementById('rt-empty-clear').addEventListener('click', clear);
  field.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && field.value) clear();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey || event.target === field) return;
    event.preventDefault();
    field.focus();
    field.select();
  });
  const restore = () => { readUrl(); render(); };
  window.addEventListener('popstate', restore);
  window.addEventListener('hashchange', restore);
  edgeFade(filters);
  wireYourTools({ settle, announce });
}
