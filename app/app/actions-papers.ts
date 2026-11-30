"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/app/auth";
import { getDb, updateDb } from "@/lib/app/store";
import { myStudentIds } from "@/lib/app/access";
import { notify } from "@/lib/app/notify";
import { parseIstDateTime } from "@/lib/app/format";
import type { QuestionType, TestPaper, TestQuestion } from "@/lib/app/types";

type DraftQuestion = {
  type?: QuestionType;
  prompt?: string;
  marks?: number;
  chapter?: string;
  topic?: string;
  options?: string[];
  correct?: number;
  modelAnswer?: string;
};

function newId(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export async function createPaperAction(formData: FormData) {
  const teacher = await requireUser("teacher");
  const title = String(formData.get("title") || "").trim();
  const kind = String(formData.get("kind") || "chapter") === "mock" ? "mock" : "chapter";
  const chapter = String(formData.get("chapter") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const durationMins = Math.min(
    240,
    Math.max(5, Math.round(Number(formData.get("durationMins") || 30))),
  );
  const maxAttempts = Math.min(
    10,
    Math.max(1, Math.round(Number(formData.get("maxAttempts") || 1))),
  );
  const opensRaw = String(formData.get("opensAt") || "");
  const dueRaw = String(formData.get("dueAt") || "");
  const opensDate = opensRaw ? parseIstDateTime(opensRaw) : null;
  const dueDate = dueRaw ? parseIstDateTime(dueRaw) : null;
  if (opensDate && Number.isNaN(opensDate.getTime())) {
    redirect("/app/teacher-console/papers/new?error=window");
  }
  if (dueDate && Number.isNaN(dueDate.getTime())) {
    redirect("/app/teacher-console/papers/new?error=window");
  }
  const opensAt = opensDate ? opensDate.toISOString() : undefined;
  const dueAt = dueDate ? dueDate.toISOString() : undefined;

  if (!title || !description) redirect("/app/teacher-console/papers/new?error=details");
  if (opensAt && dueAt && dueAt <= opensAt) {
    redirect("/app/teacher-console/papers/new?error=window");
  }

  let drafts: DraftQuestion[] = [];
  try {
    const parsed = JSON.parse(String(formData.get("questions") || "[]"));
    if (Array.isArray(parsed)) drafts = parsed;
  } catch {
    redirect("/app/teacher-console/papers/new?error=questions");
  }

  if (drafts.length === 0) redirect("/app/teacher-console/papers/new?error=questions");

  const questions: TestQuestion[] = [];
  for (const [index, draft] of drafts.entries()) {
    const type: QuestionType =
      draft.type === "mcq" || draft.type === "descriptive" ? draft.type : "short";
    const prompt = String(draft.prompt || "").trim();
    const marks = Math.min(20, Math.max(1, Math.round(Number(draft.marks) || 1)));
    if (!prompt) redirect("/app/teacher-console/papers/new?error=questions");

    const rawOptions =
      type === "mcq" ? (draft.options ?? []).map((option) => String(option).trim()) : [];
    const correctText =
      type === "mcq" ? rawOptions[Number(draft.correct)] : undefined;
    const options = type === "mcq" ? rawOptions.filter(Boolean) : undefined;
    const correct =
      type === "mcq" && correctText ? options!.indexOf(correctText) : undefined;

    if (type === "mcq" && (!options || options.length < 2)) {
      redirect("/app/teacher-console/papers/new?error=mcq");
    }
    if (type === "mcq" && (correct === undefined || correct < 0)) {
      redirect("/app/teacher-console/papers/new?error=mcq");
    }

    questions.push({
      id: `q_${Date.now().toString(36)}_${index}`,
      type,
      prompt,
      marks,
      chapter: String(draft.chapter || chapter || "Mathematics").trim() || "Mathematics",
      topic: String(draft.topic || "").trim() || undefined,
      options,
      correct,
      modelAnswer: String(draft.modelAnswer || "").trim() || undefined,
    });
  }

  const db = await getDb();
  const allowed = new Set(myStudentIds(db, teacher.id));
  const requested = formData.getAll("studentIds").map(String);
  const assignedTo = requested.filter((id) => allowed.has(id));

  if (assignedTo.length === 0) {
    redirect("/app/teacher-console/papers/new?error=students");
  }

  const paperId = newId("paper");
  await updateDb((db) => {
    const paper: TestPaper = {
      id: paperId,
      title,
      kind,
      chapter: kind === "chapter" ? chapter || questions[0]?.chapter : undefined,
      description,
      durationMins,
      questions,
      classAverage: 0,
      published: true,
      createdBy: teacher.id,
      assignedTo,
      opensAt,
      dueAt,
      maxAttempts,
    };
    db.papers.push(paper);

    for (const studentId of assignedTo) {
      notify(db, {
        userId: studentId,
        kind: "test",
        title: `New paper assigned — ${title}`,
        body: `${questions.length} questions · ${durationMins} minutes${
          dueAt ? ` · due ${new Date(dueAt).toLocaleDateString("en-IN")}` : ""
        }`,
        href: `/app/tests/${paper.id}`,
      });
    }
  });

  revalidatePath("/app/teacher-console");
  revalidatePath("/app/teacher-console/papers");
  revalidatePath("/app/tests");
  redirect("/app/teacher-console/papers?created=1");
}

export async function setPaperPublishedAction(formData: FormData) {
  const teacher = await requireUser("teacher");
  const paperId = String(formData.get("paperId") || "");
  const published = String(formData.get("published") || "") === "1";
  await updateDb((db) => {
    const paper = db.papers.find((p) => p.id === paperId && p.createdBy === teacher.id);
    if (paper) paper.published = published;
  });
  revalidatePath("/app/teacher-console/papers");
  revalidatePath("/app/tests");
}
