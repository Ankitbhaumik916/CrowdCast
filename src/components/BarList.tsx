import { motion } from "motion/react";

export interface BarItem {
  label: string;
  value: number;
  note?: string;
}

/** Horizontal bars drawn with plain elements: light, accessible, animates on mount. */
export function BarList({ items, unit = "%", highlightFirst = false }: { items: BarItem[]; unit?: string; highlightFirst?: boolean }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((it, i) => (
        <li key={it.label} className="text-[13px]">
          <div className="mb-1 flex justify-between gap-3">
            <span className={highlightFirst && i === 0 ? "font-semibold" : ""}>{it.label}</span>
            <span className="tabular-nums">
              {it.value}
              {unit}
            </span>
          </div>
          <div className="h-3 overflow-hidden rounded-sm bg-fill" role="presentation">
            <motion.div
              className={`h-full rounded-sm ${highlightFirst && i > 0 ? "bg-[#7fb3aa]" : "bg-brand"}`}
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, it.value)}%` }}
              transition={{ duration: 0.7, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          {it.note && <div className="mt-0.5 text-xs text-mute">{it.note}</div>}
        </li>
      ))}
    </ul>
  );
}
