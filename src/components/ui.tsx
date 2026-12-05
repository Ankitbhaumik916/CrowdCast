import { motion, useReducedMotion } from "motion/react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";
import type { Reaction } from "../data/cities";
import type { Tier } from "../data/sources";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link to="/" className={`inline-flex items-center gap-2.5 ${className}`} aria-label="Crowdcast home">
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
        <rect width="28" height="28" rx="6" fill="var(--color-brand)" />
        <circle cx="9" cy="10" r="2.6" fill="#fff" />
        <circle cx="19" cy="9" r="2.2" fill="#fff" opacity="0.7" />
        <circle cx="14" cy="18.5" r="3" fill="#fff" />
        <path d="M9 10 L14 18.5 L19 9" stroke="#fff" strokeWidth="1" fill="none" opacity="0.55" />
      </svg>
      <span className="font-display text-[20px] font-bold tracking-tight">Crowdcast</span>
    </Link>
  );
}

type ButtonVariant = "primary" | "secondary" | "ghost";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-brand text-white hover:bg-brand-deep border border-brand",
  secondary: "bg-card text-ink hover:bg-fill border border-ink",
  ghost: "bg-transparent text-brand hover:bg-brand-soft border border-transparent",
};

interface CommonProps {
  variant?: ButtonVariant;
  children: ReactNode;
  className?: string;
}

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-5 py-2.5 text-[15px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45";

export function Button({
  variant = "primary",
  className = "",
  children,
  ...rest
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={`${base} ${variants[variant]} ${className}`} {...rest}>
      {children}
    </button>
  );
}

export function LinkButton({
  to,
  variant = "primary",
  className = "",
  children,
}: CommonProps & { to: string }) {
  return (
    <Link to={to} className={`${base} ${variants[variant]} ${className}`}>
      {children}
    </Link>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="mb-3 text-[13px] font-semibold uppercase tracking-[0.09em] text-brand">{children}</div>
  );
}

export function H2({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <h2 className={`font-display text-[clamp(28px,4vw,40px)] font-bold leading-[1.12] tracking-tight ${className}`}>
      {children}
    </h2>
  );
}

export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function Meter({ value, label, tone = "brand" }: { value: number; label: string; tone?: "brand" | "amber" }) {
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className="h-3 w-full overflow-hidden rounded-full bg-fill"
    >
      <motion.div
        className={`h-full rounded-full ${tone === "brand" ? "bg-brand" : "bg-hesitate"}`}
        initial={false}
        animate={{ width: `${value}%` }}
        transition={{ type: "spring", stiffness: 120, damping: 20 }}
      />
    </div>
  );
}

const REACTION_STYLE: Record<Reaction, string> = {
  buys: "bg-brand-soft text-brand-deep border-brand",
  hesitates: "bg-hesitate-soft text-[#7a4f0e] border-hesitate",
  rejects: "bg-ink text-white border-ink",
};
export const REACTION_LABEL: Record<Reaction, string> = {
  buys: "Buys",
  hesitates: "Hesitates",
  rejects: "Rejects",
};
export const REACTION_FILL: Record<Reaction, string> = {
  buys: "#0b6b5f",
  hesitates: "#e0a43a",
  rejects: "#14201c",
};

export function ReactionChip({ reaction }: { reaction: Reaction }) {
  return (
    <span className={`inline-block rounded border px-2.5 py-0.5 text-xs font-bold ${REACTION_STYLE[reaction]}`}>
      {REACTION_LABEL[reaction]}
    </span>
  );
}

const TIER_STYLE: Record<Tier, string> = {
  1: "bg-brand text-white",
  2: "bg-brand-soft text-brand-deep",
  3: "bg-fill text-ink",
  4: "bg-card text-ink border border-line",
};

export function TierBadge({ tier }: { tier: Tier }) {
  return (
    <span className={`inline-block w-16 rounded py-0.5 text-center text-[11px] font-bold tracking-wide ${TIER_STYLE[tier]}`}>
      TIER {tier}
    </span>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-lg border border-line bg-card ${className}`}>{children}</div>;
}

export function ReactionLegend() {
  return (
    <ul className="flex flex-wrap gap-4 text-[13px]" aria-label="Reaction legend">
      {(["buys", "hesitates", "rejects"] as Reaction[]).map((r) => (
        <li key={r} className="flex items-center gap-1.5">
          <span
            className="inline-block h-3.5 w-3.5 rounded-full border-2 border-ink"
            style={{ background: REACTION_FILL[r] }}
            aria-hidden="true"
          />
          {REACTION_LABEL[r]}
        </li>
      ))}
    </ul>
  );
}
