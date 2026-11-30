"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/app/auth";
import { updateDb } from "@/lib/app/store";
import { hashPassword } from "@/lib/app/password";
import { notify } from "@/lib/app/notify";
import type { Teacher, User } from "@/lib/app/types";

function newId(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export async function approveStudentAction(formData: FormData) {
  await requireUser("admin");
  const studentId = String(formData.get("studentId") || "");
  const teacherId = String(formData.get("teacherId") || "");

  await updateDb((db) => {
    const student = db.users.find((u) => u.id === studentId && u.role === "student");
    const profile = db.teachers.find((t) => t.id === teacherId);
    if (!student || !profile) return;

    student.status = "active";
    student.teacherId = profile.id;

    notify(db, {
      userId: student.id,
      kind: "class",
      title: "Your Edzoro account is approved",
      body: `You are assigned to ${profile.name}. Your dashboard is ready.`,
      href: "/app/dashboard",
    });
    notify(db, {
      userId: profile.userId,
      kind: "class",
      title: `New student assigned — ${student.name}`,
      body: `Grade ${student.grade ?? "—"} · approve their work and schedule their first class.`,
      href: "/app/teacher-console",
    });
  });

  revalidatePath("/app/admin");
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

  await updateDb((db) => {
    const student = db.users.find((u) => u.id === studentId && u.role === "student");
    const profile = db.teachers.find((t) => t.id === teacherId);
    if (!student || !profile) return;

    const changed = student.teacherId !== profile.id;
    student.teacherId = profile.id;
    if (changed) {
      notify(db, {
        userId: student.id,
        kind: "class",
        title: `Your mentor is now ${profile.name}`,
        body: "Your classes, homework and papers will come from your new mentor.",
        href: "/app/dashboard",
      });
      notify(db, {
        userId: profile.userId,
        kind: "class",
        title: `Student assigned — ${student.name}`,
        body: `Grade ${student.grade ?? "—"}`,
        href: "/app/teacher-console",
      });
    }
  });

  revalidatePath("/app/admin");
  redirect("/app/admin?assigned=1");
}

export async function createTeacherAction(formData: FormData) {
  await requireUser("admin");
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const headline = String(formData.get("headline") || "").trim();
  const bio = String(formData.get("bio") || "").trim();
  const specialties = String(formData.get("specialties") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const years = Number(formData.get("years") || 1);

  if (!name || !email.includes("@") || password.length < 6) {
    redirect("/app/admin?error=details");
  }

  const created = await updateDb((db) => {
    if (db.users.some((u) => u.email.toLowerCase() === email)) return false;

    const userId = newId("usr");
    const profileId = newId("tch");
    const user: User = {
      id: userId,
      role: "teacher",
      name,
      email,
      passwordHash: hashPassword(password),
      status: "active",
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
      kind: "class",
      title: "Welcome to the Edzoro mentor workspace",
      body: "The admin will assign students to you. You can already create papers and schedule classes.",
      href: "/app/teacher-console",
    });
    return true;
  });

  if (!created) redirect("/app/admin?error=exists");
  revalidatePath("/app/admin");
  redirect("/app/admin?teacher=1");
}
