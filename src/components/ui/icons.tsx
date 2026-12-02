import type { SVGProps } from 'react';

/* Ikon garis 24px buatan sendiri (stroke 1.8, ujung bulat), konsisten di seluruh aplikasi. */
type P = SVGProps<SVGSVGElement> & { size?: number };
const base = (size = 20, rest: SVGProps<SVGSVGElement>) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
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
