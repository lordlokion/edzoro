import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  ClipboardCheck,
  Clock,
  PlayCircle,
  Timer,
  Trophy,
} from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import { paperAssignedTo, paperAvailability } from "@/lib/app/access";
import { startTest } from "@/app/app/actions-tests";
import { fmtDate, fmtDateTime, relTime } from "@/lib/app/format";
import {
  attemptTotal,
  autoScore,
  paperMax,
  scoreTone,
  timeTakenMins,
} from "@/lib/app/tests";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Tests & Mocks" };

export default async function TestsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await requireUser("student");
  const { error } = await searchParams;
  const db = await getDb();

  const allPapers = db.papers;
  const papers = db.papers.filter(
    (p) => p.published && paperAssignedTo(p, user.id),
  );
  const attempts = db.attempts
    .filter((a) => a.studentId === user.id)
    .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());

  const graded = attempts.filter((a) => a.status === "graded");
  const pending = attempts.filter((a) => a.status === "submitted");
  const percents = graded.map((a) => {
    const paper = papers.find((p) => p.id === a.testId);
    return paper ? (attemptTotal(paper, a) / paperMax(paper)) * 100 : 0;
  });
  const average = percents.length
    ? Math.round(percents.reduce((s, n) => s + n, 0) / percents.length)
    : 0;
  const best = percents.length ? Math.round(Math.max(...percents)) : 0;

  const stats = [
    { label: "Tests taken", value: graded.length, tone: "text-[#2d2d2d]" },
    { label: "Average score", value: `${average}%`, tone: "text-[#5b6cff]" },
    { label: "Best score", value: `${best}%`, tone: "text-[#16a34a]" },
    { label: "Awaiting result", value: pending.length, tone: "text-[#f15a29]" },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-[#2d2d2d]">Online tests &amp; mock exams</h1>
        <p className="mt-1 text-sm text-[#777]">
          Chapter tests and full-length mocks with a live countdown, instant objective marking
          and a detailed result analysis.
        </p>
      </header>

      {error && (
        <div className="rounded-xl border border-[#fca5a5] bg-[#fef2f2] px-4 py-3 text-sm text-[#dc2626]">
          {error === "opens"
            ? "That paper is not open yet. Check the opening time on the card."
            : error === "closed"
              ? "The window for that paper has closed. Ask your mentor for an extension."
              : error === "attempts"
                ? "You have used every attempt allowed for that paper."
                : "That paper is not available right now."}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-[#ececec] bg-white p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#999]">
              {s.label}
            </div>
            <div className={cn("mt-1 text-2xl font-extrabold", s.tone)}>{s.value}</div>
          </div>
        ))}
      </div>

      {papers.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[#e5e5e5] bg-white p-10 text-center">
          <ClipboardCheck className="mx-auto h-8 w-8 text-[#ddd]" />
          <p className="mt-3 text-sm font-semibold text-[#2d2d2d]">No papers assigned yet</p>
          <p className="mt-1 text-xs text-[#999]">
            Your mentor will publish a paper here. You will also get a notification.
          </p>
        </div>
      )}

      {(["chapter", "mock"] as const).map((kind) => {
        const list = papers.filter((p) => p.kind === kind);
        if (list.length === 0) return null;
        return (
          <section key={kind} className="space-y-3">
            <div className="flex items-center gap-2">
              {kind === "chapter" ? (
                <ClipboardCheck className="h-4 w-4 text-[#f15a29]" />
              ) : (
                <Trophy className="h-4 w-4 text-[#f15a29]" />
              )}
              <h2 className="text-sm font-bold uppercase tracking-wide text-[#555]">
                {kind === "chapter" ? "Chapter tests" : "Full-length mock exams"}
              </h2>
            </div>

            <div className="grid gap-3 lg:grid-cols-2">
              {list.map((paper) => {
                const mine = attempts.filter((a) => a.testId === paper.id);
                const inProgress = mine.find((a) => a.status === "in_progress");
                const mineGraded = mine.filter((a) => a.status === "graded");
                const latest = mineGraded[0];
                const bestAttempt = mineGraded.reduce<(typeof mineGraded)[number] | undefined>(
                  (top, a) =>
                    !top || attemptTotal(paper, a) > attemptTotal(paper, top) ? a : top,
                  undefined,
                );
                const bestPct = bestAttempt
                  ? Math.round((attemptTotal(paper, bestAttempt) / paperMax(paper)) * 100)
                  : null;
                const tone = bestPct !== null ? scoreTone(bestPct) : null;
                const availability = paperAvailability(paper, db.attempts, user.id);
                const attemptsLeft =
                  paper.maxAttempts === undefined
                    ? null
                    : Math.max(
                        0,
                        paper.maxAttempts -
                          mine.filter((a) => a.status !== "in_progress").length,
                      );

                return (
                  <div
                    key={paper.id}
                    className="flex flex-col rounded-2xl border border-[#ececec] bg-white p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wide text-[#f15a29]">
                          {paper.chapter ?? "Mixed syllabus"}
                        </div>
                        <h3 className="mt-1 text-base font-bold text-[#2d2d2d]">{paper.title}</h3>
                      </div>
                      {bestPct !== null && tone && (
                        <span className={cn("rounded-full px-2.5 py-1 text-[11px] font-bold", tone.bg, tone.text)}>
                          Best {bestPct}%
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-[#777]">{paper.description}</p>

                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#999]">
                      <span className="flex items-center gap-1">
                        <Timer className="h-3.5 w-3.5" /> {paper.durationMins} min
                      </span>
                      <span>{paper.questions.length} questions</span>
                      <span>{paperMax(paper)} marks</span>
                      <span>{mine.length} attempt{mine.length === 1 ? "" : "s"}</span>
                      {attemptsLeft !== null && <span>{attemptsLeft} left</span>}
                      {paper.opensAt && <span>Opens {fmtDateTime(paper.opensAt)}</span>}
                      {paper.dueAt && <span>Due {fmtDateTime(paper.dueAt)}</span>}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      {inProgress ? (
                        <Link
                          href={`/app/tests/${paper.id}/attempt`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#f15a29] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#d94e22]"
                        >
                          <PlayCircle className="h-3.5 w-3.5" /> Resume test
                        </Link>
                      ) : availability.open ? (
                        <form action={startTest}>
                          <input type="hidden" name="testId" value={paper.id} />
                          <button
                            type="submit"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#f15a29] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#d94e22]"
                          >
                            <PlayCircle className="h-3.5 w-3.5" />
                            {mine.length ? "Retake test" : "Start test"}
                          </button>
                        </form>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#faf9f9] px-3.5 py-2 text-xs font-bold text-[#999]">
                          <Clock className="h-3.5 w-3.5" />
                          {availability.reason === "opens"
                            ? `Opens ${paper.opensAt ? fmtDateTime(paper.opensAt) : "soon"}`
                            : availability.reason === "attempts"
                              ? "No attempts left"
                              : "Closed"}
                        </span>
                      )}
                      {latest && (
                        <Link
                          href={`/app/tests/result/${latest.id}`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#ececec] px-3.5 py-2 text-xs font-semibold text-[#555] hover:border-[#f15a29]/40 hover:text-[#f15a29]"
                        >
                          <BarChart3 className="h-3.5 w-3.5" /> Last result
                        </Link>
                      )}
                      {mine.some((a) => a.status === "submitted") && (
                        <span className="rounded-full bg-[#eef0ff] px-2.5 py-1 text-[10px] font-bold uppercase text-[#5b6cff]">
                          Result pending
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-[#f15a29]" />
          <h2 className="text-sm font-bold uppercase tracking-wide text-[#555]">Test history</h2>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#ececec] bg-white">
          {attempts.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#999]">
              No attempts yet. Start with a chapter test — 20 minutes is all it takes.
            </div>
          ) : (
            <div className="divide-y divide-[#f1f1f1]">
              {attempts.map((attempt) => {
                const paper = allPapers.find((p) => p.id === attempt.testId);
                if (!paper) return null;
                const total = attemptTotal(paper, attempt);
                const max = paperMax(paper);
                const pct = Math.round((total / max) * 100);
                const tone = scoreTone(pct);
                const isPending = attempt.status === "submitted";
                const isOpen = attempt.status === "in_progress";

                return (
                  <Link
                    key={attempt.id}
                    href={
                      isOpen
                        ? `/app/tests/${paper.id}/attempt`
                        : `/app/tests/result/${attempt.id}`
                    }
                    className="group flex flex-wrap items-center gap-3 px-4 py-3 transition-colors hover:bg-[#faf9f9]"
                  >
                    <span
                      className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold",
                        isPending ? "bg-[#eef0ff] text-[#5b6cff]" : tone.bg,
                        !isPending && tone.text,
                      )}
                    >
                      {isOpen ? "…" : isPending ? "⏳" : `${pct}%`}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-[#2d2d2d]">
                        {paper.title}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#999]">
                        {fmtDate(attempt.startedAt)}
                        {attempt.submittedAt &&
                          ` · finished in ${timeTakenMins(attempt)} min`}
                      </div>
                    </div>
                    <div className="text-right">
                      {isOpen ? (
                        <span className="text-[11px] font-bold uppercase text-[#f15a29]">
                          In progress
                        </span>
                      ) : isPending ? (
                        <span className="text-[11px] font-bold uppercase text-[#5b6cff]">
                          Auto {autoScore(paper, attempt)}/{max} · grading
                        </span>
                      ) : (
                        <span className={cn("text-sm font-bold", tone.text)}>
                          {total}/{max}
                        </span>
                      )}
                      <div className="text-[10px] text-[#bbb]">{relTime(attempt.startedAt)}</div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-[#ccc] transition-transform group-hover:translate-x-0.5 group-hover:text-[#f15a29]" />
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
