export async function raster(file, format = 'png', width = 0, quality = 0.85) {
  const image = new Image();
  const url = URL.createObjectURL(file);
  try {
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = Math.min(width || image.naturalWidth, image.naturalWidth);
    canvas.height = Math.max(1, Math.round((canvas.width * image.naturalHeight) / image.naturalWidth));
    if (!canvas.width || canvas.width * canvas.height > 40000000) throw Error('Choose a smaller image.');
    const ctx = canvas.getContext('2d');
    if (format === 'jpeg') {
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/' + format, quality));
    if (!blob || blob.type !== 'image/' + format) throw Error('This browser cannot export that format.');
    return {
      blob,
      width: canvas.width,
      height: canvas.height,
      original: image.naturalWidth + ' × ' + image.naturalHeight,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}
