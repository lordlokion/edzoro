"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/app/auth";
import { getDb, updateDb } from "@/lib/app/store";
import { myStudentIds, paperAvailability, teacherUserIdForStudent } from "@/lib/app/access";
import { notify } from "@/lib/app/notify";
import { attemptTotal, isFullyGraded, paperMax, writtenPending } from "@/lib/app/tests";
import type { TestAttempt } from "@/lib/app/types";

function newId(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export async function startTest(formData: FormData) {
  const user = await requireUser("student");
  const testId = String(formData.get("testId") || "");

  const outcome = await updateDb((db) => {
    const paper = db.papers.find((p) => p.id === testId && p.published);
    if (!paper) return { attempt: null, reason: "missing" as const };

    const existing = db.attempts.find(
      (a) => a.testId === testId && a.studentId === user.id && a.status === "in_progress",
    );
    if (existing) return { attempt: existing, reason: null };

    const availability = paperAvailability(paper, db.attempts, user.id);
    if (!availability.open) return { attempt: null, reason: availability.reason };

    const attempt: TestAttempt = {
      id: newId("att"),
      testId,
      studentId: user.id,
      startedAt: new Date().toISOString(),
      answers: {},
      status: "in_progress",
    };
    db.attempts.push(attempt);
    return { attempt, reason: null };
  });

  if (!outcome.attempt) {
    redirect(`/app/tests?error=${outcome.reason ?? "unavailable"}`);
  }
  revalidatePath("/app/tests");
  redirect(`/app/tests/${testId}/attempt`);
}

export async function submitTest(formData: FormData) {
  const user = await requireUser("student");
  const attemptId = String(formData.get("attemptId") || "");

  const result = await updateDb((db) => {
    const attempt = db.attempts.find(
      (a) => a.id === attemptId && a.studentId === user.id && a.status === "in_progress",
    );
    if (!attempt) return null;
    const paper = db.papers.find((p) => p.id === attempt.testId);
    if (!paper) return null;

    const answers: Record<string, string> = {};
    for (const q of paper.questions) {
      const value = formData.get(`q_${q.id}`);
      if (value !== null) answers[q.id] = String(value).trim();
    }

    attempt.answers = answers;
    attempt.submittedAt = new Date().toISOString();
    attempt.status = isFullyGraded(paper, attempt) ? "graded" : "submitted";

    if (attempt.status === "graded") {
      notify(db, {
        userId: user.id,
        kind: "test",
        title: `${paper.title} — ${attemptTotal(paper, attempt)}/${paperMax(paper)}`,
        body: "Every question was auto-evaluated. Open your result analysis.",
        href: `/app/tests/result/${attempt.id}`,
      });
    } else {
      const teacherUserId =
        paper.createdBy &&
        db.users.some((u) => u.id === paper.createdBy && u.role === "teacher")
          ? paper.createdBy
          : teacherUserIdForStudent(db, user.id);
      if (teacherUserId) {
        notify(db, {
          userId: teacherUserId,
          kind: "test",
          title: `${user.name} submitted ${paper.title}`,
          body: `${writtenPending(paper, attempt)} written answers are waiting for your marks.`,
          href: `/app/teacher-console/tests/${attempt.id}`,
        });
      }
    }

    return { attemptId: attempt.id };
  });

  if (!result) redirect("/app/tests");
  revalidatePath("/app/tests");
  revalidatePath("/app/teacher-console");
  redirect(`/app/tests/result/${result.attemptId}?submitted=1`);
}

export async function gradeTestAttempt(formData: FormData) {
  const teacher = await requireUser("teacher");
  const attemptId = String(formData.get("attemptId") || "");
  const feedback = String(formData.get("feedback") || "").trim();

  await updateDb((db) => {
    const attempt = db.attempts.find((a) => a.id === attemptId);
    if (!attempt) return;
    if (!myStudentIds(db, teacher.id).includes(attempt.studentId)) return;
    const paper = db.papers.find((p) => p.id === attempt.testId);
    if (!paper) return;

    const marks: Record<string, number> = { ...(attempt.questionMarks ?? {}) };
    for (const q of paper.questions) {
      if (q.type === "mcq") continue;
      const raw = formData.get(`m_${q.id}`);
      if (raw === null) continue;
      const value = Math.max(0, Math.min(q.marks, Math.round(Number(raw) || 0)));
      marks[q.id] = value;
    }

    attempt.questionMarks = marks;
    attempt.feedback = feedback || attempt.feedback;
    attempt.status = "graded";
    attempt.gradedAt = new Date().toISOString();

    notify(db, {
      userId: attempt.studentId,
      kind: "test",
      title: `${paper.title} graded — ${attemptTotal(paper, attempt)}/${paperMax(paper)}`,
      body: attempt.feedback,
      href: `/app/tests/result/${attempt.id}`,
    });
  });

  revalidatePath("/app/teacher-console");
  revalidatePath("/app/tests");
  redirect(`/app/teacher-console?gradedTest=1`);
}

/** Small helper used by the teacher console to count ungraded written papers. */
export async function pendingTestCount() {
  const db = await getDb();
  return db.attempts.filter((a) => a.status === "submitted").length;
}
