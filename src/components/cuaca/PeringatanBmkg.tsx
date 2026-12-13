'use client';

import { Card, CardHead } from '@/components/ui/primitives';
import { usePeringatanBmkg } from '@/lib/hooks-extra';

/** Teks BMKG menyebut puluhan kecamatan se-Jawa Barat; ambil bagian waktunya saja. */
const waktu = (s: string) => s.match(/pada (\d{1,2} \w+ \d{4}, \d{1,2}[:.]\d{2} WIB)/)?.[1].replace('December', 'Desember').replace('January', 'Januari').replace('February', 'Februari') ?? null;

/** Peringatan dini cuaca resmi BMKG. Yang menyebut kecamatan pengguna ditampilkan lebih dulu. */
export function PeringatanBmkg({ kec }: { kec: string }) {
  const data = usePeringatanBmkg();
  if (data === undefined) return null;
  const items = data?.ok ? [...data.items].sort((a, b) => Number(b.kecamatan.includes(kec)) - Number(a.kecamatan.includes(kec))).slice(0, 3) : [];
  return (
    <Card>
      <CardHead title="Peringatan dini BMKG" sub="Peringatan cuaca resmi untuk Jawa Barat" />
      {!data?.ok ? (
        <p className="text-[14.5px] text-ink-2">Peringatan BMKG belum bisa dimuat. Coba buka lagi beberapa saat lagi.</p>
      ) : items.length === 0 ? (
        <p className="rounded-2xl bg-daun-50 px-4 py-3 text-[14.5px] text-ink">Tidak ada peringatan dini untuk Jawa Barat saat ini.</p>
      ) : (
        <ul className="space-y-2.5">
          {items.map((w) => (
            <li key={w.link || w.title} className="rounded-2xl bg-mid-soft px-4 py-3 text-[14.5px] text-mid-ink">
              <p className="font-extrabold">{w.title}</p>
              {waktu(w.summary) && <p className="mt-1">Mulai {waktu(w.summary)}</p>}
              <p className="mt-1 font-semibold">{w.kecamatan.length > 0 ? `Kecamatan di Indramayu: ${w.kecamatan.join(', ')}` : 'Kecamatan di Indramayu tidak disebut.'}</p>
            </li>
          ))}
        </ul>
      )}
      <a href="https://www.bmkg.go.id/" target="_blank" rel="noreferrer" className="mt-3 inline-block text-[14px] font-bold text-daun-700 underline">Lihat di situs BMKG</a>
    </Card>
  );
}
