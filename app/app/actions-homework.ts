"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/app/auth";
import { updateDb } from "@/lib/app/store";
import { myStudentIds, teacherProfile } from "@/lib/app/access";
import { notify } from "@/lib/app/notify";
import { parseIstDateTime } from "@/lib/app/format";
import type { Homework } from "@/lib/app/types";

function newId(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export async function assignHomeworkAction(formData: FormData) {
  const teacher = await requireUser("teacher");
  const title = String(formData.get("title") || "").trim();
  const chapter = String(formData.get("chapter") || "").trim();
  const dueRaw = String(formData.get("dueAt") || "");
  const maxScore = Math.min(
    100,
    Math.max(1, Math.round(Number(formData.get("maxScore") || 20))),
  );
  const promptLines = String(formData.get("questions") || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const requested = formData.getAll("studentIds").map(String);

  if (!title || !chapter || !dueRaw || promptLines.length === 0) {
    redirect("/app/teacher-console/homework?error=details");
  }

  const dueAt = parseIstDateTime(dueRaw);
  if (Number.isNaN(dueAt.getTime())) {
    redirect("/app/teacher-console/homework?error=details");
  }

  const created = await updateDb((db) => {
    const profile = teacherProfile(db, teacher.id);
    if (!profile) return 0;
    const allowed = new Set(myStudentIds(db, teacher.id));
    const students = requested.filter((id) => allowed.has(id));
    if (students.length === 0) return 0;

    for (const studentId of students) {
      const homework: Homework = {
        id: newId("hw"),
        studentId,
        title,
        chapter,
        assignedAt: new Date().toISOString(),
        dueAt: dueAt.toISOString(),
        status: "pending",
        maxScore,
        questions: promptLines.map((prompt, index) => ({
          id: `q${index + 1}`,
          prompt,
          type: "short",
        })),
      };
      db.homework.push(homework);

      notify(db, {
        userId: studentId,
        kind: "homework",
        title: `New homework — ${title}`,
        body: `${promptLines.length} questions · due ${dueAt.toLocaleDateString("en-IN")}`,
        href: `/app/homework/${homework.id}`,
      });
    }
    return students.length;
  });

  if (created === 0) redirect("/app/teacher-console/homework?error=students");

  revalidatePath("/app/teacher-console/homework");
  revalidatePath("/app/teacher-console");
  revalidatePath("/app/homework");
  revalidatePath("/app/dashboard");
  redirect("/app/teacher-console/homework?assigned=1");
}
