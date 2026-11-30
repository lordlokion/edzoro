import type { DB, Role, TestAttempt, TestPaper, User } from "@/lib/app/types";

export function isActive(user: User) {
  return (user.status ?? "active") === "active";
}

export function homeFor(role: Role) {
  if (role === "admin") return "/app/admin";
  if (role === "teacher") return "/app/teacher-console";
  return "/app/dashboard";
}

export function teacherProfile(db: DB, teacherUserId: string) {
  return db.teachers.find((t) => t.userId === teacherUserId);
}

export function teacherUserForProfile(db: DB, teacherProfileId?: string) {
  if (!teacherProfileId) return undefined;
  return db.users.find(
    (u) => u.role === "teacher" && db.teachers.some((t) => t.id === teacherProfileId && t.userId === u.id),
  );
}

/** Student user ids currently assigned to a teacher user. */
export function myStudentIds(db: DB, teacherUserId: string): string[] {
  const profile = teacherProfile(db, teacherUserId);
  if (!profile) return [];
  return db.users
    .filter((u) => u.role === "student" && u.teacherId === profile.id && isActive(u))
    .map((u) => u.id);
}

export function teacherUserIdForStudent(db: DB, studentId: string): string | undefined {
  const student = db.users.find((u) => u.id === studentId);
  const profile = db.teachers.find((t) => t.id === student?.teacherId);
  return profile?.userId;
}

export function paperAssignedTo(paper: TestPaper, studentId: string) {
  if (!paper.assignedTo || paper.assignedTo.length === 0) return true;
  return paper.assignedTo.includes(studentId);
}

export type PaperAvailability = {
  open: boolean;
  reason: "opens" | "closed" | "attempts" | "unassigned" | null;
};

export function paperAvailability(
  paper: TestPaper,
  attempts: TestAttempt[],
  studentId: string,
  now = Date.now(),
): PaperAvailability {
  if (!paperAssignedTo(paper, studentId)) {
    return { open: false, reason: "unassigned" };
  }
  const opens = paper.opensAt ? new Date(paper.opensAt).getTime() : null;
  const due = paper.dueAt ? new Date(paper.dueAt).getTime() : null;
  if (opens && now < opens) return { open: false, reason: "opens" };
  if (due && now > due) return { open: false, reason: "closed" };

  const used = attempts.filter(
    (a) => a.studentId === studentId && a.testId === paper.id && a.status !== "in_progress",
  ).length;
  const max = paper.maxAttempts ?? Infinity;
  if (used >= max) return { open: false, reason: "attempts" };
  return { open: true, reason: null };
}
