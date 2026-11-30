import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import { myStudentIds } from "@/lib/app/access";
import AppShell from "@/components/app/AppShell";
import { greeting, todayLabel } from "@/lib/app/format";
import { unreadCount } from "@/lib/app/notify";
import { parseThreadId } from "@/lib/app/types";

export const dynamic = "force-dynamic";

export default async function DashLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const db = await getDb();

  let unread = 0;
  if (user.role === "student") {
    unread = db.messages.filter(
      (m) => m.from === "teacher" && !m.read && parseThreadId(m.threadId)?.studentId === user.id,
    ).length;
  } else if (user.role === "teacher") {
    const students = new Set(myStudentIds(db, user.id));
    unread = db.messages.filter((m) => {
      if (m.from !== "student" || m.read) return false;
      const parsed = parseThreadId(m.threadId);
      return Boolean(parsed && students.has(parsed.studentId));
    }).length;
  }

  return (
    <AppShell
      user={{
        name: user.name,
        role: user.role,
        avatarTone: user.avatarTone,
        grade: user.grade,
      }}
      unread={unread}
      unreadNotifications={unreadCount(db, user.id)}
      greetingText={greeting()}
      dateLabel={todayLabel()}
    >
      {children}
    </AppShell>
  );
}
