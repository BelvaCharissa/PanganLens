import type { Metadata } from 'next';
import { Suspense } from 'react';
import UsahaHome from './UsahaHome';

export const metadata: Metadata = { title: 'Beranda Pelaku Usaha' };
export default function Page() {
  return (
    <Suspense>
      <UsahaHome />
    </Suspense>
  );
}
