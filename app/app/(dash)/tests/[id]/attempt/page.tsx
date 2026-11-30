import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, CheckCircle2, Send, Timer } from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import { submitTest } from "@/app/app/actions-tests";
import ExamTimer from "@/components/app/ExamTimer";
import { paperMax, questionTypeLabel } from "@/lib/app/tests";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Test in progress" };

export default async function AttemptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser("student");
  const db = await getDb();
  const paper = db.papers.find((p) => p.id === id && p.published);
  if (!paper) notFound();

  const attempt = db.attempts.find(
    (a) => a.testId === paper.id && a.studentId === user.id && a.status === "in_progress",
  );
  if (!attempt) redirect(`/app/tests/${paper.id}`);

  const endsAt = new Date(
    new Date(attempt.startedAt).getTime() + paper.durationMins * 60000,
  ).toISOString();

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/app/tests/${paper.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#777] hover:text-[#f15a29]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Test details
        </Link>
        <span className="text-[11px] font-semibold text-[#999]">
          {paper.title} · {paperMax(paper)} marks
        </span>
      </div>

      <div className="sticky top-[57px] z-10 flex flex-wrap items-center gap-3 rounded-2xl border border-[#ececec] bg-white/95 p-3 shadow-sm backdrop-blur">
        <div className="min-w-0 flex-1 basis-full sm:basis-0">
          <div className="truncate text-sm font-bold text-[#2d2d2d]">{paper.title}</div>
          <div className="hidden text-[11px] text-[#999] sm:block">
            Answers save when you submit · unanswered = 0
          </div>
        </div>
        <ExamTimer endsAt={endsAt} totalMins={paper.durationMins} formId="exam-form" />
        <button
          type="submit"
          form="exam-form"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#f15a29] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#d94e22]"
        >
          <Send className="h-3.5 w-3.5" /> Submit test
        </button>
      </div>

      <form id="exam-form" action={submitTest} className="grid gap-4 lg:grid-cols-[1fr_220px]">
        <input type="hidden" name="attemptId" value={attempt.id} />

        <div className="space-y-3">
          {paper.questions.map((q, i) => (
            <section
              key={q.id}
              id={`q-${q.id}`}
              className="scroll-mt-32 rounded-2xl border border-[#ececec] bg-white p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#fff5f2] text-[11px] font-bold text-[#f15a29]">
                    {i + 1}
                  </span>
                  <span className="rounded-full bg-[#faf9f9] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#777]">
                    {questionTypeLabel[q.type]}
                  </span>
                  <span className="text-[10px] font-semibold text-[#999]">{q.chapter}</span>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wide text-[#999]">
                  {q.marks} mark{q.marks === 1 ? "" : "s"}
                </span>
              </div>

              <p className="mt-3 text-sm font-medium leading-relaxed text-[#2d2d2d]">{q.prompt}</p>

              {q.type === "mcq" ? (
                <div className="mt-3 space-y-2">
                  {(q.options ?? []).map((option, index) => {
                    const checked = attempt.answers[q.id] === String(index);
                    return (
                      <label
                        key={index}
                        className={cn(
                          "flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-sm transition-colors",
                          checked
                            ? "border-[#f15a29] bg-[#fff5f2] text-[#2d2d2d]"
                            : "border-[#ececec] text-[#555] hover:border-[#f15a29]/40",
                        )}
                      >
                        <input
                          type="radio"
                          name={`q_${q.id}`}
                          value={index}
                          defaultChecked={checked}
                          className="h-4 w-4 accent-[#f15a29]"
                        />
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[10px] font-bold text-[#999]">
                          {String.fromCharCode(65 + index)}
                        </span>
                        {option}
                      </label>
                    );
                  })}
                </div>
              ) : q.type === "short" ? (
                <input
                  name={`q_${q.id}`}
                  defaultValue={attempt.answers[q.id] ?? ""}
                  placeholder="Your answer"
                  className="mt-3 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm outline-none transition-colors focus:border-[#f15a29] focus:bg-white"
                />
              ) : (
                <textarea
                  name={`q_${q.id}`}
                  defaultValue={attempt.answers[q.id] ?? ""}
                  rows={5}
                  placeholder="Write your full working and explanation…"
                  className="mt-3 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm leading-relaxed outline-none transition-colors focus:border-[#f15a29] focus:bg-white"
                />
              )}
            </section>
          ))}

          <div className="flex items-center gap-2 rounded-2xl border border-[#eef0ff] bg-[#f7f8ff] p-4 text-[11px] leading-relaxed text-[#5b6cff]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Objective answers are evaluated the moment you submit. Written answers go to your mentor
            and appear in your result once graded.
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#f15a29] px-4 py-3 text-sm font-bold text-white hover:bg-[#d94e22]"
          >
            <Send className="h-4 w-4" /> Submit test
          </button>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-32 rounded-2xl border border-[#ececec] bg-white p-4">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-[#999]">
              <Timer className="h-3.5 w-3.5" /> Question palette
            </div>
            <div className="mt-3 grid grid-cols-5 gap-1.5">
              {paper.questions.map((q, i) => (
                <a
                  key={q.id}
                  href={`#q-${q.id}`}
                  className="flex h-8 items-center justify-center rounded-lg bg-[#faf9f9] text-[11px] font-bold text-[#666] transition-colors hover:bg-[#fff5f2] hover:text-[#f15a29]"
                >
                  {i + 1}
                </a>
              ))}
            </div>
            <p className="mt-3 text-[10px] leading-relaxed text-[#999]">
              Jump to any question. Your answers stay in the page until you submit.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
