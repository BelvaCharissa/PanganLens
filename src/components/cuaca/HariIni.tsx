'use client';

import type { CuacaHari } from '@/lib/cuaca';
import { kondisi } from '@/lib/cuaca';
import { WeatherIcon } from './parts';

/** Saran kerja hari ini dari cuaca: cerah = tanam/panen/jemur, hujan = tunggu, petir = jangan ke sawah. */
export function saranHariIni(d: CuacaHari): { judul: string; isi: string; tone: 'cerah' | 'berawan' | 'hujan' | 'lebat' } {
  const k = kondisi(d.code, d.rain);
  if (d.code >= 95) return { tone: 'lebat', judul: 'Hujan petir, jangan ke sawah dulu', isi: 'Hindari bekerja di lahan terbuka. Amankan panen dan alat, tunda semua kegiatan sampai reda.' };
  if (k.tone === 'lebat') return { tone: 'lebat', judul: 'Hujan lebat, tunda kerja di sawah sampai hujan reda', isi: 'Jangan menanam, memanen, atau memupuk dulu karena pupuk bisa hanyut. Pastikan saluran air lancar supaya sawah tidak tergenang.' };
  if (k.tone === 'hujan') return { tone: 'hujan', judul: d.rain >= 5 ? 'Hujan deras, tunda panen & jemur' : 'Hujan ringan, jemur di tempat teduh', isi: d.rain >= 5 ? 'Tunda panen dan penjemuran. Waktu yang pas untuk mengecek saluran air dan menyiapkan benih.' : 'Panen dan tanam masih bisa dilakukan, tetapi jemur hasil panen di tempat teduh.' };
  if (k.tone === 'berawan') return { tone: 'berawan', judul: 'Berawan, aman untuk bekerja', isi: 'Cuaca bersahabat untuk menyiang, memupuk, atau memanen. Pantau langit untuk jaga-jaga.' };
  return { tone: 'cerah', judul: 'Cerah, yuk tanam dan panen hari ini!', isi: 'Hari yang bagus untuk memanen dan menjemur hasil panen. Tanam juga aman kalau sudah masuk musimnya.' };
}

const BG = {
  cerah: 'from-[#ffe8a3] via-[#ffd76a] to-[#7fc8f2]',
  berawan: 'from-[#cfe6f7] via-[#aed3ee] to-[#8fc1e6]',
  hujan: 'from-[#b5cfe6] via-[#8fb4d4] to-[#6f9bc2]',
  lebat: 'from-[#8da7c4] via-[#6c8bb0] to-[#53729b]',
} as const;

export function HariIni({ d, kec }: { d: CuacaHari; kec: string }) {
  const s = saranHariIni(d);
  const dark = s.tone === 'lebat' || s.tone === 'hujan';
  return (
    <section className={`relative overflow-hidden rounded-[28px] bg-gradient-to-br p-5 shadow-[0_18px_44px_rgba(16,35,63,0.16)] sm:p-6 ${BG[s.tone]}`}>
      <div className="relative flex flex-wrap items-center gap-5">
        <WeatherIcon code={d.code} rain={d.rain} size={104} className="bob" />
        <div className="min-w-0 flex-1">
          <p className={`text-[13px] font-bold ${dark ? 'text-white/90' : 'text-ink-2'}`}>
            {kec} · {Math.round(d.tmin)}–{Math.round(d.tmax)}°C · hujan {d.rain >= 0.5 ? `${d.rain.toFixed(1).replace('.', ',')} mm` : '0 mm'}
          </p>
          <h2 className={`mt-1 text-[26px] font-extrabold leading-tight sm:text-[30px] ${dark ? 'text-white' : 'text-ink'}`}>{s.judul}</h2>
          <p className={`mt-1.5 max-w-2xl text-[15px] leading-relaxed ${dark ? 'text-white/90' : 'text-ink-2'}`}>{s.isi}</p>
        </div>
      </div>
    </section>
  );
}
