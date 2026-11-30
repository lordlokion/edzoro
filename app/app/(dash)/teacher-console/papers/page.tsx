import Link from "next/link";
import { ArrowRight, CheckCircle2, ClipboardCheck, Eye, EyeOff, FilePlus2, Users } from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import { myStudentIds } from "@/lib/app/access";
import { setPaperPublishedAction } from "@/app/app/actions-papers";
import { fmtDateTime } from "@/lib/app/format";
import { attemptTotal, paperMax, writtenPending } from "@/lib/app/tests";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Question Papers" };

export default async function PapersPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string; error?: string }>;
}) {
  const user = await requireUser("teacher");
  const { created, error } = await searchParams;
  const db = await getDb();

  const ids = new Set(myStudentIds(db, user.id));
  const students = db.users.filter((u) => ids.has(u.id));
  const nameById = new Map(students.map((s) => [s.id, s.name]));

  const papers = db.papers
    .filter((p) => p.createdBy === user.id)
    .sort((a, b) => b.id.localeCompare(a.id));

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2d2d2d]">Question papers</h1>
          <p className="mt-1 text-sm text-[#777]">
            Build an MCQ or written paper, pick students and set the window. MCQ
            answers are marked instantly; written answers land in your grading queue.
          </p>
        </div>
        <Link
          href="/app/teacher-console/papers/new"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#f15a29] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#d94e22]"
        >
          <FilePlus2 className="h-4 w-4" /> New paper
        </Link>
      </header>

      {created && (
        <div className="flex items-center gap-2 rounded-xl border border-[#22c55e]/25 bg-[#f0fdf4] px-4 py-3 text-sm text-[#15803d]">
          <CheckCircle2 className="h-4 w-4" /> Paper published and assigned to the
          selected students.
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-[#fca5a5] bg-[#fef2f2] px-4 py-3 text-sm text-[#dc2626]">
          {error === "students"
            ? "Select at least one assigned student."
            : "Could not create the paper. Check the questions and window."}
        </div>
      )}

      {papers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#e5e5e5] bg-white p-10 text-center">
          <FilePlus2 className="mx-auto h-8 w-8 text-[#ddd]" />
          <p className="mt-3 text-sm font-semibold text-[#2d2d2d]">No papers yet</p>
          <p className="mt-1 text-xs text-[#999]">
            Create your first paper and assign it to the students you mentor.
          </p>
          <Link
            href="/app/teacher-console/papers/new"
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#f15a29] px-4 py-2 text-xs font-bold text-white hover:bg-[#d94e22]"
          >
            <FilePlus2 className="h-3.5 w-3.5" /> Create a paper
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {papers.map((paper) => {
            const attempts = db.attempts.filter((a) => a.testId === paper.id);
            const pending = attempts.filter((a) => a.status === "submitted");
            const graded = attempts.filter((a) => a.status === "graded");
            const max = paperMax(paper);
            const average = graded.length
              ? Math.round(
                  graded.reduce((sum, a) => sum + (attemptTotal(paper, a) / max) * 100, 0) /
                    graded.length,
                )
              : null;
            const assigned = (paper.assignedTo ?? []).filter((id) => ids.has(id));

            return (
              <article key={paper.id} className="rounded-2xl border border-[#ececec] bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-bold text-[#2d2d2d]">{paper.title}</h2>
                      <span className="rounded-full bg-[#faf9f9] px-2 py-0.5 text-[9px] font-bold uppercase text-[#777]">
                        {paper.kind === "mock" ? "Full mock" : "Chapter test"}
                      </span>
                      {!paper.published && (
                        <span className="rounded-full bg-[#fffbeb] px-2 py-0.5 text-[9px] font-bold uppercase text-[#b45309]">
                          Hidden
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-[11px] text-[#999]">
                      {paper.questions.length} questions · {max} marks · {paper.durationMins} min
                      {paper.chapter ? ` · ${paper.chapter}` : ""}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-[10px] text-[#999]">
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" /> {assigned.length} assigned
                      </span>
                      <span>Attempts {attempts.length}</span>
                      {average !== null && <span>Average {average}%</span>}
                      {paper.dueAt && <span>Due {fmtDateTime(paper.dueAt)}</span>}
                      {paper.opensAt && <span>Opens {fmtDateTime(paper.opensAt)}</span>}
                    </div>
                  </div>

                  <form action={setPaperPublishedAction}>
                    <input type="hidden" name="paperId" value={paper.id} />
                    <input type="hidden" name="published" value={paper.published ? "0" : "1"} />
                    <button
                      type="submit"
                      className={cn(
                        "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[10px] font-bold",
                        paper.published
                          ? "border-[#ececec] text-[#777] hover:border-[#f15a29]/40 hover:text-[#f15a29]"
                          : "border-[#22c55e]/30 text-[#15803d] hover:bg-[#f0fdf4]",
                      )}
                    >
                      {paper.published ? (
                        <>
                          <EyeOff className="h-3 w-3" /> Hide
                        </>
                      ) : (
                        <>
                          <Eye className="h-3 w-3" /> Publish
                        </>
                      )}
                    </button>
                  </form>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#f7f7f7] pt-3">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-[#999]">
                    Assigned to
                  </span>
                  {assigned.length === 0 ? (
                    <span className="text-[10px] text-[#bbb]">No current students</span>
                  ) : (
                    assigned.map((id) => (
                      <span
                        key={id}
                        className="rounded-full bg-[#faf9f9] px-2 py-0.5 text-[10px] font-semibold text-[#555]"
                      >
                        {nameById.get(id) ?? "Student"}
                      </span>
                    ))
                  )}
                </div>

                {pending.length > 0 && (
                  <div className="mt-3 rounded-xl bg-[#fff5f2] p-3">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-[#f15a29]">
                      <ClipboardCheck className="h-3.5 w-3.5" /> Waiting for your marks
                    </div>
                    <div className="mt-2 space-y-1.5">
                      {pending.map((attempt) => (
                        <Link
                          key={attempt.id}
                          href={`/app/teacher-console/tests/${attempt.id}`}
                          className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs hover:bg-[#fffaf8]"
                        >
                          <span className="font-semibold text-[#2d2d2d]">
                            {nameById.get(attempt.studentId) ?? "Student"}
                          </span>
                          <span className="flex items-center gap-2 text-[10px] text-[#999]">
                            {writtenPending(paper, attempt)} written ·{" "}
                            {fmtDateTime(attempt.submittedAt ?? attempt.startedAt)}
                            <ArrowRight className="h-3 w-3 text-[#f15a29]" />
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
