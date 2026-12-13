'use client';

import { useMemo } from 'react';
import { PeringatanBmkg } from '@/components/cuaca/PeringatanBmkg';
import { Prakiraan } from '@/components/cuaca/Prakiraan';
import { CuacaNote, JendelaList } from '@/components/cuaca/parts';
import { PageHead } from '@/components/Filters';
import { Card, CardHead, Skeleton } from '@/components/ui/primitives';
import { kondisi, peringatan } from '@/lib/cuaca';
import { useCuaca } from '@/lib/hooks-extra';
import { jendelaTanam } from '@/lib/season';
import { IconRain } from '@/components/ui/icons';
import { KalenderPopup } from '@/components/petani/KalenderPopup';
import { KpiShortcuts } from '@/components/role/KpiShortcuts';
import { useLokasiKec } from '@/lib/lokasi';
import { KalenderIsi } from '@/components/petani/Kalender';

export default function CuacaView() {
  const cuaca = useCuaca();
  const lok = useLokasiKec('Sliyeg');
  const kec = lok.kec;
  const days = cuaca?.kec[kec];
  const rain7 = days?.reduce((s, d) => s + d.rain, 0) ?? 0;
  const month = new Date().toLocaleString('en-US', { month: 'numeric', timeZone: 'Asia/Jakarta' });
  const jendela = useMemo(() => jendelaTanam(Number(month), rain7), [month, rain7]);
  const warn = days ? peringatan(days) : [];
  const today = days?.[0];
  const k = today ? kondisi(today.code, today.rain) : null;

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-8 lg:px-8">
      <PageHead
        back="/petani"
        eyebrow="Cuaca & jendela tanam"
        title={days && k ? `${kec} hari ini: ${k.label.toLowerCase()}` : 'Memuat cuaca…'}
        sub={lok.label}
        right={<button onClick={lok.perbarui} className="inline-flex h-11 items-center rounded-full border border-line-strong bg-white px-4 text-[14px] font-bold text-ink hover:bg-sunken">Perbarui lokasi</button>}
      />

      {!cuaca || !days ? (
        <Skeleton className="mt-6 h-[320px]" />
      ) : (
        <div className="mt-5 space-y-4">
          <KpiShortcuts
            tour="kpi"
            items={[
              { href: '#prakiraan', label: 'Suhu hari ini', value: `${Math.round(days[0].tmin)}–${Math.round(days[0].tmax)}°C`, hint: k ? k.label : '', icon: 'cuaca', bg: 'bg-sky-100' },
              { href: '#prakiraan', label: 'Hujan 7 hari', value: `±${Math.round(rain7)} mm`, hint: `Hari ini ${days[0].rain >= 0.5 ? days[0].rain.toFixed(1).replace('.', ',') : '0'} mm`, icon: 'harga', bg: 'bg-daun-50' },
              { href: '#jendela', label: 'Jendela tanam', value: jendela.find((j) => j.status === 'sekarang')?.name ?? jendela[0]?.name ?? '-', hint: jendela.find((j) => j.status === 'sekarang')?.title ?? jendela[0]?.title ?? '', icon: 'petani', bg: 'bg-[#fdf0c8]' },
              { href: '#kalender', label: 'Kalender bulan ini', value: new Date().toLocaleString('id-ID', { month: 'long', timeZone: 'Asia/Jakarta' }), hint: 'Tanam dan panen 12 bulan', icon: 'lapak', bg: 'bg-white' },
            ]}
          />
        <div className="grid gap-4 lg:grid-cols-12">
          <div id="prakiraan" className="scroll-mt-20 space-y-4 lg:col-span-8">
            {warn.length > 0 && (
              <div role="alert" className="rounded-[20px] border border-mid/40 bg-mid-soft p-4">
                <p className="flex items-center gap-2 text-[14px] font-extrabold text-mid-ink">
                  <IconRain size={18} /> Peringatan cuaca
                </p>
                <ul className="mt-1.5 space-y-1 text-[13.5px] text-mid-ink">
                  {warn.map((w) => (
                    <li key={w}>• {w}</li>
                  ))}
                </ul>
              </div>
            )}
            <Card>
              <CardHead title="Tujuh hari ke depan" sub={`${kec}, Kabupaten Indramayu`} />
              <Prakiraan days={days} kec={kec} />
              <div className="mt-4">
                <CuacaNote stale={cuaca.stale} fetchedAt={cuaca.fetchedAt} />
              </div>
            </Card>
            <PeringatanBmkg kec={kec} />
          </div>
          <div id="jendela" className="scroll-mt-20 lg:col-span-4">
            <Card>
              <CardHead title="Jendela tanam" sub={`Berdasarkan bulan ini dan hujan 7 hari (±${Math.round(rain7)} mm)`} />
              <JendelaList items={jendela} />
            </Card>
          </div>
          <div id="kalender" className="scroll-mt-20 lg:col-span-12">
            <Card>
              <CardHead title="Kalender tanam dan panen" sub="Pilih bulan untuk melihat apa yang ditanam atau dipanen" />
              <KalenderIsi />
            </Card>
          </div>
        </div>
        </div>
      )}
      <KalenderPopup />
    </div>
  );
}
