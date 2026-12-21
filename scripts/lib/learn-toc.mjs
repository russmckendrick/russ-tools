const SKIPPED = ['lifecycle', 'includes', 'retirement', 'media'];

export function sizeArticles(toc, root = 'sizes/') {
  const hrefs = new Set();
  const walk = (items = []) => {
    for (const item of items) {
      if (typeof item.href === 'string') hrefs.add(item.href.split('#')[0]);
      walk(item.children);
    }
  };
  walk(toc.items);
  return [...hrefs]
    .filter((href) => href.startsWith(root))
    .map((href) => href.slice(root.length).split('/'))
    .filter((parts) => parts.length === 2 && parts.every(Boolean) && !SKIPPED.includes(parts[0]))
    .map(([category, id]) => ({ category, id }))
    .sort((a, b) => `${a.category}/${a.id}`.localeCompare(`${b.category}/${b.id}`));
}

export function learnTitle(heading, suffix) {
  return heading.endsWith(` - ${suffix}`) ? heading.slice(0, -suffix.length - 3) : heading;
}
