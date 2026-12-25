/** Размеры из названия: «Ду110», «DN110», «3 м» и «3000 мм» приводятся к одному виду. */
export function extractSpecs(name: string): string[] {
  const specs: string[] = [];
  const diameter = name.match(/(?:Ду|DN)\s?(\d+(?:\/\d+)?)/i);
  if (diameter) specs.push(`DN${diameter[1]}`);
  const stiffness = name.match(/SN\s?(\d+)/i);
  if (stiffness) specs.push(`SN${stiffness[1]}`);
  const angle = name.match(/(\d+)\s?°/);
  if (angle) specs.push(`${angle[1]}°`);
  const length = name.match(/(\d+)\s?(мм|м)(?![а-яё])/i);
  if (length) {
    const mm = Number(length[1]) * (length[2].toLowerCase() === "м" ? 1000 : 1);
    specs.push(`${mm / 1000}\u00a0м`);
  }
  return specs;
}

/** Размеры, которые есть и в заявке покупателя, и в названии у поставщика. */
export function sharedSpecs(clientName: string, supplierName: string): string[] {
  const offered = new Set(extractSpecs(supplierName));
  return extractSpecs(clientName).filter((spec) => offered.has(spec));
}

export type FittingKind = "pipe" | "elbow45" | "elbow87" | "tee" | "coupling" | "cap" | "valve";

/** Вид детали по названию, чтобы выбрать рисунок. */
export function fittingKind(name: string): FittingKind {
  if (/^отвод/i.test(name)) return /87/.test(name) ? "elbow87" : "elbow45";
  if (/^тройник/i.test(name)) return "tee";
  if (/^муфта/i.test(name)) return "coupling";
  if (/^заглушка/i.test(name)) return "cap";
  if (/^клапан/i.test(name)) return "valve";
  return "pipe";
}
