import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import AppShell from "@/components/app/AppShell";
import { greeting, todayLabel } from "@/lib/app/format";
import { unreadCount } from "@/lib/app/notify";

export const dynamic = "force-dynamic";

export default async function DashLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const db = await getDb();
  const incoming = user.role === "teacher" ? "student" : "teacher";
  const unread = db.messages.filter((m) => m.from === incoming && !m.read).length;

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
