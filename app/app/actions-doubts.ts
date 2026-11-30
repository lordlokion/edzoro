"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/app/auth";
import { getDb, updateDb } from "@/lib/app/store";
import { myStudentIds, teacherUserIdForStudent } from "@/lib/app/access";
import { notify, notifyAdmins, notifyStudentTeacher } from "@/lib/app/notify";
import { explainDoubt } from "@/lib/app/doubtAI";
import { saveUpload } from "@/lib/app/uploads";
import type { DoubtReply } from "@/lib/app/types";

function newId(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export async function createDoubt(formData: FormData) {
  const user = await requireUser("student");
  const chapter = String(formData.get("chapter") || "").trim();
  const topic = String(formData.get("topic") || "").trim();
  const text = String(formData.get("text") || "").trim();
  if (!chapter || !text) redirect("/app/doubts?error=1");

  const upload = await saveUpload(formData.get("image") as File | null, { imagesOnly: true });
  if (upload && !upload.ok) redirect(`/app/doubts?error=${encodeURIComponent(upload.error)}`);

  const doubtId = await updateDb((db) => {
    const doubt = {
      id: newId("dbt"),
      studentId: user.id,
      chapter,
      topic: topic || chapter,
      text,
      imageUrl: upload && upload.ok ? upload.url : undefined,
      status: "open" as const,
      createdAt: new Date().toISOString(),
      aiExplanation: explainDoubt(chapter, topic, text),
      replies: [],
    };
    db.doubts.unshift(doubt);
    const teacherUserId = teacherUserIdForStudent(db, user.id);
    if (teacherUserId) {
      notify(db, {
        userId: teacherUserId,
        kind: "doubt",
        title: `New doubt from ${user.name} — ${chapter}`,
        body: topic || text.slice(0, 80),
        href: `/app/doubts/${doubt.id}`,
      });
    } else {
      notifyAdmins(db, {
        kind: "doubt",
        title: `${user.name} needs a mentor for a doubt`,
        body: `${chapter} · assign this student to a teacher.`,
        href: "/app/admin",
      });
    }
    return doubt.id;
  });

  revalidatePath("/app/doubts");
  revalidatePath("/app/teacher-console");
  redirect(`/app/doubts/${doubtId}?created=1`);
}

export async function replyDoubt(formData: FormData) {
  const user = await requireUser();
  const doubtId = String(formData.get("doubtId") || "");
  const text = String(formData.get("text") || "").trim();
  const upload = await saveUpload(formData.get("image") as File | null, { imagesOnly: true });

  if (upload && !upload.ok) redirect(`/app/doubts/${doubtId}?error=${encodeURIComponent(upload.error)}`);
  if (!text && !(upload && upload.ok)) redirect(`/app/doubts/${doubtId}`);

  await updateDb((db) => {
    const doubt = db.doubts.find((d) => d.id === doubtId);
    if (!doubt) return;
    if (user.role === "student" && doubt.studentId !== user.id) return;
    if (user.role === "teacher" && !myStudentIds(db, user.id).includes(doubt.studentId)) return;

    const reply: DoubtReply = {
      id: newId("dbr"),
      from: user.role === "teacher" ? "teacher" : "student",
      text,
      imageUrl: upload && upload.ok ? upload.url : undefined,
      at: new Date().toISOString(),
    };
    doubt.replies.push(reply);
    if (user.role === "teacher" && doubt.status === "open") doubt.status = "answered";

    if (user.role === "teacher") {
      notify(db, {
        userId: doubt.studentId,
        kind: "doubt",
        title: `${user.name} replied to your doubt`,
        body: text.length > 90 ? `${text.slice(0, 90)}…` : text,
        href: `/app/doubts/${doubt.id}`,
      });
    } else {
      notifyStudentTeacher(db, doubt.studentId, {
        kind: "doubt",
        title: `${user.name} added to a doubt thread`,
        body: text.length > 90 ? `${text.slice(0, 90)}…` : text,
        href: `/app/doubts/${doubt.id}`,
      });
    }
  });

  revalidatePath(`/app/doubts/${doubtId}`);
  revalidatePath("/app/doubts");
  redirect(`/app/doubts/${doubtId}?replied=1`);
}

export async function resolveDoubt(formData: FormData) {
  const user = await requireUser();
  const doubtId = String(formData.get("doubtId") || "");

  await updateDb((db) => {
    const doubt = db.doubts.find((d) => d.id === doubtId);
    if (!doubt) return;
    if (user.role === "student" && doubt.studentId !== user.id) return;
    if (user.role === "teacher" && !myStudentIds(db, user.id).includes(doubt.studentId)) return;
    doubt.status = "resolved";
    if (user.role === "teacher") {
      notify(db, {
        userId: doubt.studentId,
        kind: "doubt",
        title: "Your doubt was marked resolved",
        body: doubt.topic,
        href: `/app/doubts/${doubt.id}`,
      });
    }
  });

  revalidatePath(`/app/doubts/${doubtId}`);
  revalidatePath("/app/doubts");
  redirect(`/app/doubts/${doubtId}?resolved=1`);
}

export async function requestAiExplanation(formData: FormData) {
  const user = await requireUser("student");
  const doubtId = String(formData.get("doubtId") || "");
  const db = await getDb();
  const doubt = db.doubts.find((d) => d.id === doubtId && d.studentId === user.id);
  if (!doubt) redirect("/app/doubts");

  await updateDb((db) => {
    const target = db.doubts.find((d) => d.id === doubtId && d.studentId === user.id);
    if (!target) return;
    target.aiExplanation = explainDoubt(target.chapter, target.topic, target.text);
    if (!target.replies.some((r) => r.from === "ai")) {
      target.replies.push({
        id: newId("dbr"),
        from: "ai",
        text: "I added a step-by-step explanation above. Your teacher will still reply with the final answer.",
        at: new Date().toISOString(),
      });
    }
  });

  revalidatePath(`/app/doubts/${doubtId}`);
  redirect(`/app/doubts/${doubtId}?ai=1`);
}
