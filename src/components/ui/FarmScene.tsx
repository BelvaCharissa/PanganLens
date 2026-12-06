/**
 * Ilustrasi lanskap pertanian datar (langit, awan, bukit, ladang, lumbung, traktor, jagung) bergaya referensi Farmvest.
 * Semua bergerak lewat CSS: awan melintas, traktor berjalan di ladang, daun dan jagung bergoyang.
 */
function Cloud({ top, scale = 1, d = 90, delay = 0 }: { top: string; scale?: number; d?: number; delay?: number }) {
  return (
    <div className="cloud pointer-events-none absolute left-0" style={{ top, ['--d' as string]: `${d}s`, ['--delay' as string]: `${-delay}s` }} aria-hidden>
      <svg width={190 * scale} height={70 * scale} viewBox="0 0 190 70">
        <g fill="#fff">
          <ellipse cx="60" cy="48" rx="52" ry="20" />
          <ellipse cx="108" cy="40" rx="44" ry="26" />
          <ellipse cx="146" cy="50" rx="38" ry="18" />
          <ellipse cx="84" cy="30" rx="30" ry="22" />
        </g>
        <path d="M20 58h150" stroke="#cfe8f8" strokeWidth="4" strokeLinecap="round" opacity=".7" />
      </svg>
    </div>
  );
}

function Corn({ x, h = 150, delay = 0, flip = false }: { x: string; h?: number; delay?: number; flip?: boolean }) {
  return (
    <svg className="sway absolute bottom-0" style={{ left: x, ['--delay' as string]: `${delay}s`, transform: flip ? 'scaleX(-1)' : undefined }} width={h * 0.55} height={h} viewBox="0 0 80 150" aria-hidden>
      <path d="M40 150V20" stroke="#2c7a34" strokeWidth="5" strokeLinecap="round" />
      <path d="M40 120C14 112 6 92 4 70c24 6 36 22 36 50z" fill="#3f9b3c" />
      <path d="M40 96C66 88 74 68 76 48 52 54 40 70 40 96z" fill="#2f8a35" />
      <path d="M40 70C18 62 12 44 12 26c20 4 28 18 28 44z" fill="#58b04a" />
      <ellipse cx="46" cy="30" rx="11" ry="22" fill="#f5c63a" transform="rotate(8 46 30)" />
      <path d="M38 12c8 4 16 10 18 40-14-6-20-18-18-40z" fill="#7cc24b" opacity=".85" />
    </svg>
  );
}

