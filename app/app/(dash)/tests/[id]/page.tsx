import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Info,
  PlayCircle,
  Timer,
  Trophy,
} from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import { paperAssignedTo, paperAvailability } from "@/lib/app/access";
import { startTest } from "@/app/app/actions-tests";
import { fmtDateTime } from "@/lib/app/format";
import {
  attemptTotal,
  autoScore,
  paperMax,
  questionTypeLabel,
  scoreTone,
} from "@/lib/app/tests";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Test details" };

export default async function TestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser("student");
  const db = await getDb();
  const paper = db.papers.find(
    (p) => p.id === id && p.published && paperAssignedTo(p, user.id),
  );
  if (!paper) notFound();

  const attempts = db.attempts
    .filter((a) => a.testId === paper.id && a.studentId === user.id)
    .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());
  const inProgress = attempts.find((a) => a.status === "in_progress");
  const availability = paperAvailability(paper, db.attempts, user.id);

  const byType = (["mcq", "short", "descriptive"] as const).map((type) => ({
    type,
    count: paper.questions.filter((q) => q.type === type).length,
    marks: paper.questions.filter((q) => q.type === type).reduce((s, q) => s + q.marks, 0),
  }));

  const chapters = [...new Set(paper.questions.map((q) => q.chapter))];

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Link
        href="/app/tests"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#777] hover:text-[#f15a29]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All tests
      </Link>

      <header className="rounded-2xl border border-[#ececec] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wide text-[#f15a29]">
              {paper.kind === "mock" ? "Full-length mock" : `Chapter test · ${paper.chapter}`}
            </div>
            <h1 className="mt-1 text-xl font-bold text-[#2d2d2d]">{paper.title}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#777]">{paper.description}</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-extrabold text-[#2d2d2d]">{paperMax(paper)}</div>
            <div className="text-[10px] font-semibold uppercase tracking-wide text-[#999]">
              marks
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold text-[#666]">
          <span className="flex items-center gap-1.5 rounded-full bg-[#faf9f9] px-3 py-1">
            <Timer className="h-3.5 w-3.5 text-[#f15a29]" /> {paper.durationMins} minutes
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-[#faf9f9] px-3 py-1">
            <ClipboardCheck className="h-3.5 w-3.5 text-[#f15a29]" /> {paper.questions.length} questions
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-[#faf9f9] px-3 py-1">
            <FileText className="h-3.5 w-3.5 text-[#f15a29]" /> {chapters.length} chapter
            {chapters.length === 1 ? "" : "s"}
          </span>
          {paper.opensAt && (
            <span className="flex items-center gap-1.5 rounded-full bg-[#faf9f9] px-3 py-1">
              Opens {fmtDateTime(paper.opensAt)}
            </span>
          )}
          {paper.dueAt && (
            <span className="flex items-center gap-1.5 rounded-full bg-[#faf9f9] px-3 py-1">
              Due {fmtDateTime(paper.dueAt)}
            </span>
          )}
          {paper.maxAttempts && (
            <span className="flex items-center gap-1.5 rounded-full bg-[#faf9f9] px-3 py-1">
              {Math.max(0, paper.maxAttempts - attempts.filter((a) => a.status !== "in_progress").length)} attempt
              {paper.maxAttempts === 1 ? "" : "s"} left
            </span>
          )}
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
        <section className="rounded-2xl border border-[#ececec] bg-white p-5">
          <h2 className="text-sm font-bold text-[#2d2d2d]">What is in this paper</h2>
          <div className="mt-3 space-y-2">
            {byType.map((row) => (
              <div
                key={row.type}
                className="flex items-center justify-between rounded-xl bg-[#faf9f9] px-3 py-2.5"
              >
                <div className="text-xs font-semibold text-[#555]">{questionTypeLabel[row.type]}</div>
                <div className="text-[11px] text-[#999]">
                  {row.count} question{row.count === 1 ? "" : "s"} · {row.marks} marks
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-xl border border-[#ececec] p-3">
            <div className="text-[10px] font-bold uppercase tracking-wide text-[#999]">
              Chapters covered
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {chapters.map((c) => (
                <span
                  key={c}
                  className="rounded-full bg-[#fff5f2] px-2.5 py-1 text-[11px] font-semibold text-[#f15a29]"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <div className="rounded-2xl border border-[#ececec] bg-white p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#2d2d2d]">
              <Info className="h-4 w-4 text-[#f15a29]" /> Before you start
            </div>
            <ul className="mt-3 space-y-2 text-[11px] leading-relaxed text-[#777]">
              <li>• The timer starts as soon as you open the paper and submits automatically at 0:00.</li>
              <li>• Multiple-choice answers are marked instantly; written answers are graded by your mentor.</li>
              <li>• You can move between questions freely — the palette shows the whole paper.</li>
              <li>• One attempt runs at a time. Retakes are allowed after a result.</li>
            </ul>

            {inProgress ? (
              <Link
                href={`/app/tests/${paper.id}/attempt`}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#f15a29] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#d94e22]"
              >
                <PlayCircle className="h-4 w-4" /> Resume your test
              </Link>
            ) : availability.open ? (
              <form action={startTest} className="mt-4">
                <input type="hidden" name="testId" value={paper.id} />
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#f15a29] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#d94e22]"
                >
                  <PlayCircle className="h-4 w-4" />
                  {attempts.length ? "Start a new attempt" : "Start test"}
                </button>
              </form>
            ) : (
              <div className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#faf9f9] px-4 py-2.5 text-xs font-bold text-[#999]">
                {availability.reason === "opens"
                  ? `Opens ${paper.opensAt ? fmtDateTime(paper.opensAt) : "soon"}`
                  : availability.reason === "attempts"
                    ? "No attempts left"
                    : "This paper is closed"}
              </div>
            )}
          </div>

          {attempts.length > 0 && (
            <div className="rounded-2xl border border-[#ececec] bg-white p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#2d2d2d]">
                <Trophy className="h-4 w-4 text-[#f15a29]" /> Your attempts
              </div>
              <div className="mt-3 space-y-2">
                {attempts.map((a) => {
                  const total = attemptTotal(paper, a);
                  const pct = Math.round((total / paperMax(paper)) * 100);
                  const tone = scoreTone(pct);
                  return (
                    <Link
                      key={a.id}
                      href={
                        a.status === "in_progress"
                          ? `/app/tests/${paper.id}/attempt`
                          : `/app/tests/result/${a.id}`
                      }
                      className="flex items-center justify-between rounded-xl bg-[#faf9f9] px-3 py-2 transition-colors hover:bg-[#fff5f2]"
                    >
                      <div>
                        <div className="text-[11px] font-semibold text-[#555]">
                          {fmtDateTime(a.startedAt)}
                        </div>
                        <div className="text-[10px] text-[#999]">
                          {a.status === "in_progress"
                            ? "In progress"
                            : a.status === "submitted"
                              ? `Auto ${autoScore(paper, a)}/${paperMax(paper)} · written answers pending`
                              : "Graded"}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {a.status === "graded" ? (
                          <span className={cn("text-xs font-bold", tone.text)}>
                            {total}/{paperMax(paper)}
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold uppercase text-[#5b6cff]">
                            {a.status === "in_progress" ? "resume" : "pending"}
                          </span>
                        )}
                        <ArrowRight className="h-3.5 w-3.5 text-[#ccc]" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>

      <div className="flex items-center gap-2 rounded-2xl border border-[#eef0ff] bg-[#f7f8ff] p-4 text-[11px] leading-relaxed text-[#5b6cff]">
        <CheckCircle2 className="h-4 w-4 shrink-0" />
        Every finished test produces a result analysis: objective vs written marks, chapter
        breakdown, time taken and a comparison with the class average.
      </div>
    </div>
  );
}
