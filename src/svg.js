export const variants = ['light-color', 'light-monochrome', 'dark-color', 'dark-monochrome'];

export function createVariant(source, variant, Parser = globalThis.DOMParser, Serializer = globalThis.XMLSerializer) {
  if (!variants.includes(variant)) throw new Error('Unknown color variant');
  const document = new Parser().parseFromString(source, 'image/svg+xml');
  const root = document.documentElement;
  if (root.localName !== 'svg' || document.getElementsByTagName('parsererror').length) {
    throw new Error('Invalid SVG');
  }
  const foreground = variant.startsWith('dark') ? '#FFFFFF' : '#000000';
  const monochrome = variant.endsWith('monochrome');
  for (const element of [root, ...Array.from(root.getElementsByTagName('*'))]) {
    for (const attribute of ['fill', 'stroke']) {
      const paint = element.getAttribute(attribute);
      if (!paint || ['none', 'transparent'].includes(paint.toLowerCase()) || paint.startsWith('url(')) continue;
      const neutral = /^(black|white|#000(?:000)?|#fff(?:fff)?|currentcolor)$/i.test(paint);
      if (monochrome || neutral) element.setAttribute(attribute, foreground);
    }
  }
  const viewBox = root.getAttribute('viewBox')?.trim().split(/[\s,]+/).map(Number);
  const width = viewBox?.[2] || Number.parseFloat(root.getAttribute('width')) || 48;
  const height = viewBox?.[3] || Number.parseFloat(root.getAttribute('height')) || 48;
  root.setAttribute('width', String(width));
  root.setAttribute('height', String(height));
  root.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  return { source: new Serializer().serializeToString(root), width, height };
}

export async function renderPng(svg, scale) {
  if (![1, 2, 4, 8].includes(scale)) throw new Error('Unsupported PNG scale');
  const url = URL.createObjectURL(new Blob([svg.source], { type: 'image/svg+xml' }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = svg.width * scale;
    canvas.height = svg.height * scale;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas is unavailable');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG export failed')), 'image/png'));
  } finally {
    URL.revokeObjectURL(url);
  }
}