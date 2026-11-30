import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Flame,
  PlayCircle,
  Sparkles,
  TrendingUp,
  Video,
} from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import { attendanceSummary, buildIntelligence } from "@/lib/app/intelligence";
import { fmtDateTime, fmtTime, initials, relTime } from "@/lib/app/format";
import { MasteryBar, Ring, StatCard } from "@/components/app/ui";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser();
  if (user.role === "teacher") redirect("/app/teacher-console");

  const db = await getDb();
  const intel = buildIntelligence(db, user.id);
  const attendance = attendanceSummary(db, user.id);
  const teacher = db.teachers.find((t) => t.id === user.teacherId);
  const recordings = db.recordings.filter((r) => r.studentId === user.id).slice(0, 3);
  const homework = db.homework
    .filter((h) => h.studentId === user.id)
    .sort((a, b) => new Date(b.assignedAt).getTime() - new Date(a.assignedAt).getTime())
    .slice(0, 3);
  const lastMessage = db.messages
    .filter((m) => m.threadId === "thr_aarav_priya")
    .slice(-1)[0];
  const topChapters = [...intel.chapters].sort((a, b) => b.mastery - a.mastery).slice(0, 4);

  return (
    <div className="space-y-5">
      {/* Next class + readiness */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#fff5f2] to-[#f5f7ff] p-5 lg:col-span-2">
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#f15a29]/10" />
          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-[#f15a29]">
                <Video className="h-3.5 w-3.5" /> Next live class
              </div>
              <h2 className="mt-2 text-xl font-bold text-[#2d2d2d] md:text-2xl">
                {intel.nextClass?.title ?? "No class scheduled"}
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#666]">
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="h-4 w-4 text-[#999]" />
                  {intel.nextClass ? fmtDateTime(intel.nextClass.startsAt) : "—"}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-[#999]" />
                  {intel.nextClass?.durationMins ?? 45} min
                </span>
              </div>
              {teacher && (
                <div className="mt-3 flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#5b6cff] to-[#8b9bff] text-[10px] font-bold text-white">
                    {initials(teacher.name)}
                  </span>
                  <span className="text-xs font-medium text-[#555]">{teacher.name}</span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#f15a29]">
                    ★ {teacher.rating}
                  </span>
                </div>
              )}
            </div>
            <div className="flex flex-col gap-2">
              {intel.nextClass?.joinUrl?.startsWith("http") ? (
                <a
                  href={intel.nextClass.joinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#f15a29] px-5 py-2.5 text-sm font-bold text-white shadow-[0_3px_0_0_#d94e22] transition-all hover:translate-y-[1px] hover:shadow-[0_2px_0_0_#d94e22]"
                >
                  Join meeting <ArrowRight className="h-4 w-4" />
                </a>
              ) : (
                <Link
                  href={intel.nextClass ? `/app/classes/${intel.nextClass.id}/room` : "/app/classes"}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#f15a29] px-5 py-2.5 text-sm font-bold text-white shadow-[0_3px_0_0_#d94e22] transition-all hover:translate-y-[1px] hover:shadow-[0_2px_0_0_#d94e22]"
                >
                  Join class <ArrowRight className="h-4 w-4" />
                </Link>
              )}
              <Link
                href="/app/classes"
                className="text-center text-[11px] font-semibold text-[#777] hover:text-[#f15a29]"
              >
                Reschedule or view all
              </Link>
            </div>
          </div>
          {intel.nextClass?.topicNote && (
            <p className="relative mt-4 rounded-xl bg-white/70 px-3 py-2 text-xs text-[#666]">
              📌 {intel.nextClass.topicNote}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#ececec] bg-white p-5">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#999]">
              Overall readiness
            </div>
            <div className="mt-1 text-3xl font-extrabold text-[#2d2d2d]">{intel.readiness}%</div>
            <div className="mt-1 flex items-center gap-1 text-[11px] font-medium text-[#22c55e]">
              <TrendingUp className="h-3 w-3" /> {intel.trend >= 0 ? "+" : ""}
              {intel.trend} pts on tests
            </div>
            <Link
              href="/app/intelligence"
              className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-[#5b6cff] hover:underline"
            >
              <Sparkles className="h-3 w-3" /> Edzoro Intelligence
            </Link>
          </div>
          <Ring value={intel.readiness} size={104} stroke={9} />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Attendance"
          value={`${Math.round(intel.attendance)}%`}
          hint={`${attendance.present}/${attendance.total} classes`}
          icon={<CalendarDays className="h-4 w-4 text-[#bbb]" />}
        />
        <StatCard
          label="Chapter mastery"
          value={`${Math.round(intel.avgMastery)}%`}
          hint={`${intel.chapters.length} chapters tracked`}
          icon={<TrendingUp className="h-4 w-4 text-[#bbb]" />}
        />
        <StatCard
          label="Homework done"
          value={`${Math.round(intel.homeworkRate)}%`}
          hint={`${intel.pendingHomework.length} pending`}
          tone={intel.pendingHomework.length ? "text-[#f15a29]" : "text-[#22c55e]"}
          icon={<CheckCircle2 className="h-4 w-4 text-[#bbb]" />}
        />
        <StatCard
          label="Study streak"
          value={`${intel.streak} days`}
          hint="keep it alive"
          icon={<Flame className="h-4 w-4 text-[#f15a29]" />}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Intelligence */}
        <div className="rounded-2xl border border-[#ececec] bg-white p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#5b6cff] to-[#8b9bff]">
                <Sparkles className="h-4 w-4 text-white" />
              </span>
              <h3 className="text-sm font-bold text-[#2d2d2d]">Edzoro Intelligence</h3>
            </div>
            <Link href="/app/intelligence" className="text-[11px] font-semibold text-[#5b6cff] hover:underline">
              Open full report →
            </Link>
          </div>

          <div className="mt-4 space-y-2.5">
            {intel.insights.slice(0, 3).map((insight) => (
              <div
                key={insight.title}
                className={cn(
                  "rounded-xl border p-3",
                  insight.tone === "good" && "border-[#22c55e]/20 bg-[#f0fdf4]",
                  insight.tone === "warn" && "border-[#f59e0b]/25 bg-[#fffbeb]",
                  insight.tone === "focus" && "border-[#f15a29]/20 bg-[#fff5f2]",
                )}
              >
                <div className="text-xs font-bold text-[#2d2d2d]">{insight.title}</div>
                <div className="mt-0.5 text-xs leading-relaxed text-[#666]">{insight.body}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Homework */}
        <div className="rounded-2xl border border-[#ececec] bg-white p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#2d2d2d]">Homework</h3>
            <Link href="/app/homework" className="text-[11px] font-semibold text-[#f15a29] hover:underline">
              View all
            </Link>
          </div>
          <div className="mt-3 space-y-2">
            {homework.map((hw) => (
              <Link
                key={hw.id}
                href={`/app/homework/${hw.id}`}
                className="block rounded-xl border border-[#f1f1f1] p-3 transition-colors hover:border-[#f15a29]/30"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold leading-snug text-[#2d2d2d]">{hw.title}</span>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold capitalize",
                      hw.status === "graded" && "bg-[#f0fdf4] text-[#16a34a]",
                      hw.status === "submitted" && "bg-[#eef0ff] text-[#5b6cff]",
                      hw.status === "pending" && "bg-[#fff5f2] text-[#f15a29]",
                      hw.status === "late" && "bg-[#fef2f2] text-[#dc2626]",
                    )}
                  >
                    {hw.status === "graded" ? `${hw.score}/${hw.maxScore}` : hw.status}
                  </span>
                </div>
                <div className="mt-1 text-[10px] text-[#aaa]">Due {fmtDateTime(hw.dueAt)}</div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Progress */}
        <div className="rounded-2xl border border-[#ececec] bg-white p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#2d2d2d]">Chapter mastery</h3>
            <Link href="/app/progress" className="text-[11px] font-semibold text-[#f15a29] hover:underline">
              Full report
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {topChapters.map((c) => (
              <MasteryBar key={c.chapter} chapter={c.chapter} mastery={c.mastery} compact />
            ))}
          </div>
        </div>

        {/* Recordings */}
        <div className="rounded-2xl border border-[#ececec] bg-white p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#2d2d2d]">Recent recordings</h3>
            <Link href="/app/recordings" className="text-[11px] font-semibold text-[#f15a29] hover:underline">
              All recordings
            </Link>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {recordings.map((rec) => (
              <Link
                key={rec.id}
                href="/app/recordings"
                className="group rounded-xl border border-[#f1f1f1] p-3 transition-colors hover:border-[#f15a29]/30"
              >
                <div className="flex h-16 items-center justify-center rounded-lg bg-[#f5f7ff] text-[#5b6cff] transition-colors group-hover:bg-[#eef0ff]">
                  <PlayCircle className="h-7 w-7" />
                </div>
                <div className="mt-2 line-clamp-2 text-xs font-semibold text-[#2d2d2d]">{rec.title}</div>
                <div className="mt-1 text-[10px] text-[#aaa]">
                  {rec.durationMins} min · {relTime(rec.recordedAt)}
                </div>
              </Link>
            ))}
          </div>

          {lastMessage && (
            <div className="mt-4 flex items-center gap-3 rounded-xl bg-[#faf9f9] p-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#5b6cff] to-[#8b9bff] text-[10px] font-bold text-white">
                {initials(teacher?.name ?? "PM")}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-semibold text-[#2d2d2d]">
                  {teacher?.name ?? "Your teacher"}
                </div>
                <div className="truncate text-[11px] text-[#777]">{lastMessage.text}</div>
              </div>
              <Link href="/app/messages" className="shrink-0 text-[11px] font-bold text-[#f15a29] hover:underline">
                Reply
              </Link>
            </div>
          )}
        </div>
      </div>

      <p className="pb-2 text-center text-[10px] text-[#bbb]">
        Class times shown in IST · Last sync {fmtTime(new Date().toISOString())}
      </p>
    </div>
  );
}
