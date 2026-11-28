import Link from "next/link";
import {
  Bell,
  BookOpen,
  CalendarDays,
  CheckCheck,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  HelpCircle,
  Mail,
  MessageSquare,
  Save,
  UserCheck,
  Video,
} from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import { markAllNotificationsRead, openNotification, saveNotificationPrefs } from "@/app/app/actions-notifications";
import { relTime } from "@/lib/app/format";
import type { NotificationKind, NotificationPrefs } from "@/lib/app/types";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Notifications" };

const KIND_META: Record<NotificationKind, { label: string; icon: React.ElementType; tone: string }> = {
  homework: { label: "Homework", icon: ClipboardList, tone: "bg-[#fff5f2] text-[#f15a29]" },
  class: { label: "Classes", icon: Video, tone: "bg-[#eef0ff] text-[#5b6cff]" },
  test: { label: "Tests", icon: ClipboardCheck, tone: "bg-[#f0fdf4] text-[#16a34a]" },
  message: { label: "Messages", icon: MessageSquare, tone: "bg-[#f5f3ff] text-[#7c3aed]" },
  reschedule: { label: "Reschedule", icon: CalendarDays, tone: "bg-[#fffbeb] text-[#b45309]" },
  attendance: { label: "Attendance", icon: UserCheck, tone: "bg-[#fef2f2] text-[#dc2626]" },
  doubt: { label: "Doubts", icon: HelpCircle, tone: "bg-[#eef0ff] text-[#5b6cff]" },
  resource: { label: "Library", icon: BookOpen, tone: "bg-[#f0fdfa] text-[#0d9488]" },
};

const FILTERS: { label: string; value?: NotificationKind | "other" }[] = [
  { label: "All" },
  { label: "Homework", value: "homework" },
  { label: "Classes", value: "class" },
  { label: "Tests", value: "test" },
  { label: "Messages", value: "message" },
  { label: "Doubts", value: "doubt" },
  { label: "Other", value: "other" },
];

