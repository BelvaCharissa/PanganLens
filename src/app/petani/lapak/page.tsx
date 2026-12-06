import type { Metadata } from 'next';
import LapakSaya from './LapakSaya';

export const metadata: Metadata = { title: 'Lapak' };
export default function Page() {
  return <LapakSaya />;
}
