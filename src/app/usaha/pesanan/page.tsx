import type { Metadata } from 'next';
import PesananView from './PesananView';

export const metadata: Metadata = { title: 'Pesanan saya' };
export default function Page() {
  return <PesananView />;
}
