import type { CSSProperties } from "react";
import { PAYMENT_TEXT, type OrderView, type PaymentState, type StepProgress } from "../domain/status";

interface Props {
  steps: OrderView["steps"];
  payment: PaymentState;
  paymentNote: string;
}

const PROGRESS_TEXT: Record<StepProgress, string> = {
  done: "Готово",
  current: "Сейчас",
  attention: "Ждём ваш ответ",
  next: "Впереди",
};

/** Вентиль с маховиком. Состояние видно по цвету и по тому, заполнена ли труба за ним. */
function Valve() {
  return (
    <svg className="valve" viewBox="0 0 72 96" aria-hidden="true">
      <rect className="v-body" x="12" y="50" width="48" height="42" rx="6" />
      <rect className="v-stem" x="31" y="28" width="10" height="24" />
      <rect className="v-handle" x="6" y="16" width="60" height="14" rx="7" />
    </svg>
  );
}

/**
 * Обработка заявки — труба, оплата — вентиль на ней перед отгрузкой.
 * Видно, что это разные процессы и что без оплаты отгрузка не начнётся.
 */
export function Pipeline({ steps, payment, paymentNote }: Props) {
  return (
    <section className="flow" aria-label="Этапы заявки">
      <ol className="pipe">
        {steps.map((step, i) => (
          <li
            key={step.id}
            className={`step is-${step.progress}`}
            style={{ "--col": i + 1 } as CSSProperties}
            aria-current={step.progress === "current" || step.progress === "attention" ? "step" : undefined}
          >
            <span className="tube" aria-hidden="true" />
            <b>{step.title}</b>
            <span className="mark">{PROGRESS_TEXT[step.progress]}</span>
          </li>
        ))}
        <li className={`gate is-${payment}`}>
          <Valve />
          <span className="gate-text">
            <b>Оплата: {PAYMENT_TEXT[payment].title.toLowerCase()}</b>
            <span className="mark">{paymentNote}</span>
          </span>
        </li>
      </ol>
    </section>
  );
}
