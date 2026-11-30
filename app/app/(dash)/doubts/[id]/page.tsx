import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ImageIcon,
  MessageSquare,
  Send,
  Sparkles,
  UserRound,
} from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { myStudentIds } from "@/lib/app/access";
import { getDb } from "@/lib/app/store";
import { replyDoubt, requestAiExplanation, resolveDoubt } from "@/app/app/actions-doubts";
import { fmtDateTime, initials, relTime } from "@/lib/app/format";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Doubt" };

const statusStyles: Record<string, string> = {
  open: "bg-[#fff5f2] text-[#f15a29]",
  answered: "bg-[#eef0ff] text-[#5b6cff]",
  resolved: "bg-[#f0fdf4] text-[#16a34a]",
};

export default async function DoubtDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; created?: string; replied?: string; resolved?: string }>;
}) {
  const { id } = await params;
  const { error, created, replied, resolved } = await searchParams;
  const user = await requireUser();
  const db = await getDb();

  const doubt = db.doubts.find((d) => d.id === id);
  if (!doubt) notFound();
  if (user.role === "student" && doubt.studentId !== user.id) notFound();
  if (user.role === "teacher" && !myStudentIds(db, user.id).includes(doubt.studentId)) {
    notFound();
  }

  const student = db.users.find((u) => u.id === doubt.studentId);
  const teacherProfileRow = db.teachers.find((t) => t.id === student?.teacherId);
  const teacher = teacherProfileRow
    ? db.users.find((u) => u.id === teacherProfileRow.userId)
    : db.users.find((u) => u.role === "teacher");

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link
        href="/app/doubts"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#777] hover:text-[#f15a29]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> {user.role === "teacher" ? "Doubt queue" : "All doubts"}
      </Link>

      {created && (
        <div className="flex items-center gap-2 rounded-xl border border-[#22c55e]/25 bg-[#f0fdf4] px-4 py-3 text-sm text-[#15803d]">
          <CheckCircle2 className="h-4 w-4" /> Doubt sent. Your mentor has been notified — the AI
          explanation below is a head start.
        </div>
      )}
      {replied && (
        <div className="flex items-center gap-2 rounded-xl border border-[#22c55e]/25 bg-[#f0fdf4] px-4 py-3 text-sm text-[#15803d]">
          <CheckCircle2 className="h-4 w-4" /> Reply added.
        </div>
      )}
      {resolved && (
        <div className="flex items-center gap-2 rounded-xl border border-[#22c55e]/25 bg-[#f0fdf4] px-4 py-3 text-sm text-[#15803d]">
          <CheckCircle2 className="h-4 w-4" /> Marked as resolved.
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-[#fca5a5] bg-[#fef2f2] px-4 py-3 text-sm text-[#dc2626]">
          {decodeURIComponent(error)}
        </div>
      )}

      <header className="rounded-2xl border border-[#ececec] bg-white p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn("rounded-full px-2.5 py-1 text-[10px] font-bold uppercase", statusStyles[doubt.status])}>
            {doubt.status}
          </span>
          <span className="text-[11px] font-semibold text-[#f15a29]">{doubt.chapter}</span>
          <span className="text-[11px] text-[#bbb]">·</span>
          <span className="text-[11px] text-[#777]">{doubt.topic}</span>
          <span className="ml-auto text-[10px] text-[#999]">{fmtDateTime(doubt.createdAt)}</span>
        </div>

        <div className="mt-3 flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#f15a29] to-[#ff9a6c] text-[11px] font-bold text-white">
            {student ? initials(student.name) : "S"}
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold text-[#555]">
              {student?.name ?? "Student"}
              {user.role === "teacher" && (
                <span className="ml-2 rounded-full bg-[#eef0ff] px-2 py-0.5 text-[9px] font-bold uppercase text-[#5b6cff]">
                  student
                </span>
              )}
            </div>
            <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-[#2d2d2d]">
              {doubt.text}
            </p>
            {doubt.imageUrl && (
              <a href={doubt.imageUrl} target="_blank" rel="noreferrer" className="mt-3 block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={doubt.imageUrl}
                  alt="Working attached to this doubt"
                  className="max-h-80 rounded-xl border border-[#ececec] object-contain"
                />
                <span className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-[#5b6cff]">
                  <ImageIcon className="h-3 w-3" /> Open full image
                </span>
              </a>
            )}
          </div>
        </div>
      </header>

      {doubt.aiExplanation && (
        <section className="rounded-2xl border border-[#eef0ff] bg-[#f7f8ff] p-5">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#5b6cff]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <div className="text-xs font-bold text-[#3f4a8a]">Edzoro AI · first explanation</div>
              <div className="text-[10px] text-[#8a92c9]">
                Generated from the chapter library — your teacher has the final word
              </div>
            </div>
          </div>
          <p className="mt-3 whitespace-pre-line text-xs leading-relaxed text-[#3f4a8a]">
            {doubt.aiExplanation}
          </p>
          {user.role === "student" && (
            <form action={requestAiExplanation} className="mt-3">
              <input type="hidden" name="doubtId" value={doubt.id} />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#c7cdf5] bg-white px-3 py-1.5 text-[11px] font-bold text-[#5b6cff] hover:bg-[#eef0ff]"
              >
                <Sparkles className="h-3 w-3" /> Refresh explanation
              </button>
            </form>
          )}
        </section>
      )}

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-[#f15a29]" />
          <h2 className="text-sm font-bold uppercase tracking-wide text-[#555]">
            Conversation · {doubt.replies.length}
          </h2>
        </div>

        {doubt.replies.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[#e5e5e5] p-6 text-center text-xs text-[#999]">
            No replies yet. Your mentor has been notified and usually replies within a few hours.
          </div>
        )}

        {doubt.replies.map((reply) => {
          const isTeacher = reply.from === "teacher";
          const isAi = reply.from === "ai";
          return (
            <div
              key={reply.id}
              className={cn(
                "rounded-2xl border p-4",
                isTeacher && "border-[#eef0ff] bg-white",
                isAi && "border-[#e6e9ff] bg-[#fbfbff]",
                !isTeacher && !isAi && "border-[#ececec] bg-white",
              )}
            >
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold text-white",
                    isTeacher && "bg-gradient-to-br from-[#5b6cff] to-[#8b9bff]",
                    isAi && "bg-gradient-to-br from-[#7c5cff] to-[#a78bfa]",
                    !isTeacher && !isAi && "bg-gradient-to-br from-[#f15a29] to-[#ff9a6c]",
                  )}
                >
                  {isTeacher ? initials(teacher?.name ?? "Teacher") : isAi ? "AI" : initials(student?.name ?? "You")}
                </span>
                <div className="text-[11px] font-bold text-[#2d2d2d]">
                  {isTeacher ? teacher?.name ?? "Your mentor" : isAi ? "Edzoro AI" : student?.name ?? "You"}
                </div>
                {isTeacher && (
                  <span className="rounded-full bg-[#eef0ff] px-2 py-0.5 text-[9px] font-bold uppercase text-[#5b6cff]">
                    mentor
                  </span>
                )}
                <span className="ml-auto text-[10px] text-[#999]">{relTime(reply.at)}</span>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#333]">
                {reply.text}
              </p>
              {reply.imageUrl && (
                <a href={reply.imageUrl} target="_blank" rel="noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={reply.imageUrl}
                    alt="Attachment"
                    className="mt-2 max-h-64 rounded-xl border border-[#ececec] object-contain"
                  />
                </a>
              )}
            </div>
          );
        })}
      </section>

      {doubt.status !== "resolved" ? (
        <div className="space-y-3">
          <form action={replyDoubt} className="rounded-2xl border border-[#ececec] bg-white p-4">
            <input type="hidden" name="doubtId" value={doubt.id} />
            <label htmlFor="text" className="flex items-center gap-1.5 text-xs font-bold text-[#2d2d2d]">
              <UserRound className="h-3.5 w-3.5 text-[#f15a29]" />
              {user.role === "teacher" ? `Reply to ${student?.name.split(" ")[0] ?? "the student"}` : "Add to this doubt"}
            </label>
            <textarea
              id="text"
              name="text"
              rows={3}
              placeholder={
                user.role === "teacher"
                  ? "Explain the step that was missed, or attach a worked solution…"
                  : "Add more detail, or say what you tried…"
              }
              className="mt-2 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm leading-relaxed outline-none focus:border-[#f15a29] focus:bg-white"
            />
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <input
                name="image"
                type="file"
                accept="image/*"
                className="block max-w-[240px] rounded-lg border border-dashed border-[#e5e5e5] bg-[#faf9f9] px-2 py-1.5 text-[10px] text-[#666] file:mr-2 file:rounded file:border-0 file:bg-[#f15a29] file:px-2 file:py-1 file:text-[10px] file:font-bold file:text-white"
              />
              <button
                type="submit"
                className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-[#f15a29] px-4 py-2 text-xs font-bold text-white hover:bg-[#d94e22]"
              >
                <Send className="h-3.5 w-3.5" /> Send reply
              </button>
            </div>
          </form>

          <form action={resolveDoubt}>
            <input type="hidden" name="doubtId" value={doubt.id} />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] px-4 py-2 text-xs font-bold text-[#15803d] hover:bg-[#dcfce7]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {user.role === "teacher" ? "Mark resolved" : "I understood it — mark resolved"}
            </button>
          </form>
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-2xl border border-[#bbf7d0] bg-[#f0fdf4] p-4 text-sm text-[#15803d]">
          <CheckCircle2 className="h-4 w-4" /> This doubt is resolved. Open a new one if anything
          else comes up.
        </div>
      )}
    </div>
  );
}
