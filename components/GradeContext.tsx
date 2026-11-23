"use client";

import * as React from "react";
import { GRADE_KEYS, type GradeKey } from "@/components/courseData";

type GradeState = {
  grade: GradeKey;
  setGrade: (grade: GradeKey) => void;
};

const GradeContext = React.createContext<GradeState | null>(null);

/** Shares the selected grade between course sections on the Courses page. */
export function GradeProvider({ children }: { children: React.ReactNode }) {
  const [grade, setGrade] = React.useState<GradeKey>("4-6");
  const value = React.useMemo(() => ({ grade, setGrade }), [grade]);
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
