import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock, Info, Paperclip, Send } from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import { submitHomework } from "@/app/app/actions";
import { daysUntil, fmtDateTime } from "@/lib/app/format";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Homework detail" };

export default async function HomeworkDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ submitted?: string }>;
}) {
  const { id } = await params;
  const { submitted } = await searchParams;
  const user = await requireUser("student");
  const db = await getDb();
  const hw = db.homework.find((h) => h.id === id && h.studentId === user.id);
  if (!hw) notFound();

  const due = daysUntil(hw.dueAt);
  const editable = hw.status === "pending" || hw.status === "late" || hw.status === "submitted";

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        href="/app/homework"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#777] hover:text-[#f15a29]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All homework
      </Link>

      {submitted && (
        <div className="flex items-center gap-2 rounded-xl border border-[#22c55e]/25 bg-[#f0fdf4] px-4 py-3 text-sm text-[#15803d]">
          <CheckCircle2 className="h-4 w-4" /> Submitted! Your mentor will grade it and you
          will get a notification.
        </div>
      )}

      <header className="rounded-2xl border border-[#ececec] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wide text-[#f15a29]">
              {hw.chapter}
            </div>
            <h1 className="mt-1 text-xl font-bold text-[#2d2d2d]">{hw.title}</h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#777]">
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> Due {fmtDateTime(hw.dueAt)}
              </span>
              <span>{hw.questions.length} questions · {hw.maxScore} marks</span>
            </div>
          </div>
          <div className="text-right">
            {hw.status === "graded" ? (
              <>
                <div className="text-3xl font-extrabold text-[#16a34a]">
                  {hw.score}
                  <span className="text-lg text-[#999]">/{hw.maxScore}</span>
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-wide text-[#999]">
                  Graded
                </div>
              </>
            ) : (
              <span
                className={cn(
                  "inline-block rounded-full px-3 py-1 text-[11px] font-bold uppercase",
                  hw.status === "submitted" && "bg-[#eef0ff] text-[#5b6cff]",
                  hw.status === "pending" && due >= 0 && "bg-[#fff5f2] text-[#f15a29]",
                  (hw.status === "late" || (hw.status === "pending" && due < 0)) &&
                    "bg-[#fef2f2] text-[#dc2626]",
                )}
              >
                {hw.status === "pending" && due < 0 ? "overdue" : hw.status}
              </span>
            )}
          </div>
        </div>
      </header>

      {hw.status === "graded" && (
        <div className="rounded-2xl border border-[#22c55e]/25 bg-[#f0fdf4] p-5">
          <div className="text-xs font-bold uppercase tracking-wide text-[#15803d]">
            Teacher feedback
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#166534]">{hw.feedback}</p>
          {hw.corrections && hw.corrections.length > 0 && (
            <div className="mt-3 space-y-1.5">
              {hw.corrections.map((c) => {
                const q = hw.questions.find((x) => x.id === c.questionId);
                return (
                  <div key={c.questionId} className="rounded-lg bg-white/70 px-3 py-2 text-xs text-[#166534]">
                    <strong className="font-bold">Q{hw.questions.indexOf(q!) + 1}:</strong>{" "}
                    {c.comment}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {editable ? (
        <form action={submitHomework} className="space-y-3">
          <input type="hidden" name="homeworkId" value={hw.id} />
          {hw.questions.map((q, i) => (
            <div key={q.id} className="rounded-2xl border border-[#ececec] bg-white p-4">
              <div className="flex items-start gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#faf9f9] text-[11px] font-bold text-[#f15a29]">
                  {i + 1}
                </span>
                <div className="flex-1">
                  <p className="text-sm font-medium leading-relaxed text-[#2d2d2d]">{q.prompt}</p>
                  {q.type === "upload" ? (
                    <div className="mt-2.5 rounded-xl border border-dashed border-[#e5e5e5] bg-[#faf9f9] p-3">
                      <div className="flex items-center gap-2 text-[11px] font-semibold text-[#666]">
                        <Paperclip className="h-3.5 w-3.5 text-[#f15a29]" /> Rough work
                      </div>
                      <input
                        name={`q_${q.id}`}
                        defaultValue={hw.answers?.[q.id] ?? ""}
                        placeholder="Paste a photo link, or type “done in notebook”"
                        className="mt-2 w-full rounded-lg border border-[#e5e5e5] bg-white px-3 py-2 text-xs outline-none focus:border-[#f15a29]"
                      />
                    </div>
                  ) : (
                    <input
                      name={`q_${q.id}`}
                      defaultValue={hw.answers?.[q.id] ?? ""}
                      placeholder="Your answer"
                      className="mt-2.5 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm outline-none transition-colors focus:border-[#f15a29] focus:bg-white"
                    />
                  )}
                </div>
              </div>
            </div>
          ))}

          <div className="flex items-center gap-3 rounded-2xl border border-[#ececec] bg-white p-4">
            <Info className="h-4 w-4 shrink-0 text-[#999]" />
            <p className="flex-1 text-[11px] leading-relaxed text-[#777]">
              Write every step — partial credit is given for method, not just the
              final answer. You can update your submission until it is graded.
            </p>
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#f15a29] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#d94e22]"
            >
              <Send className="h-3.5 w-3.5" /> {hw.status === "submitted" ? "Update" : "Submit"}
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-3">
          {hw.questions.map((q, i) => {
            const correction = hw.corrections?.find((c) => c.questionId === q.id);
            return (
              <div
                key={q.id}
                className={cn(
                  "rounded-2xl border bg-white p-4",
                  correction ? "border-[#f59e0b]/40" : "border-[#ececec]",
                )}
              >
                <div className="flex items-start gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#faf9f9] text-[11px] font-bold text-[#f15a29]">
                    {i + 1}
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-medium leading-relaxed text-[#2d2d2d]">{q.prompt}</p>
                    <div className="mt-2 rounded-lg bg-[#faf9f9] px-3 py-2 text-sm text-[#333]">
                      {hw.answers?.[q.id] || <span className="text-[#bbb]">No answer recorded</span>}
                    </div>
                    {correction && (
                      <div className="mt-2 rounded-lg bg-[#fffbeb] px-3 py-2 text-[11px] text-[#b45309]">
                        <strong className="font-bold">Correction:</strong> {correction.comment}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
