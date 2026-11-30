import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCheck, MessageSquare } from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import { myStudentIds } from "@/lib/app/access";
import MessageThread from "@/components/app/MessageThread";
import { markThreadRead } from "@/app/app/actions";
import { initials, relTime } from "@/lib/app/format";
import { parseThreadId, threadIdFor } from "@/lib/app/types";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Messages" };

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ thread?: string }>;
}) {
  const user = await requireUser();
  if (user.role === "admin") redirect("/app/admin");
  const { thread } = await searchParams;
  const db = await getDb();

  if (user.role === "student") {
    const profile = db.teachers.find((t) => t.id === user.teacherId);
    const teacherUser = profile ? db.users.find((u) => u.id === profile.userId) : undefined;
    const threadId = teacherUser ? threadIdFor(user.id, teacherUser.id) : null;
    const messages = threadId
      ? db.messages.filter((m) => m.threadId === threadId)
      : [];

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
              {initials(profile?.name ?? "M")}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold text-[#2d2d2d]">
                {profile?.name ?? "Your mentor"}
              </div>
              <div className="text-[11px] text-[#999]">
                {profile ? "Assigned to you by the Edzoro admin" : "A mentor will be assigned soon"}
              </div>
            </div>
            {threadId && (
              <form action={markThreadRead}>
                <input type="hidden" name="threadId" value={threadId} />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#ececec] px-2.5 py-1.5 text-[10px] font-bold text-[#777] hover:border-[#f15a29]/40 hover:text-[#f15a29]"
                >
                  <CheckCheck className="h-3 w-3" /> Read
                </button>
              </form>
            )}
          </div>
          <div className="mt-3">
            {threadId ? (
              <MessageThread
                messages={messages}
                me="student"
                name={profile?.name ?? "your mentor"}
                threadId={threadId}
              />
            ) : (
              <div className="rounded-xl bg-[#faf9f9] p-5 text-center text-xs text-[#999]">
                Once the admin assigns a mentor, your private conversation appears here.
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  const studentIds = new Set(myStudentIds(db, user.id));
  const students = db.users
    .filter((u) => studentIds.has(u.id))
    .sort((a, b) => a.name.localeCompare(b.name));

  const conversations = students.map((student) => {
    const threadId = threadIdFor(student.id, user.id);
    const messages = db.messages.filter((m) => m.threadId === threadId);
    return { student, threadId, messages };
  });

  const requestedStudentId = thread ? parseThreadId(thread)?.studentId : undefined;
  const selected =
    conversations.find((c) => c.student.id === requestedStudentId) ?? conversations[0];

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-bold text-[#2d2d2d]">Messages</h1>
        <p className="mt-1 text-sm text-[#777]">
          Private conversations with the students assigned to you.
        </p>
      </header>

      {students.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#e5e5e5] p-10 text-center text-sm text-[#999]">
          No students assigned yet. The admin assigns students from Platform Control.
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-2xl border border-[#ececec] bg-white p-3">
            <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-[#999]">
              Conversations
            </div>
            <div className="mt-1 space-y-1">
              {conversations.map(({ student, threadId, messages }) => {
                const last = messages[messages.length - 1];
                const unread = messages.filter((m) => m.from === "student" && !m.read).length;
                const active = selected?.student.id === student.id;
                return (
                  <Link
                    key={student.id}
                    href={`/app/messages?thread=${threadId}`}
                    className={cn(
                      "flex items-start gap-2.5 rounded-xl p-2.5 transition-colors",
                      active ? "bg-[#fff5f2]" : "hover:bg-[#faf9f9]",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-[10px] font-bold text-white",
                        student.avatarTone,
                      )}
                    >
                      {initials(student.name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-bold text-[#2d2d2d]">
                          {student.name}
                        </span>
                        {last && (
                          <span className="shrink-0 text-[9px] text-[#aaa]">{relTime(last.at)}</span>
                        )}
                      </div>
                      <div className="truncate text-[11px] text-[#999]">
                        {last?.text ?? "No messages yet"}
                      </div>
                    </div>
                    {unread > 0 && (
                      <span className="mt-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#f15a29] px-1 text-[9px] font-bold text-white">
                        {unread}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-[#ececec] bg-white p-5 lg:col-span-2">
            {selected ? (
              <>
                <div className="flex items-center gap-2 border-b border-[#f1f1f1] pb-3">
                  <MessageSquare className="h-4 w-4 text-[#f15a29]" />
                  <span className="text-sm font-bold text-[#2d2d2d]">
                    {selected.student.name}
                  </span>
                  <span className="text-[11px] text-[#999]">
                    · Grade {selected.student.grade ?? "—"}
                  </span>
                  <form action={markThreadRead} className="ml-auto">
                    <input type="hidden" name="threadId" value={selected.threadId} />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 rounded-lg border border-[#ececec] px-2.5 py-1.5 text-[10px] font-bold text-[#777] hover:border-[#f15a29]/40 hover:text-[#f15a29]"
                    >
                      <CheckCheck className="h-3 w-3" /> Read
                    </button>
                  </form>
                </div>
                <div className="mt-3">
                  <MessageThread
                    messages={selected.messages}
                    me="teacher"
                    name={selected.student.name}
                    threadId={selected.threadId}
                    compact={false}
                  />
                </div>
              </>
            ) : (
              <div className="p-8 text-center text-sm text-[#999]">
                Select a student to start a conversation.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
