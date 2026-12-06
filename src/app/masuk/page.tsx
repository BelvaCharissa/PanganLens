import type { Metadata } from 'next';
import { Suspense } from 'react';
import LoginView from './LoginView';

export const metadata: Metadata = { title: 'Masuk' };

export default function MasukPage() {
  return (
    <Suspense fallback={<div className="min-h-[70dvh]" />}>
      <LoginView />
    </Suspense>
  );
}
