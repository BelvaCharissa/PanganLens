import type { Metadata } from 'next';
import { Suspense } from 'react';
import BantuanView from './BantuanView';

export const metadata: Metadata = { title: 'Bantuan Wilayah', description: 'Skor ketahanan pangan tiap kecamatan Indramayu, bantuan yang cocok, dan pelacakan penyalurannya.' };
export default function Page() {
  return (
    <Suspense fallback={<div className="h-dvh" />}>
      <BantuanView />
    </Suspense>
  );
}
