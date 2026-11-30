"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { authenticate, endSession, getSessionUser, requireUser, startSession } from "@/lib/app/auth";
import { updateDb } from "@/lib/app/store";
import { buildIntelligence, answerQuestion } from "@/lib/app/intelligence";
import { getDb } from "@/lib/app/store";
import { hashPassword } from "@/lib/app/password";
import {
  homeFor,
  myStudentIds,
  teacherUserForProfile,
  teacherUserIdForStudent,
} from "@/lib/app/access";
import { notify, notifyAdmins, notifyStudentTeacher } from "@/lib/app/notify";
import { parseIstDateTime } from "@/lib/app/format";
import { createAuthToken, pruneAuthTokens } from "@/lib/app/tokens";
import { emailPreviewEnabled, sendVerificationEmail } from "@/lib/app/email";
import { parseThreadId, threadIdFor, type Message, type User } from "@/lib/app/types";

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");
  const user = await authenticate(email, password);
  if (!user) {
    redirect("/app/login?error=invalid");
  }
  const status = user.status ?? "active";
  if (status === "pending") redirect("/app/login?error=pending");
  if (status === "rejected") redirect("/app/login?error=rejected");
  if (!user.emailVerifiedAt) redirect("/app/login?error=unverified");
  await startSession(user);
  redirect(homeFor(user.role));
}

export async function logoutAction() {
  await endSession();
  redirect("/app/login");
}

function newUserId() {
  return `usr_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export async function signupAction(formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const grade = Number(formData.get("grade") || 7);

  if (!name || !email || !email.includes("@") || password.length < 6) {
    redirect("/app/signup?error=details");
  }

  const created = await updateDb((db) => {
    if (db.users.some((u) => u.email.toLowerCase() === email)) return null;
    pruneAuthTokens(db);

    const tones = [
      "from-[#f15a29] to-[#ff9a6c]",
      "from-[#5b6cff] to-[#8b9bff]",
      "from-[#0d9488] to-[#5eead4]",
      "from-[#7c3aed] to-[#c4b5fd]",
      "from-[#b45309] to-[#fbbf24]",
    ];
    const user: User = {
      id: newUserId(),
      role: "student",
      name,
      email,
      passwordHash: hashPassword(password),
      grade: Number.isFinite(grade) ? Math.min(10, Math.max(1, Math.round(grade))) : 7,
      status: "pending",
      sessionVersion: 0,
      avatarTone: tones[Math.floor(Math.random() * tones.length)],
      joined: new Date().toISOString(),
    };
    db.users.push(user);
    const raw = createAuthToken(db, user.id, "verify", 24 * 60);
    notifyAdmins(db, {
      kind: "message",
      title: `New student signup — ${name}`,
      body: `Grade ${user.grade} · waiting for email verification, approval and a teacher assignment.`,
      href: "/app/admin",
    });
    return { user, raw };
  });

  if (!created) redirect("/app/signup?error=exists");

  const mail = await sendVerificationEmail(created.user, created.raw);
  const preview =
    mail.previewUrl && emailPreviewEnabled()
      ? `&preview=${encodeURIComponent(mail.previewUrl)}`
      : "";
  redirect(`/app/signup?sent=1${preview}`);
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
      requestedFor: parseIstDateTime(requestedFor).toISOString(),
      reason,
    };
    const teacherUserId = teacherUserForProfile(db, cls.teacherId)?.id;
    if (teacherUserId) {
      notify(db, {
        userId: teacherUserId,
        kind: "reschedule",
        title: `${user.name} requested a reschedule`,
        body: cls.title,
        href: "/app/classes",
      });
    }
  });
  revalidatePath("/app/classes");
  revalidatePath("/app/schedule");
}

export async function resolveReschedule(formData: FormData) {
  const user = await requireUser("teacher");
  const classId = String(formData.get("classId") || "");
  const decision = String(formData.get("decision") || "");
  if (!classId || !["approve", "decline"].includes(decision)) return;

  await updateDb((db) => {
    const cls = db.classes.find((c) => c.id === classId);
    if (!cls || !cls.reschedule) return;
    const profile = db.teachers.find((t) => t.userId === user.id);
    if (!profile || cls.teacherId !== profile.id) return;

    if (decision === "approve") {
      cls.reschedule.status = "approved";
      cls.startsAt = cls.reschedule.requestedFor;
      cls.status = "rescheduled";
    } else {
      cls.reschedule.status = "declined";
    }

    notify(db, {
      userId: cls.studentId,
      kind: "reschedule",
      title:
        decision === "approve"
          ? `Class rescheduled — ${cls.title}`
          : `Reschedule declined — ${cls.title}`,
      body:
        decision === "approve"
          ? "Your teacher approved the new time. Check Live Classes."
          : "Your teacher could not move this class. Message them to find another slot.",
      href: "/app/classes",
    });
  });

  revalidatePath("/app/classes");
  revalidatePath("/app/teacher-console");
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
    notifyStudentTeacher(db, user.id, {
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
  const submittedThread = String(formData.get("threadId") || "");
  if (!text) return;

  await updateDb((db) => {
    let threadId = submittedThread;
    let recipientId: string | undefined;

    if (user.role === "student") {
      const teacherUserId = teacherUserIdForStudent(db, user.id);
      if (!teacherUserId) return;
      threadId = threadIdFor(user.id, teacherUserId);
      recipientId = teacherUserId;
    } else if (user.role === "teacher") {
      const parsed = parseThreadId(submittedThread);
      if (!parsed || !myStudentIds(db, user.id).includes(parsed.studentId)) return;
      recipientId = parsed.studentId;
    } else {
      return;
    }

    const msg: Message = {
      id: `msg_${Date.now()}`,
      threadId,
      from: user.role === "teacher" ? "teacher" : "student",
      text,
      at: new Date().toISOString(),
      read: false,
    };
    db.messages.push(msg);

    if (recipientId) {
      notify(db, {
        userId: recipientId,
        kind: "message",
        title: `New message from ${user.name}`,
        body: text.length > 90 ? `${text.slice(0, 90)}…` : text,
        href: "/app/messages",
      });
    }
  });
  revalidatePath("/app/messages");
  revalidatePath("/app/teacher");
}

export async function markThreadRead(formData: FormData) {
  const user = await getSessionUser();
  if (!user) redirect("/app/login");
  const threadId = String(formData.get("threadId") || "");
  if (!threadId) return;
  const parsed = parseThreadId(threadId);
  if (!parsed) return;

  await updateDb((db) => {
    if (user.role === "student" && parsed.studentId !== user.id) return;
    if (user.role === "teacher" && !myStudentIds(db, user.id).includes(parsed.studentId)) return;
    const incoming = user.role === "teacher" ? "student" : "teacher";
    db.messages
      .filter((m) => m.threadId === threadId && m.from === incoming)
      .forEach((m) => {
        m.read = true;
      });
  });
  revalidatePath("/app/messages");
}

export async function gradeHomework(formData: FormData) {
  const teacher = await requireUser("teacher");
  const homeworkId = String(formData.get("homeworkId") || "");
  const score = Number(formData.get("score") || 0);
  const feedback = String(formData.get("feedback") || "").trim();
  await updateDb((db) => {
    const hw = db.homework.find((h) => h.id === homeworkId);
    if (!hw) return;
    if (!myStudentIds(db, teacher.id).includes(hw.studentId)) return;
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
