import type { RefObject } from "react";
import type { ActionId, OrderView } from "../domain/status";

interface Props {
  view: OrderView;
  reply: string | null;
  titleRef: RefObject<HTMLHeadingElement | null>;
  onAction: (action: ActionId) => void;
}

/** Ответы на три вопроса покупателя: что сейчас, что дальше, что нужно от меня. */
export function StatusPanel({ view, reply, titleRef, onAction }: Props) {
  return (
    <div className="status">
      <div aria-live="polite">
        {reply && <p className="reply">{reply}</p>}
        <h2 ref={titleRef} tabIndex={-1}>
          {view.title}
        </h2>
        <p className="now">{view.now}</p>
      </div>
      <dl className="answers">
        <div className={view.need ? "need" : undefined}>
          <dt>От вас</dt>
          <dd>
            {view.need ?? "Сейчас ничего не нужно"}
            {view.actions.length > 0 && (
              <span className="actions">
                {view.actions.map((action) => (
                  <button
                    key={action.id}
                    type="button"
                    className={action.primary ? "btn btn-main" : "btn"}
                    onClick={() => onAction(action.id)}
                  >
                    {action.label}
                  </button>
                ))}
              </span>
            )}
          </dd>
        </div>
        <div>
          <dt>Дальше</dt>
          <dd>{view.next}</dd>
        </div>
      </dl>
    </div>
  );
}
