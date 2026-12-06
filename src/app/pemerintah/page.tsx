import type { Metadata } from 'next';
import { Suspense } from 'react';
import PemerintahHome from './PemerintahHome';

export const metadata: Metadata = { title: 'Beranda Pemerintah' };
export default function Page() {
  return (
    <Suspense>
      <PemerintahHome />
    </Suspense>
  );
}
