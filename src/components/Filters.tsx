'use client';

import { summary, sortedProvinces } from '@/lib/data';
import { dLong } from '@/lib/format';
import type { LivePrice } from '@/lib/types';
import { Select } from './ui/primitives';
import { IconLive } from './ui/icons';
import { BackButton } from './ui/BackButton';

const PROVS = sortedProvinces();

export function Filters({
  c,
  p,
  onChange,
  showProvince = true,
  available,
  extra,
}: {
  c: string;
  p?: number;
  onChange: (patch: { c?: string; p?: number }) => void;
  showProvince?: boolean;
  available?: Set<string>;
  extra?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <Select label="Komoditas" value={c} onChange={(e) => onChange({ c: e.target.value })} className="w-full sm:w-60">
        {summary.commodities.map((x) => (
          <option key={x.slug} value={x.slug}>
            {x.name}
          </option>
        ))}
      </Select>
      {showProvince && p != null && (
        <Select label="Provinsi" value={p} onChange={(e) => onChange({ p: Number(e.target.value) })} className="w-full sm:w-60">
          {PROVS.map((x) => (
            <option key={x.id} value={x.id} disabled={available ? !available.has(String(x.id)) : false}>
              {x.name}
              {available && !available.has(String(x.id)) ? ' (data kurang)' : ''}
            </option>
          ))}
        </Select>
      )}
      {extra}
    </div>
  );
}

export function DataStamp({ live }: { live?: LivePrice | null }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-ink-3">
      <span>
        Model & tren: data s.d. <b className="text-ink-2">{dLong(summary.dataEnd)}</b>
      </span>
      {live === undefined ? null : live?.ok ? (
        <span className="inline-flex items-center gap-1.5">
          <IconLive /> Harga live Bapanas: <b className="text-ink-2">{dLong(live.date)}</b>
        </span>
      ) : live === null ? (
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 animate-pulse rounded-full bg-ink-3/40" /> Mengambil harga live…
        </span>
      ) : (
        <span>Harga live sedang tidak tersedia, memakai snapshot.</span>
      )}
    </div>
  );
}

export function PageHead({ eyebrow, title, sub, right, back }: { eyebrow: string; title: React.ReactNode; sub?: React.ReactNode; right?: React.ReactNode; back?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-3xl">
        {back && <BackButton fallback={back} className="mb-3" />}
        <p className="text-[14px] font-bold text-sky-600">{eyebrow}</p>
        <h1 className="mt-1.5 text-[30px] font-extrabold leading-tight text-ink sm:text-[34px]">{title}</h1>
        {sub && <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{sub}</p>}
      </div>
      {right}
    </div>
  );
}
