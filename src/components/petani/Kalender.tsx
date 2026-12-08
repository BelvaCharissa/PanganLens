'use client';

import { useState } from 'react';
import { CommodityArt } from '@/components/ui/CommodityArt';
import { KALENDER } from '@/lib/season';

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const BULAN_PENUH = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
/** Lama dari tanam sampai panen (bulan), pola umum. */
const DURASI: Record<string, number> = { 'beras-medium': 4, 'bawang-merah': 2, 'cabai-rawit-merah': 4, jagung: 3 };
/** Musim hujan di pantura Jawa Barat umumnya November sampai Maret. */
const HUJAN = new Set([11, 12, 1, 2, 3]);

const WARNA = {
  tanam: { bg: '#2f9be8', soft: '#dcefff', ink: '#0d5a9a', label: 'Tanam' },
  tumbuh: { bg: '#9fd59a', soft: '#e7f5e4', ink: '#2c6b27', label: 'Tumbuh' },
  panen: { bg: '#f5a623', soft: '#fdf0c8', ink: '#7a5a06', label: 'Panen' },
} as const;
type Fase = keyof typeof WARNA | null;

function useBulanIni() {
  const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta' }));
  return { month: d.getMonth() + 1, tahun: d.getFullYear() };
}

const Tunas = ({ c }: { c: string }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 21v-9" />
    <path d="M12 12c0-4 3-6 7-6 0 4-3 6-7 6Z" />
    <path d="M12 14c0-3-2.5-5-6-5 0 3 2.5 5 6 5Z" />
  </svg>
);
const Bulir = ({ c }: { c: string }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 22V8" />
    <path d="M12 8c-2-1-3-3-2-5 2 0 3 2 2 5Zm0 0c2-1 3-3 2-5-2 0-3 2-2 5Z" />
    <path d="M12 13c-2.5-.5-4-2.5-3.5-5 2.3.3 3.6 2.2 3.5 5Zm0 0c2.5-.5 4-2.5 3.5-5-2.3.3-3.6 2.2-3.5 5Z" />
  </svg>
);

