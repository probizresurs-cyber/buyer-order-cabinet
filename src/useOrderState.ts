import { useCallback, useEffect, useState } from "react";
import { STATE_ORDER, type OrderState } from "./domain/status";

const DEFAULT_STATE: OrderState = "matching";

function readState(): OrderState {
  const value = new URLSearchParams(window.location.search).get("state");
  return STATE_ORDER.find((state) => state === value) ?? DEFAULT_STATE;
}

/** Состояние живёт в адресе (?state=…): на любое можно дать ссылку, кнопка «Назад» работает. */
export function useOrderState(): [OrderState, (next: OrderState) => void] {
  const [state, setState] = useState<OrderState>(readState);

  useEffect(() => {
    const onPopState = () => setState(readState());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const change = useCallback((next: OrderState) => {
    const url = new URL(window.location.href);
    url.searchParams.set("state", next);
    window.history.pushState(null, "", url);
    setState(next);
  }, []);

  return [state, change];
}
