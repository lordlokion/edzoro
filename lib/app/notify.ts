import type { DB, NotificationKind } from "@/lib/app/types";
import { teacherUserIdForStudent } from "@/lib/app/access";

let counter = 0;

/** Adds a notification to the top of a user's feed. Call inside `updateDb`. */
export function notify(
  db: DB,
  input: {
    userId: string;
    kind: NotificationKind;
    title: string;
    body?: string;
    href?: string;
  },
) {
  counter += 1;
  db.notifications.unshift({
    id: `ntf_${Date.now()}_${counter}`,
    at: new Date().toISOString(),
    read: false,
    ...input,
  });
}

type NotifyInput = {
  kind: NotificationKind;
  title: string;
  body?: string;
  href?: string;
};

/** Sends a notification to every admin account. Call inside `updateDb`. */
export function notifyAdmins(db: DB, input: NotifyInput) {
  for (const admin of db.users.filter((u) => u.role === "admin")) {
    notify(db, { ...input, userId: admin.id });
  }
}

/** Sends a notification to the teacher currently assigned to a student. */
export function notifyStudentTeacher(db: DB, studentId: string, input: NotifyInput) {
  const teacherUserId = teacherUserIdForStudent(db, studentId);
  if (teacherUserId) notify(db, { ...input, userId: teacherUserId });
}

export function unreadCount(db: DB, userId: string): number {
  return db.notifications.filter((n) => n.userId === userId && !n.read).length;
}

export const notificationKindLabel: Record<NotificationKind, string> = {
  homework: "Homework",
  class: "Classes",
  test: "Tests",
  message: "Messages",
  reschedule: "Reschedule",
  attendance: "Attendance",
  doubt: "Doubts",
  resource: "Library",
};
