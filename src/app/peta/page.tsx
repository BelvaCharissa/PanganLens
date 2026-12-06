import type { Metadata } from 'next';
import { Suspense } from 'react';
import FoodMap from '@/components/map/FoodMap';

export const metadata: Metadata = { title: 'Peta pangan Indramayu', description: 'Lapak panen dan pelaku pangan (pasar, UMKM, koperasi, toko tani, bank pangan) di Kabupaten Indramayu.' };
export default function Page() {
  return (
    <Suspense fallback={<div className="h-dvh" />}>
      <FoodMap />
    </Suspense>
  );
}
