import type { Metadata } from 'next';
import LapakForm from './LapakForm';

export const metadata: Metadata = { title: 'Unggah lapak' };
export default function Page() {
  return <LapakForm />;
}
