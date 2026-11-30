import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  FilePlus2,
  HelpCircle,
  MessageSquare,
  Plus,
  Users,
  Video,
} from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import { gradeHomework } from "@/app/app/actions";
import { myStudentIds, teacherProfile } from "@/lib/app/access";
import { buildIntelligence } from "@/lib/app/intelligence";
import { fmtDateTime, initials, relTime } from "@/lib/app/format";
import { autoScore, paperMax, writtenPending } from "@/lib/app/tests";
import { MasteryBar } from "@/components/app/ui";
import { threadIdFor } from "@/lib/app/types";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mentor Console" };

export default async function TeacherConsolePage({
  searchParams,
}: {
  searchParams: Promise<{ graded?: string; gradedTest?: string }>;
}) {
  const user = await requireUser("teacher");
  const { graded, gradedTest } = await searchParams;
  const db = await getDb();

  const profile = teacherProfile(db, user.id);
  const ids = new Set(myStudentIds(db, user.id));
  const students = db.users.filter((u) => ids.has(u.id));
  const now = Date.now();
  const upcoming = db.classes
    .filter(
      (c) =>
        c.teacherId === profile?.id &&
        (c.status === "upcoming" || c.status === "rescheduled") &&
        new Date(c.startsAt).getTime() + c.durationMins * 60_000 >= now,
    )
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
  const queue = db.homework.filter(
    (h) => ids.has(h.studentId) && (h.status === "submitted" || h.status === "late"),
  );
  const pendingTests = db.attempts.filter(
    (a) => ids.has(a.studentId) && a.status === "submitted",
  );
  const openDoubts = db.doubts.filter(
    (d) => ids.has(d.studentId) && d.status !== "resolved",
  );
  const recentGraded = db.homework
    .filter((h) => ids.has(h.studentId) && h.status === "graded")
    .sort((a, b) => new Date(b.submittedAt ?? b.assignedAt).getTime() - new Date(a.submittedAt ?? a.assignedAt).getTime())
    .slice(0, 2);

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2d2d2d]">Mentor console</h1>
          <p className="mt-1 text-sm text-[#777]">
            Everything you need for today — sessions, submissions and student signals.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-[#ececec] bg-white px-3 py-2 text-[11px] font-semibold text-[#555]">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#5b6cff] to-[#8b9bff] text-[9px] font-bold text-white">
            {initials(user.name)}
          </span>
          {user.name} · Math mentor
        </div>
      </header>

      <div className="flex flex-wrap gap-2">
        <Link
          href="/app/teacher-console/papers/new"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#f15a29] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#d94e22]"
        >
          <FilePlus2 className="h-3.5 w-3.5" /> New question paper
        </Link>
        <Link
          href="/app/teacher-console/classes"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#ececec] bg-white px-3.5 py-2 text-xs font-bold text-[#555] hover:border-[#f15a29]/40 hover:text-[#f15a29]"
        >
          <CalendarDays className="h-3.5 w-3.5" /> Schedule a class
        </Link>
        <Link
          href="/app/teacher-console/homework"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#ececec] bg-white px-3.5 py-2 text-xs font-bold text-[#555] hover:border-[#f15a29]/40 hover:text-[#f15a29]"
        >
          <Plus className="h-3.5 w-3.5" /> Assign homework
        </Link>
      </div>

      {students.length === 0 && (
        <div className="rounded-xl border border-[#ffedd5] bg-[#fffbeb] px-4 py-3 text-sm text-[#b45309]">
          No students are assigned to you yet. The Edzoro admin assigns students from
          Platform Control; they will appear here automatically.
        </div>
      )}

      {graded && (
        <div className="flex items-center gap-2 rounded-xl border border-[#22c55e]/25 bg-[#f0fdf4] px-4 py-3 text-sm text-[#15803d]">
          <CheckCircle2 className="h-4 w-4" /> Homework graded and the student was
          notified.
        </div>
      )}

      {gradedTest && (
        <div className="flex items-center gap-2 rounded-xl border border-[#22c55e]/25 bg-[#f0fdf4] px-4 py-3 text-sm text-[#15803d]">
          <CheckCircle2 className="h-4 w-4" /> Test marks saved and the student was notified.
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Active students", value: students.length, icon: Users, tone: "text-[#2d2d2d]" },
          { label: "Upcoming sessions", value: upcoming.length, icon: Video, tone: "text-[#f15a29]" },
          {
            label: "To grade",
            value: queue.length + pendingTests.length,
            icon: ClipboardCheck,
            tone: queue.length + pendingTests.length ? "text-[#f15a29]" : "text-[#16a34a]",
          },
          { label: "Doubts to close", value: openDoubts.length, icon: HelpCircle, tone: openDoubts.length ? "text-[#5b6cff]" : "text-[#16a34a]" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-[#ececec] bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-[#999]">{s.label}</span>
              <s.icon className="h-4 w-4 text-[#ccc]" />
            </div>
            <div className={cn("mt-1 text-2xl font-extrabold", s.tone)}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-[#ececec] bg-white p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#2d2d2d]">Next sessions</h2>
            <Link href="/app/classes" className="text-[11px] font-semibold text-[#f15a29] hover:underline">
              All classes
            </Link>
          </div>
          <div className="mt-3 space-y-2">
            {upcoming.map((cls) => {
              const student = db.users.find((u) => u.id === cls.studentId);
              return (
                <div key={cls.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-[#f1f1f1] p-3">
                  <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg bg-[#fff5f2]">
                    <span className="text-[9px] font-bold uppercase text-[#f15a29]">
                      {new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", month: "short" })
                        .format(new Date(cls.startsAt))
                        .toUpperCase()}
                    </span>
                    <span className="text-sm font-extrabold leading-none text-[#2d2d2d]">
                      {new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric" }).format(
                        new Date(cls.startsAt),
                      )}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-bold text-[#2d2d2d]">{cls.title}</div>
                    <div className="text-[11px] text-[#999]">
                      {fmtDateTime(cls.startsAt)} · {student?.name}
                    </div>
                  </div>
                  <Link
                    href={`/app/classes/${cls.id}/room`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#f15a29] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#d94e22]"
                  >
                    <Video className="h-3 w-3" /> Start
                  </Link>
                </div>
              );
            })}
            {upcoming.length === 0 && (
              <div className="rounded-xl bg-[#faf9f9] p-4 text-xs text-[#999]">Nothing scheduled.</div>
            )}
          </div>

          <div className="mt-5">
            <h2 className="text-sm font-bold text-[#2d2d2d]">Students</h2>
            <div className="mt-3 space-y-2">
              {students.map((s) => {
                const intel = buildIntelligence(db, s.id);
                const mastery = Math.round(intel.avgMastery);
                const weakest = intel.focus[0];
                return (
                  <div key={s.id} className="rounded-xl border border-[#f1f1f1] p-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#f15a29] to-[#ff9a6c] text-[10px] font-bold text-white">
                        {initials(s.name)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-[#2d2d2d]">
                          {s.name} <span className="font-normal text-[#999]">· Grade {s.grade}</span>
                        </div>
                        <div className="text-[10px] text-[#999]">
                          Attendance {Math.round(intel.attendance)}% · Needs work:{" "}
                          {weakest?.chapter ?? "—"}
                        </div>
                      </div>
                      <div className="w-32">
                        <MasteryBar chapter="Mastery" mastery={mastery} compact />
                      </div>
                      <Link
                        href={`/app/messages?thread=${threadIdFor(s.id, user.id)}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#ececec] px-2.5 py-1.5 text-[10px] font-bold text-[#555] hover:border-[#f15a29]/40 hover:text-[#f15a29]"
                      >
                        <MessageSquare className="h-3 w-3" /> Message
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-[#ececec] bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#2d2d2d]">Tests to grade</h2>
              <span className="rounded-full bg-[#eef0ff] px-2 py-0.5 text-[10px] font-bold text-[#5b6cff]">
                {pendingTests.length}
              </span>
            </div>
            <div className="mt-3 space-y-2">
              {pendingTests.map((attempt) => {
                const paper = db.papers.find((p) => p.id === attempt.testId);
                const student = db.users.find((u) => u.id === attempt.studentId);
                if (!paper) return null;
                return (
                  <Link
                    key={attempt.id}
                    href={`/app/teacher-console/tests/${attempt.id}`}
                    className="block rounded-xl border border-[#f1f1f1] p-3 transition-colors hover:border-[#5b6cff]/40"
                  >
                    <div className="text-xs font-bold text-[#2d2d2d]">{paper.title}</div>
                    <div className="mt-0.5 text-[10px] text-[#999]">
                      {student?.name} · auto {autoScore(paper, attempt)}/{paperMax(paper)} ·{" "}
                      {writtenPending(paper, attempt)} written to mark
                    </div>
                    <div className="mt-1.5 text-[10px] font-bold text-[#5b6cff]">
                      Open grading sheet →
                    </div>
                  </Link>
                );
              })}
              {pendingTests.length === 0 && (
                <div className="rounded-xl bg-[#f0fdf4] p-3 text-xs text-[#15803d]">
                  No written papers waiting. 🎉
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[#ececec] bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#2d2d2d]">Doubt queue</h2>
              <span className="rounded-full bg-[#fff5f2] px-2 py-0.5 text-[10px] font-bold text-[#f15a29]">
                {openDoubts.length}
              </span>
            </div>
            <div className="mt-3 space-y-2">
              {openDoubts.slice(0, 3).map((doubt) => {
                const student = db.users.find((u) => u.id === doubt.studentId);
                return (
                  <Link
                    key={doubt.id}
                    href={`/app/doubts/${doubt.id}`}
                    className="block rounded-xl border border-[#f1f1f1] p-3 transition-colors hover:border-[#f15a29]/40"
                  >
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#f15a29]">
                      {doubt.chapter} · {student?.name}
                    </div>
                    <div className="mt-0.5 line-clamp-2 text-[11px] text-[#555]">{doubt.text}</div>
                    <div className="mt-1 text-[10px] text-[#999]">
                      {doubt.status} · {relTime(doubt.createdAt)}
                    </div>
                  </Link>
                );
              })}
              {openDoubts.length === 0 && (
                <div className="rounded-xl bg-[#f0fdf4] p-3 text-xs text-[#15803d]">
                  Every doubt is answered. 🎉
                </div>
              )}
              {openDoubts.length > 3 && (
                <Link href="/app/doubts" className="text-[10px] font-bold text-[#f15a29] hover:underline">
                  View all {openDoubts.length} doubts →
                </Link>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[#ececec] bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#2d2d2d]">Grading queue</h2>
              <span className="rounded-full bg-[#fff5f2] px-2 py-0.5 text-[10px] font-bold text-[#f15a29]">
                {queue.length}
              </span>
            </div>
            <div className="mt-3 space-y-3">
              {queue.map((hw) => {
                const student = db.users.find((u) => u.id === hw.studentId);
                return (
                  <div key={hw.id} className="rounded-xl border border-[#f1f1f1] p-3">
                    <div className="text-xs font-bold text-[#2d2d2d]">{hw.title}</div>
                    <div className="text-[10px] text-[#999]">
                      {student?.name} · submitted {relTime(hw.submittedAt ?? hw.assignedAt)}
                    </div>
                    <div className="mt-2 space-y-1.5">
                      {hw.questions.slice(0, 3).map((q, i) => (
                        <div key={q.id} className="rounded-lg bg-[#faf9f9] px-2 py-1 text-[10px] text-[#666]">
                          <span className="font-bold">Q{i + 1}.</span> {hw.answers?.[q.id] ?? "—"}
                        </div>
                      ))}
                      {hw.questions.length > 3 && (
                        <div className="text-[10px] text-[#aaa]">
                          +{hw.questions.length - 3} more answers
                        </div>
                      )}
                    </div>
                    <form action={gradeHomework} className="mt-2 space-y-1.5">
                      <input type="hidden" name="homeworkId" value={hw.id} />
                      <div className="flex items-center gap-2">
                        <input
                          name="score"
                          type="number"
                          min={0}
                          max={hw.maxScore}
                          required
                          placeholder="Score"
                          className="w-20 rounded-lg border border-[#e5e5e5] px-2 py-1.5 text-xs outline-none focus:border-[#f15a29]"
                        />
                        <span className="text-[10px] text-[#999]">/ {hw.maxScore}</span>
                      </div>
                      <textarea
                        name="feedback"
                        rows={2}
                        placeholder="Feedback for the student…"
                        className="w-full rounded-lg border border-[#e5e5e5] px-2 py-1.5 text-[11px] outline-none focus:border-[#f15a29]"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#2d2d2d] px-3 py-1.5 text-[10px] font-bold text-white hover:bg-black"
                      >
                        <ClipboardCheck className="h-3 w-3" /> Grade &amp; notify
                      </button>
                    </form>
                  </div>
                );
              })}
              {queue.length === 0 && (
                <div className="rounded-xl bg-[#f0fdf4] p-3 text-xs text-[#15803d]">
                  All caught up. 🎉
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[#ececec] bg-white p-5">
            <h2 className="text-sm font-bold text-[#2d2d2d]">Recently graded</h2>
            <div className="mt-2 space-y-2">
              {recentGraded.map((hw) => (
                <div key={hw.id} className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="truncate text-[#666]">{hw.title}</span>
                  <span className="shrink-0 font-bold text-[#16a34a]">
                    {hw.score}/{hw.maxScore}
                  </span>
                </div>
              ))}
            </div>
            <Link
              href="/app/messages"
              className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-[#f15a29] hover:underline"
            >
              Open messages <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="rounded-2xl bg-[#f5f7ff] p-5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#4a5ae8]">
              <CalendarDays className="h-3.5 w-3.5" /> Today
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-[#5b6cff]">
              {upcoming[0]
                ? `Next: ${upcoming[0].title} at ${fmtDateTime(upcoming[0].startsAt)}.`
                : "No sessions today."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
