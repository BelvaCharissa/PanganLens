'use client';

import { useMemo, useState } from 'react';
import { Prakiraan } from '@/components/cuaca/Prakiraan';
import { CuacaNote, JendelaList } from '@/components/cuaca/parts';
import { PageHead } from '@/components/Filters';
import { Card, CardHead, Skeleton } from '@/components/ui/primitives';
import { kondisi, peringatan } from '@/lib/cuaca';
import { useCuaca } from '@/lib/hooks-extra';
import { jendelaTanam } from '@/lib/season';
import { KECAMATAN } from '@/lib/wilayah';
import { IconRain } from '@/components/ui/icons';
import { PeringatanBmkg } from '@/components/role/ProgramPanel';
import { KalenderIsi } from '@/components/petani/Kalender';

export default function CuacaView() {
  const cuaca = useCuaca();
  const [kec, setKec] = useState('Sliyeg');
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
        eyebrow="Cuaca & jendela tanam"
        title={days && k ? `${kec} hari ini: ${k.label.toLowerCase()}` : 'Memuat cuaca…'}
        sub=""
        right={
          <label className="flex flex-col gap-1">
            <span className="text-[11.5px] font-semibold uppercase tracking-wider text-ink-3">Kecamatan</span>
            <select value={kec} onChange={(e) => setKec(e.target.value)} className="h-11 rounded-xl border border-line-strong bg-card px-3.5 text-[14.5px] font-semibold text-ink hover:border-daun-600 focus:border-daun-600">
              {KECAMATAN.map((c) => (
                <option key={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
        }
      />

      {!cuaca || !days ? (
        <Skeleton className="mt-6 h-[320px]" />
      ) : (
        <div className="mt-6 grid gap-4 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <PeringatanBmkg />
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
          </div>
          <div className="lg:col-span-4">
            <Card>
              <CardHead title="Jendela tanam" sub={`Berdasarkan bulan ini dan hujan 7 hari (±${Math.round(rain7)} mm)`} />
              <JendelaList items={jendela} />
            </Card>
          </div>
          <div className="lg:col-span-12">
            <Card>
              <CardHead title="Kalender tanam dan panen" sub="Pilih bulan untuk melihat apa yang ditanam atau dipanen" />
              <KalenderIsi />
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
