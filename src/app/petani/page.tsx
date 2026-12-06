import type { Metadata } from 'next';
import { Suspense } from 'react';
import PetaniHome from './PetaniHome';

export const metadata: Metadata = { title: 'Beranda Petani' };
export default function Page() {
  return (
    <Suspense>
      <PetaniHome />
    </Suspense>
  );
}
