import type { Metadata } from 'next';
import PesananView from './PesananView';

export const metadata: Metadata = { title: 'Pesanan' };
export default function Page() {
  return <PesananView />;
}
