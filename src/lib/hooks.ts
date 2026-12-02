'use client';

import { useCallback, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { commodityBySlug, loadCommodity } from './data';
import { fetchLivePrice } from './bapanas-client';
import type { CommodityDetail, LivePrice } from './types';

const cache = new Map<string, CommodityDetail>();

/** Detail komoditas (chunk JSON lazy) dengan cache di memori. */
export function useCommodity(slug: string) {
  const [state, setState] = useState<{ slug: string; data: CommodityDetail } | null>(null);
  useEffect(() => {
    if (cache.has(slug)) return;
    let alive = true;
    loadCommodity(slug).then((d) => {
      cache.set(slug, d);
      if (alive) setState({ slug, data: d });
    });
    return () => {
      alive = false;
    };
  }, [slug]);
  return cache.get(slug) ?? (state?.slug === slug ? state.data : null);
}

const liveCache = new Map<string, Promise<LivePrice | null>>();
/** Harga terbaru langsung dari Bapanas (lewat /api/live, cache server 30 menit). */
export function useLive(slug: string): LivePrice | null {
  const [state, setState] = useState<{ slug: string; live: LivePrice | null } | null>(null);
  useEffect(() => {
    let alive = true;
    if (!liveCache.has(slug)) {
      // browser → Bapanas langsung (server Bapanas menolak IP luar negeri); cadangan: rute server
      const id = commodityBySlug.get(slug)?.id;
      liveCache.set(
        slug,
        (id ? fetchLivePrice(id) : Promise.resolve(null)).then(
          (v) =>
            v ??
            fetch(`/api/live/${slug}`)
              .then((r) => (r.ok ? (r.json() as Promise<LivePrice>) : null))
              .catch(() => null),
        ),
      );
    }
    liveCache.get(slug)!.then((v) => alive && setState({ slug, live: v ?? { date: '', national: null, status: null, provinces: {}, fetchedAt: '', ok: false } }));
    return () => {
      alive = false;
    };
  }, [slug]);
  return state?.slug === slug ? state.live : null;
}

/** Simpan pilihan (komoditas c, provinsi p) di URL agar bisa dibagikan dan terbawa antarhalaman. */
export function useUrlState(initial: { c: string; p: number }) {
  const router = useRouter();
  const path = usePathname();
  const [state, setState] = useState(initial);
  const update = useCallback(
    (patch: Partial<{ c: string; p: number }>) => {
      setState((s) => {
        const next = { ...s, ...patch };
        const q = new URLSearchParams({ c: next.c, p: String(next.p) });
        router.replace(`${path}?${q}`, { scroll: false });
        return next;
      });
    },
    [router, path],
  );
  return [state, update] as const;
}
