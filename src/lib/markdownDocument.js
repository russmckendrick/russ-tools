import { marked, Marked } from 'marked';
import Slugger from 'github-slugger';
import DOMPurify from 'dompurify';

export const exampleMarkdown =
  '# Field notes\n\n[Read the checklist](#checklist)\n\n## Checklist\n\n- [x] Draft\n- [ ] Review\n\n| Area | Owner |\n| --- | --- |\n| DNS | Jo |';

export function inspectMarkdown(source) {
  const slugger = new Slugger(),
    headings = [],
    issues = [],
    links = [],
    seen = new Set();
  const tokens = marked.lexer(source);
  marked.walkTokens(tokens, (t) => {
    if (t.type === 'heading') {
      const title = t.tokens.map((x) => x.text ?? x.raw).join('');
      const base = new Slugger().slug(title);
      if (seen.has(base)) issues.push(['Duplicate heading', title]);
      seen.add(base);
      headings.push([title, slugger.slug(title), t.depth]);
    }
    if (t.type === 'image' && !t.text.trim()) issues.push(['Missing alt text', t.href]);
    if (t.type === 'link' || t.type === 'image') links.push(t.href);
    if (t.type === 'text' && /\[[^\]\n]+\]\([^)\n]*$/m.test(t.raw)) issues.push(['Unclosed link', t.raw]);
  });
  const ids = new Set(headings.map((h) => h[1]));
  for (const href of links) {
    try {
      if (
        !href ||
        /[\s]/.test(href) ||
        !['http:', 'https:', 'mailto:', 'tel:'].includes(new URL(href, 'https://example.org').protocol)
      )
        throw Error();
      if (href.startsWith('#') && !ids.has(decodeURIComponent(href.slice(1))))
        issues.push(['Missing heading', href]);
    } catch {
      issues.push(['Malformed link', href || '(empty)']);
    }
  }
  return { headings, links, issues };
}

export function renderMarkdown(text) {
  const parser = new Marked({
    gfm: true,
    renderer: { html: () => '', image: ({ text }) => '[Image · ' + text.replaceAll('<', '&lt;') + ']' },
  });
  const html = parser.parse(text, { async: false });
  const fragment = DOMPurify.sanitize(html, {
    RETURN_DOM_FRAGMENT: true,
    ALLOWED_TAGS: [
      'h1',
      'h2',
      'h3',
      'h4',
      'h5',
      'h6',
      'p',
      'strong',
      'em',
      'del',
      'blockquote',
      'pre',
      'code',
      'ul',
      'ol',
      'li',
      'table',
      'thead',
      'tbody',
      'tr',
      'th',
      'td',
      'br',
      'hr',
      'a',
      'input',
    ],
    ALLOWED_ATTR: ['href', 'title', 'disabled', 'checked', 'type', 'start'],
  });
  const div = document.createElement('div');
  div.appendChild(fragment);
  const slugger = new Slugger();
  for (const h of div.querySelectorAll('h1,h2,h3,h4,h5,h6')) h.id = slugger.slug(h.textContent);
  const output = div.innerHTML;
  for (const link of div.querySelectorAll('a')) link.removeAttribute('href');
  for (const heading of div.querySelectorAll('[id]')) heading.removeAttribute('id');
  return { html: output, preview: div.innerHTML };
}