const PREFS: { key: keyof Omit<NotificationPrefs, "userId">; label: string; hint: string }[] = [
  { key: "homework", label: "Homework", hint: "New homework and graded work" },
  { key: "classReminders", label: "Class reminders", hint: "Before each live class" },
  { key: "testResults", label: "Test results", hint: "When a result is ready" },
  { key: "messages", label: "Teacher messages", hint: "New messages in your inbox" },
  { key: "reschedule", label: "Reschedule updates", hint: "Class moves and approvals" },
  { key: "attendance", label: "Attendance alerts", hint: "Missed or late classes" },
  { key: "doubts", label: "Doubt replies", hint: "When your doubt is answered" },
  { key: "email", label: "Email delivery", hint: "Also send by email" },
  { key: "whatsapp", label: "WhatsApp delivery", hint: "Also send on WhatsApp" },
];

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string; saved?: string }>;
}) {
  const user = await requireUser();
  const { kind, saved } = await searchParams;
  const db = await getDb();

  const all = db.notifications
    .filter((n) => n.userId === user.id)
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
  const unread = all.filter((n) => !n.read).length;

  const items = all.filter((n) => {
    if (!kind) return true;
    if (kind === "other") return !["homework", "class", "test", "message", "doubt"].includes(n.kind);
    return n.kind === kind;
  });

  const prefs: NotificationPrefs =
    db.prefs.find((p) => p.userId === user.id) ?? {
      userId: user.id,
      homework: true,
      classReminders: true,
      testResults: true,
      messages: true,
      reschedule: true,
      attendance: true,
      doubts: true,
      email: true,
      whatsapp: true,
    };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2d2d2d]">Notification centre</h1>
          <p className="mt-1 text-sm text-[#777]">
            {unread > 0 ? `${unread} unread update${unread === 1 ? "" : "s"}.` : "You are all caught up."}{" "}
            Homework, classes, tests, messages, doubts and attendance in one place.
          </p>
        </div>
        {unread > 0 && (
          <form action={markAllNotificationsRead}>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#ececec] bg-white px-3.5 py-2 text-xs font-bold text-[#555] hover:border-[#f15a29]/40 hover:text-[#f15a29]"
            >
              <CheckCheck className="h-3.5 w-3.5" /> Mark all as read
            </button>
          </form>
        )}
      </header>

      {saved && (
        <div className="rounded-xl border border-[#22c55e]/25 bg-[#f0fdf4] px-4 py-3 text-sm text-[#15803d]">
          Notification preferences saved.
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const active = f.value === kind || (!f.value && !kind);
          return (
            <Link
              key={f.label}
              href={f.value ? `/app/notifications?kind=${f.value}` : "/app/notifications"}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                active
                  ? "bg-[#2d2d2d] text-white"
                  : "border border-[#ececec] bg-white text-[#666] hover:border-[#f15a29]/40 hover:text-[#f15a29]",
              )}
            >
              {f.label}
            </Link>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#ececec] bg-white">
        {items.length === 0 ? (
          <div className="p-10 text-center">
            <Bell className="mx-auto h-8 w-8 text-[#ddd]" />
            <p className="mt-2 text-sm text-[#999]">Nothing in this filter yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-[#f1f1f1]">
            {items.map((n) => {
              const meta = KIND_META[n.kind];
              const Icon = meta.icon;
              return (
                <form key={n.id} action={openNotification}>
                  <input type="hidden" name="id" value={n.id} />
                  <button
                    type="submit"
                    className={cn(
                      "flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[#faf9f9]",
                      !n.read && "bg-[#fffdfb]",
                    )}
                  >
                    <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", meta.tone)}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className={cn("text-sm text-[#2d2d2d]", n.read ? "font-medium" : "font-bold")}>
                          {n.title}
                        </span>
                        {!n.read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#f15a29]" />}
                      </span>
                      {n.body && (
                        <span className="mt-0.5 block truncate text-[11px] text-[#999]">{n.body}</span>
                      )}
                      <span className="mt-1 flex items-center gap-2 text-[10px] text-[#bbb]">
                        <span className="rounded-full bg-[#faf9f9] px-1.5 py-0.5 font-semibold text-[#999]">
                          {meta.label}
                        </span>
                        {relTime(n.at)}
                      </span>
                    </span>
                    <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-[#ccc]" />
                  </button>
                </form>
              );
            })}
          </div>
        )}
      </div>

      <section className="rounded-2xl border border-[#ececec] bg-white p-5">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-[#f15a29]" />
          <h2 className="text-sm font-bold text-[#2d2d2d]">Notification preferences</h2>
        </div>
        <p className="mt-1 text-[11px] text-[#999]">
          Choose what reaches you. Email and WhatsApp delivery are recorded here for the beta —
          in-app notifications are always on.
        </p>

        <form action={saveNotificationPrefs} className="mt-4 space-y-4">
          <div className="grid gap-2 sm:grid-cols-2">
            {PREFS.map((p) => (
              <label
                key={p.key}
                className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#ececec] px-3 py-2.5 hover:border-[#f15a29]/30"
              >
                <input
                  type="checkbox"
                  name={p.key}
                  defaultChecked={prefs[p.key]}
                  className="mt-0.5 h-4 w-4 accent-[#f15a29]"
                />
                <span>
                  <span className="block text-xs font-semibold text-[#333]">{p.label}</span>
                  <span className="block text-[10px] text-[#999]">{p.hint}</span>
                </span>
              </label>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[10px] text-[#999]">
              <Mail className="h-3 w-3" /> Saved to your Edzoro profile
            </span>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#f15a29] px-4 py-2 text-xs font-bold text-white hover:bg-[#d94e22]"
            >
              <Save className="h-3.5 w-3.5" /> Save preferences
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
