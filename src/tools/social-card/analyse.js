import { imageCheck } from './imageLimits';

export function analyse({ finalUrl, tags, images }) {
  const issues = [];
  const first = (...keys) => tags.find(([key, value]) => keys.includes(key) && value)?.[1] || '';
  const domain = new URL(finalUrl).hostname;
  const image = first('og:image', 'og:image:url');
  const imageTags = [];
  let active = false;
  for (const [key, value] of tags) {
    if (key === 'og:image' || key === 'og:image:url') {
      if (active) break;
      active = Boolean(value);
    } else if (active && key.startsWith('og:image:')) {
      imageTags.push([key, value]);
    }
  }
  const attribute = key => imageTags.find(([name]) => name === key)?.[1];
  const xImage = first('twitter:image', 'twitter:image:src');
  const title = first('og:title') || first('title') || domain;
  const description = first('og:description') || first('description');
  const card = first('twitter:card');
  const required = {
    'og:title': 'Set a headline for shared links.',
    'og:type': 'Use website for a general page or article for a post.',
    'og:url': 'Supply the absolute canonical URL.',
    'og:image': 'Add an absolute URL for a preview image.',
  };
  for (const [key, advice] of Object.entries(required)) {
    if (!(key === 'og:image' ? image : first(key))) issues.push([key, 'Missing', advice]);
  }
  for (const key of ['og:title', 'og:type', 'og:url', 'og:description', 'twitter:card', 'twitter:title']) {
    if (tags.filter(([name]) => name === key).length > 1) issues.push([key, 'Duplicate', 'Keep one value to avoid conflicting previews.']);
  }
  if (!first('og:description')) issues.push(['og:description', 'Tip', 'Add a short summary for apps that show one.']);
  if (image && !attribute('og:image:alt')) issues.push(['og:image:alt', 'Tip', 'Describe the image for screen readers.']);
  if (first('og:title').length > 70) issues.push(['og:title', 'Tip', 'Long headlines may be cut off. Put the key words first.']);
  if (first('og:description').length > 160) issues.push(['og:description', 'Tip', 'The summary may be truncated in compact cards.']);
  if (!card) issues.push(['twitter:card', 'Tip', 'Set summary or summary_large_image to choose the X layout.']);
  else if (!['summary', 'summary_large_image', 'player', 'app'].includes(card)) {
    issues.push(['twitter:card', 'Invalid', 'Choose a supported card type such as summary_large_image.']);
  }
  for (const [key, value] of [['og:url', first('og:url')], ['og:image', image], ['twitter:image', xImage]]) {
    if (!value) continue;
    if (!/^https?:\/\//i.test(value) || !URL.canParse(value)) issues.push([key, 'Invalid', 'Use an absolute HTTP or HTTPS URL.']);
    else if (images[value]?.error) issues.push([key, images[value].code === 'size' ? 'Preview limit' : 'Unavailable', images[value].error]);
  }
  const picture = images[image];
  if (picture?.width) {
    if (picture.width < 600 || picture.height < 315) {
      issues.push(['og:image', 'Tip', 'Try a larger image such as 1200 × 630 px for wide cards.']);
    }
    for (const axis of ['width', 'height']) {
      const key = 'og:image:' + axis;
      if (attribute(key) && Number(attribute(key)) !== picture[axis]) {
        issues.push([key, 'Mismatch', 'Update the declared size to ' + picture[axis] + ' px.']);
      }
    }
  }
  const canonical = first('canonical');
  if (canonical && URL.canParse(first('og:url')) && URL.canParse(canonical, finalUrl) &&
      new URL(canonical, finalUrl).href !== new URL(first('og:url')).href) {
    issues.push(['og:url', 'Check', 'The canonical link and Open Graph URL differ. Check which URL should be shared.']);
  }
  const base = {
    domain, url: finalUrl, site: first('og:site_name') || domain, title, description,
    file: picture, image: picture?.data, alt: attribute('og:image:alt'),
  };
  const x = {
    ...base, title: first('twitter:title') || title, description: first('twitter:description') || description,
    file: images[xImage || image], cardType: card,
    image: images[xImage || image]?.data, alt: first('twitter:image:alt') || base.alt,
    large: card === 'summary_large_image',
  };
  for (const platform of ['LinkedIn', 'Facebook', 'X']) {
    const preview = platform === 'X' ? x : base;
    for (const [level, advice] of imageCheck(platform, preview.file, preview.cardType).findings) {
      issues.push([platform, level, advice]);
    }
  }
  return { base, x, issues };
}
