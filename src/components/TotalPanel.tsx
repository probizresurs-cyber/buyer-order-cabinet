import { formatMoney } from "../domain/format";
import { PAYMENT_TEXT, type OrderView } from "../domain/status";

interface Props {
  view: OrderView;
  filename: string;
}

export function TotalPanel({ view, filename }: Props) {
  const { total, invoice, payment } = view;
  return (
    <div className="total">
      <p className="total-label">{total.label}</p>
      <p className={total.kopecks === null ? "total-sum is-empty" : "total-sum"}>{total.kopecks === null ? "Пока не посчитана" : formatMoney(total.kopecks)}</p>
      <p className={total.final || total.kopecks === null ? "total-note" : "total-note is-open"}>{total.note}</p>
      <p className={`pay pay-${payment}`}>
        <span>Оплата</span> <b>{PAYMENT_TEXT[payment].title}</b>
      </p>
      {invoice.available ? (
        <a className={payment === "awaiting" ? "btn btn-main btn-wide" : "btn btn-wide"} href={`./${filename}`} download={filename}>
          {invoice.label}
        </a>
      ) : (
        <p className="invoice-off">{invoice.label}</p>
      )}
      <p className="invoice-note">{invoice.note}</p>
    </div>
  );
}
