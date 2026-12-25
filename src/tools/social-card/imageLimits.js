const fiveMB = 5_000_000;

export function imageSize(image) {
  if (image?.code === 'size') return 'Over 5 MiB';
  return image?.bytes ? `${image.bytes.toLocaleString('en-US')} bytes` : '';
}

export function imageCheck(platform, image, cardType) {
  const size = imageSize(image);
  const { bytes, width, height, code } = image || {};
  const notes = [];
  const findings = [];
  const known = Boolean(size);
  if (platform === 'LinkedIn') {
    const over = code === 'size' || bytes > fiveMB;
    notes.push(!known ? '5 MB maximum' : over ? 'Over 5 MB' : 'Within 5 MB');
    if (over) findings.push(['Size', 'Reduce the image to 5 MB or less.']);
    if (width && (width < 1200 || height < 627)) {
      findings.push(['Dimensions', 'Use at least 1200 × 627 px.']);
    }
  } else if (platform === 'X' && (!cardType || ['summary', 'summary_large_image'].includes(cardType))) {
    const over = code === 'size' || bytes >= fiveMB;
    notes.push(!known ? 'Aim for under 5 MB' : over ? 'At or above 5 MB' : 'Under 5 MB');
    notes.push('Archived guidance');
    if (over) findings.push(['Tip', 'X’s archived card guidance recommends staying under 5 MB.']);
    const [w, h] = cardType === 'summary_large_image' ? [300, 157] : [144, 144];
    if (cardType && width && (width < w || height < h || width > 4096 || height > 4096)) {
      findings.push(['Dimensions', `Archived X guidance gives ${w} × ${h} px minimum and 4096 × 4096 px maximum.`]);
    }
  } else {
    notes.push('No verified per-image limit');
    if (platform === 'Discord') notes.push('50 MB total fetch');
    if (platform === 'Facebook' && width && width < 1080) {
      findings.push(['Tip', 'Facebook recommends a width of at least 1080 px for high-resolution displays.']);
    }
  }
  return { label: [size, ...notes].filter(Boolean).join(' · '), findings };
}
