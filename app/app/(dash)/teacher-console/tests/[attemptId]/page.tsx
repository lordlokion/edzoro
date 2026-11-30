import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock, Send, XCircle } from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { myStudentIds } from "@/lib/app/access";
import { getDb } from "@/lib/app/store";
import { gradeTestAttempt } from "@/app/app/actions-tests";
import { fmtDateTime } from "@/lib/app/format";
import {
  attemptTotal,
  autoScore,
  objectiveMark,
  paperMax,
  questionTypeLabel,
  timeTakenMins,
  writtenPending,
} from "@/lib/app/tests";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Grade test" };

export default async function GradeTestPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const { attemptId } = await params;
  const teacher = await requireUser("teacher");
  const db = await getDb();

  const attempt = db.attempts.find((a) => a.id === attemptId);
  if (!attempt) notFound();
  if (!myStudentIds(db, teacher.id).includes(attempt.studentId)) notFound();
  const paper = db.papers.find((p) => p.id === attempt.testId);
  const student = db.users.find((u) => u.id === attempt.studentId);
  if (!paper || !student) notFound();

  const pending = writtenPending(paper, attempt);
  const time = timeTakenMins(attempt);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Link
        href="/app/teacher-console"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#777] hover:text-[#f15a29]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Mentor console
      </Link>

      <header className="rounded-2xl border border-[#ececec] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wide text-[#f15a29]">
              Grading · {student.name}
            </div>
            <h1 className="mt-1 text-xl font-bold text-[#2d2d2d]">{paper.title}</h1>
            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#999]">
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" /> Submitted {fmtDateTime(attempt.submittedAt ?? attempt.startedAt)}
              </span>
              {time !== null && <span>{time} min taken</span>}
              <span>{paper.questions.length} questions</span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-extrabold text-[#2d2d2d]">
              {autoScore(paper, attempt)}
              <span className="text-sm text-[#999]">/{paperMax(paper)}</span>
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-wide text-[#999]">
              auto-marked
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold">
          <span className="rounded-full bg-[#f0fdf4] px-3 py-1 text-[#16a34a]">
            {attemptTotal(paper, attempt)} marks so far
          </span>
          <span className="rounded-full bg-[#eef0ff] px-3 py-1 text-[#5b6cff]">
            {pending} written answer{pending === 1 ? "" : "s"} to mark
          </span>
          <span
            className={cn(
              "rounded-full px-3 py-1",
              attempt.status === "graded"
                ? "bg-[#f0fdf4] text-[#16a34a]"
                : "bg-[#fff5f2] text-[#f15a29]",
            )}
          >
            {attempt.status === "graded" ? "Graded" : "Awaiting marks"}
          </span>
        </div>
      </header>

      <form action={gradeTestAttempt} className="space-y-3">
        <input type="hidden" name="attemptId" value={attempt.id} />

        {paper.questions.map((q, i) => {
          const answer = attempt.answers[q.id];
          const isMcq = q.type === "mcq";
          const correct = isMcq && objectiveMark(q, attempt) === q.marks;
          const existing = attempt.questionMarks?.[q.id];

          return (
            <section key={q.id} className="rounded-2xl border border-[#ececec] bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#faf9f9] text-[11px] font-bold text-[#f15a29]">
                    {i + 1}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wide text-[#999]">
                    {questionTypeLabel[q.type]} · {q.marks} mark{q.marks === 1 ? "" : "s"}
                  </span>
                </div>
                {isMcq && (
                  <span
                    className={cn(
                      "flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold",
                      correct ? "bg-[#f0fdf4] text-[#16a34a]" : "bg-[#fef2f2] text-[#dc2626]",
                    )}
                  >
                    {correct ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                    {correct ? `Correct (+${q.marks})` : "Incorrect (0)"}
                  </span>
                )}
              </div>

              <p className="mt-3 text-sm font-medium leading-relaxed text-[#2d2d2d]">{q.prompt}</p>

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <div className="rounded-xl bg-[#faf9f9] px-3 py-2">
                  <div className="text-[10px] font-bold uppercase tracking-wide text-[#999]">
                    {student.name.split(" ")[0]}&apos;s answer
                  </div>
                  <div className="mt-1 whitespace-pre-line text-xs leading-relaxed text-[#333]">
                    {isMcq
                      ? answer !== undefined
                        ? q.options?.[Number(answer)]
                        : "Not answered"
                      : answer || <span className="text-[#bbb]">Not answered</span>}
                  </div>
                </div>
                <div className="rounded-xl bg-[#f7f8ff] px-3 py-2">
                  <div className="text-[10px] font-bold uppercase tracking-wide text-[#5b6cff]">
                    {isMcq ? "Correct option" : "Model answer"}
                  </div>
                  <div className="mt-1 whitespace-pre-line text-xs leading-relaxed text-[#3f4a8a]">
                    {isMcq ? q.options?.[q.correct ?? 0] : q.modelAnswer}
                  </div>
                </div>
              </div>

              {!isMcq && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <label className="text-[11px] font-semibold text-[#666]" htmlFor={`m-${q.id}`}>
                    Marks awarded
                  </label>
                  <input
                    id={`m-${q.id}`}
                    name={`m_${q.id}`}
                    type="number"
                    min={0}
                    max={q.marks}
                    step={1}
                    defaultValue={existing ?? ""}
                    className="w-20 rounded-lg border border-[#e5e5e5] px-2.5 py-1.5 text-sm outline-none focus:border-[#f15a29]"
                  />
                  <span className="text-[11px] text-[#999]">out of {q.marks}</span>
                </div>
              )}
            </section>
          );
        })}

        <div className="rounded-2xl border border-[#ececec] bg-white p-5">
          <label htmlFor="feedback" className="text-xs font-bold text-[#2d2d2d]">
            Feedback for {student.name.split(" ")[0]}
          </label>
          <textarea
            id="feedback"
            name="feedback"
            rows={4}
            defaultValue={attempt.feedback ?? ""}
            placeholder="What went well, and the one thing to fix before the next test…"
            className="mt-2 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm leading-relaxed outline-none focus:border-[#f15a29] focus:bg-white"
          />
          <button
            type="submit"
            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#f15a29] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#d94e22]"
          >
            <Send className="h-3.5 w-3.5" /> Save marks &amp; notify student
          </button>
        </div>
      </form>
    </div>
  );
}
