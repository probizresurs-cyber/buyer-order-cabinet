import type { Order } from "../domain/order";

export function PayerDetails({ payer, note }: { payer: Order["payer"]; note: string }) {
  const rows: [string, string][] = [
    ["Плательщик", payer.name],
    ["ИНН", payer.inn],
    ["КПП", payer.kpp],
    ["Адрес", payer.address],
    ["Почта", payer.email],
  ];
  return (
    <section className="payer" aria-labelledby="payer-title">
      <div>
        <h2 id="payer-title">Реквизиты плательщика</h2>
        <p>{note}</p>
      </div>
      <dl>
        {rows.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
