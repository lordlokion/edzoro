import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import MessageThread from "@/components/app/MessageThread";
import { initials, relTime } from "@/lib/app/format";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Messages" };

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ thread?: string }>;
}) {
  const user = await requireUser();
  const { thread } = await searchParams;
  const db = await getDb();
  const teacher = db.teachers.find((t) => t.id === user.teacherId);

  if (user.role === "student") {
    const messages = db.messages.filter((m) => m.threadId === "thr_aarav_priya");
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <header>
          <h1 className="text-2xl font-bold text-[#2d2d2d]">Messages</h1>
          <p className="mt-1 text-sm text-[#777]">
            Direct line to your mentor. Ask doubts, share attempts, celebrate wins.
          </p>
        </header>
        <div className="rounded-2xl border border-[#ececec] bg-white p-5">
          <div className="flex items-center gap-3 border-b border-[#f1f1f1] pb-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#5b6cff] to-[#8b9bff] text-xs font-bold text-white">
              {initials(teacher?.name ?? "PM")}
            </span>
            <div>
              <div className="text-sm font-bold text-[#2d2d2d]">{teacher?.name ?? "Your teacher"}</div>
              <div className="text-[11px] text-[#22c55e]">● Usually replies within 2 hours</div>
            </div>
          </div>
          <div className="mt-3">
            <MessageThread
              messages={messages}
              me="student"
              name={teacher?.name ?? "your teacher"}
              threadId="thr_aarav_priya"
            />
          </div>
        </div>
      </div>
    );
  }

  // Teacher view: conversation list + selected thread
  const threadIds = Array.from(new Set(db.messages.map((m) => m.threadId)));
  const selectedId = thread ?? threadIds[0];
  const selected = db.messages.filter((m) => m.threadId === selectedId);
  const student = db.users.find((u) => u.id === "stu_aarav");

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-bold text-[#2d2d2d]">Messages</h1>
        <p className="mt-1 text-sm text-[#777]">Conversations with your students.</p>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-[#ececec] bg-white p-3">
          <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-[#999]">
            Conversations
          </div>
          <div className="mt-1 space-y-1">
            {threadIds.map((id) => {
              const msgs = db.messages.filter((m) => m.threadId === id);
              const last = msgs[msgs.length - 1];
              const unread = msgs.filter((m) => m.from === "student" && !m.read).length;
              const active = id === selectedId;
              return (
                <Link
                  key={id}
                  href={`/app/messages?thread=${id}`}
                  className={cn(
                    "flex items-start gap-2.5 rounded-xl p-2.5 transition-colors",
                    active ? "bg-[#fff5f2]" : "hover:bg-[#faf9f9]",
                  )}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#f15a29] to-[#ff9a6c] text-[10px] font-bold text-white">
                    {initials(student?.name ?? "Student")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-bold text-[#2d2d2d]">{student?.name}</span>
                      {last && <span className="shrink-0 text-[9px] text-[#aaa]">{relTime(last.at)}</span>}
                    </div>
                    <div className="truncate text-[11px] text-[#999]">{last?.text}</div>
                  </div>
                  {unread > 0 && (
                    <span className="mt-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#f15a29] px-1 text-[9px] font-bold text-white">
                      {unread}
                    </span>
                  )}
                </Link>
              );
            })}
            {threadIds.length === 0 && (
              <div className="px-2 py-4 text-xs text-[#999]">No conversations yet.</div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#ececec] bg-white p-5 lg:col-span-2">
          <div className="flex items-center gap-2 border-b border-[#f1f1f1] pb-3">
            <MessageSquare className="h-4 w-4 text-[#f15a29]" />
            <span className="text-sm font-bold text-[#2d2d2d]">{student?.name}</span>
            <span className="text-[11px] text-[#999]">· Grade {student?.grade}</span>
          </div>
          <div className="mt-3">
            <MessageThread
              messages={selected}
              me="teacher"
              name={student?.name ?? "your student"}
              threadId={selectedId}
              compact={false}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
