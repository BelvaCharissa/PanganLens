import type { Metadata } from 'next';
import { Suspense } from 'react';
import UsahaHome from './UsahaHome';

export const metadata: Metadata = { title: 'Beranda' };
export default function Page() {
  return (
    <Suspense>
      <UsahaHome />
    </Suspense>
  );
}
