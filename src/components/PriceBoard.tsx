'use client';

import { useEffect, useState } from 'react';
import type { Board } from '@/lib/live-types';
import { fetchBoard } from '@/lib/bapanas-client';
import { sortedProvinces } from '@/lib/data';
import { dLong, pct, rp } from '@/lib/format';
import { IconDown, IconLive, IconUp } from './ui/icons';
import { Segmented, Skeleton } from './ui/primitives';

const PROVS = sortedProvinces();

/** Papan harga pokok hari ini vs kemarin, langsung dari Panel Harga Pangan Bapanas. */
export function PriceBoard({ initialProvince = null, compact = false }: { initialProvince?: number | null; compact?: boolean }) {
  const [pid, setPid] = useState<number | null>(initialProvince);
  const [level, setLevel] = useState<'konsumen' | 'produsen'>('konsumen');
  const key = `${level}|${pid ?? ''}`;
  const [state, setState] = useState<{ key: string; board: Board } | null>(null);
  const board = state?.key === key ? state.board : null;

  useEffect(() => {
    let alive = true;
    fetchBoard(pid, level)
      .then((live) => live ?? fetch(`/api/board?level=${level}${pid != null ? `&p=${pid}` : ''}`).then((r) => r.json() as Promise<Board>))
      .then((b) => alive && setState({ key, board: b }))
      .catch(() => alive && setState({ key, board: { ok: false, level, provinceId: pid, yesterdayDate: null, items: [], fetchedAt: '' } }));
    return () => {
      alive = false;
    };
  }, [pid, level, key]);

  const items = board?.items ?? [];
  const list = compact ? items.slice(0, 12) : items;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-ink-2">
          {board?.source === 'snapshot' ? <span className="h-2.5 w-2.5 rounded-full bg-mid" /> : <IconLive />}
          {board?.source === 'snapshot' ? 'Snapshot harian terakhir (Bapanas sedang lambat)' : 'Live dari Bapanas'}
          {board?.ok && board.yesterdayDate ? ` · dibanding ${dLong(board.yesterdayDate)}` : ''}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            size="sm"
            label="Tingkat harga"
            value={level}
            onChange={setLevel}
            options={[
              { value: 'konsumen', label: 'Konsumen' },
              { value: 'produsen', label: 'Produsen' },
            ]}
          />
          <select
            aria-label="Wilayah papan harga"
            value={pid ?? ''}
            onChange={(e) => setPid(e.target.value ? Number(e.target.value) : null)}
            className="h-9 rounded-full border border-line-strong bg-card px-3 text-[13px] font-semibold text-ink"
          >
            <option value="">Nasional</option>
            {PROVS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      {!board ? (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </div>
      ) : !board.ok ? (
        <p className="rounded-2xl bg-sunken p-4 text-[14px] text-ink-2">Server Bapanas sedang tidak merespons. Coba muat ulang beberapa saat lagi.</p>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((it, i) => {
            const up = it.gap > 0;
            const down = it.gap < 0;
            return (
              <li key={it.id} className="flex items-center gap-3 rounded-2xl border border-line bg-card px-3.5 py-3">
                <span className="num grid h-8 w-8 shrink-0 place-items-center rounded-full bg-daun-50 text-[12px] font-bold text-daun-700">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[14px] font-bold text-ink" title={it.name}>
                    {it.name}
                  </div>
                  <div className="num text-[12px] text-ink-3">kemarin {rp(it.yesterday)}</div>
                </div>
                <div className="text-right">
                  <div className="num text-[15px] font-extrabold text-ink">
                    {rp(it.today)}
                    <span className="text-[11px] font-semibold text-ink-3">/{it.unit.split('/')[1] ?? 'kg'}</span>
                  </div>
                  <div className={`num inline-flex items-center gap-0.5 text-[12px] font-bold ${up ? 'text-high-ink' : down ? 'text-low-ink' : 'text-ink-3'}`}>
                    {up && <IconUp size={12} />}
                    {down && <IconDown size={12} />}
                    {it.gap === 0 ? 'tetap' : pct(it.gapPct, 2)}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
