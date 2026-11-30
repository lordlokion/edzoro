import {
  CheckCircle2,
  ClipboardList,
  Clock,
  GraduationCap,
  Send,
  Users,
} from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import { myStudentIds } from "@/lib/app/access";
import { assignHomeworkAction } from "@/app/app/actions-homework";
import { gradeHomework } from "@/app/app/actions";
import { fmtDateTime } from "@/lib/app/format";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Assign homework" };

function istLocalValue(date: Date) {
  const ist = new Date(date.getTime() + 5.5 * 60 * 60 * 1000);
  return ist.toISOString().slice(0, 16);
}

export default async function AssignHomeworkPage({
  searchParams,
}: {
  searchParams: Promise<{ assigned?: string; error?: string; graded?: string }>;
}) {
  const user = await requireUser("teacher");
  const { assigned, error, graded } = await searchParams;
  const db = await getDb();

  const ids = new Set(myStudentIds(db, user.id));
  const students = db.users
    .filter((u) => ids.has(u.id))
    .sort((a, b) => a.name.localeCompare(b.name));
  const nameById = new Map(students.map((s) => [s.id, s.name]));

  const homework = db.homework
    .filter((h) => ids.has(h.studentId))
    .sort((a, b) => new Date(b.assignedAt).getTime() - new Date(a.assignedAt).getTime());
  const submitted = homework.filter((h) => h.status === "submitted" || h.status === "late");
  const recent = homework.slice(0, 12);

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold text-[#2d2d2d]">Assign homework</h1>
        <p className="mt-1 text-sm text-[#777]">
          Set questions in a few lines, pick the students and a due date. Submissions
          land in your grading queue.
        </p>
      </header>

      {(assigned || graded) && (
        <div className="flex items-center gap-2 rounded-xl border border-[#22c55e]/25 bg-[#f0fdf4] px-4 py-3 text-sm text-[#15803d]">
          <CheckCircle2 className="h-4 w-4" />
          {assigned ? "Homework assigned and students notified." : "Marks saved."}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-[#fca5a5] bg-[#fef2f2] px-4 py-3 text-sm text-[#dc2626]">
          {error === "students"
            ? "Select at least one assigned student."
            : "Add a title, chapter, due date and at least one question."}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <section className="rounded-2xl border border-[#ececec] bg-white p-5">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-[#f15a29]" />
            <h2 className="text-sm font-bold text-[#2d2d2d]">New homework</h2>
          </div>

          <form action={assignHomeworkAction} className="mt-3 space-y-3">
            <label className="block text-xs font-semibold text-[#555]">
              Title
              <input
                name="title"
                required
                placeholder="e.g. Factorisation — 10 questions"
                className="mt-1 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#f15a29] focus:bg-white"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs font-semibold text-[#555]">
                Chapter
                <input
                  name="chapter"
                  required
                  placeholder="Factorisation"
                  className="mt-1 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#f15a29] focus:bg-white"
                />
              </label>
              <label className="block text-xs font-semibold text-[#555]">
                Max score
                <input
                  name="maxScore"
                  type="number"
                  min={1}
                  max={100}
                  defaultValue={20}
                  className="mt-1 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#f15a29] focus:bg-white"
                />
              </label>
            </div>
            <label className="block text-xs font-semibold text-[#555]">
              Due (IST)
              <input
                name="dueAt"
                type="datetime-local"
                required
                defaultValue={istLocalValue(new Date(Date.now() + 3 * 24 * 60 * 60 * 1000))}
                className="mt-1 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#f15a29] focus:bg-white"
              />
            </label>
            <label className="block text-xs font-semibold text-[#555]">
              Questions (one per line)
              <textarea
                name="questions"
                required
                rows={6}
                placeholder={"Solve x² − 5x + 6 = 0\nFactorise 2x² + 7x + 3\nExplain the middle-term split"}
                className="mt-1 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#f15a29] focus:bg-white"
              />
            </label>

            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#555]">
                <Users className="h-3.5 w-3.5" /> Students
              </div>
              {students.length === 0 ? (
                <p className="mt-2 rounded-xl bg-[#fffbeb] p-3 text-xs text-[#b45309]">
                  No students assigned to you yet.
                </p>
              ) : (
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {students.map((student) => (
                    <label
                      key={student.id}
                      className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#ececec] px-2.5 py-2 text-xs hover:border-[#f15a29]/30"
                    >
                      <input
                        type="checkbox"
                        name="studentIds"
                        value={student.id}
                        className="h-4 w-4 accent-[#f15a29]"
                      />
                      <span className="font-semibold text-[#2d2d2d]">{student.name}</span>
                      <span className="text-[10px] text-[#999]">G{student.grade ?? "—"}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={students.length === 0}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#f15a29] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#d94e22] disabled:opacity-50"
            >
              <Send className="h-4 w-4" /> Assign homework
            </button>
          </form>
        </section>

        <div className="space-y-4">
          <section className="rounded-2xl border border-[#ececec] bg-white p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-[#5b6cff]" />
                <h2 className="text-sm font-bold text-[#2d2d2d]">Waiting to be marked</h2>
              </div>
              <span className="rounded-full bg-[#fff5f2] px-2 py-0.5 text-[10px] font-bold text-[#f15a29]">
                {submitted.length}
              </span>
            </div>
            <div className="mt-3 space-y-2">
              {submitted.map((hw) => (
                <div key={hw.id} className="rounded-xl border border-[#f1f1f1] p-3">
                  <div className="text-xs font-bold text-[#2d2d2d]">{hw.title}</div>
                  <div className="mt-0.5 text-[10px] text-[#999]">
                    {nameById.get(hw.studentId) ?? "Student"} · {hw.questions.length}{" "}
                    questions · submitted{" "}
                    {hw.submittedAt ? fmtDateTime(hw.submittedAt) : "—"}
                  </div>
                  <form action={gradeHomework} className="mt-2 flex flex-wrap items-center gap-1.5">
                    <input type="hidden" name="homeworkId" value={hw.id} />
                    <input
                      name="score"
                      type="number"
                      min={0}
                      max={hw.maxScore}
                      required
                      placeholder={`/${hw.maxScore}`}
                      className="w-16 rounded-lg border border-[#e5e5e5] bg-[#fafafa] px-2 py-1.5 text-[10px] outline-none focus:border-[#f15a29]"
                    />
                    <input
                      name="feedback"
                      placeholder="Feedback"
                      className="min-w-[120px] flex-1 rounded-lg border border-[#e5e5e5] bg-[#fafafa] px-2 py-1.5 text-[10px] outline-none focus:border-[#f15a29]"
                    />
                    <button className="rounded-lg bg-[#16a34a] px-2.5 py-1.5 text-[10px] font-bold text-white hover:bg-[#15803d]">
                      Save marks
                    </button>
                  </form>
                </div>
              ))}
              {submitted.length === 0 && (
                <p className="rounded-xl bg-[#faf9f9] p-3 text-xs text-[#999]">
                  Nothing waiting. Student submissions appear here automatically.
                </p>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-[#ececec] bg-white p-5">
            <h2 className="text-sm font-bold text-[#2d2d2d]">Recently assigned</h2>
            <div className="mt-2 space-y-1.5">
              {recent.map((hw) => (
                <div
                  key={hw.id}
                  className="flex items-center justify-between gap-2 rounded-lg bg-[#faf9f9] px-3 py-2 text-[10px]"
                >
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-[#555]">{hw.title}</div>
                    <div className="text-[#999]">{nameById.get(hw.studentId) ?? "Student"}</div>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2 py-0.5 font-bold uppercase",
                      hw.status === "graded" && "bg-[#f0fdf4] text-[#15803d]",
                      (hw.status === "submitted" || hw.status === "late") &&
                        "bg-[#fffbeb] text-[#b45309]",
                      hw.status === "pending" && "bg-[#faf9f9] text-[#999]",
                    )}
                  >
                    {hw.status}
                  </span>
                </div>
              ))}
              {recent.length === 0 && (
                <p className="rounded-xl bg-[#faf9f9] p-3 text-xs text-[#999]">
                  No homework assigned yet.
                </p>
              )}
            </div>
          </section>

          <p className="flex items-center gap-1.5 text-[10px] text-[#aaa]">
            <Clock className="h-3 w-3" /> Late submissions are marked as late and still
            enter the queue.
          </p>
        </div>
      </div>
    </div>
  );
}
