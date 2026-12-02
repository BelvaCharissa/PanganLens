import { commodityBySlug, DEFAULT_COMMODITY, DEFAULT_PROVINCE, provinceById } from './data';

export type SP = Promise<Record<string, string | string[] | undefined>>;

/** Baca ?c=slug&p=id dari URL dengan nilai bawaan yang aman. */
export async function readSelection(searchParams: SP) {
  const sp = await searchParams;
  const c = typeof sp.c === 'string' && commodityBySlug.has(sp.c) ? sp.c : DEFAULT_COMMODITY;
  const pNum = typeof sp.p === 'string' ? Number(sp.p) : NaN;
  const p = provinceById.has(pNum) ? pNum : DEFAULT_PROVINCE;
  return { c, p };
}
