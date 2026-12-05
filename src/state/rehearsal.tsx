import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { confidenceScore, type Answers } from "../data/intake";

const STORAGE_KEY = "crowdcast.rehearsal.v1";

interface RehearsalState {
  answers: Answers;
  set: (id: string, value: string | string[] | undefined) => void;
  reset: () => void;
  confidence: number;
}

const Ctx = createContext<RehearsalState | null>(null);

function load(): Answers {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Answers) : {};
  } catch {
    return {};
  }
}

export function RehearsalProvider({ children }: { children: ReactNode }) {
  const [answers, setAnswers] = useState<Answers>(load);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
    } catch {
      /* storage can be unavailable; the in-memory state still works */
    }
  }, [answers]);

  const set = useCallback((id: string, value: string | string[] | undefined) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  }, []);

  const reset = useCallback(() => setAnswers({}), []);

  const value = useMemo<RehearsalState>(
    () => ({ answers, set, reset, confidence: confidenceScore(answers) }),
    [answers, set, reset],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useRehearsal(): RehearsalState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useRehearsal must be used inside RehearsalProvider");
  return v;
}
