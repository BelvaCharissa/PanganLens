'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNow } from '@/components/lapak/bits';
import { ArtIcon } from '@/components/ui/ArtIcon';
import { CommodityArt } from '@/components/ui/CommodityArt';
import { DecisionCard } from '@/components/role/DecisionCard';
import { ProgramPanel } from '@/components/role/ProgramPanel';
import { RoleHome } from '@/components/role/RoleHome';
import { Card, CardHead, Skeleton, Tag, buttonClass } from '@/components/ui/primitives';
import { isActive } from '@/lib/lapak';
import { bandOf } from '@/lib/score';
import { kecamatanAreas, scoreAll, weakest } from '@/lib/score-data';
import { db, useDb } from '@/lib/store';
import { LAPAK_COMMODITIES } from '@/lib/wilayah';

/** Angka yang berkedip sebentar tiap berubah, supaya dampak aksi Petani terlihat tanpa memuat ulang. */
function Live({ value, className = '' }: { value: string; className?: string }) {
  const prev = useRef(value);
  const [flash, setFlash] = useState(0);
  useEffect(() => {
    if (prev.current !== value) {
      prev.current = value;
      setFlash((n) => n + 1);
    }
  }, [value]);
  return (
    <span key={flash} className={`num inline-block rounded-lg px-1 ${flash ? 'flash-pop' : ''} ${className}`}>
      {value}
    </span>
  );
}

export default function PemerintahHome() {
  const d = useDb();
  const now = useNow();
  const active = useMemo(() => (d ? d.lapak.filter((l) => isActive(l, now)) : null), [d, now]);
  const prio = useMemo(
    () =>
      scoreAll(kecamatanAreas())
        .filter((s) => s.result.total != null)
        .sort((a, b) => (a.result.total as number) - (b.result.total as number))
        .slice(0, 5),
    [],
  );
  const volTotal = active?.reduce((s, l) => s + l.jumlah, 0) ?? 0;
  const owners = active ? new Set(active.map((l) => l.ownerId)).size : 0;

  return (
    <RoleHome
      role="pemerintah"
      aksi={[{ href: '/skor', title: 'Buka skor ketahanan', desc: '', icon: 'skor', primary: true }]}
    >
      <DecisionCard role="pemerintah" initial="cabai-rawit-merah" />
      <ProgramPanel />
      <section aria-label="Dampak lapak panen">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[19px] font-extrabold text-ink">Lapak panen aktif <span className="text-[13px] font-semibold text-ink-3">· berubah saat Petani mengunggah</span></h2>
          <button onClick={() => confirm('Kembalikan data lapak demo ke kondisi awal?') && db.resetDemo()} className={buttonClass('secondary', 'sm')}>
            Reset data demo
          </button>
        </div>
        {!active ? (
          <Skeleton className="h-40" />
        ) : (
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="grid grid-cols-3 gap-3 lg:col-span-5">
              {[
                ['Lapak aktif', active.length.toLocaleString('id-ID'), 'bg-sky-100', 'lapak'],
                ['Volume (ton)', (volTotal / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 }), 'bg-daun-50', 'harga'],
                ['Petani', owners.toLocaleString('id-ID'), 'bg-[#fdf0c8]', 'petani'],
              ].map(([l, v, bg, ic]) => (
                <div key={l} className={`rounded-[24px] p-4 ${bg}`}>
                  <ArtIcon name={ic as 'lapak' | 'harga' | 'petani'} size={40} />
                  <p className="mt-3 text-[12px] font-semibold text-ink-2">{l}</p>
                  <p className="text-[28px] font-extrabold leading-none text-ink">
                    <Live value={v} />
                  </p>
                </div>
              ))}
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
              {LAPAK_COMMODITIES.map((c) => {
                const ls = active.filter((l) => l.komoditas === c.slug);
                const kg = ls.reduce((s, l) => s + l.jumlah, 0);
                return (
                  <li key={c.slug} className="lift flex items-center gap-3 rounded-[22px] bg-white p-2.5 pr-4 shadow-[0_8px_20px_rgba(16,35,63,0.08)] ring-1 ring-black/5">
                    <span className="block h-14 w-14 shrink-0 overflow-hidden rounded-2xl"><CommodityArt slug={c.slug} /></span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[14.5px] font-extrabold text-ink">{c.short}</p>
                      <p className="text-[12.5px] text-ink-3">{ls.length} lapak</p>
                    </div>
                    <Live value={`${(kg / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} ton`} className="text-[16px] font-extrabold text-ink" />
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>
      <Card>
        <CardHead title="Wilayah prioritas intervensi" sub="5 kecamatan dengan skor terendah" right={<Link href="/skor" className={buttonClass('secondary', 'sm')}>Buka heatmap</Link>} />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {prio.map((s) => {
            const b = bandOf(s.result.total as number);
            const w = weakest(s);
            return (
              <li key={s.id}>
                <Link href={`/skor?k=${encodeURIComponent(s.name)}`} className="block h-full rounded-2xl border border-line p-3.5 hover:border-daun-600">
                  <div className="flex items-center justify-between">
                    <b className="text-[15px] text-ink">{s.name}</b>
                    <span className="num rounded-full px-2 py-0.5 text-[12px] font-extrabold" style={{ background: b.soft, color: b.ink }}>
                      {Math.round(s.result.total as number)}
                    </span>
                  </div>
                  <p className="mt-1 text-[12px] text-ink-3">{b.label}</p>
                  {w && (
                    <div className="mt-2">
                      <Tag tone="chili">Terlemah: {w.pillar}</Tag>
                    </div>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </Card>
    </RoleHome>
  );
}
