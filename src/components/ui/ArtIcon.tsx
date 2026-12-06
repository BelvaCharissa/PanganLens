/** Ikon ilustrasi bergaya sama (lencana krem bulat) untuk menu, kartu peran, dan fitur. */
export type ArtIconName = 'petani' | 'usaha' | 'pemerintah' | 'harga' | 'cuaca' | 'peta' | 'skor' | 'lapak';

export function ArtIcon({ name, size = 44, className = '' }: { name: ArtIconName; size?: number; className?: string }) {
  return (
    <span className={`inline-block shrink-0 overflow-hidden rounded-full bg-white shadow-[0_6px_16px_rgba(16,35,63,0.18)] ring-1 ring-black/5 ${className}`} style={{ width: size, height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/icons/${name}.jpg`} alt="" className="h-full w-full scale-[1.14] object-cover" />
    </span>
  );
}
