import { describe, expect, it } from "vitest";
import { formatIds, formatMoney, positions } from "./format";
import { assertOrder, groupByEta, isPriced, order, sumPriced } from "./order";
import { sharedSpecs } from "./specs";
import { ACTION_TARGET, STATE_ORDER, TRANSITIONS, buildView } from "./status";

describe("данные заявки", () => {
  it("10 позиций, 9 оценены, итог 131 786 ₽", () => {
    expect(order.items).toHaveLength(10);
    expect(order.items.filter(isPriced)).toHaveLength(9);
    expect(sumPriced(order.items)).toBe(13178600);
  });
  it("ошибка в сумме строки не проходит", () => {
    const broken = structuredClone(order);
    broken.items[0].lineTotalKopecks = 1;
    expect(() => assertOrder(broken)).toThrow(/Позиция 1/);
  });
  it("сроки отгрузки собраны в две группы", () => {
    expect(groupByEta(order.items).map((g) => g.itemIds)).toEqual([[1, 2, 3, 4, 5, 6, 7], [8, 9]]);
  });
});

describe("форматы", () => {
  it("деньги, числа и номера", () => {
    expect(formatMoney(13178600).replace(/\s/g, " ")).toBe("131 786 ₽");
    expect(formatMoney(19050).replace(/\s/g, " ")).toBe("190,50 ₽");
    expect([1, 3, 9, 11, 21].map((n) => positions(n).replace(/\s/g, " "))).toEqual([
      "1 позиция", "3 позиции", "9 позиций", "11 позиций", "21 позиция",
    ]);
    expect(formatIds([1, 2, 3, 4, 8, 9])).toBe("1–4, 8, 9");
  });
});

describe("состояния", () => {
  it.each(STATE_ORDER)("%s: позиция без цены никогда не выглядит оценённой", (state) => {
    const last = buildView(order, state).items[9];
    expect(last.view).not.toBe("priced");
  });
  it("действие просим только там, где оно нужно", () => {
    const need = STATE_ORDER.filter((state) => buildView(order, state).need !== null);
    expect(need).toEqual(["decision", "awaiting_payment"]);
  });
  it("оплату просим только после согласования состава", () => {
    for (const state of STATE_ORDER) {
      const view = buildView(order, state);
      const approved = view.steps.find((step) => step.id === "approval")?.progress === "done";
      expect(view.payment !== "not_needed").toBe(approved);
      expect(view.total.final).toBe(approved);
    }
  });
  it("отгрузка не начинается без оплаты", () => {
    for (const state of STATE_ORDER) {
      const view = buildView(order, state);
      const shipping = view.steps.find((step) => step.id === "shipping")?.progress;
      if (shipping !== "next") expect(view.payment).toBe("paid");
    }
  });
  it("тексты не спорят с состоянием", () => {
    expect(buildView(order, "received").payerNote).not.toMatch(/выставлен/);
    for (const state of ["shipping", "completed"] as const) {
      expect(buildView(order, state).payerNote).not.toMatch(/перед оплатой/);
    }
    const done = buildView(order, "completed");
    expect(done.shippingAhead).toBe(false);
    expect(done.paymentNote).not.toMatch(/отгружать/);
  });
  it("кнопки ведут в разрешённые состояния", () => {
    for (const action of buildView(order, "decision").actions) {
      expect(TRANSITIONS.decision).toContain(ACTION_TARGET[action.id]);
    }
  });
});

describe("связь названий", () => {
  it("Ду110 = DN110, 3 м = 3000 мм", () => {
    const specs = sharedSpecs(order.items[0].clientName, order.items[0].supplierName ?? "");
    expect(specs.map((s) => s.replace(/\s/g, " "))).toEqual(["DN110", "SN4", "3 м"]);
  });
  it("у каждой подобранной позиции совпал диаметр", () => {
    for (const item of order.items.filter(isPriced)) {
      expect(sharedSpecs(item.clientName, item.supplierName)[0]).toMatch(/^DN/);
    }
  });
  it("разные размеры совпадением не считаются", () => {
    expect(sharedSpecs("Отвод DN110 45°", "Отвод DN160, 87°")).toEqual([]);
  });
});
