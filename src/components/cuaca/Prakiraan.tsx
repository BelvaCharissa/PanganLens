'use client';

import { useEffect, useMemo, useState } from 'react';
import { DayTile, WeatherIcon, dayName } from './parts';
import { saranHariIni } from './HariIni';
import { kondisi, type CuacaHari } from '@/lib/cuaca';
import { setTone } from '@/lib/weather-tone';

/** Prakiraan 7 hari yang bisa dipilih: hari terpilih diberi border, detailnya tampil, dan latar dashboard ikut berubah tipis. */
type Jam = { ok: boolean; t: string[]; temp: number[]; rain: number[]; pop: number[]; code: number[] };

/** Per 2 jam untuk satu hari: kode cuaca terparah, hujan dijumlahkan, suhu dirata-ratakan. */
function slots(j: Jam | null, date: string) {
  if (!j?.ok) return [];
  const out: { jam: string; code: number; rain: number; temp: number; pop: number }[] = [];
  for (let h = 0; h < 24; h += 2) {
    const idx = [h, h + 1].map((x) => j.t.indexOf(`${date}T${String(x).padStart(2, '0')}:00`)).filter((x) => x >= 0);
    if (!idx.length) continue;
    out.push({
      jam: `${String(h).padStart(2, '0')}.00`,
      code: Math.max(...idx.map((i) => j.code[i])),
      rain: idx.reduce((s, i) => s + (j.rain[i] ?? 0), 0),
      temp: idx.reduce((s, i) => s + j.temp[i], 0) / idx.length,
      pop: Math.max(...idx.map((i) => j.pop[i] ?? 0)),
    });
  }
  return out;
}

export function Prakiraan({ days, kec, hideSaran = false, hidePer2 = false }: { days: CuacaHari[]; kec: string; hideSaran?: boolean; hidePer2?: boolean }) {
  const [i, setI] = useState(0);
  const [jam, setJam] = useState<(Jam & { kec?: string }) | null>(null);
  useEffect(() => {
    let alive = true;
    fetch(`/api/cuaca/jam?kec=${encodeURIComponent(kec)}`).then((r) => r.json()).then((d) => alive && setJam({ ...d, kec })).catch(() => alive && setJam({ ok: false, t: [], temp: [], rain: [], pop: [], code: [] }));
    return () => {
      alive = false;
    };
  }, [kec]);
  const d = days[Math.min(i, days.length - 1)];
  const tone = kondisi(d.code, d.rain).tone;
  useEffect(() => {
    setTone(d.code >= 95 ? 'lebat' : tone);
    return () => setTone('netral');
  }, [d.code, tone]);
  const s = saranHariIni(d);
  const per2 = useMemo(() => slots(jam?.kec === kec ? jam : null, d.date), [jam, kec, d.date]);
  const nowH = new Date().toLocaleString('en-US', { hour: 'numeric', hour12: false, timeZone: 'Asia/Jakarta' });
  const nama = i === 0 ? 'Hari ini' : dayName(d.date);

  return (
    <div>
      <div role="radiogroup" aria-label="Pilih hari" className="grid grid-cols-4 gap-2 sm:grid-cols-7">
        {days.map((x, idx) => (
          <button key={x.date} role="radio" aria-checked={idx === i} onClick={() => setI(idx)} className="text-left">
            <DayTile d={x} active={idx === i} label={idx === 0 ? 'Hari ini' : undefined} />
          </button>
        ))}
      </div>
      {!hideSaran && <div key={d.date} className="page-in mt-4 flex items-center gap-4 rounded-[22px] bg-white p-4 shadow-[0_8px_22px_rgba(16,35,63,0.08)] ring-1 ring-black/5">
        <WeatherIcon code={d.code} rain={d.rain} size={72} />
        <div className="min-w-0">
          <p className="text-[12.5px] font-bold text-ink-3">
            {nama}, {kec} · {Math.round(d.tmin)}–{Math.round(d.tmax)}°C · hujan {d.rain >= 0.5 ? `${d.rain.toFixed(1).replace('.', ',')} mm` : '0 mm'} · angin {Math.round(d.wind)} km/jam
          </p>
          <h3 className="mt-0.5 text-[19px] font-extrabold leading-tight text-ink">{s.judul}</h3>
          <p className="mt-1 text-[14px] leading-relaxed text-ink-2">{s.isi}</p>
        </div>
      </div>}
      {!hidePer2 && per2.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-[13px] font-extrabold text-ink">Per 2 jam · {nama}</p>
          <ul className="flex snap-x gap-2 overflow-x-auto pb-2">
            {per2.map((x) => {
              const now = i === 0 && Number(nowH) >= Number(x.jam.slice(0, 2)) && Number(nowH) < Number(x.jam.slice(0, 2)) + 2;
              return (
                <li key={x.jam} className={`w-[92px] shrink-0 snap-start rounded-[20px] border-2 bg-white p-2.5 text-center ${now ? 'border-sky-600' : 'border-transparent shadow-[0_4px_12px_rgba(16,35,63,0.06)]'}`}>
                  <p className="text-[12px] font-bold text-ink-3">{now ? 'Sekarang' : x.jam}</p>
                  <div className="mt-1.5 flex justify-center"><WeatherIcon code={x.code} rain={x.rain} size={40} /></div>
                  <p className="num mt-1.5 text-[14px] font-extrabold text-ink">{Math.round(x.temp)}°</p>
                  <p className="num text-[11.5px] font-bold text-[#1d5b86]">{x.rain >= 0.1 ? `${x.rain.toFixed(1).replace('.', ',')} mm` : 'kering'}</p>
                  <p className="num text-[11px] text-ink-3">{x.pop}%</p>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
