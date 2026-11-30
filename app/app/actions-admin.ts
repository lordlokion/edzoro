"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/app/auth";
import { updateDb } from "@/lib/app/store";
import { hashPassword } from "@/lib/app/password";
import { notify } from "@/lib/app/notify";
import { createAuthToken, pruneAuthTokens, tokenIssuedWithin } from "@/lib/app/tokens";
import { emailPreviewEnabled, sendVerificationEmail } from "@/lib/app/email";
import { saveUpload } from "@/lib/app/uploads";
import {
  parseThreadId,
  type ResourceKind,
  type Teacher,
  type User,
} from "@/lib/app/types";

const RESOURCE_KINDS: ResourceKind[] = ["formula", "notes", "questions", "worksheet", "pdf"];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SLOT_KINDS = ["class", "available", "blocked"] as const;

function newId(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

function cleanEmail(value: FormDataEntryValue | null) {
  return String(value || "").trim().toLowerCase();
}

function cleanText(value: FormDataEntryValue | null) {
  return String(value || "").trim();
}

function safeGrade(value: FormDataEntryValue | null) {
  const grade = Number(value || 7);
  return Number.isFinite(grade) ? Math.min(10, Math.max(1, Math.round(grade))) : 7;
}

function requiredGrade(value: FormDataEntryValue | null) {
  const grade = Number(value || 0);
  return Number.isFinite(grade) && grade >= 1 && grade <= 10
    ? Math.round(grade)
    : 0;
}

const tones = [
  "from-[#f15a29] to-[#ff9a6c]",
  "from-[#5b6cff] to-[#8b9bff]",
  "from-[#0d9488] to-[#5eead4]",
  "from-[#7c3aed] to-[#c4b5fd]",
  "from-[#b45309] to-[#fbbf24]",
];

export async function approveStudentAction(formData: FormData) {
  await requireUser("admin");
  const studentId = String(formData.get("studentId") || "");
  const teacherId = String(formData.get("teacherId") || "");

  const result = await updateDb((db) => {
    const student = db.users.find((u) => u.id === studentId && u.role === "student");
    const profile = db.teachers.find((t) => t.id === teacherId);
    if (!student || !profile) return "missing" as const;
    if (!student.emailVerifiedAt) return "unverified" as const;

    student.status = "active";
    student.teacherId = profile.id;

    notify(db, {
      userId: student.id,
      kind: "message",
      title: "Your Edzoro account is approved",
      body: `You are assigned to ${profile.name}. Your dashboard is ready.`,
      href: "/app/dashboard",
    });
    notify(db, {
      userId: profile.userId,
      kind: "message",
      title: `New student assigned — ${student.name}`,
      body: `Grade ${student.grade ?? "—"} · approve their work and schedule their first class.`,
      href: "/app/teacher-console",
    });
    return "ok" as const;
  });

  revalidatePath("/app/admin");
  if (result === "unverified") redirect("/app/admin?error=unverified");
  if (result === "missing") redirect("/app/admin?error=details");
  redirect("/app/admin?approved=1");
}

export async function rejectStudentAction(formData: FormData) {
  await requireUser("admin");
  const studentId = String(formData.get("studentId") || "");
  await updateDb((db) => {
    const student = db.users.find((u) => u.id === studentId && u.role === "student");
    if (student) student.status = "rejected";
  });
  revalidatePath("/app/admin");
  redirect("/app/admin?rejected=1");
}

export async function assignTeacherAction(formData: FormData) {
  await requireUser("admin");
  const studentId = String(formData.get("studentId") || "");
  const teacherId = String(formData.get("teacherId") || "");

  const result = await updateDb((db) => {
    const student = db.users.find((u) => u.id === studentId && u.role === "student");
    if (!student) return "missing" as const;

    if (!teacherId) {
      if (student.teacherId) {
        student.teacherId = undefined;
        notify(db, {
          userId: student.id,
          kind: "message",
          title: "Mentor assignment paused",
          body: "An admin will assign a new mentor soon.",
          href: "/app/dashboard",
        });
      }
      return "ok" as const;
    }

    const profile = db.teachers.find((t) => t.id === teacherId);
    if (!profile) return "missing" as const;

    const changed = student.teacherId !== profile.id;
    student.teacherId = profile.id;
    if (changed) {
      notify(db, {
        userId: student.id,
        kind: "message",
        title: `Your mentor is now ${profile.name}`,
        body: "Your classes, homework and papers will come from your new mentor.",
        href: "/app/dashboard",
      });
      notify(db, {
        userId: profile.userId,
        kind: "message",
        title: `Student assigned — ${student.name}`,
        body: `Grade ${student.grade ?? "—"}`,
        href: "/app/teacher-console",
      });
    }
    return "ok" as const;
  });

  revalidatePath("/app/admin");
  if (result === "missing") redirect("/app/admin?error=details");
  redirect("/app/admin?assigned=1");
}

export async function createStudentAction(formData: FormData) {
  await requireUser("admin");
  const name = cleanText(formData.get("name"));
  const email = cleanEmail(formData.get("email"));
  const password = String(formData.get("password") || "");
  const grade = safeGrade(formData.get("grade"));
  const teacherId = String(formData.get("teacherId") || "");

  if (!name || !email.includes("@") || password.length < 6) {
    redirect("/app/admin?error=details");
  }

  const created = await updateDb((db) => {
    if (db.users.some((u) => u.email.toLowerCase() === email)) return null;
    const profile = teacherId ? db.teachers.find((t) => t.id === teacherId) : undefined;

    const student: User = {
      id: newId("usr"),
      role: "student",
      name,
      email,
      passwordHash: hashPassword(password),
      grade,
      teacherId: profile?.id,
      status: "active",
      emailVerifiedAt: new Date().toISOString(),
      sessionVersion: 0,
      avatarTone: tones[Math.floor(Math.random() * tones.length)],
      joined: new Date().toISOString(),
    };
    db.users.push(student);

    notify(db, {
      userId: student.id,
      kind: "message",
      title: "Welcome to Edzoro",
      body: profile
        ? `Your account is ready and ${profile.name} is your mentor.`
        : "Your account is ready. An admin will assign your mentor.",
      href: "/app/dashboard",
    });
    if (profile) {
      notify(db, {
        userId: profile.userId,
        kind: "message",
        title: `New student assigned — ${student.name}`,
        body: `Grade ${student.grade}`,
        href: "/app/teacher-console",
      });
    }
    return student.id;
  });

  if (!created) redirect("/app/admin?error=exists");
  revalidatePath("/app/admin");
  redirect(`/app/admin/users/${created}?created=1`);
}

export async function createTeacherAction(formData: FormData) {
  await requireUser("admin");
  const name = cleanText(formData.get("name"));
  const email = cleanEmail(formData.get("email"));
  const password = String(formData.get("password") || "");
  const headline = cleanText(formData.get("headline"));
  const bio = cleanText(formData.get("bio"));
  const specialties = String(formData.get("specialties") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const years = Number(formData.get("years") || 1);

  if (!name || !email.includes("@") || password.length < 6) {
    redirect("/app/admin?error=details");
  }

  const created = await updateDb((db) => {
    if (db.users.some((u) => u.email.toLowerCase() === email)) return null;

    const userId = newId("usr");
    const profileId = newId("tch");
    const user: User = {
      id: userId,
      role: "teacher",
      name,
      email,
      passwordHash: hashPassword(password),
      status: "active",
      emailVerifiedAt: new Date().toISOString(),
      sessionVersion: 0,
      avatarTone: "from-[#5b6cff] to-[#8b9bff]",
      joined: new Date().toISOString(),
    };
    const profile: Teacher = {
      id: profileId,
      userId,
      name,
      headline: headline || "Mathematics mentor",
      bio: bio || "Edzoro mathematics mentor.",
      rating: 5,
      reviews: 0,
      years: Number.isFinite(years) ? Math.max(1, Math.round(years)) : 1,
      specialties: specialties.length ? specialties : ["Mathematics"],
      availability: [],
    };
    db.users.push(user);
    db.teachers.push(profile);

    notify(db, {
      userId,
      kind: "message",
      title: "Welcome to the Edzoro mentor workspace",
      body: "The admin will assign students to you. You can already create papers and schedule classes.",
      href: "/app/teacher-console",
    });
    return userId;
  });

  if (!created) redirect("/app/admin?error=exists");
  revalidatePath("/app/admin");
  redirect(`/app/admin/users/${created}?created=1`);
}

export async function updateUserAction(formData: FormData) {
  const admin = await requireUser("admin");
  const userId = String(formData.get("userId") || "");
  const name = cleanText(formData.get("name"));
  const email = cleanEmail(formData.get("email"));
  const grade = safeGrade(formData.get("grade"));
  const teacherId = String(formData.get("teacherId") || "");
  const statusRaw = String(formData.get("status") || "active");
  const status = statusRaw === "pending" || statusRaw === "rejected" ? statusRaw : "active";

  if (!name || !email.includes("@")) {
    redirect(`/app/admin/users/${userId}?error=details`);
  }

  const result = await updateDb((db) => {
    const user = db.users.find((u) => u.id === userId);
    if (!user) return "missing" as const;
    if (user.id === admin.id && status !== "active") return "self" as const;
    if (db.users.some((u) => u.id !== userId && u.email.toLowerCase() === email)) {
      return "exists" as const;
    }

    const emailChanged = user.email.toLowerCase() !== email;
    user.name = name;
    user.email = email;
    user.status = status;
    if (user.role === "student") {
      user.grade = grade;
      user.teacherId =
        teacherId && db.teachers.some((t) => t.id === teacherId) ? teacherId : undefined;
    }
    if (emailChanged) {
      // Changing the address invalidates the old verification.
      user.emailVerifiedAt = undefined;
    }
    if (user.role === "teacher") {
      const profile = db.teachers.find((t) => t.userId === user.id);
      if (profile) profile.name = name;
    }
    return emailChanged ? ("email" as const) : ("ok" as const);
  });

  if (result === "missing") redirect("/app/admin?error=details");
  if (result === "self") redirect(`/app/admin/users/${userId}?error=self`);
  if (result === "exists") redirect(`/app/admin/users/${userId}?error=exists`);
  revalidatePath("/app/admin");
  revalidatePath(`/app/admin/users/${userId}`);
  redirect(
    `/app/admin/users/${userId}?${result === "email" ? "emailChanged=1" : "saved=1"}`,
  );
}

export async function updateTeacherProfileAction(formData: FormData) {
  await requireUser("admin");
  const userId = String(formData.get("userId") || "");
  const headline = cleanText(formData.get("headline"));
  const bio = cleanText(formData.get("bio"));
  const specialties = String(formData.get("specialties") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const years = Number(formData.get("years") || 1);

  await updateDb((db) => {
    const user = db.users.find((u) => u.id === userId && u.role === "teacher");
    if (!user) return;
    const profile = db.teachers.find((t) => t.userId === user.id);
    if (!profile) return;
    profile.headline = headline || "Mathematics mentor";
    profile.bio = bio || "Edzoro mathematics mentor.";
    profile.specialties = specialties.length ? specialties : ["Mathematics"];
    profile.years = Number.isFinite(years) ? Math.max(1, Math.round(years)) : 1;
    profile.name = user.name;
  });

  revalidatePath(`/app/admin/users/${userId}`);
  redirect(`/app/admin/users/${userId}?saved=1`);
}

export async function resetUserPasswordAction(formData: FormData) {
  await requireUser("admin");
  const userId = String(formData.get("userId") || "");
  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirm") || "");

  if (password.length < 6) redirect(`/app/admin/users/${userId}?error=weak`);
  if (password !== confirm) redirect(`/app/admin/users/${userId}?error=mismatch`);

  await updateDb((db) => {
    const user = db.users.find((u) => u.id === userId);
    if (!user) return;
    user.passwordHash = hashPassword(password);
    user.sessionVersion = (user.sessionVersion ?? 0) + 1;
    notify(db, {
      userId: user.id,
      kind: "message",
      title: "Password reset by Edzoro",
      body: "An admin set a new password for your account. Sign in with the new password.",
      href: "/app/login",
    });
  });

  revalidatePath(`/app/admin/users/${userId}`);
  redirect(`/app/admin/users/${userId}?password=1`);
}

export async function verifyUserEmailAction(formData: FormData) {
  await requireUser("admin");
  const userId = String(formData.get("userId") || "");

  await updateDb((db) => {
    const user = db.users.find((u) => u.id === userId);
    if (!user) return;
    user.emailVerifiedAt = new Date().toISOString();
    notify(db, {
      userId: user.id,
      kind: "message",
      title: "Email verified",
      body: "An admin confirmed your email address.",
      href: "/app/login",
    });
  });

  revalidatePath("/app/admin");
  revalidatePath(`/app/admin/users/${userId}`);
  redirect(`/app/admin/users/${userId}?verified=1`);
}

export async function resendUserVerificationAction(formData: FormData) {
  await requireUser("admin");
  const userId = String(formData.get("userId") || "");

  const payload = await updateDb((db) => {
    pruneAuthTokens(db);
    const user = db.users.find((u) => u.id === userId);
    if (!user || user.emailVerifiedAt) return null;
    if (tokenIssuedWithin(db, user.id, "verify", 2)) return null;
    const raw = createAuthToken(db, user.id, "verify", 24 * 60);
    return { user, raw };
  });

  if (!payload) redirect(`/app/admin/users/${userId}?resent=0`);

  const mail = await sendVerificationEmail(payload.user, payload.raw);
  const preview =
    mail.previewUrl && emailPreviewEnabled()
      ? `&preview=${encodeURIComponent(mail.previewUrl)}`
      : "";
  redirect(`/app/admin/users/${userId}?resent=1${preview}`);
}

export async function deleteUserAction(formData: FormData) {
  const admin = await requireUser("admin");
  const userId = String(formData.get("userId") || "");

  const result = await updateDb((db) => {
    const user = db.users.find((u) => u.id === userId);
    if (!user) return "missing" as const;
    if (user.id === admin.id) return "self" as const;
    if (user.role === "admin") return "admin" as const;

    const profile = db.teachers.find((t) => t.userId === user.id);

    if (user.role === "teacher") {
      const assigned = db.users.some(
        (u) => u.role === "student" && u.teacherId === profile?.id,
      );
      if (assigned) return "assigned" as const;

      const paperIds = new Set(
        db.papers.filter((p) => p.createdBy === user.id).map((p) => p.id),
      );
      db.papers = db.papers.filter((p) => !paperIds.has(p.id));
      db.attempts = db.attempts.filter((a) => !paperIds.has(a.testId));
      db.classes = db.classes.filter(
        (c) => c.teacherId !== profile?.id && c.createdBy !== user.id,
      );
      db.teachers = db.teachers.filter((t) => t.id !== profile?.id);
      db.resources = db.resources.filter(
        (r) => r.uploadedById !== user.id && r.uploadedBy !== user.name,
      );
      db.messages = db.messages.filter(
        (m) => parseThreadId(m.threadId)?.teacherUserId !== user.id,
      );
    } else {
      const threadId = (m: { threadId: string }) =>
        parseThreadId(m.threadId)?.studentId === user.id;
      db.messages = db.messages.filter((m) => !threadId(m));
      db.classes = db.classes.filter((c) => c.studentId !== user.id);
      db.recordings = db.recordings.filter((r) => r.studentId !== user.id);
      db.homework = db.homework.filter((h) => h.studentId !== user.id);
      db.attempts = db.attempts.filter((a) => a.studentId !== user.id);
      db.doubts = db.doubts.filter((d) => d.studentId !== user.id);
      db.schedule = db.schedule.filter((s) => s.studentId !== user.id);
      db.papers = db.papers.map((p) => ({
        ...p,
        assignedTo: p.assignedTo?.filter((id) => id !== user.id),
      }));
      delete db.progress[user.id];
      delete db.tests[user.id];
      delete db.reports[user.id];
      delete db.attendance[user.id];
    }

    db.authTokens = db.authTokens.filter((t) => t.userId !== user.id);
    db.notifications = db.notifications.filter((n) => n.userId !== user.id);
    db.prefs = db.prefs.filter((p) => p.userId !== user.id);
    db.users = db.users.filter((u) => u.id !== user.id);
    return "ok" as const;
  });

  if (result !== "ok") {
    const code =
      result === "assigned"
        ? "assigned"
        : result === "self"
          ? "self"
          : result === "admin"
            ? "admin"
            : "details";
    redirect(`/app/admin/users/${userId}?error=${code}`);
  }

  revalidatePath("/app/admin");
  redirect("/app/admin?deleted=1");
}

/* --------------------------------------------------------------- library */

export async function saveAdminResourceAction(formData: FormData) {
  const admin = await requireUser("admin");
  const resourceId = cleanText(formData.get("resourceId"));
  const title = cleanText(formData.get("title"));
  const chapter = cleanText(formData.get("chapter"));
  const description = cleanText(formData.get("description"));
  const content = cleanText(formData.get("content"));
  const rawKind = cleanText(formData.get("kind")) as ResourceKind;
  const kind = RESOURCE_KINDS.includes(rawKind) ? rawKind : "notes";
  const grade = requiredGrade(formData.get("grade"));

  if (!title || !chapter || !grade) {
    redirect("/app/admin/library?error=details");
  }

  const upload = await saveUpload(formData.get("file") as File | null);
  if (upload && !upload.ok) {
    redirect(`/app/admin/library?error=${encodeURIComponent(upload.error)}`);
  }

  const result = await updateDb((db) => {
    if (resourceId) {
      const resource = db.resources.find((r) => r.id === resourceId);
      if (!resource) return "missing" as const;
      resource.title = title;
      resource.kind = kind;
      resource.grade = grade;
      resource.chapter = chapter;
      resource.description = description || `Grade ${grade} resource`;
      resource.content = content || undefined;
      if (upload && upload.ok) {
        resource.fileUrl = upload.url;
        resource.fileName = upload.fileName;
        resource.sizeLabel = upload.sizeLabel;
      } else if (content) {
        resource.sizeLabel = "Text resource";
      }
      return "updated" as const;
    }

    const resource = {
      id: newId("res"),
      title,
      kind,
      grade,
      chapter,
      description: description || `Grade ${grade} resource`,
      content: content || undefined,
      fileUrl: upload && upload.ok ? upload.url : undefined,
      fileName: upload && upload.ok ? upload.fileName : undefined,
      sizeLabel: upload && upload.ok ? upload.sizeLabel : content ? "Text resource" : undefined,
      uploadedBy: admin.name,
      uploadedById: admin.id,
      uploadedAt: new Date().toISOString(),
      bookmarkedBy: [],
    };
    db.resources.unshift(resource);

    for (const student of db.users) {
      if (student.role !== "student" || student.grade !== grade) continue;
      if ((student.status ?? "active") !== "active") continue;
      notify(db, {
        userId: student.id,
        kind: "resource",
        title: `New Grade ${grade} resource: ${title}`,
        body: `${chapter} · ${kind}`,
        href: `/app/library/${resource.id}`,
      });
    }
    return "created" as const;
  });

  revalidatePath("/app/library");
  revalidatePath("/app/admin/library");
  if (resourceId) revalidatePath(`/app/library/${resourceId}`);
  if (result === "missing") redirect("/app/admin/library?error=missing");
  redirect(`/app/admin/library?saved=${result}&grade=${grade}`);
}

export async function deleteResourceAction(formData: FormData) {
  await requireUser("admin");
  const resourceId = cleanText(formData.get("resourceId"));

  const grade = await updateDb((db) => {
    const resource = db.resources.find((r) => r.id === resourceId);
    if (!resource) return null;
    db.resources = db.resources.filter((r) => r.id !== resourceId);
    db.notifications = db.notifications.filter(
      (n) => n.href !== `/app/library/${resourceId}`,
    );
    return resource.grade ?? null;
  });

  revalidatePath("/app/library");
  revalidatePath("/app/admin/library");
  if (resourceId) revalidatePath(`/app/library/${resourceId}`);
  redirect(
    `/app/admin/library?deleted=1${typeof grade === "number" ? `&grade=${grade}` : ""}`,
  );
}

/* -------------------------------------------------------------- schedule */

export async function addScheduleSlotAction(formData: FormData) {
  await requireUser("admin");
  const studentId = cleanText(formData.get("studentId"));
  const day = cleanText(formData.get("day"));
  const start = cleanText(formData.get("start"));
  const end = cleanText(formData.get("end"));
  const rawKind = cleanText(formData.get("kind"));
  const kind = SLOT_KINDS.includes(rawKind as (typeof SLOT_KINDS)[number])
    ? (rawKind as (typeof SLOT_KINDS)[number])
    : "available";
  const label = cleanText(formData.get("label"));

  if (!studentId || !DAYS.includes(day) || !start || !end) {
    redirect(
      studentId
        ? `/app/admin/users/${studentId}?scheduleError=details`
        : "/app/admin?error=details",
    );
  }

  const result = await updateDb((db) => {
    const student = db.users.find((u) => u.id === studentId && u.role === "student");
    if (!student) return "missing" as const;

    db.schedule.push({
      id: newId("slot"),
      studentId,
      day,
      start,
      end,
      kind,
      label: label || undefined,
    });
    notify(db, {
      userId: studentId,
      kind: "class",
      title: "Weekly schedule updated",
      body: `${day} · ${start}–${end}${label ? ` · ${label}` : ""}`,
      href: "/app/schedule",
    });
    return "ok" as const;
  });

  revalidatePath("/app/schedule");
  revalidatePath(`/app/admin/users/${studentId}`);
  if (result !== "ok") {
    redirect(`/app/admin/users/${studentId}?scheduleError=details`);
  }
  redirect(`/app/admin/users/${studentId}?schedule=1`);
}

export async function deleteScheduleSlotAction(formData: FormData) {
  await requireUser("admin");
  const studentId = cleanText(formData.get("studentId"));
  const slotId = cleanText(formData.get("slotId"));

  await updateDb((db) => {
    const slot = db.schedule.find(
      (s) => s.id === slotId && s.studentId === studentId,
    );
    if (!slot) return;
    db.schedule = db.schedule.filter((s) => s.id !== slotId);
    notify(db, {
      userId: studentId,
      kind: "class",
      title: "Weekly schedule updated",
      body: "An admin removed a slot from your plan.",
      href: "/app/schedule",
    });
  });

  revalidatePath("/app/schedule");
  revalidatePath(`/app/admin/users/${studentId}`);
  redirect(`/app/admin/users/${studentId}?scheduleDeleted=1`);
}
