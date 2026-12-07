import type { Metadata } from 'next';
import LapakSaya from './LapakSaya';

export const metadata: Metadata = { title: 'Hasil Panen' };
export default function Page() {
  return <LapakSaya />;
}
