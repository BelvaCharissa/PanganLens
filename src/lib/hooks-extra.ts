'use client';

import { useEffect, useState } from 'react';
import type { CuacaResponse } from './cuaca';
import type { Peringatan } from '@/app/api/peringatan/route';

let cuacaPromise: Promise<CuacaResponse | null> | null = null;

/** Prakiraan cuaca per kecamatan dari /api/cuaca (satu permintaan untuk semua kecamatan, dipakai bersama). */
export function useCuaca() {
  const [data, setData] = useState<CuacaResponse | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    cuacaPromise ??= fetch('/api/cuaca')
      .then((r) => (r.ok ? (r.json() as Promise<CuacaResponse>) : null))
      .catch(() => null);
    cuacaPromise.then((d) => alive && setData(d));
    return () => {
      alive = false;
    };
  }, []);
  return data;
}

export interface PeringatanResponse {
  ok: boolean;
  fetchedAt: string;
  total: number;
  items: Peringatan[];
}
/** Peringatan dini cuaca resmi BMKG untuk Jawa Barat, dari /api/peringatan. undefined = masih memuat. */
export function usePeringatanBmkg() {
  const [data, setData] = useState<PeringatanResponse | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    fetch('/api/peringatan')
      .then((r) => (r.ok ? (r.json() as Promise<PeringatanResponse>) : null))
      .catch(() => null)
      .then((d) => alive && setData(d));
    return () => {
      alive = false;
    };
  }, []);
  return data;
}
