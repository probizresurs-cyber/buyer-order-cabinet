import { formatIds, formatMoney, positions } from "../domain/format";
import { groupByEta } from "../domain/order";
import { fittingKind, sharedSpecs } from "../domain/specs";
import type { ItemView, OrderView } from "../domain/status";
import { Fitting } from "./Fitting";

interface Props {
  items: OrderView["items"];
  total: OrderView["total"];
  note: string;
  shippingAhead: boolean;
}

const NO_OFFER: Record<Exclude<ItemView, "priced">, { title: string; note: string }> = {
  queued: { title: "Скоро начнём подбор", note: "Цена и срок появятся здесь" },
  waiting: { title: "Ещё подбираем", note: "Цена и срок появятся здесь" },
  not_found: { title: "Не нашли у поставщиков", note: "Ждём ваш ответ вверху страницы" },
  excluded: { title: "Не вошла в заказ", note: "В счёте и сумме её нет" },
};

const dash = (text: string) => text.replace(/(\d)-(\d)/g, "$1–$2");

function Matches({ client, supplier }: { client: string; supplier: string }) {
  const specs = sharedSpecs(client, supplier);
  if (specs.length === 0) return null;
  return (
    <span className="match">
      <span>Совпадает:</span> {specs.join(", ")}
    </span>
  );
}

export function ItemList({ items, total, note, shippingAhead }: Props) {
  const priced = items.filter((row) => row.view === "priced").map((row) => row.item);
  const openCount = items.filter((row) => row.view === "waiting" || row.view === "not_found").length;
  const groups = groupByEta(priced);

  return (
    <section className="goods" aria-labelledby="goods-title">
      <div className="goods-head">
        <h2 id="goods-title">Товары</h2>
        <p>{note}</p>
      </div>
      <table className="items">
        <thead>
          <tr>
            <th scope="col">№</th>
            <th scope="col"><span className="hidden">Рисунок</span></th>
            <th scope="col">Вы просили</th>
            <th scope="col">Предлагаем</th>
            <th scope="col" className="num">Кол-во</th>
            <th scope="col" className="num">Цена</th>
            <th scope="col" className="num">Сумма</th>
          </tr>
        </thead>
        <tbody>
          {items.map(({ item, view }) => (
            <tr key={item.id} className={`row is-${view}`}>
              <td className="c-id">{item.id}</td>
              <td className="c-pic">
                <Fitting kind={fittingKind(item.clientName)} ghost={view !== "priced"} />
              </td>
              <td className="c-client" data-label="Вы просили">
                <span className="asked">{item.clientName}</span>
              </td>
              {view === "priced" ? (
                <>
                  <td className="c-offer" data-label="Предлагаем">
                    <b>{item.supplierName}</b>
                    <Matches client={item.clientName} supplier={item.supplierName ?? ""} />
                    <span className="sub">Артикул {item.supplierSku}</span>
                    <span className="sub">
                      {shippingAhead ? `Отгрузка: ${item.shippingEta ? dash(item.shippingEta) : "срок уточняем"}` : "Отгружено"}
                    </span>
                  </td>
                  <td className="c-qty num" data-label="Кол-во">{item.quantity}&nbsp;{item.unit}</td>
                  <td className="c-price num" data-label="Цена">{formatMoney(item.unitPriceKopecks ?? 0)}</td>
                  <td className="c-sum num" data-label="Сумма"><b>{formatMoney(item.lineTotalKopecks ?? 0)}</b></td>
                </>
              ) : (
                <>
                  <td className="c-offer" data-label="Предлагаем">
                    <b>{NO_OFFER[view].title}</b>
                    <span className="sub">{NO_OFFER[view].note}</span>
                  </td>
                  <td className="c-qty num" data-label="Кол-во">{item.quantity}&nbsp;{item.unit}</td>
                  <td className="c-none num" colSpan={2}>{view === "excluded" ? "Не считаем" : "Цены пока нет"}</td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {total.kopecks !== null && (
        <div className="goods-foot">
          {shippingAhead && groups.length > 0 && (
            <div className="eta">
              <h3>Когда отгрузим</h3>
              <ul>
                {groups.map((group) => (
                  <li key={group.eta}>
                    {dash(group.eta)}: {positions(group.itemIds.length)} (№ {formatIds(group.itemIds)})
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="goods-sum">
            <p>{total.label}</p>
            <p className="goods-money">{formatMoney(total.kopecks)}</p>
            {openCount > 0 && <p>Без цены: {positions(openCount)}, в сумму не входит</p>}
          </div>
        </div>
      )}
    </section>
  );
}
