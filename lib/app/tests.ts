import type { TestAttempt, TestPaper, TestQuestion } from "@/lib/app/types";

/** Marks an objective question earns from the stored answer. */
export function objectiveMark(q: TestQuestion, attempt: TestAttempt): number {
  if (q.type !== "mcq") return 0;
  return Number(attempt.answers[q.id]) === q.correct ? q.marks : 0;
}

/** Marks awarded for a question, or `undefined` when a written answer is ungraded. */
export function awardedMark(q: TestQuestion, attempt: TestAttempt): number | undefined {
  if (q.type === "mcq") return objectiveMark(q, attempt);
  const mark = attempt.questionMarks?.[q.id];
  return typeof mark === "number" ? mark : undefined;
}

export function paperMax(paper: TestPaper): number {
  return paper.questions.reduce((sum, q) => sum + q.marks, 0);
}

export function objectiveMax(paper: TestPaper): number {
  return paper.questions
    .filter((q) => q.type === "mcq")
    .reduce((sum, q) => sum + q.marks, 0);
}

export function writtenMax(paper: TestPaper): number {
  return paperMax(paper) - objectiveMax(paper);
}

/** Objective marks earned instantly, without waiting for a teacher. */
export function autoScore(paper: TestPaper, attempt: TestAttempt): number {
  return paper.questions.reduce((sum, q) => sum + objectiveMark(q, attempt), 0);
}

/** Total marks including any written questions the teacher has graded. */
export function attemptTotal(paper: TestPaper, attempt: TestAttempt): number {
  return paper.questions.reduce((sum, q) => sum + (awardedMark(q, attempt) ?? 0), 0);
}

export function writtenPending(paper: TestPaper, attempt: TestAttempt): number {
  return paper.questions.filter((q) => q.type !== "mcq" && awardedMark(q, attempt) === undefined)
    .length;
}

export function isFullyGraded(paper: TestPaper, attempt: TestAttempt): boolean {
  return writtenPending(paper, attempt) === 0;
}

export type ChapterResult = { chapter: string; earned: number; max: number };

export function chapterBreakdown(paper: TestPaper, attempt: TestAttempt): ChapterResult[] {
  const map = new Map<string, ChapterResult>();
  for (const q of paper.questions) {
    const entry = map.get(q.chapter) ?? { chapter: q.chapter, earned: 0, max: 0 };
    entry.max += q.marks;
    entry.earned += awardedMark(q, attempt) ?? 0;
    map.set(q.chapter, entry);
  }
  return [...map.values()].sort((a, b) => a.chapter.localeCompare(b.chapter));
}

export function correctCount(paper: TestPaper, attempt: TestAttempt): number {
  return paper.questions.filter((q) => q.type === "mcq" && objectiveMark(q, attempt) === q.marks)
    .length;
}

export function mcqCount(paper: TestPaper): number {
  return paper.questions.filter((q) => q.type === "mcq").length;
}

export function timeTakenMins(attempt: TestAttempt): number | null {
  if (!attempt.submittedAt) return null;
  return Math.max(
    1,
    Math.round(
      (new Date(attempt.submittedAt).getTime() - new Date(attempt.startedAt).getTime()) / 60000,
    ),
  );
}

export function scoreTone(percent: number) {
  if (percent >= 80) return { text: "text-[#16a34a]", bar: "bg-[#22c55e]", bg: "bg-[#f0fdf4]" };
  if (percent >= 60) return { text: "text-[#d97706]", bar: "bg-[#f59e0b]", bg: "bg-[#fffbeb]" };
  return { text: "text-[#dc2626]", bar: "bg-[#f15a29]", bg: "bg-[#fef2f2]" };
}

export const questionTypeLabel: Record<TestQuestion["type"], string> = {
  mcq: "Multiple choice",
  short: "Short answer",
  descriptive: "Descriptive",
};
