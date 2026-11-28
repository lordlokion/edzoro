import type { DB, NotificationKind } from "@/lib/app/types";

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
