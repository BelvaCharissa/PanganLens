import type { Metadata } from 'next';
import RegisterView from './RegisterView';

export const metadata: Metadata = { title: 'Daftar' };

export default function DaftarPage() {
  return <RegisterView />;
}
