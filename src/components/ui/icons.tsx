import type { SVGProps } from 'react';

/* Ikon garis 24px buatan sendiri (stroke 1.8, ujung bulat), konsisten di seluruh aplikasi. */
type P = SVGProps<SVGSVGElement> & { size?: number };
const base = (size = 20, rest: SVGProps<SVGSVGElement>) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  ...rest,
});

export const IconChart = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M4 19h16" />
    <path d="M6 15l4-5 3 3 5-7" />
  </svg>
);
export const IconMap = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M9 4L3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5 9 4z" />
    <path d="M9 4v13M15 6.5v13" />
  </svg>
);
export const IconSpark = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />
    <path d="M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7L19 16z" />
  </svg>
);
export const IconTruck = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" />
    <circle cx="7" cy="17.5" r="1.8" />
    <circle cx="17" cy="17.5" r="1.8" />
  </svg>
);
export const IconChat = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M5 5h14a2 2 0 012 2v8a2 2 0 01-2 2h-7l-5 4v-4H5a2 2 0 01-2-2V7a2 2 0 012-2z" />
    <path d="M8 10h8M8 13h5" />
  </svg>
);
export const IconBasket = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M3 9h18l-2 10H5L3 9z" />
    <path d="M8 9l4-5 4 5M9 13v3M15 13v3" />
  </svg>
);
export const IconBook = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2V5z" />
    <path d="M4 19a2 2 0 012-2h13" />
  </svg>
);
export const IconArrowRight = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
export const IconArrowLeft = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
);
export const IconUp = ({ size = 14, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M12 19V5M6 11l6-6 6 6" />
  </svg>
);
export const IconDown = ({ size = 14, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M12 5v14M6 13l6 6 6-6" />
  </svg>
);
export const IconInfo = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 8h.01" />
  </svg>
);
export const IconDownload = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
  </svg>
);
export const IconSend = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M4 12l16-8-6 16-2.5-6.5L4 12z" />
  </svg>
);
export const IconClose = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);
export const IconMenu = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);
export const IconLive = ({ size = 10 }: { size?: number }) => (
  <span className="relative inline-flex" style={{ width: size, height: size }} aria-hidden>
    <span className="absolute inset-0 rounded-full bg-low" style={{ animation: 'pulse-ring 1.6s ease-out infinite' }} />
    <span className="relative inline-flex h-full w-full rounded-full bg-low" />
  </span>
);
export const IconRain = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M7 15a4 4 0 01-.5-8A5.5 5.5 0 0117 7.5 3.75 3.75 0 0117 15H7z" />
    <path d="M8 18l-1 2M12 18l-1 2M16 18l-1 2" />
  </svg>
);
export const IconLeaf = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15" />
    <path d="M5 19c3-4 6-6 10-8" />
  </svg>
);

export const IconChevron = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M6 9l6 6 6-6" />
  </svg>
);
export const IconPin = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);
export const IconPlus = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
export const IconCheck = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);
export const IconLayers = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M12 4l9 5-9 5-9-5 9-5z" />
    <path d="M3 14l9 5 9-5" />
  </svg>
);
export const IconWhatsapp = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M4 20l1.3-4.2A8 8 0 1 1 8.3 18.8L4 20z" />
    <path d="M9.2 9.2c.3 2 2.3 4 4.4 4.6l1.1-1.2-1.7-.9-.7.6c-.8-.4-1.5-1.1-1.9-1.9l.6-.7-.8-1.7-1 1.2z" />
  </svg>
);
export const IconUser = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <circle cx="12" cy="8" r="3.5" />
    <path d="M5 20c.8-3.6 3.5-5.5 7-5.5s6.2 1.9 7 5.5" />
  </svg>
);
export const IconTrash = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" />
  </svg>
);
export const IconCamera = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M4 8h3l1.5-2h7L17 8h3v11H4z" />
    <circle cx="12" cy="13" r="3.5" />
  </svg>
);
export const IconWheat = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M12 21V9M12 9c-2.5 0-4-1.6-4-4 2.5 0 4 1.6 4 4zM12 9c2.5 0 4-1.6 4-4-2.5 0-4 1.6-4 4zM12 14c-2.5 0-4-1.6-4-4M12 14c2.5 0 4-1.6 4-4" />
  </svg>
);
export const IconShield = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M12 3l7 3v5.5c0 4.4-3 7.9-7 9.5-4-1.6-7-5.1-7-9.5V6l7-3z" />
    <path d="M9 12l2.2 2.2L15.5 10" />
  </svg>
);
export const IconPlay = ({ size, ...r }: P) => (
  <svg {...base(size, r)}>
    <path d="M8 5l11 7-11 7V5z" />
  </svg>
);

/**
 * Lencana ikon bulat bergaya referensi Farmvest: lingkaran putih lembut dengan ikon dua nada
 * (hijau daun dan emas) di dalamnya. Dipakai di semua kartu, menu, dan langkah.
 */
const BADGE = {
  daun: 'text-daun-700 bg-white',
  padi: 'text-[#c98a0c] bg-white',
  sky: 'text-sky-600 bg-white',
  coral: 'text-coral bg-white',
  onDark: 'text-white bg-white/15',
} as const;
export function IconBadge({ children, tone = 'daun', size = 44, className = '' }: { children: React.ReactNode; tone?: keyof typeof BADGE; size?: number; className?: string }) {
  return (
    <span
      className={`inline-grid shrink-0 place-items-center rounded-full ring-1 ring-black/5 ${tone === 'onDark' ? '' : 'shadow-[0_6px_16px_rgba(16,35,63,0.14),inset_0_-3px_0_rgba(0,0,0,0.04)]'} ${BADGE[tone]} ${className}`}
      style={{ width: size, height: size }}
    >
      {children}
    </span>
  );
}