/** Kalender tanam dan panen: pilih bulan, lihat apa yang ditanam atau dipanen, plus garis waktu setahun per komoditas. Pola umum, bukan kalender resmi. */
export function KalenderIsi({ kompak = false }: { kompak?: boolean }) {
  const { month, tahun } = useBulanIni();
  const [sel, setSel] = useState(month);
  const rows = KALENDER.map((t) => {
    const dur = DURASI[t.slug] ?? 3;
    const tanam = new Set(t.fase.flatMap((f) => f.months));
    const panen = new Set(t.fase.flatMap((f) => f.months.map((m) => ((m - 1 + dur) % 12) + 1)));
    const tumbuh = new Set(t.fase.flatMap((f) => f.months.flatMap((m) => Array.from({ length: dur - 1 }, (_, i) => ((m + i) % 12) + 1))));
    const fase = (m: number): Fase => (tanam.has(m) ? 'tanam' : panen.has(m) ? 'panen' : tumbuh.has(m) ? 'tumbuh' : null);
    return { t, fase };
  });
  const ditanam = rows.filter((r) => r.fase(sel) === 'tanam').map((r) => r.t.name.toLowerCase());
  const dipanen = rows.filter((r) => r.fase(sel) === 'panen').map((r) => r.t.name.toLowerCase());
  const gabung = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} dan ${xs[xs.length - 1]}`);
  const ringkas = [ditanam.length ? `waktunya menanam ${gabung(ditanam)}` : '', dipanen.length ? `${gabung(dipanen)} mulai panen` : ''].filter(Boolean).join('; ');

  return (
    <div>
      <p className="text-[14px] text-ink-3">Tahun {tahun} · pola umum Indramayu. Ketuk bulan untuk melihat kegiatannya.</p>

      {/* pita bulan: latar biru = musim hujan, krem = musim kemarau */}
      <div role="radiogroup" aria-label="Pilih bulan" className={`mt-3 grid gap-2 ${kompak ? 'grid-cols-4' : 'grid-cols-4 sm:grid-cols-6 lg:grid-cols-12'}`}>
        {BULAN.map((b, i) => {
          const m = i + 1;
          const on = m === sel;
          const adaTanam = rows.some((r) => r.fase(m) === 'tanam');
          const adaPanen = rows.some((r) => r.fase(m) === 'panen');
          return (
            <button
              key={b}
              role="radio"
              aria-checked={on}
              aria-label={`${BULAN_PENUH[i]}${m === month ? ', bulan ini' : ''}`}
              tabIndex={on ? 0 : -1}
              onClick={() => setSel(m)}
              onKeyDown={(e) => {
                if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
                e.preventDefault();
                setSel(((sel - 1 + (e.key === 'ArrowRight' ? 1 : 11)) % 12) + 1);
              }}
              className={`relative flex min-h-[70px] flex-col items-center justify-center gap-1 rounded-[20px] pb-2 pt-3 text-[14px] font-extrabold transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-md ${
                on ? 'scale-[1.04] bg-gradient-to-b from-daun-600 to-daun-700 text-white shadow-[0_10px_22px_rgba(19,117,58,0.35)]' : HUJAN.has(m) ? 'bg-gradient-to-b from-[#eaf4ff] to-[#dcecfb] text-ink' : 'bg-gradient-to-b from-[#fffaf0] to-[#fbefd8] text-ink'
              }`}
            >
              {m === month && <span className={`absolute -top-2 rounded-full px-2 py-px text-[10.5px] font-extrabold ${on ? 'bg-white text-daun-700' : 'bg-daun-700 text-white'}`}>Sekarang</span>}
              {b}
              <span className="flex h-4 gap-0.5">
                {adaTanam && <Tunas c={on ? '#fff' : WARNA.tanam.bg} />}
                {adaPanen && <Bulir c={on ? '#fff' : WARNA.panen.bg} />}
              </span>
            </button>
          );
        })}
      </div>
      <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] font-semibold text-ink-2" aria-label="Keterangan">
        <li className="inline-flex items-center gap-1.5"><Tunas c={WARNA.tanam.bg} /> Ada yang ditanam</li>
        <li className="inline-flex items-center gap-1.5"><Bulir c={WARNA.panen.bg} /> Ada yang dipanen</li>
        <li className="inline-flex items-center gap-1.5"><span className="h-3 w-4 rounded bg-[#dcecfb]" /> Musim hujan</li>
        <li className="inline-flex items-center gap-1.5"><span className="h-3 w-4 rounded bg-[#fbefd8]" /> Musim kemarau</li>
      </ul>

      <div key={sel} className="page-in mt-4 rounded-[22px] bg-daun-50 p-4" aria-live="polite">
        <p className="text-[16px] font-extrabold text-ink">
          {BULAN_PENUH[sel - 1]} <span className="text-[13px] font-bold text-ink-3">· {HUJAN.has(sel) ? 'musim hujan' : 'musim kemarau'}</span>
        </p>
        <p className="mt-0.5 text-[14.5px] text-ink-2">{ringkas ? `${ringkas[0].toUpperCase()}${ringkas.slice(1)}.` : 'Tidak ada jadwal tanam atau panen utama. Waktunya merawat tanaman dan menyiapkan lahan.'}</p>

        {/* garis waktu setahun: tiap komoditas satu baris, tiap bulan satu kotak berwarna */}
        <ul className="mt-3.5 space-y-3">
          {rows.map(({ t, fase }) => {
            const f = fase(sel);
            return (
              <li key={t.slug}>
                <div className="flex items-center gap-2.5">
                  <span className="block h-8 w-8 shrink-0 overflow-hidden rounded-full ring-2 ring-white"><CommodityArt slug={t.slug} /></span>
                  <span className="min-w-0 flex-1 text-[14.5px] font-bold text-ink">{t.name}</span>
                  {f ? (
                    <span className="rounded-full px-2.5 py-0.5 text-[12.5px] font-extrabold" style={{ background: WARNA[f].soft, color: WARNA[f].ink }}>{WARNA[f].label}</span>
                  ) : (
                    <span className="text-[12.5px] font-semibold text-ink-3">Istirahat</span>
                  )}
                </div>
                <div className="mt-1.5 grid grid-cols-12 gap-[3px]" aria-hidden>
                  {BULAN.map((_, i) => {
                    const fm = fase(i + 1);
                    return <span key={i} className={`h-2.5 rounded-full transition-transform ${i + 1 === sel ? 'scale-y-150' : ''}`} style={{ background: fm ? WARNA[fm].bg : 'rgba(16,35,63,0.1)', outline: i + 1 === sel ? '2px solid #13753a' : undefined, outlineOffset: 1 }} />;
                  })}
                </div>
              </li>
            );
          })}
        </ul>
        <ul className="mt-3 flex flex-wrap gap-3 text-[12.5px] font-bold text-ink-2" aria-label="Keterangan warna garis waktu">
          {(Object.keys(WARNA) as (keyof typeof WARNA)[]).map((k) => (
            <li key={k} className="inline-flex items-center gap-1.5"><i className="h-2.5 w-4 rounded-full" style={{ background: WARNA[k].bg }} /> {WARNA[k].label}</li>
          ))}
        </ul>
      </div>
      <p className="mt-4 text-[13px] leading-relaxed text-ink-3">Pola umum pesisir utara Jawa Barat, bukan kalender tanam resmi. Cek kalender tanam terpadu Kementerian Pertanian dan penyuluh setempat.</p>
    </div>
  );
}
