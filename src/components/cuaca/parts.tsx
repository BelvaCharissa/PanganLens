import { cuacaArt, kondisi, type CuacaHari } from '@/lib/cuaca';
import type { JendelaTanam } from '@/lib/season';
import { IconInfo } from '@/components/ui/icons';

const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
export const dayName = (iso: string) => HARI[new Date(`${iso}T12:00:00+07:00`).getDay()];

const TONE = {
  cerah: { bg: 'from-[#fff4c9] to-[#dff1ff]', ink: 'text-[#8a5a00]' },
  berawan: { bg: 'from-[#eaf3fb] to-[#d6e8f7]', ink: 'text-[#35566f]' },
  hujan: { bg: 'from-[#d4e6f6] to-[#bcd5ec]', ink: 'text-[#1d5b86]' },
  lebat: { bg: 'from-[#c3d3ea] to-[#a9bfdc]', ink: 'text-[#173f66]' },
} as const;

/** Ilustrasi cuaca bergaya sama dengan ikon lain: cerah, berawan, hujan, atau petir. */
export function WeatherIcon({ code, rain, size = 56, className = '' }: { code: number; rain: number; size?: number; className?: string }) {
  return (
    <span className={`inline-block shrink-0 overflow-hidden rounded-full shadow-[0_6px_16px_rgba(16,35,63,0.2)] ring-1 ring-white ${className}`} style={{ width: size, height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/icons/${cuacaArt(code, rain)}.jpg`} alt="" className="h-full w-full scale-[1.12] object-cover" />
    </span>
  );
}

export function DayTile({ d, active = false, label }: { d: CuacaHari; active?: boolean; label?: string }) {
  const k = kondisi(d.code, d.rain);
  const t = TONE[k.tone];
  return (
    <div className={`lift rounded-[22px] border-2 bg-white p-3 text-center ${active ? 'border-sky-600 shadow-[0_10px_24px_rgba(28,147,234,0.25)]' : 'border-transparent shadow-[0_6px_16px_rgba(16,35,63,0.06)]'}`}>
      <p className="text-[12px] font-bold text-ink-2">{label ?? dayName(d.date)}</p>
      <div className="mt-2 flex justify-center">
        <WeatherIcon code={d.code} rain={d.rain} size={52} />
      </div>
      <p className={`mt-2 text-[12.5px] font-extrabold leading-tight ${t.ink}`}>{k.label}</p>
      <p className="num mt-1 text-[12px] font-semibold text-ink-2">
        {Math.round(d.tmin)}–{Math.round(d.tmax)}°C
      </p>
      <p className="num text-[12px] font-bold text-[#1d5b86]">{d.rain >= 0.5 ? `${d.rain.toFixed(d.rain >= 10 ? 0 : 1).replace('.', ',')} mm` : '0 mm'}</p>
    </div>
  );
}

const STATUS = {
  sekarang: { label: 'Waktu tanam', cls: 'bg-[#d9f2e3] text-[#0a4a24]', bar: '#1f9d55' },
  segera: { label: 'Sebentar lagi', cls: 'bg-[#fdf0c8] text-[#7a4f00]', bar: '#f5a623' },
  tunggu: { label: 'Belum waktunya', cls: 'bg-[#e3ecf4] text-[#3b516a]', bar: '#7c98b4' },
  hindari: { label: 'Tunda', cls: 'bg-[#fbe0da] text-[#8f2515]', bar: '#e0372b' },
} as const;
const ART_OF: Record<string, string> = { Padi: 'beras-medium', 'Bawang merah': 'bawang-merah', 'Cabai rawit': 'cabai-rawit-merah' };

export function JendelaList({ items }: { items: JendelaTanam[] }) {
  return (
    <ul className="space-y-3">
      {items.map((j) => {
        const s = STATUS[j.status];
        return (
          <li key={j.name} className="lift flex gap-3.5 overflow-hidden rounded-[22px] bg-white p-3 shadow-[0_8px_22px_rgba(16,35,63,0.08)] ring-1 ring-black/5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/art/${ART_OF[j.name] ?? 'beras-medium'}.jpg`} alt="" className="h-[88px] w-[88px] shrink-0 rounded-2xl object-cover" />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <span className="min-w-0 text-[16px] font-extrabold leading-snug text-ink">{j.name}</span>
                <span className={`inline-flex h-7 shrink-0 items-center whitespace-nowrap rounded-full px-3 text-[12px] font-extrabold ${s.cls}`}>{s.label}</span>
              </div>
              <p className="mt-0.5 text-[13.5px] font-bold text-ink-2">{j.title}</p>
              <p className="mt-0.5 line-clamp-3 text-[12.5px] leading-snug text-ink-3">{j.detail}</p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sunken"><div className="bar-grow h-full rounded-full" style={{ width: j.status === 'sekarang' ? '100%' : j.status === 'segera' ? '66%' : j.status === 'hindari' ? '30%' : '18%', background: s.bar }} /></div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function CuacaNote({ stale, fetchedAt }: { stale: boolean; fetchedAt: string }) {
  const t = new Date(fetchedAt).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' });
  return (
    <p className={`flex items-start gap-2 text-[12.5px] leading-relaxed ${stale ? 'font-semibold text-mid-ink' : 'text-ink-3'}`}>
      <IconInfo size={15} className="mt-0.5 shrink-0" />
      <span>
        {stale ? `Sumber cuaca sedang tidak dapat dijangkau; menampilkan data terakhir (${t} WIB). ` : `Diperbarui ${t} WIB. `}
        Sumber: Open-Meteo, prakiraan per titik pusat kecamatan. Jendela tanam adalah pola musim umum, bukan kalender tanam resmi.
      </span>
    </p>
  );
}
