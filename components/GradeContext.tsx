"use client";

import * as React from "react";
import { GRADE_KEYS, type GradeKey, type TierKey } from "@/components/courseData";

type GradeState = {
  grade: GradeKey;
  setGrade: (grade: GradeKey) => void;
  tier: TierKey;
  setTier: (tier: TierKey) => void;
};

const GradeContext = React.createContext<GradeState | null>(null);

/**
 * Shares the selected grade and plan tier between the pricing cards and the
 * detailed syllabus, so picking a grade (or clicking "View syllabus" on a plan)
 * updates both sections at once.
 */
export function GradeProvider({ children }: { children: React.ReactNode }) {
  const [grade, setGrade] = React.useState<GradeKey>("4-6");
  const [tier, setTier] = React.useState<TierKey>("apprentice");

  const value = React.useMemo(
    () => ({ grade, setGrade, tier, setTier }),
    [grade, tier],
  );

  return <GradeContext.Provider value={value}>{children}</GradeContext.Provider>;
}

export function useGrade() {
  const ctx = React.useContext(GradeContext);
  if (!ctx) {
    throw new Error("useGrade must be used inside <GradeProvider>");
  }
  return ctx;
}

export { GRADE_KEYS };
