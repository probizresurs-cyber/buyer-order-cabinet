import raw from "../data/order.json";

export interface OrderItem {
  id: number;
  clientName: string;
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: "matched" | "pending";
}

export interface Order {
  number: string;
  totalKopecks: number;
  payer: { name: string; inn: string; kpp: string; address: string; email: string };
  invoice: { number: string; filename: string };
  items: OrderItem[];
}

/** Подобранная позиция: цена, сумма и товар поставщика точно есть. */
export type PricedItem = OrderItem & {
  supplierName: string;
  unitPriceKopecks: number;
  lineTotalKopecks: number;
};

export const isPriced = (item: OrderItem): item is PricedItem =>
  item.status === "matched" &&
  item.supplierName !== null &&
  item.unitPriceKopecks !== null &&
  item.lineTotalKopecks !== null;

/** Сумма только по оценённым позициям. Позиция без цены в расчёт не входит и нулём не считается. */
export const sumPriced = (items: OrderItem[]): number =>
  items.filter(isPriced).reduce((sum, item) => sum + item.lineTotalKopecks, 0);

/**
 * Проверка данных при загрузке. Если цена, количество и сумма разошлись,
 * лучше увидеть ошибку, чем показать покупателю неверный итог.
 */
export function assertOrder(order: Order): Order {
  for (const item of order.items) {
    if (item.status === "matched" && !isPriced(item)) {
      throw new Error(`Позиция ${item.id}: подобрана, но нет цены или товара`);
    }
    if (isPriced(item) && item.unitPriceKopecks * item.quantity !== item.lineTotalKopecks) {
      throw new Error(`Позиция ${item.id}: сумма не равна цене, умноженной на количество`);
    }
  }
  if (sumPriced(order.items) !== order.totalKopecks) {
    throw new Error("Итог заявки не равен сумме позиций");
  }
  return order;
}

export interface ShippingGroup {
  eta: string;
  itemIds: number[];
}

/** Позиции с одинаковым сроком отгрузки, в порядке появления в заявке. */
export function groupByEta(items: OrderItem[]): ShippingGroup[] {
  const groups = new Map<string, number[]>();
  for (const item of items) {
    if (!isPriced(item) || !item.shippingEta) continue;
    groups.set(item.shippingEta, [...(groups.get(item.shippingEta) ?? []), item.id]);
  }
  return [...groups].map(([eta, itemIds]) => ({ eta, itemIds }));
}

export const order = assertOrder(raw as Order);
