"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { authenticate, endSession, getSessionUser, requireUser, startSession } from "@/lib/app/auth";
import { updateDb } from "@/lib/app/store";
import { buildIntelligence, answerQuestion } from "@/lib/app/intelligence";
import { getDb } from "@/lib/app/store";
import { notify } from "@/lib/app/notify";
import { STUDENT_ID, TEACHER_USER_ID, type Message } from "@/lib/app/types";

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");
  const user = await authenticate(email, password);
  if (!user) {
    redirect("/app/login?error=1");
  }
  await startSession(user);
  redirect(user.role === "teacher" ? "/app/teacher-console" : "/app/dashboard");
}

export async function logoutAction() {
  await endSession();
  redirect("/app/login");
}

export async function requestReschedule(formData: FormData) {
  const user = await requireUser("student");
  const classId = String(formData.get("classId") || "");
  const requestedFor = String(formData.get("requestedFor") || "");
  const reason = String(formData.get("reason") || "").trim();
  if (!classId || !requestedFor || !reason) return;

  await updateDb((db) => {
    const cls = db.classes.find((c) => c.id === classId && c.studentId === user.id);
    if (!cls) return;
    cls.reschedule = {
      status: "pending",
      requestedFor: new Date(requestedFor).toISOString(),
      reason,
    };
    notify(db, {
      userId: TEACHER_USER_ID,
      kind: "reschedule",
      title: `${user.name} requested a reschedule`,
      body: cls.title,
      href: "/app/classes",
    });
  });
  revalidatePath("/app/classes");
  revalidatePath("/app/schedule");
}

export async function toggleBookmark(formData: FormData) {
  const user = await requireUser("student");
  const recordingId = String(formData.get("recordingId") || "");
  await updateDb((db) => {
    const rec = db.recordings.find((r) => r.id === recordingId && r.studentId === user.id);
    if (rec) rec.bookmarked = !rec.bookmarked;
  });
  revalidatePath("/app/recordings");
}

export async function submitHomework(formData: FormData) {
  const user = await requireUser("student");
  const homeworkId = String(formData.get("homeworkId") || "");
  const answers: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (key.startsWith("q_")) answers[key.slice(2)] = String(value);
  }
  await updateDb((db) => {
    const hw = db.homework.find((h) => h.id === homeworkId && h.studentId === user.id);
    if (!hw) return;
    hw.answers = { ...hw.answers, ...answers };
    hw.status = new Date(hw.dueAt).getTime() < Date.now() ? "late" : "submitted";
    hw.submittedAt = new Date().toISOString();
    notify(db, {
      userId: TEACHER_USER_ID,
      kind: "homework",
      title: `${user.name} submitted ${hw.title}`,
      body: `${hw.questions.length} answers are ready to review.`,
      href: "/app/teacher-console",
    });
  });
  revalidatePath("/app/homework");
  revalidatePath("/app/dashboard");
  redirect(`/app/homework/${homeworkId}?submitted=1`);
}

export async function sendMessage(formData: FormData) {
  const user = await getSessionUser();
  if (!user) redirect("/app/login");
  const text = String(formData.get("text") || "").trim();
  const threadId = String(formData.get("threadId") || "thr_aarav_priya");
  if (!text) return;
  await updateDb((db) => {
    const msg: Message = {
      id: `msg_${Date.now()}`,
      threadId,
      from: user.role === "teacher" ? "teacher" : "student",
      text,
      at: new Date().toISOString(),
      read: false,
    };
    db.messages.push(msg);
    notify(db, {
      userId: user.role === "teacher" ? STUDENT_ID : TEACHER_USER_ID,
      kind: "message",
      title: `New message from ${user.name}`,
      body: text.length > 90 ? `${text.slice(0, 90)}…` : text,
      href: "/app/messages",
    });
  });
  revalidatePath("/app/messages");
  revalidatePath("/app/teacher");
}

export async function markThreadRead() {
  const user = await getSessionUser();
  if (!user) redirect("/app/login");
  await updateDb((db) => {
    db.messages
      .filter((m) => m.from !== (user.role === "teacher" ? "teacher" : "student"))
      .forEach((m) => {
        m.read = true;
      });
  });
  revalidatePath("/app/messages");
}

export async function gradeHomework(formData: FormData) {
  await requireUser("teacher");
  const homeworkId = String(formData.get("homeworkId") || "");
  const score = Number(formData.get("score") || 0);
  const feedback = String(formData.get("feedback") || "").trim();
  await updateDb((db) => {
    const hw = db.homework.find((h) => h.id === homeworkId);
    if (!hw) return;
    hw.status = "graded";
    hw.score = Math.max(0, Math.min(hw.maxScore, Math.round(score)));
    hw.feedback = feedback || "Good effort — keep practising.";
    notify(db, {
      userId: hw.studentId,
      kind: "homework",
      title: `Homework graded — ${hw.title} (${hw.score}/${hw.maxScore})`,
      body: hw.feedback,
      href: `/app/homework/${hw.id}`,
    });
  });
  revalidatePath("/app/teacher-console");
  revalidatePath("/app/homework");
  redirect("/app/teacher-console?graded=1");
}

export async function askEdzoro(question: string): Promise<string> {
  const user = await requireUser("student");
  const db = await getDb();
  const intel = buildIntelligence(db, user.id);
  const teacher = db.teachers.find((t) => t.id === user.teacherId);
  return answerQuestion(question, intel, teacher?.name ?? "your teacher");
}
