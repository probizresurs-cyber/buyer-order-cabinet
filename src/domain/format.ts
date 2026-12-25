const NBSP = "\u00a0";

/** Копейки → «16 304 ₽». Копейки показываем, только если они есть. */
export function formatMoney(kopecks: number): string {
  const hasKopecks = kopecks % 100 !== 0;
  const value = new Intl.NumberFormat("ru-RU", {
    minimumFractionDigits: hasKopecks ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(kopecks / 100);
  return `${value}${NBSP}₽`;
}

/** plural(9, "позиция", "позиции", "позиций") → «позиций» */
export function plural(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

/** «9 позиций» с неразрывным пробелом. */
export const positions = (n: number): string =>
  `${n}${NBSP}${plural(n, "позиция", "позиции", "позиций")}`;

/** [1,2,3,4,8,9] → «1–4, 8, 9» */
export function formatIds(ids: number[]): string {
  const parts: string[] = [];
  let start = 0;
  for (let i = 1; i <= ids.length; i++) {
    if (i < ids.length && ids[i] === ids[i - 1] + 1) continue;
    const from = ids[start];
    const to = ids[i - 1];
    if (to - from >= 2) parts.push(`${from}–${to}`);
    else for (let id = from; id <= to; id++) parts.push(String(id));
    start = i;
  }
  return parts.join(", ");
}
