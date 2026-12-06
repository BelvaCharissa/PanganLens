import type { Metadata } from 'next';
import { Suspense } from 'react';
import SkorView from './SkorView';

export const metadata: Metadata = { title: 'Skor ketahanan pangan', description: 'Skor 5 pilar (cukup, aman, bergizi, merata, terjangkau) per kabupaten/kota Jawa Barat dan kecamatan Indramayu, dengan sumber dan status tiap indikator.' };
export default function Page() {
  return (
    <Suspense fallback={<div className="h-dvh" />}>
      <SkorView />
    </Suspense>
  );
}
