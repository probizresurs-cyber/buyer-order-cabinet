import { positions } from "./format";
import { isPriced, sumPriced, type Order, type OrderItem } from "./order";

/**
 * Состояние заявки. Обработка и оплата — две независимые оси:
 * заявку можно согласовать и не оплатить, а оплата не меняет состав заказа.
 */
export type OrderState =
  | "received"
  | "matching"
  | "decision"
  | "awaiting_payment"
  | "shipping"
  | "completed";

export type StepId = "received" | "matching" | "approval" | "shipping" | "completed";
export type StepProgress = "done" | "current" | "attention" | "next";
export type PaymentState = "not_needed" | "awaiting" | "paid";
export type ItemView = "priced" | "queued" | "waiting" | "not_found" | "excluded";
export type ActionId = "continue_without" | "search_analog";

export const STATE_ORDER: OrderState[] = [
  "received",
  "matching",
  "decision",
  "awaiting_payment",
  "shipping",
  "completed",
];

/** Куда заявка может перейти из каждого состояния. */
export const TRANSITIONS: Record<OrderState, OrderState[]> = {
  received: ["matching"],
  matching: ["decision", "awaiting_payment"],
  decision: ["matching", "awaiting_payment"],
  awaiting_payment: ["shipping"],
  shipping: ["completed"],
  completed: [],
};

/** Действие покупателя → новое состояние. */
export const ACTION_TARGET: Record<ActionId, OrderState> = {
  continue_without: "awaiting_payment",
  search_analog: "matching",
};

export const STEPS: { id: StepId; title: string }[] = [
  { id: "received", title: "Заявка получена" },
  { id: "matching", title: "Подбор товаров" },
  { id: "approval", title: "Согласование состава" },
  { id: "shipping", title: "Отгрузка" },
  { id: "completed", title: "Заказ завершён" },
];

const STEP_PROGRESS: Record<OrderState, StepProgress[]> = {
  received: ["current", "next", "next", "next", "next"],
  matching: ["done", "current", "next", "next", "next"],
  decision: ["done", "done", "attention", "next", "next"],
  awaiting_payment: ["done", "done", "done", "next", "next"],
  shipping: ["done", "done", "done", "current", "next"],
  completed: ["done", "done", "done", "done", "done"],
};

const PAYMENT: Record<OrderState, PaymentState> = {
  received: "not_needed",
  matching: "not_needed",
  decision: "not_needed",
  awaiting_payment: "awaiting",
  shipping: "paid",
  completed: "paid",
};

export const PAYMENT_TEXT: Record<PaymentState, { title: string; note: string }> = {
  not_needed: { title: "Пока не нужна", note: "Попросим оплатить, когда согласуем состав" },
  awaiting: { title: "Ждём оплату", note: "После оплаты начнём отгрузку" },
  paid: { title: "Получена", note: "Можно отгружать" },
};

const CHECK_PAYER = "На них выставлен счёт. Проверьте перед оплатой.";
const PAYER_NOTE: Record<OrderState, string> = {
  received: "На них выставим счёт. Проверьте, всё ли верно.",
  matching: CHECK_PAYER,
  decision: CHECK_PAYER,
  awaiting_payment: CHECK_PAYER,
  shipping: "На них выставлен счёт.",
  completed: "На них выставлен счёт.",
};

const GOODS_NOTE_EMPTY = "Это список из вашей заявки. Когда подберём товары, рядом появятся предложения с ценой и сроком.";
const GOODS_NOTE =
  "Названия у поставщиков могут отличаться от ваших. Под каждым подобранным товаром видно, какие размеры совпали с заявкой. Ду и DN означают одно: условный диаметр в миллиметрах.";

export interface OrderAction {
  id: ActionId;
  label: string;
  primary: boolean;
}

export interface OrderView {
  state: OrderState;
  title: string;
  now: string;
  next: string;
  /** Что сделать покупателю. null — ничего делать не нужно. */
  need: string | null;
  actions: OrderAction[];
  steps: { id: StepId; title: string; progress: StepProgress }[];
  payment: PaymentState;
  paymentNote: string;
  payerNote: string;
  goodsNote: string;
  /** Сроки отгрузки ещё впереди. После завершения заказа показывать их нельзя. */
  shippingAhead: boolean;
  total: { kopecks: number | null; label: string; note: string; final: boolean };
  invoice: { available: boolean; label: string; note: string };
  items: { item: OrderItem; view: ItemView }[];
}

function itemView(item: OrderItem, state: OrderState): ItemView {
  if (state === "received") return "queued";
  if (isPriced(item)) return "priced";
  if (state === "matching") return "waiting";
  if (state === "decision") return "not_found";
  return "excluded";
}

