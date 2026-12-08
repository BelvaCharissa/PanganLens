import type { Metadata } from 'next';
import PesananMasukView from './PesananMasukView';

export const metadata: Metadata = { title: 'Pesanan Masuk' };
export default function Page() {
  return <PesananMasukView />;
}
