'use client';

import { useState } from 'react';
import { CommodityArt } from '@/components/ui/CommodityArt';
import { KALENDER } from '@/lib/season';

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const BULAN_PENUH = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
/** Lama dari tanam sampai panen (bulan), pola umum. */
const DURASI: Record<string, number> = { 'beras-medium': 4, 'bawang-merah': 2, 'cabai-rawit-merah': 4 };

function useBulanIni() {
  const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta' }));
  return { month: d.getMonth() + 1, tahun: d.getFullYear() };
}

/** Kalender tanam dan panen: pilih bulan, lihat komoditas yang ditanam atau dipanen. Pola umum, bukan kalender resmi. */
export function KalenderIsi({ kompak = false }: { kompak?: boolean }) {
  const { month, tahun } = useBulanIni();
  const [sel, setSel] = useState(month);
  const status = KALENDER.map((t) => {
    const tanam = new Set(t.fase.flatMap((f) => f.months));
    const panen = new Set(t.fase.flatMap((f) => f.months.map((m) => ((m - 1 + (DURASI[t.slug] ?? 3)) % 12) + 1)));
    return { t, tanam, panen };
  });
  return (
    <div>
      <p className="text-[14px] text-ink-3">Tahun {tahun} · pola umum Indramayu</p>
      <div className={`mt-3 grid gap-5 ${kompak ? '' : 'lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]'}`}>
        <div role="radiogroup" aria-label="Pilih bulan" className="grid grid-cols-4 gap-2">
          {BULAN.map((b, i) => {
            const m = i + 1;
            const on = m === sel;
            return (
              <button
                key={b}
                role="radio"
                aria-checked={on}
                tabIndex={on ? 0 : -1}
                onClick={() => setSel(m)}
                onKeyDown={(e) => {
                  if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
                  e.preventDefault();
                  setSel(((sel - 1 + (e.key === 'ArrowRight' ? 1 : 11)) % 12) + 1);
                }}
                className={`relative flex min-h-14 flex-col items-center justify-center gap-1.5 rounded-2xl text-[14px] font-extrabold transition-colors ${on ? 'bg-daun-700 text-white' : 'bg-sunken text-ink hover:bg-daun-100'} ${m === month ? 'ring-2 ring-daun-700 ring-offset-2' : ''}`}
              >
                {b}
                <span className="flex gap-1" aria-hidden>
                  {status.map(({ t, tanam, panen }) => (
                    <i key={t.slug} className="h-2 w-2 rounded-full" style={{ background: tanam.has(m) ? '#2f9be8' : panen.has(m) ? '#f5a623' : on ? 'rgba(255,255,255,0.35)' : 'rgba(16,35,63,0.15)' }} />
                  ))}
                </span>
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl bg-daun-50 p-4" aria-live="polite">
          <p className="text-[15.5px] font-extrabold text-ink">
            {BULAN_PENUH[sel - 1]} {sel === month && <span className="ml-1 rounded-full bg-daun-700 px-2 py-0.5 text-[12px] font-extrabold text-white">Bulan ini</span>}
          </p>
          <ul className="mt-3 space-y-2.5">
            {status.map(({ t, tanam, panen }) => {
              const isT = tanam.has(sel);
              const isP = panen.has(sel);
              return (
                <li key={t.slug} className="flex items-center gap-3">
                  <span className="block h-9 w-9 shrink-0 overflow-hidden rounded-full"><CommodityArt slug={t.slug} /></span>
                  <span className="min-w-0 flex-1 text-[15px] font-bold text-ink">{t.name}</span>
                  <span className="flex gap-1.5">
                    {isT && <span className="rounded-full bg-[#2f9be8] px-3 py-1 text-[13px] font-extrabold text-white">Tanam</span>}
                    {isP && <span className="rounded-full bg-[#f5a623] px-3 py-1 text-[13px] font-extrabold text-[#3d2600]">Panen</span>}
                    {!isT && !isP && <span className="text-[14px] text-ink-3">Tidak ada kegiatan</span>}
                  </span>
                </li>
              );
            })}
          </ul>
          <ul className="mt-4 flex flex-wrap gap-3 text-[13px] font-bold" aria-label="Keterangan titik warna">
            <li className="inline-flex items-center gap-1.5 text-ink-2"><i className="h-2.5 w-2.5 rounded-full bg-[#2f9be8]" /> Tanam</li>
            <li className="inline-flex items-center gap-1.5 text-ink-2"><i className="h-2.5 w-2.5 rounded-full bg-[#f5a623]" /> Panen</li>
          </ul>
        </div>
      </div>
      <p className="mt-4 text-[13px] leading-relaxed text-ink-3">Pola umum pesisir utara Jawa Barat, bukan kalender tanam resmi. Cek kalender tanam terpadu Kementerian Pertanian dan penyuluh setempat.</p>
    </div>
  );
}
