/** Ilustrasi komoditas (gambar raster detail) untuk kartu, daftar lapak, dan lencana peta. */
export function artSrc(slug: string) {
  if (slug === 'jagung') return '/art/l-ladang.jpg';
  return `/art/${['beras-medium', 'cabai-rawit-merah', 'bawang-merah', 'telur-ayam-ras', 'minyakita'].includes(slug) ? slug : 'beras-medium'}.jpg`;
}

export function CommodityArt({ slug, className = '' }: { slug: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={artSrc(slug)} alt={`Ilustrasi ${slug.replace(/-/g, ' ')}`} loading="lazy" className={`block h-full w-full object-cover ${className}`} />
  );
}
