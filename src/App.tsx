import { useMemo, useRef, useState } from "react";
import { DemoBar } from "./components/DemoBar";
import { ItemList } from "./components/ItemList";
import { PayerDetails } from "./components/PayerDetails";
import { Pipeline } from "./components/Pipeline";
import { StatusPanel } from "./components/StatusPanel";
import { TotalPanel } from "./components/TotalPanel";
import { order } from "./domain/order";
import { ACTION_TARGET, buildView, type ActionId, type OrderState } from "./domain/status";
import { useOrderState } from "./useOrderState";

const ACTION_REPLY: Record<ActionId, string> = {
  continue_without: "Ответ принят: оформляем заказ без этой позиции.",
  search_analog: "Ответ принят: ищем аналог.",
};

export function App() {
  const [state, setState] = useOrderState();
  const [reply, setReply] = useState<{ text: string; state: OrderState } | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const view = useMemo(() => buildView(order, state), [state]);

  const showState = (next: OrderState) => {
    setReply(null);
    setState(next);
  };
  const act = (action: ActionId) => {
    const next = ACTION_TARGET[action];
    setState(next);
    setReply({ text: ACTION_REPLY[action], state: next });
    // Кнопки исчезнут, поэтому переводим фокус на новый заголовок.
    titleRef.current?.focus();
  };

  return (
    <>
      <DemoBar state={state} onChange={showState} />
      <main>
        <div className="hero">
          <div className="wrap">
            <header className="head">
              <h1>Заявка № {order.number}</h1>
              <p>{order.payer.name}</p>
            </header>
            <section className="summary" aria-label="Состояние заявки">
              <StatusPanel view={view} reply={reply?.state === state ? reply.text : null} titleRef={titleRef} onAction={act} />
              <TotalPanel view={view} filename={order.invoice.filename} />
            </section>
          </div>
          <Pipeline steps={view.steps} payment={view.payment} paymentNote={view.paymentNote} />
        </div>
        <div className="wrap">
          <ItemList items={view.items} total={view.total} note={view.goodsNote} shippingAhead={view.shippingAhead} />
          <PayerDetails payer={order.payer} note={view.payerNote} />
        </div>
      </main>
      <footer className="foot">Прототип. Реквизиты, товары и счёт учебные, оплатить по ним нельзя.</footer>
    </>
  );
}
