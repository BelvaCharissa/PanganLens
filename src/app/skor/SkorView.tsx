'use client';

import { useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import AreaMap, { type BaseMap } from '@/components/map/AreaMap';
import { IconLayers } from '@/components/ui/icons';
import { Segmented } from '@/components/ui/primitives';
import { BackButton } from '@/components/ui/BackButton';
import { BAND_ARTI, PILAR_AWAM } from '@/lib/score-explain';
import { BAND, PILLAR_KEYS, bandOf, type PillarKey } from '@/lib/score';
import { gmapsUrl } from '@/lib/gmaps';
import { INDICATORS, LANGKAH, bandColor, kabupatenAreas, kecamatanAreas, scoreAll, shown, type Scored } from '@/lib/score-data';
import { kecByName } from '@/lib/wilayah';

const STATUS_STYLE = { resmi: 'bg-low-soft text-low-ink', proksi: 'bg-mid-soft text-mid-ink', simulasi: 'bg-padi-soft text-padi-deep' } as const;

export default function SkorView() {
  const sp = useSearchParams();
  const [scope, setScope] = useState<'jabar' | 'kecamatan'>(sp.get('s') === 'jabar' ? 'jabar' : 'kecamatan');
  const [legenda, setLegenda] = useState(true);
  const [pillar, setPillar] = useState<PillarKey | 'total'>('total');
  const [sel, setSel] = useState<string | null>(sp.get('k'));
  const [base, setBase] = useState<BaseMap>('satelit');
  const [open, setOpen] = useState(true);

  const areas = useMemo(() => scoreAll(scope === 'jabar' ? kabupatenAreas() : kecamatanAreas()), [scope]);
  const fills = useMemo(() => Object.fromEntries(areas.map((a) => [a.name, bandColor(shown(a, pillar))])), [areas, pillar]);
  const labels = useMemo(() => Object.fromEntries(areas.map((a) => [a.name, shown(a, pillar) == null ? a.name : `${a.name}
${Math.round(shown(a, pillar) as number)}`])), [areas, pillar]);
  const counts = useMemo(() => {
    const c: Record<string, number> = { tahan: 0, cukup: 0, waspada: 0, prioritas: 0 };
    for (const a of areas) {
      const v = shown(a, pillar);
      if (v != null) c[bandOf(v).key] = (c[bandOf(v).key] ?? 0) + 1;
    }
    return c;
  }, [areas, pillar]);
  const ranked = useMemo(() => [...areas].sort((a, b) => (shown(a, pillar) ?? 999) - (shown(b, pillar) ?? 999)), [areas, pillar]);
  const cur = areas.find((a) => a.name === sel) ?? null;
  const k = scope === 'kecamatan' && sel ? kecByName.get(sel) : null;
  const focus = k ? { lon: k.lon, lat: k.lat, zoom: 10.5 } : null;

  function pick(name: string) {
    setSel(name);
    if (scope === 'jabar' && name === 'Indramayu') {
      setScope('kecamatan');
      setSel(null);
    }
  }

  const panel = (
    <div className="space-y-4">
      <BackButton fallback="/pemerintah" />
      <div>
        <p className="text-[14px] font-bold text-sky-600">Skor ketahanan pangan</p>
        <h1 className="mt-1 text-[22px] font-extrabold leading-tight text-ink">{scope === 'jabar' ? '27 kabupaten/kota Jawa Barat' : '31 kecamatan Indramayu'}</h1>
        <div className="mt-2.5">
          <Segmented size="sm" label="Cakupan" value={scope} onChange={(v) => (setScope(v), setSel(null))} options={[{ value: 'jabar', label: 'Jawa Barat' }, { value: 'kecamatan', label: 'Kec. Indramayu' }]} />
        </div>
        <p className="mt-2 text-[13.5px] leading-relaxed text-ink-2">Skor 0–100 menunjukkan seberapa tahan pangan sebuah wilayah, digabung dari lima aspek. Makin rendah, makin perlu dibantu. Tekan wilayah di peta atau di daftar untuk rinciannya.</p>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {[...BAND].reverse().map((b) => (
          <div key={b.key} className="rounded-2xl p-2.5 text-center" style={{ background: b.soft }}>
            <p className="num text-[22px] font-extrabold leading-none" style={{ color: b.ink }}>{counts[b.key] ?? 0}</p>
            <p className="mt-1 text-[11px] font-bold leading-tight" style={{ color: b.ink }}>{b.label}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Pilar">
        {(['total', ...PILLAR_KEYS] as const).map((p) => (
          <button key={p} role="radio" aria-checked={pillar === p} onClick={() => setPillar(p)} className={`h-8 rounded-full px-3 text-[12.5px] font-bold ${pillar === p ? 'bg-daun-700 text-white' : 'bg-sunken text-ink-2 hover:text-ink'}`}>
            {p === 'total' ? 'Skor total' : PILAR_AWAM[p].nama}
          </button>
        ))}
      </div>
      <p className="-mt-2 text-[12.5px] text-ink-3">{pillar === 'total' ? 'Gabungan lima aspek dengan bobot sama.' : `Aspek ${PILAR_AWAM[pillar].nama.toLowerCase()}: ${PILAR_AWAM[pillar].arti}.`}</p>

      {cur && <Detail s={cur} onClose={() => setSel(null)} />}

      <div hidden={!!cur}>
        <p className="mb-2 text-[13px] font-bold text-ink-2">Urutan dari yang paling perlu dibantu</p>
        <ol className="space-y-1">
          {ranked.map((a, i) => {
            const v = shown(a, pillar);
            const b = v == null ? null : bandOf(v);
            return (
              <li key={a.id}>
                <button onClick={() => pick(a.name)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-daun-50 ${sel === a.name ? 'bg-daun-50 ring-1 ring-daun-600' : ''}`}>
                  <span className="num w-5 text-[12px] text-ink-3">{i + 1}</span>
                  <span className="flex-1 truncate text-[14px] font-semibold text-ink">{a.name}</span>
                  <span className="hidden h-2 w-16 overflow-hidden rounded-full bg-sunken sm:block"><span className="bar-grow block h-full rounded-full" style={{ width: `${v ?? 0}%`, background: b?.color ?? '#cbd5c9' }} /></span>
                  <span className="num rounded-full px-2 py-0.5 text-[12px] font-extrabold" style={{ background: b?.soft ?? '#eef2e6', color: b?.ink ?? '#63766a' }}>
                    {v == null ? 'n/a' : Math.round(v)}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );

  return (
    <main className="relative h-[calc(100dvh-var(--topbar,0px))] min-h-[640px] overflow-hidden">
      <div className="absolute inset-0">
        <AreaMap scope={scope} fills={fills} labels={labels} selectedArea={sel} onSelectArea={pick} base={base} focus={focus} />
      </div>
      <div className="absolute right-[60px] top-4 z-20">
        <div className="glass inline-flex items-center gap-1 rounded-full p-1 shadow-[var(--shadow-float)]">
          <IconLayers size={16} className="ml-2 text-ink-3" />
          <Segmented size="sm" label="Peta dasar" value={base} onChange={setBase} options={[{ value: 'peta', label: 'Peta' }, { value: 'satelit', label: 'Satelit' }]} />
        </div>
      </div>
      <aside aria-label="Panel skor" className="glass absolute bottom-4 left-4 top-4 z-10 hidden w-[400px] overflow-y-auto rounded-[24px] p-4 shadow-[var(--shadow-float)] lg:block">
        {panel}
      </aside>
      <div className="glass absolute bottom-4 right-4 z-10 hidden rounded-[16px] text-[12px] shadow-[var(--shadow-float)] lg:block">
        <button onClick={() => setLegenda(!legenda)} aria-expanded={legenda} className="flex min-h-10 w-full items-center justify-between gap-6 rounded-[16px] px-3 font-bold text-ink">
          Skor 0–100 <span aria-hidden className="text-[14px] leading-none">{legenda ? '−' : '+'}</span>
        </button>
        {legenda && <ul className="space-y-1 px-3 pb-3 text-ink-2">
          {[...BAND].reverse().map((b) => (
            <li key={b.key} className="flex items-center gap-2">
              <span className="h-3 w-5 rounded" style={{ background: b.color }} /> {b.label} ({b.min === 0 ? '<40' : b.min === 80 ? '≥80' : `${b.min}–${b.min + 19}`})
            </li>
          ))}
          <li className="flex items-center gap-2">
            <span className="h-3 w-5 rounded" style={{ background: '#cbd5c9' }} /> Data belum cukup
          </li>
        </ul>}
      </div>
      <div className="glass absolute inset-x-0 bottom-0 z-20 rounded-t-[24px] shadow-[var(--shadow-float)] lg:hidden">
        <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Tutup panel' : 'Buka panel'} className="flex w-full justify-center pb-1 pt-2.5">
          <span className="h-1.5 w-10 rounded-full bg-ink/25" />
        </button>
        <div className={`overflow-y-auto px-4 pb-4 ${open ? 'max-h-[62dvh]' : 'max-h-[110px]'}`}>{panel}</div>
      </div>
    </main>
  );
}

function Detail({ s, onClose }: { s: Scored; onClose: () => void }) {
  const t = s.result.total;
  const b = t == null ? null : bandOf(t);
  const weakList = PILLAR_KEYS.map((p) => [p, s.result.pillars[p].score] as const).filter((x): x is readonly [PillarKey, number] => x[1] != null && x[1] < 70).sort((a, b) => a[1] - b[1]).slice(0, 2);
  return (
    <section className="rounded-2xl bg-white ring-1 ring-black/5 shadow-[0_8px_22px_rgba(16,35,63,0.08)] p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-[17px] font-extrabold text-ink">{s.name}</h2>
          <p className="text-[12px] text-ink-3">
            {s.level === 'kecamatan' ? 'Kecamatan' : 'Kabupaten/kota'} · {s.result.covered} dari 5 pilar terisi
          </p>
        </div>
        <div className="text-center">
          <div className="relative grid h-[84px] w-[84px] place-items-center rounded-full" style={{ background: `conic-gradient(${b?.color ?? '#cbd5c9'} ${(t ?? 0) * 3.6}deg, #e6eef3 0)` }}>
            <div className="grid h-[66px] w-[66px] place-items-center rounded-full bg-white">
              <p className="num text-[26px] font-extrabold leading-none" style={{ color: b?.ink }}>{t == null ? 'n/a' : Math.round(t)}</p>
            </div>
          </div>
          <p className="mt-1 text-[11.5px] font-bold" style={{ color: b?.ink }}>{b?.label ?? 'Data belum cukup'}</p>
        </div>
      </div>
      {b && <p className="mt-2 rounded-xl bg-sunken px-3 py-2 text-[13px] text-ink-2">Tingkat <b style={{ color: b.ink }}>{b.label}</b>: {BAND_ARTI[b.key]}.</p>}
      <div className="mt-3 space-y-3">
        {PILLAR_KEYS.map((p) => {
          const r = s.result.pillars[p];
          return (
            <div key={p}>
              <div className="flex items-center justify-between text-[13px]">
                <b className="text-ink" title={PILAR_AWAM[p].arti}>{PILAR_AWAM[p].nama}</b>
                <span className="num text-ink-2">
                  {r.score == null ? 'Data belum cukup' : Math.round(r.score)} <span className="text-ink-3">· {r.available} dari {r.total} indikator</span>
                </span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-sunken">
                <div className="bar-grow h-full rounded-full" style={{ width: `${r.score ?? 0}%`, background: bandColor(r.score) }} />
              </div>
              <details className="mt-1"><summary className="cursor-pointer text-[12px] font-semibold text-daun-700">Rincian indikator</summary><ul className="mt-1.5 space-y-1">
                {INDICATORS.filter((d) => d.pillar === p).map((d) => {
                  const v = s.values[d.key];
                  return (
                    <li key={d.key} className="rounded-lg bg-sunken px-2.5 py-1.5 text-[12px] leading-snug">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-ink-2">{d.label}</span>
                        <span className="num shrink-0 font-bold text-ink">{v == null ? 'kosong' : `${v} ${d.unit.startsWith('%') ? '%' : ''}`}</span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-ink-3">
                        <span className={`rounded-full px-1.5 py-0.5 font-bold uppercase ${STATUS_STYLE[d.status]}`}>{d.status}</span>
                        <span>{d.source}, {d.year}</span>
                        <span>· bobot {Math.round(d.weight * 100)}%</span>
                      </div>
                    </li>
                  );
                })}
              </ul></details>
            </div>
          );
        })}
      </div>
      {weakList.length > 0 && (
        <div className="mt-4 rounded-2xl bg-sky-100 p-3.5">
          <p className="text-[13.5px] font-extrabold text-ink">Langkah berikutnya</p>
          <p className="text-[12px] text-ink-2">Dimulai dari aspek yang paling lemah. Ini saran bantu dari aplikasi, bukan keputusan resmi.</p>
          <ol className="mt-2.5 space-y-2">
            {weakList.flatMap(([p, sc]) =>
              LANGKAH[p].slice(0, weakList.length > 1 ? 2 : 3).map((l) => (
                <li key={p + l.t} className="flex items-start gap-2.5 rounded-xl bg-white p-2.5 text-[12.5px] leading-snug shadow-[0_2px_8px_rgba(16,35,63,0.06)]">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10.5px] font-extrabold text-white" style={{ background: bandColor(sc) }}>{Math.round(sc)}</span>
                  <span className="min-w-0">
                    <b className="text-ink">{l.t}</b>
                    <span className="block text-ink-3">{PILAR_AWAM[p].nama} · oleh {l.who}</span>
                  </span>
                </li>
              )),
            )}
          </ol>
        </div>
      )}
      <a href={gmapsUrl(s.name, s.level)} target="_blank" rel="noreferrer" className="mt-3 flex h-10 items-center justify-center rounded-full bg-white text-[13px] font-bold text-sky-600 ring-1 ring-sky-600/30 hover:bg-sky-100">
        Buka di Google Maps
      </a>
      <div className="mt-2 flex items-center justify-between">
        <span />
        <button onClick={onClose} className="text-[12.5px] font-bold text-daun-700 hover:underline">
          Tutup
        </button>
      </div>
    </section>
  );
}