/** Собирает всё, что видит покупатель, из данных заявки и её состояния. */
export function buildView(order: Order, state: OrderState): OrderView {
  const all = order.items.length;
  const priced = order.items.filter(isPriced).length;
  const missing = order.items.find((item) => !isPriced(item));
  const missingName = missing ? `«${missing.clientName}»` : "";
  const total = sumPriced(order.items);

  const base = {
    state,
    steps: STEPS.map((step, i) => ({ ...step, progress: STEP_PROGRESS[state][i] })),
    payment: PAYMENT[state],
    paymentNote: state === "completed" ? "Заказ оплачен полностью" : PAYMENT_TEXT[PAYMENT[state]].note,
    payerNote: PAYER_NOTE[state],
    goodsNote: state === "received" ? GOODS_NOTE_EMPTY : GOODS_NOTE,
    shippingAhead: state !== "completed",
    items: order.items.map((item) => ({ item, view: itemView(item, state) })),
    actions: [] as OrderAction[],
    need: null as string | null,
  };
  const invoiceReady = { available: true, label: "Скачать счёт, PDF" };

  switch (state) {
    case "received":
      return {
        ...base,
        title: "Заявка у нас",
        now: `Получили ваш список: ${positions(all)}. Проверяем его перед подбором.`,
        next: "Найдём каждый товар у поставщиков и покажем здесь цену и срок отгрузки.",
        total: { kopecks: null, label: "Сумма заказа", note: "Появится, когда подберём первые товары", final: false },
        invoice: { available: false, label: "Счёт ещё не готов", note: "Сможете скачать его после подбора" },
      };
    case "matching":
      return {
        ...base,
        title: `Подбираем товары: готово ${priced} из ${all}`,
        now: `Ищем последнюю позицию, ${missingName}. Остальные уже можно проверить ниже.`,
        next: "Добавим цену последней позиции, и сумма станет окончательной. Если товара не найдём, спросим вас, как поступить.",
        total: {
          kopecks: total,
          label: `За ${positions(priced)} из ${all}`,
          note: "Это ещё не весь заказ. Когда оценим последнюю позицию, сумма вырастет",
          final: false,
        },
        invoice: { ...invoiceReady, note: `Счёт на ${positions(priced)}, для проверки. Платить пока рано: состав ещё не согласован` },
      };
    case "decision":
      return {
        ...base,
        title: "Одну позицию не нашли",
        now: `У поставщиков нет товара ${missingName}. Остальные ${positions(priced)} готовы к заказу.`,
        next: "Согласуем состав по вашему ответу. Если продолжить без этой позиции, следующим шагом будет оплата.",
        need: "Решите, что делать с этой позицией",
        actions: [
          { id: "continue_without", label: "Продолжить без неё", primary: true },
          { id: "search_analog", label: "Поискать аналог", primary: false },
        ],
        total: {
          kopecks: total,
          label: `За ${positions(priced)} из ${all}`,
          note: "Без ненайденной позиции сумма останется такой. С аналогом станет больше",
          final: false,
        },
        invoice: { ...invoiceReady, note: `Счёт на ${positions(priced)}. Платите после того, как согласуем состав` },
      };
    case "awaiting_payment":
      return {
        ...base,
        title: "Заказ согласован, ждём оплату",
        now: `В заказе ${positions(priced)}. Состав и сумма больше не изменятся.`,
        next: "Когда придёт оплата, начнём отгрузку. Сроки считаем с этого дня.",
        need: "Скачайте счёт и оплатите его",
        total: { kopecks: total, label: `К оплате за ${positions(priced)}`, note: "Окончательная сумма", final: true },
        invoice: { ...invoiceReady, note: `Счёт № ${order.invoice.number}` },
      };
    case "shipping":
      return {
        ...base,
        title: "Оплата получена, готовим отгрузку",
        now: "Собираем товары. Часть позиций отгрузим раньше остальных.",
        next: "Когда отгрузим последнюю позицию, заказ завершится.",
        total: { kopecks: total, label: `Оплачено за ${positions(priced)}`, note: "Доплачивать ничего не нужно", final: true },
        invoice: { ...invoiceReady, note: `Счёт № ${order.invoice.number}` },
      };
    case "completed":
      return {
        ...base,
        title: "Заказ завершён",
        now: `Отгрузили все ${positions(priced)}.`,
        next: "Больше ничего не требуется. Счёт и состав заказа останутся на этой странице.",
        total: { kopecks: total, label: `Оплачено за ${positions(priced)}`, note: "Заказ закрыт", final: true },
        invoice: { ...invoiceReady, note: `Счёт № ${order.invoice.number}` },
      };
  }
}

export const STATE_LABEL: Record<OrderState, string> = {
  received: "Получена",
  matching: "Подбор, 9 из 10",
  decision: "Нужно решение",
  awaiting_payment: "Ждём оплату",
  shipping: "Отгрузка",
  completed: "Завершён",
};
