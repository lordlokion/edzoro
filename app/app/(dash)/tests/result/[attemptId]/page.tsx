import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Clock,
  MessageSquareQuote,
  RotateCcw,
  Trophy,
  XCircle,
} from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { paperAvailability } from "@/lib/app/access";
import { getDb } from "@/lib/app/store";
import { startTest } from "@/app/app/actions-tests";
import { fmtDateTime } from "@/lib/app/format";
import {
  attemptTotal,
  autoScore,
  awardedMark,
  chapterBreakdown,
  objectiveMax,
  paperMax,
  scoreTone,
  timeTakenMins,
  writtenMax,
  writtenPending,
} from "@/lib/app/tests";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Test result" };

export default async function TestResultPage({
  params,
  searchParams,
}: {
  params: Promise<{ attemptId: string }>;
  searchParams: Promise<{ submitted?: string }>;
}) {
  const { attemptId } = await params;
  const { submitted } = await searchParams;
  const user = await requireUser("student");
  const db = await getDb();

  const attempt = db.attempts.find((a) => a.id === attemptId && a.studentId === user.id);
  if (!attempt) notFound();
  if (attempt.status === "in_progress") redirect(`/app/tests/${attempt.testId}/attempt`);

  const paper = db.papers.find((p) => p.id === attempt.testId);
  if (!paper) notFound();

  const total = attemptTotal(paper, attempt);
  const max = paperMax(paper);
  const pct = Math.round((total / max) * 100);
  const tone = scoreTone(pct);
  const pending = writtenPending(paper, attempt);
  const chapters = chapterBreakdown(paper, attempt);
  const time = timeTakenMins(attempt);
  const classAttempts = db.attempts.filter(
    (a) => a.testId === paper.id && a.status === "graded",
  );
  const availability = paperAvailability(paper, db.attempts, user.id);
  const classAverage = classAttempts.length
    ? Math.round(
        classAttempts.reduce(
          (sum, a) => sum + (attemptTotal(paper, a) / paperMax(paper)) * 100,
          0,
        ) / classAttempts.length,
      )
    : null;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Link
        href="/app/tests"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#777] hover:text-[#f15a29]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All tests
      </Link>

      {submitted && (
        <div className="flex items-center gap-2 rounded-xl border border-[#22c55e]/25 bg-[#f0fdf4] px-4 py-3 text-sm text-[#15803d]">
          <CheckCircle2 className="h-4 w-4" /> Test submitted. Objective answers are already
          marked{pending > 0 ? "; the written answers are with your mentor." : "."}
        </div>
      )}

      <header className="rounded-2xl border border-[#ececec] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wide text-[#f15a29]">
              {paper.kind === "mock" ? "Mock exam result" : "Chapter test result"}
            </div>
            <h1 className="mt-1 text-xl font-bold text-[#2d2d2d]">{paper.title}</h1>
            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#999]">
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" /> {fmtDateTime(attempt.submittedAt ?? attempt.startedAt)}
              </span>
              {time !== null && <span>Finished in {time} min of {paper.durationMins}</span>}
              <span>{paper.questions.length} questions</span>
            </div>
          </div>
          <div className="text-right">
            <div className={cn("text-4xl font-extrabold", tone.text)}>
              {total}
              <span className="text-lg text-[#999]">/{max}</span>
            </div>
            <div className={cn("text-[11px] font-bold uppercase tracking-wide", tone.text)}>
              {pct}% · {pending > 0 ? "partly graded" : "final"}
            </div>
          </div>
        </div>

        <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#f1f1f1]">
          <div className={cn("h-full rounded-full", tone.bar)} style={{ width: `${pct}%` }} />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Objective", value: `${autoScore(paper, attempt)}/${objectiveMax(paper)}` },
            { label: "Written", value: `${total - autoScore(paper, attempt)}/${writtenMax(paper)}` },
            {
              label: "Class average",
              value: classAverage === null ? "—" : `${classAverage}%`,
            },
            {
              label: "Your position",
              value:
                classAverage === null
                  ? "First result"
                  : pct >= classAverage
                    ? "Above average"
                    : "Below average",
            },
          ].map((s) => (
            <div key={s.label} className="rounded-xl bg-[#faf9f9] p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-[#999]">
                {s.label}
              </div>
              <div className="mt-0.5 text-sm font-bold text-[#2d2d2d]">{s.value}</div>
            </div>
          ))}
        </div>
      </header>

      {pending > 0 && (
        <div className="rounded-2xl border border-[#eef0ff] bg-[#f7f8ff] p-4 text-sm text-[#5b6cff]">
          <strong className="font-bold">Waiting on {pending} written answer{pending === 1 ? "" : "s"}.</strong>{" "}
          Your mentor will add marks and feedback; this page updates automatically. Your objective
          score is final.
        </div>
      )}

      {attempt.feedback && (
        <div className="rounded-2xl border border-[#22c55e]/25 bg-[#f0fdf4] p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#15803d]">
            <MessageSquareQuote className="h-4 w-4" /> Teacher feedback
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#166534]">{attempt.feedback}</p>
        </div>
      )}

      <section className="rounded-2xl border border-[#ececec] bg-white p-5">
        <div className="flex items-center gap-2 text-sm font-bold text-[#2d2d2d]">
          <BarChart3 className="h-4 w-4 text-[#f15a29]" /> Chapter analysis
        </div>
        <div className="mt-4 space-y-3">
          {chapters.map((c) => {
            const chapterPct = c.max ? Math.round((c.earned / c.max) * 100) : 0;
            const chapterTone = scoreTone(chapterPct);
            return (
              <div key={c.chapter}>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-[#555]">{c.chapter}</span>
                  <span className="text-[#999]">
                    {c.earned}/{c.max} marks · {chapterPct}%
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#f1f1f1]">
                  <div
                    className={cn("h-full rounded-full", chapterTone.bar)}
                    style={{ width: `${chapterPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Trophy className="h-4 w-4 text-[#f15a29]" />
          <h2 className="text-sm font-bold uppercase tracking-wide text-[#555]">
            Question-by-question review
          </h2>
        </div>

        {paper.questions.map((q, i) => {
          const awarded = awardedMark(q, attempt);
          const answered = attempt.answers[q.id];
          const isMcq = q.type === "mcq";
          const chosen =
            isMcq && answered !== undefined ? q.options?.[Number(answered)] : answered;

          return (
            <div key={q.id} className="rounded-2xl border border-[#ececec] bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#faf9f9] text-[11px] font-bold text-[#f15a29]">
                    {i + 1}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wide text-[#999]">
                    {q.chapter}
                  </span>
                </div>
                <span
                  className={cn(
                    "flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold",
                    awarded === undefined
                      ? "bg-[#eef0ff] text-[#5b6cff]"
                      : awarded === q.marks
                        ? "bg-[#f0fdf4] text-[#16a34a]"
                        : awarded > 0
                          ? "bg-[#fffbeb] text-[#b45309]"
                          : "bg-[#fef2f2] text-[#dc2626]",
                  )}
                >
                  {awarded === undefined ? (
                    "Awaiting marks"
                  ) : (
                    <>
                      {awarded === q.marks ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <XCircle className="h-3 w-3" />
                      )}
                      {awarded}/{q.marks}
                    </>
                  )}
                </span>
              </div>

              <p className="mt-3 text-sm font-medium leading-relaxed text-[#2d2d2d]">{q.prompt}</p>

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <div className="rounded-xl bg-[#faf9f9] px-3 py-2">
                  <div className="text-[10px] font-bold uppercase tracking-wide text-[#999]">
                    Your answer
                  </div>
                  <div className="mt-1 whitespace-pre-line text-xs leading-relaxed text-[#333]">
                    {chosen || <span className="text-[#bbb]">Not answered</span>}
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
            </div>
          );
        })}
      </section>

      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/app/tests"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#ececec] bg-white px-4 py-2.5 text-xs font-semibold text-[#555] hover:border-[#f15a29]/40 hover:text-[#f15a29]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to tests
        </Link>
        {availability.open ? (
          <form action={startTest}>
            <input type="hidden" name="testId" value={paper.id} />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2d2d2d] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1f1f1f]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Retake this test
            </button>
          </form>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#faf9f9] px-4 py-2.5 text-xs font-bold text-[#999]">
            {availability.reason === "attempts" ? "No attempts left" : "Paper closed"}
          </span>
        )}
      </div>
    </div>
  );
}
