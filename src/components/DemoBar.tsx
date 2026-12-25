import { STATE_LABEL, STATE_ORDER, type OrderState } from "../domain/status";

interface Props {
  state: OrderState;
  onChange: (state: OrderState) => void;
}

/** Переключатель для проверяющего. В настоящем кабинете его нет, поэтому он вынесен за пределы страницы. */
export function DemoBar({ state, onChange }: Props) {
  return (
    <aside className="demo" aria-label="Демонстрация состояний">
      <div className="demo-in">
        <span className="demo-title">Демо: состояние заявки</span>
        <div className="demo-tabs" role="group" aria-label="Состояние заявки">
          {STATE_ORDER.map((id) => (
            <button key={id} type="button" aria-pressed={id === state} onClick={() => onChange(id)}>
              {STATE_LABEL[id]}
            </button>
          ))}
        </div>
        <select
          className="demo-select"
          aria-label="Состояние заявки"
          value={state}
          onChange={(event) => onChange(event.target.value as OrderState)}
        >
          {STATE_ORDER.map((id) => (
            <option key={id} value={id}>
              {STATE_LABEL[id]}
            </option>
          ))}
        </select>
      </div>
    </aside>
  );
}
