/**
 * Product screenshots ship as `name.webp` (1x) plus `name@2x.webp` (2x, resampled for
 * high-density screens). Returns a srcSet so HiDPI displays load the sharper file.
 */
export function hdSrcSet(src: string): string | undefined {
  if (!/\/assets\/products\/[^/]+\.(webp|png|jpg)$/.test(src)) return undefined;
  const twoX = src.replace(/\.(webp|png|jpg)$/, '@2x.webp');
  return `${src} 1x, ${twoX} 2x`;
}
