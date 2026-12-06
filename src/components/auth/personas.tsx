import type { ReactNode } from 'react';
import { IconBasket, IconMap, IconWheat } from '@/components/ui/icons';
import type { Role } from '@/lib/session';

export const PERSONA: Record<Role, { title: string; who: string; asks: string[]; icon: ReactNode; tint: string }> = {
  petani: {
    title: 'Petani',
    who: 'Pak Darsono, petani bawang dan padi di Sliyeg',
    asks: ['Kapan tanam dan kapan jual?', 'Jual ke mana, untung atau tidak?'],
    icon: <IconWheat size={26} />,
    tint: 'bg-padi-soft text-padi-deep',
  },
  usaha: {
    title: 'Pelaku Usaha',
    who: 'Bu Rina, warung makan dan katering di Indramayu',
    asks: ['Cari pasokan di mana?', 'Harga akan naik atau turun?'],
    icon: <IconBasket size={26} />,
    tint: 'bg-daun-50 text-daun-700',
  },
  pemerintah: {
    title: 'Pemerintah',
    who: 'Dinas Pangan Kabupaten Indramayu',
    asks: ['Wilayah mana yang timpang?', 'Intervensi apa yang tepat?'],
    icon: <IconMap size={26} />,
    tint: 'bg-low-soft text-low-ink',
  },
};
