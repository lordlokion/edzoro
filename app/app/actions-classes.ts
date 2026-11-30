"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/app/auth";
import { updateDb } from "@/lib/app/store";
import { myStudentIds, teacherProfile } from "@/lib/app/access";
import { notify } from "@/lib/app/notify";
import { parseIstDateTime } from "@/lib/app/format";
import type { ClassSession } from "@/lib/app/types";

function newId(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

function validMeetingUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export async function scheduleClassAction(formData: FormData) {
  const teacher = await requireUser("teacher");
  const title = String(formData.get("title") || "").trim();
  const chapter = String(formData.get("chapter") || "").trim();
  const startsRaw = String(formData.get("startsAt") || "");
  const durationMins = Math.min(
    180,
    Math.max(15, Math.round(Number(formData.get("durationMins") || 45))),
  );
  const joinUrl = String(formData.get("joinUrl") || "").trim();
  const topicNote = String(formData.get("topicNote") || "").trim();
  const requested = formData.getAll("studentIds").map(String);

  if (!title || !chapter || !startsRaw || !validMeetingUrl(joinUrl)) {
    redirect("/app/teacher-console/classes?error=details");
  }

  const startsAt = parseIstDateTime(startsRaw);
  if (Number.isNaN(startsAt.getTime())) {
    redirect("/app/teacher-console/classes?error=details");
  }

  const created = await updateDb((db) => {
    const profile = teacherProfile(db, teacher.id);
    if (!profile) return 0;
    const allowed = new Set(myStudentIds(db, teacher.id));
    const students = requested.filter((id) => allowed.has(id));
    if (students.length === 0) return 0;

    for (const studentId of students) {
      const session: ClassSession = {
        id: newId("cls"),
        studentId,
        teacherId: profile.id,
        title,
        chapter,
        startsAt: startsAt.toISOString(),
        durationMins,
        status: "upcoming",
        joinUrl,
        createdBy: teacher.id,
        topicNote: topicNote || undefined,
      };
      db.classes.push(session);

      notify(db, {
        userId: studentId,
        kind: "class",
        title: `New class — ${title}`,
        body: `${startsAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })} · ${durationMins} min`,
        href: "/app/classes",
      });
    }
    return students.length;
  });

  if (created === 0) redirect("/app/teacher-console/classes?error=students");

  revalidatePath("/app/teacher-console/classes");
  revalidatePath("/app/classes");
  revalidatePath("/app/schedule");
  redirect("/app/teacher-console/classes?scheduled=1");
}

export async function updateClassLinkAction(formData: FormData) {
  const teacher = await requireUser("teacher");
  const classId = String(formData.get("classId") || "");
  const joinUrl = String(formData.get("joinUrl") || "").trim();
  if (!validMeetingUrl(joinUrl)) return;

  await updateDb((db) => {
    const profile = teacherProfile(db, teacher.id);
    const session = db.classes.find((c) => c.id === classId);
    if (!profile || !session || session.teacherId !== profile.id) return;
    session.joinUrl = joinUrl;
    notify(db, {
      userId: session.studentId,
      kind: "class",
      title: `Meeting link updated — ${session.title}`,
      body: "Open Live Classes to join with the new link.",
      href: "/app/classes",
    });
  });

  revalidatePath("/app/teacher-console/classes");
  revalidatePath("/app/classes");
}

export async function cancelClassAction(formData: FormData) {
  const teacher = await requireUser("teacher");
  const classId = String(formData.get("classId") || "");
  await updateDb((db) => {
    const profile = teacherProfile(db, teacher.id);
    const session = db.classes.find((c) => c.id === classId);
    if (!profile || !session || session.teacherId !== profile.id) return;
    session.status = "cancelled";
    notify(db, {
      userId: session.studentId,
      kind: "class",
      title: `Class cancelled — ${session.title}`,
      body: "Your mentor will share a new time.",
      href: "/app/classes",
    });
  });
  revalidatePath("/app/teacher-console/classes");
  revalidatePath("/app/classes");
}

export async function markClassAction(formData: FormData) {
  const teacher = await requireUser("teacher");
  const classId = String(formData.get("classId") || "");
  const status = String(formData.get("status") || "");
  if (status !== "completed" && status !== "missed") return;

  await updateDb((db) => {
    const profile = teacherProfile(db, teacher.id);
    const session = db.classes.find((c) => c.id === classId);
    if (!profile || !session || session.teacherId !== profile.id) return;
    if (new Date(session.startsAt).getTime() > Date.now()) return;

    session.status = status;
    notify(db, {
      userId: session.studentId,
      kind: "attendance",
      title:
        status === "completed"
          ? `Marked present — ${session.title}`
          : `Missed class — ${session.title}`,
      body:
        status === "completed"
          ? "Your attendance is recorded. The recording will appear in your library."
          : "Your mentor marked this session as missed. Watch the recording and catch up.",
      href: "/app/classes",
    });
  });

  revalidatePath("/app/teacher-console/classes");
  revalidatePath("/app/classes");
  revalidatePath("/app/intelligence");
  revalidatePath("/app/dashboard");
}