export function FarmScene({ className = '', clouds = true }: { className?: string; clouds?: boolean }) {
  return (
    <div className={`relative w-full overflow-hidden ${className}`} aria-hidden>
      {clouds && (
        <>
          <Cloud top="6%" scale={1.2} d={110} delay={20} />
          <Cloud top="24%" scale={0.8} d={80} delay={55} />
          <Cloud top="2%" scale={0.7} d={140} delay={95} />
        </>
      )}
      <svg viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice" className="relative block h-full w-full">
        {/* pegunungan jauh */}
        <path d="M0 250 120 190 230 235 380 160 520 230 640 185 780 240 930 170 1080 235 1230 180 1440 250V420H0z" fill="#2a8ea3" />
        <path d="M0 270 160 215 300 262 470 205 620 268 800 214 960 270 1120 222 1300 268 1440 236V420H0z" fill="#1f7a8d" />
        {/* bukit */}
        <path d="M0 300C180 250 340 262 520 300S900 330 1100 286 1340 270 1440 292V420H0z" fill="#6db24a" />
        {/* ladang bergaris */}
        <g>
          <path d="M760 312C960 290 1180 296 1440 322V420H700z" fill="#a9c83a" />
          <path d="M800 330C980 312 1200 318 1440 342V420H760z" fill="#c4d447" />
          <path d="M840 350C1000 336 1220 342 1440 362V420H820z" fill="#8fbf3a" />
          <path d="M880 372C1030 362 1240 366 1440 384V420H870z" fill="#b6cf3f" />
        </g>
        <path d="M0 330C200 312 420 318 640 340S1000 360 1180 340 1360 336 1440 350V420H0z" fill="#8cc04a" />
        {/* jalan berkelok */}
        <path d="M560 420C600 392 640 372 700 360S760 340 700 330 560 322 600 306" fill="none" stroke="#efcfbd" strokeWidth="34" strokeLinecap="round" opacity=".95" />
        <path d="M0 392C160 372 320 380 480 400S640 420 700 420H0z" fill="#e7a97f" />
        {/* pepohonan */}
        <g>
          <rect x="1150" y="246" width="9" height="40" fill="#8a5a3a" />
          <circle cx="1154" cy="238" r="30" fill="#2f8a3f" />
          <circle cx="1140" cy="252" r="20" fill="#3fa046" />
          <rect x="420" y="268" width="7" height="30" fill="#8a5a3a" />
          <circle cx="423" cy="260" r="22" fill="#3a9a40" />
        </g>
        {/* lumbung merah */}
        <g transform="translate(150 232)">
          <path d="M0 60 22 14h118l22 46z" fill="#7d5b86" />
          <path d="M8 60H154V128H8z" fill="#b8403a" />
          <path d="M8 60H154" stroke="#fff" strokeWidth="5" />
          <rect x="52" y="76" width="58" height="52" rx="2" fill="#f4e7d8" stroke="#fff" strokeWidth="4" />
          <path d="M52 76 110 128M110 76 52 128" stroke="#b8403a" strokeWidth="4" />
          <rect x="68" y="30" width="26" height="18" rx="2" fill="#f4e7d8" />
          <path d="M-8 128H172" stroke="#5e8f3a" strokeWidth="10" strokeLinecap="round" />
        </g>
        {/* jerami */}
        <g>
          <ellipse cx="350" cy="372" rx="26" ry="16" fill="#e6b93a" />
          <ellipse cx="350" cy="364" rx="26" ry="8" fill="#f3d062" />
          <ellipse cx="392" cy="376" rx="20" ry="13" fill="#d9a92d" />
        </g>
      </svg>
      {/* traktor */}
      <div className="tractor pointer-events-none absolute" style={{ left: '30%', bottom: '10%', width: 110 }}>
        <svg viewBox="0 0 110 70" width="110">
          <rect x="52" y="14" width="28" height="22" rx="3" fill="#f2b31f" />
          <rect x="56" y="18" width="18" height="12" rx="2" fill="#b9e3f7" />
          <path d="M10 36H84L100 46V54H10z" fill="#f2b31f" />
          <rect x="14" y="28" width="30" height="12" rx="2" fill="#e09a12" />
          <circle cx="30" cy="54" r="15" fill="#2d3a2e" />
          <circle cx="30" cy="54" r="7" fill="#f2b31f" />
          <circle cx="88" cy="58" r="10" fill="#2d3a2e" />
          <circle cx="88" cy="58" r="4.5" fill="#f2b31f" />
        </svg>
      </div>
      {/* jagung dan daun di tepi */}
      <Corn x="1%" h={190} delay={0} />
      <Corn x="6%" h={140} delay={-1.2} />
      <Corn x="88%" h={170} delay={-0.6} flip />
      <Corn x="94%" h={200} delay={-1.8} flip />
    </div>
  );
}

/** Akar menjalar untuk bagian tanah. */
export function Roots({ className = '' }: { className?: string }) {
  return (
    <div className="bg-[#7a3f39]"><svg viewBox="0 0 1440 90" preserveAspectRatio="none" className={`block w-full ${className}`} aria-hidden>
      <path d="M0 0H1440V30C1380 40 1320 22 1250 34S1100 20 1010 32 860 22 760 34 600 22 500 34 330 22 240 34 90 24 0 34z" fill="#8fc13f" />
      <path d="M0 0H1440V22C1380 32 1320 14 1250 26S1100 12 1010 24 860 14 760 26 600 14 500 26 330 14 240 26 90 16 0 26z" fill="#f8f3ec" />
      <g stroke="#e8c9a0" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity=".85">
        <path d="M120 16v26m0 0-12 14m12-14 10 18" />
        <path d="M400 16v32m0 0-14 16m14-16 12 20" />
        <path d="M700 16v24m0 0-10 16m10-16 14 14" />
        <path d="M1000 16v30m0 0-12 16m12-16 10 18" />
        <path d="M1280 16v26m0 0-12 14m12-14 12 16" />
      </g>
    </svg></div>
  );
}
