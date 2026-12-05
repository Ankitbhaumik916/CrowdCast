import { motion, useReducedMotion } from "motion/react";
import { useMemo, useState } from "react";
import { CITIES, type Reaction } from "../data/cities";
import { buildDotGrid, project } from "../lib/geo";
import { REACTION_FILL, REACTION_LABEL } from "./ui";

interface Props {
  /** City ids to highlight and label. Others render as quiet dots. */
  highlight?: string[];
  /** Show persona dots around cities and a hover card with the sample mix. */
  interactive?: boolean;
  className?: string;
}

/** Dot-matrix India with city markers. Illustrative only; the outline is approximate. */
export function IndiaMap({ highlight, interactive = false, className = "" }: Props) {
  const dots = useMemo(() => buildDotGrid(), []);
  const reduce = useReducedMotion();
  const [active, setActive] = useState<string | null>(null);
  const shown = highlight ? CITIES.filter((c) => highlight.includes(c.id)) : CITIES;
  const activeCity = CITIES.find((c) => c.id === active) ?? null;

  const personaDots = useMemo(() => {
    if (!interactive) return [];
    return shown.flatMap((c) => {
      const { x, y } = project(c.lon, c.lat);
      const out: Array<{ key: string; x: number; y: number; r: Reaction }> = [];
      let i = 0;
      for (const r of ["buys", "hesitates", "rejects"] as Reaction[]) {
        const n = Math.round(c.sample[r] / 10);
        for (let k = 0; k < n; k++, i++) {
          const angle = (i / 10) * Math.PI * 2 + c.lon;
          const radius = 2.4 + (i % 3) * 0.9;
          out.push({ key: `${c.id}-${i}`, x: x + Math.cos(angle) * radius, y: y + Math.sin(angle) * radius * 1.1, r });
        }
      }
      return out;
    });
  }, [interactive, shown]);

  return (
    <div className={`relative flex flex-col ${className}`}>
      <svg
        viewBox="0 0 100 100"
        role="img"
        aria-label="Dot map of India with sample customer reactions in major cities"
        className="min-h-0 w-full flex-1"
        preserveAspectRatio="xMidYMid meet"
      >
        {dots.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={0.34} fill="#b9b7ac" />
        ))}

        {interactive &&
          personaDots.map((d, i) => (
            <motion.circle
              key={d.key}
              cx={d.x}
              cy={d.y}
              r={0.95}
              fill={REACTION_FILL[d.r]}
              stroke="#14201c"
              strokeWidth={0.25}
              initial={reduce ? false : { opacity: 0, scale: 0 }}
              animate={{ opacity: active && active !== d.key.split("-")[0] ? 0.25 : 1, scale: 1 }}
              transition={{ delay: reduce ? 0 : 0.4 + i * 0.01, type: "spring", stiffness: 260, damping: 18 }}
            />
          ))}

        {shown.map((c) => {
          const { x, y } = project(c.lon, c.lat);
          const on = active === c.id;
          return (
            <g key={c.id}>
              {!reduce && (
                <circle cx={x} cy={y} r={1.6} fill="none" stroke="#0b6b5f" strokeWidth={0.25}>
                  <animate attributeName="r" values="1.2;3.4" dur="2.8s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.7;0" dur="2.8s" repeatCount="indefinite" />
                </circle>
              )}
              <circle cx={x} cy={y} r={on ? 1.5 : 1.1} fill="#0b6b5f" stroke="#fff" strokeWidth={0.4} />
              {interactive && (
                <circle
                  cx={x}
                  cy={y}
                  r={4.5}
                  fill="transparent"
                  tabIndex={0}
                  role="button"
                  aria-label={`${c.name}: show sample reactions`}
                  onMouseEnter={() => setActive(c.id)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(c.id)}
                  onBlur={() => setActive(null)}
                  className="cursor-pointer outline-none"
                />
              )}
              {(!interactive || highlight) && (
                <text x={x + 2} y={y + 0.8} fontSize={2.6} fill="#14201c" fontWeight={600}>
                  {c.name}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {interactive && (
        <div
          className="mt-2 min-h-[3.25rem] shrink-0 rounded-md border border-line bg-card px-3 py-2 text-[13px]"
          aria-live="polite"
        >
          {activeCity ? (
            <>
              <div className="font-semibold">{activeCity.name}</div>
              <div className="text-mute">
                {(["buys", "hesitates", "rejects"] as Reaction[])
                  .map((r) => `${REACTION_LABEL[r]} ${activeCity.sample[r]}%`)
                  .join("  ·  ")}
              </div>
            </>
          ) : (
            <span className="text-mute">Hover or focus a city to see how its simulated customers react. Sample data.</span>
          )}
        </div>
      )}
    </div>
  );
}
