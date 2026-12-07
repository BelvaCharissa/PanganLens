import { type NextRequest, NextResponse } from 'next/server';
import { COOKIE, ROLE_HOME, safeNext, verify, type Role } from '@/lib/session';

/** Awalan halaman yang hanya boleh dibuka satu peran. Diperiksa di server, bukan sekadar disembunyikan di menu. */
const AREA: Record<string, Role> = { '/petani': 'petani', '/usaha': 'usaha', '/pemerintah': 'pemerintah', '/cuaca': 'petani' };
/** Halaman aplikasi lain: boleh semua peran, tetapi wajib masuk dulu. */
const NEED_LOGIN = ['/peta', '/skor', '/cuaca', '/prediksi', '/beranda'];

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const area = Object.keys(AREA).find((p) => path === p || path.startsWith(`${p}/`));
  const session = await verify(request.cookies.get(COOKIE)?.value);

  const needLogin = NEED_LOGIN.some((p) => path === p || path.startsWith(`${p}/`));
  if (needLogin && !session) {
    const to = request.nextUrl.clone();
    to.pathname = '/masuk';
    to.search = `?next=${encodeURIComponent(safeNext(path + request.nextUrl.search))}`;
    return NextResponse.redirect(to);
  }
  if (area) {
    if (!session) {
      const to = request.nextUrl.clone();
      to.pathname = '/masuk';
      to.search = `?next=${encodeURIComponent(safeNext(path + request.nextUrl.search))}`;
      return NextResponse.redirect(to);
    }
    if (session.role !== AREA[area]) {
      const to = request.nextUrl.clone();
      to.pathname = ROLE_HOME[session.role];
      to.search = '?ditolak=1';
      return NextResponse.redirect(to);
    }
  }
  if (session && (path === '/masuk' || path === '/daftar')) {
    const to = request.nextUrl.clone();
    to.pathname = ROLE_HOME[session.role];
    to.search = '';
    return NextResponse.redirect(to);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|brand|vendor|favicon.ico|icon.png|apple-icon.png|.*\\.(?:png|jpg|jpeg|svg|webp|json|mjs)$).*)'],
};
