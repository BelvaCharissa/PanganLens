'use client';

import { useEffect, useState } from 'react';
import type { CuacaResponse } from './cuaca';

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
