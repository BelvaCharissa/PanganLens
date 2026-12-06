'use client';

import { useSyncExternalStore } from 'react';

export type Tone = 'netral' | 'cerah' | 'berawan' | 'hujan' | 'lebat';
let tone: Tone = 'netral';
const subs = new Set<() => void>();

/** Warna latar dashboard ikut cuaca hari yang dipilih (sangat tipis). */
export function setTone(t: Tone) {
  if (t === tone) return;
  tone = t;
  subs.forEach((s) => s());
}
export function useTone(): Tone {
  return useSyncExternalStore(
    (cb) => (subs.add(cb), () => subs.delete(cb)),
    () => tone,
    () => 'netral' as Tone,
  );
}
