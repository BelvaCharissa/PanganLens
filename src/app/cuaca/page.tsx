import type { Metadata } from 'next';
import CuacaView from './CuacaView';

export const metadata: Metadata = { title: 'Cuaca & jendela tanam', description: 'Prakiraan cuaca 7 hari per kecamatan di Indramayu dalam bahasa awam, dengan jendela tanam berbasis musim dan curah hujan.' };

export default function CuacaPage() {
  return <CuacaView />;
}
