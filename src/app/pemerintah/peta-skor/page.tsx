import type { Metadata } from 'next';
import { Suspense } from 'react';
import FoodMap from '@/components/map/FoodMap';

export const metadata: Metadata = { title: 'Peta & skor ketahanan', description: 'Skor ketahanan pangan tiap kecamatan Indramayu di peta, beserta langkah berikutnya.' };
export default function Page() {
  return (
    <Suspense fallback={<div className="h-dvh" />}>
      <FoodMap skorOnly />
    </Suspense>
  );
}
