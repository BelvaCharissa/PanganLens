import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { COOKIE, ROLE_HOME, verify } from '@/lib/session';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const s = await verify((await cookies()).get(COOKIE)?.value);
  redirect(s ? ROLE_HOME[s.role] : '/masuk');
}
