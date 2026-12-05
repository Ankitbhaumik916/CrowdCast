import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageContainer } from "../components/layout";
import { Button, Card, Meter } from "../components/ui";
import {
  STEPS,
  confidenceLabel,
  hasValue,
  missingRequired,
  resolveOptions,
  visibleFields,
  type Answers,
  type Field,
} from "../data/intake";
import { SAMPLE_ANSWERS } from "../data/sample";
import { estimatedCost } from "../lib/simulation";
import { useRehearsal } from "../state/rehearsal";

const DEPENDENTS_OF_MODEL = ["category", "channels", "ageBands", "incomeBands", "buyingHabit", "buyerRole", "buyerSize"];


const list = (v: Answers[string]): string[] => (Array.isArray(v) ? v : v ? [v] : []);

function FieldControl({ field, answers, onChange }: { field: Field; answers: Answers; onChange: (v: string | string[] | undefined) => void }) {
  const uid = useId();
  const options = resolveOptions(field, answers);
  const value = answers[field.id];
  const selected = list(value);

  if (field.type === "select") {
    return (
      <div>
        <label htmlFor={uid} className="mb-1.5 block font-semibold">
          {field.label}
        </label>
        <select
          id={uid}
          value={typeof value === "string" ? value : ""}
          onChange={(e) => onChange(e.target.value || undefined)}
          className="min-h-11 w-full max-w-md rounded-md border border-ink bg-card px-3"
        >
          <option value="">Choose a city</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
    );
  }

  const multi = field.type === "multi" || field.type === "cities";
  const atMax = multi && field.max !== undefined && selected.length >= field.max;

  const toggle = (v: string) => {
    if (!multi) return onChange(v);
    onChange(selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v]);
  };

  return (
    <fieldset>
      <legend className="mb-1 font-semibold">
        {field.label}
        {field.required && <span className="ml-1 text-brand" aria-label="required">*</span>}
      </legend>
      {field.help && <p className="mb-2 text-[13px] text-mute">{field.help}</p>}
      <div className="mt-2 flex flex-wrap gap-2.5">
        {options.map((o) => {
          const checked = selected.includes(o.value);
          const disabled = Boolean(o.disabled) || (multi && atMax && !checked);
          return (
            <label key={o.value} className={disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer"}>
              <input
                type={multi ? "checkbox" : "radio"}
                name={`${uid}-${field.id}`}
                checked={checked}
                disabled={disabled}
                onChange={() => toggle(o.value)}
                className="peer sr-only"
              />
              <span className="flex min-h-11 flex-col justify-center rounded-md border border-line bg-card px-4 py-2 text-[15px] transition-colors hover:border-ink peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand">
                <span className="font-medium">{o.label}</span>
                {o.hint && <span className="text-xs opacity-70">{o.hint}</span>}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export default function Intake() {
  const { answers, set, reset, confidence } = useRehearsal();
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const [stepIdx, setStepIdx] = useState(0);
  const [furthest, setFurthest] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);

  // Quick is the only run type for now, so it is the default.
  useEffect(() => {
    if (!answers.mode) set("mode", "quick");
  }, [answers.mode, set]);

  const step = STEPS[stepIdx];
  const fields = visibleFields(step, answers);
  const isLast = stepIdx === STEPS.length - 1;
  const destCount = Math.max(1, list(answers.destinations).length);

  const change = (field: Field, value: string | string[] | undefined) => {
    set(field.id, value);
    setErrors([]);
    if (field.id === "salesModel" && value !== answers.salesModel) {
      for (const id of DEPENDENTS_OF_MODEL) set(id, undefined);
    }
    if (field.id === "destinations" && list(value).length < 2 && answers.decision === "rank") set("decision", undefined);
    if (field.id === "moveType" && value === "new") set("origin", undefined);
  };

  const go = (to: number) => {
    setStepIdx(to);
    setFurthest((f) => Math.max(f, to));
    setErrors([]);
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  const next = () => {
    const missing = missingRequired(step, answers);
    if (missing.length > 0) {
      setErrors(missing.map((f) => f.label));
      return;
    }
    if (isLast) navigate("/run");
    else go(stepIdx + 1);
  };

  const fillSample = () => {
    for (const [k, v] of Object.entries(SAMPLE_ANSWERS)) set(k, v);
    setFurthest(STEPS.length - 1);
    setErrors([]);
  };

  return (
    <PageContainer>
      <div className="flex flex-wrap items-start gap-7">
        <nav aria-label="Steps" className="min-w-44 flex-[0_1_220px]">
          <div className="mb-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-mute">New rehearsal</div>
          <ol className="flex flex-col gap-1.5">
            {STEPS.map((s, i) => {
              const current = i === stepIdx;
              const reachable = i <= furthest;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    disabled={!reachable}
                    aria-current={current ? "step" : undefined}
                    onClick={() => go(i)}
                    className={`flex min-h-11 w-full items-center gap-3 rounded-md border px-3 py-2 text-left ${
                      current ? "border-brand bg-brand-soft font-bold" : "border-line bg-card"
                    } ${reachable ? "" : "cursor-not-allowed opacity-60"}`}
                  >
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                        i < stepIdx ? "bg-brand text-white" : current ? "bg-brand text-white" : "bg-fill"
                      }`}
                    >
                      {i < stepIdx ? "✓" : i + 1}
                    </span>
                    {s.title}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <Card className="min-w-0 flex-[1_1_520px] p-6 sm:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={step.id}
              initial={reduce ? false : { opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? undefined : { opacity: 0, x: -16 }}
              transition={{ duration: 0.2 }}
            >
              <div className="mb-2 text-[13px] font-semibold uppercase tracking-[0.08em] text-brand">
                Step {stepIdx + 1} of {STEPS.length}
              </div>
              <h1 className="font-display text-[clamp(26px,3.4vw,32px)] font-bold leading-tight">{step.question}</h1>
              <p className="mb-7 mt-2 text-mute">{step.intro}</p>

              <div className="flex flex-col gap-7">
                {fields.map((f) => (
                  <FieldControl key={f.id} field={f} answers={answers} onChange={(v) => change(f, v)} />
                ))}
              </div>

              {errors.length > 0 && (
                <div role="alert" className="mt-6 rounded-md border border-ink border-l-[6px] bg-card px-4 py-3 text-sm">
                  <strong>Still needed:</strong> {errors.join(", ")}
                </div>
              )}

              <div className="mt-8 flex justify-between gap-3 border-t border-line pt-5">
                <Button variant="secondary" disabled={stepIdx === 0} onClick={() => go(stepIdx - 1)}>
                  Back
                </Button>
                <Button onClick={next}>{isLast ? "Run rehearsal" : `Next: ${STEPS[stepIdx + 1].title.toLowerCase()}`}</Button>
              </div>
            </motion.div>
          </AnimatePresence>
        </Card>

        <aside className="flex min-w-60 flex-[0_1_290px] flex-col gap-4" aria-label="Run summary">
          <Card className="p-5">
            <div className="mb-2.5 font-semibold">Report confidence so far</div>
            <Meter value={confidence} label="Report confidence" />
            <p className="mt-2.5 text-[13px] text-mute">
              <strong className="text-ink">{confidenceLabel(confidence)}.</strong>{" "}
              {confidence >= 80 ? "Strong inputs." : "Answer more questions to raise it."}
            </p>
          </Card>
          <Card className="p-5 text-sm">
            <div className="mb-2.5 font-semibold">This run</div>
            <div className="mb-1.5 flex justify-between gap-3"><span>Mode</span><span>Quick, about 40 personas</span></div>
            <div className="mb-1.5 flex justify-between gap-3"><span>Cities</span><span>{destCount}</span></div>
            <div className="flex justify-between gap-3"><span>Estimated cost</span><span>Rs {estimatedCost(destCount)} (cap Rs 20)</span></div>
          </Card>
          <div className="rounded-lg border border-dashed border-line bg-fill/60 p-4 text-[13px] text-mute">
            Follow-up questions adapt to your sales model. Every field is a choice, never free text.
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" onClick={fillSample}>Fill with sample answers</Button>
            <Button variant="ghost" onClick={() => { reset(); setStepIdx(0); setFurthest(0); }}>
              Clear all
            </Button>
          </div>
          {Object.values(answers).some(hasValue) && (
            <p className="text-xs text-mute">Your answers are saved in this browser.</p>
          )}
        </aside>
      </div>
    </PageContainer>
  );
}
