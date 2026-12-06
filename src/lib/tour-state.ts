'use client';

import { useSyncExternalStore } from 'react';

/**
 * Urutan layar saat masuk: panduan Cara kerja dulu, notifikasi (dengan bunyi) sesudahnya.
 * Notifikasi menunggu sampai panduan sudah dinilai (siap) dan tidak sedang tampil (aktif).
 */
let aktif = false;
let siap = false;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export const tourState = {
  set(v: boolean) {
    if (aktif === v) return;
    aktif = v;
    emit();
  },
  /** Panduan sudah memutuskan tampil atau tidak. */
  siapkan() {
    if (siap) return;
    siap = true;
    emit();
  },
};

/** true selama notifikasi harus menunggu. */
export function useTourAktif() {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => aktif || !siap,
    () => true,
  );
}
