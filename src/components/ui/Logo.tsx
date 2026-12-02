import Image from 'next/image';

/* Logo PanganLens (dari berkas logo resmi di public/brand). */
export function LogoMark({ size = 32 }: { size?: number; dark?: boolean }) {
  return <Image src="/brand/mark.png" alt="" width={size} height={size} priority className="shrink-0" />;
}

export function Logo({ dark = false, size = 32 }: { dark?: boolean; size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className={dark ? 'grid place-items-center rounded-full bg-white p-0.5' : ''}>
        <LogoMark size={dark ? size - 4 : size} />
      </span>
      <span className={`text-[19px] font-extrabold tracking-tight ${dark ? 'text-white' : 'text-daun-900'}`}>
        Pangan<span className={dark ? 'text-limau' : 'text-daun-600'}>Lens</span>
      </span>
    </span>
  );
}
