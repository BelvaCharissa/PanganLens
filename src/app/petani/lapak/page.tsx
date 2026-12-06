import type { Metadata } from 'next';
import LapakSaya from './LapakSaya';

export const metadata: Metadata = { title: 'Lapak saya' };
export default function Page() {
  return <LapakSaya />;
}
