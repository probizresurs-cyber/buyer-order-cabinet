import type { FittingKind } from "../domain/specs";

type Segment = { d: string; w: number };

/** Деталь = толстые линии: сначала тело, затем раструбы поверх. */
const SHAPES: Record<FittingKind, Segment[]> = {
  pipe: [{ d: "M12 32H90", w: 16 }, { d: "M8 32H22", w: 23 }],
  elbow45: [{ d: "M12 46H46L74 18", w: 16 }, { d: "M8 46H22", w: 23 }],
  elbow87: [{ d: "M16 48H62V12", w: 16 }, { d: "M10 48H24", w: 23 }],
  tee: [{ d: "M44 46L68 20", w: 16 }, { d: "M12 48H88", w: 16 }, { d: "M8 48H22", w: 22 }, { d: "M61 27L70 18", w: 22 }],
  coupling: [{ d: "M20 32H76", w: 25 }, { d: "M45 32H51", w: 30 }],
  cap: [{ d: "M24 32H54", w: 18 }, { d: "M54 32H66", w: 30 }],
  valve: [{ d: "M12 40H88", w: 16 }, { d: "M32 36H68", w: 32 }, { d: "M8 40H20", w: 23 }, { d: "M38 17H62", w: 8 }],
};

/** Рисунок детали. ghost — детали ещё нет: только пунктирный контур. */
export function Fitting({ kind, ghost = false }: { kind: FittingKind; ghost?: boolean }) {
  const segments = SHAPES[kind];
  return (
    <svg className={ghost ? "fitting is-ghost" : "fitting"} viewBox="0 0 98 64" aria-hidden="true">
      {segments.map((s) => (
        <g key={s.d}>
          <path d={s.d} strokeWidth={s.w + 3} className="f-edge" />
          <path d={s.d} strokeWidth={s.w} className="f-body" />
          <path d={s.d} strokeWidth={s.w * 0.22} className="f-shine" transform={`translate(0 ${-s.w * 0.2})`} />
        </g>
      ))}
    </svg>
  );
}
