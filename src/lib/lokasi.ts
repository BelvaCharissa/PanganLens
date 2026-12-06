'use client';

import { useCallback, useEffect, useState } from 'react';
import { KECAMATAN, distKm } from './wilayah';

export type LokasiStatus = 'mencari' | 'ok' | 'diluar' | 'ditolak' | 'tidak-didukung';
const BATAS_KM = 35;

/** Kecamatan terdekat dari posisi perangkat. Koordinat hanya dipakai di peramban, tidak dikirim ke server. */
export function useLokasiKec(fallback = 'Sliyeg') {
  const [s, setS] = useState<{ kec: string; status: LokasiStatus; km?: number }>({ kec: fallback, status: 'mencari' });

  const minta = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      queueMicrotask(() => setS({ kec: fallback, status: 'tidak-didukung' }));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const here: [number, number] = [p.coords.longitude, p.coords.latitude];
        const near = KECAMATAN.map((k) => ({ k, km: distKm(here, [k.lon, k.lat]) })).sort((a, b) => a.km - b.km)[0];
        setS(near.km <= BATAS_KM ? { kec: near.k.name, status: 'ok', km: near.km } : { kec: fallback, status: 'diluar', km: near.km });
      },
      (e) => setS({ kec: fallback, status: e.code === 1 ? 'ditolak' : 'tidak-didukung' }),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300_000 },
    );
  }, [fallback]);

  useEffect(() => {
    minta();
  }, [minta]);

  const perbarui = useCallback(() => {
    setS((v) => ({ ...v, status: 'mencari' }));
    minta();
  }, [minta]);

  const label =
    s.status === 'mencari' ? 'Mencari lokasimu…'
    : s.status === 'ok' ? `Lokasimu sekarang: ${s.kec}`
    : s.status === 'diluar' ? `Kamu di luar Indramayu, menampilkan ${s.kec}`
    : s.status === 'ditolak' ? `Izin lokasi ditolak, menampilkan ${s.kec}`
    : `Lokasi tidak tersedia, menampilkan ${s.kec}`;
  return { kec: s.kec, status: s.status, label, perbarui };
}
