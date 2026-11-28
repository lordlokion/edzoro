import Link from "next/link";
import { CalendarClock, CheckCircle2, Clock, Video, XCircle } from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import { requestReschedule } from "@/app/app/actions";
import { fmtDateTime, initials } from "@/lib/app/format";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Live Classes" };

export default async function ClassesPage() {
  const user = await requireUser();
  const db = await getDb();
  const teacher = db.teachers.find((t) => t.id === user.teacherId);

  const classes =
    user.role === "teacher"
      ? db.classes
      : db.classes.filter((c) => c.studentId === user.id);

  const sorted = [...classes].sort(
    (a, b) => new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime(),
  );
  const upcoming = sorted
    .filter((c) => c.status === "upcoming" || c.status === "rescheduled")
    .reverse();
  const past = sorted.filter((c) => c.status === "completed" || c.status === "missed");

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-[#2d2d2d]">Live classes</h1>
        <p className="mt-1 text-sm text-[#777]">
          {user.role === "teacher"
            ? "All your scheduled sessions across students."
            : "Join your sessions, request a reschedule, and catch up on anything you missed."}
        </p>
      </header>

      <section>
        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-[#999]">
          <Video className="h-4 w-4" /> Upcoming
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          {upcoming.map((cls) => {
            const student = db.users.find((u) => u.id === cls.studentId);
            return (
              <div
                key={cls.id}
                className="rounded-2xl border border-[#ececec] bg-white p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wide text-[#f15a29]">
                      {fmtDateTime(cls.startsAt)}
                    </div>
                    <h3 className="mt-1 text-base font-bold text-[#2d2d2d]">{cls.title}</h3>
                    <div className="mt-1 flex items-center gap-2 text-xs text-[#777]">
                      <Clock className="h-3.5 w-3.5" /> {cls.durationMins} min · {cls.chapter}
                    </div>
                  </div>
                  <span className="rounded-full bg-[#f0fdf4] px-2 py-0.5 text-[10px] font-bold uppercase text-[#16a34a]">
                    {cls.status}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  {user.role === "teacher" ? (
                    <>
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#f15a29] to-[#ff9a6c] text-[9px] font-bold text-white">
                        {initials(student?.name ?? "")}
                      </span>
                      <span className="text-xs font-medium text-[#555]">{student?.name}</span>
                    </>
                  ) : (
                    teacher && (
                      <>
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#5b6cff] to-[#8b9bff] text-[9px] font-bold text-white">
                          {initials(teacher.name)}
                        </span>
                        <span className="text-xs font-medium text-[#555]">{teacher.name}</span>
                      </>
                    )
                  )}
                </div>

                {cls.topicNote && (
                  <p className="mt-3 rounded-lg bg-[#faf9f9] px-3 py-2 text-[11px] text-[#666]">
                    📌 {cls.topicNote}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Link
                    href={`/app/classes/${cls.id}/room`}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#f15a29] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#d94e22]"
                  >
                    <Video className="h-3.5 w-3.5" /> Join class
                  </Link>

                  {user.role === "student" && (
                    <details className="group">
                      <summary className="cursor-pointer list-none rounded-xl border border-[#ececec] px-4 py-2 text-xs font-semibold text-[#555] transition-colors hover:border-[#f15a29]/40 hover:text-[#f15a29]">
                        Request reschedule
                      </summary>
                      <form
                        action={requestReschedule}
                        className="mt-3 space-y-2 rounded-xl border border-[#ececec] bg-[#faf9f9] p-3"
                      >
                        <input type="hidden" name="classId" value={cls.id} />
                        <label className="block text-[10px] font-semibold uppercase tracking-wide text-[#999]">
                          Preferred new date &amp; time
                        </label>
                        <input
                          type="datetime-local"
                          name="requestedFor"
                          required
                          className="w-full rounded-lg border border-[#e5e5e5] bg-white px-2.5 py-2 text-xs outline-none focus:border-[#f15a29]"
                        />
                        <textarea
                          name="reason"
                          required
                          rows={2}
                          placeholder="Why do you need to move it?"
                          className="w-full rounded-lg border border-[#e5e5e5] bg-white px-2.5 py-2 text-xs outline-none focus:border-[#f15a29]"
                        />
                        <button
                          type="submit"
                          className="rounded-lg bg-[#2d2d2d] px-3 py-1.5 text-[11px] font-bold text-white"
                        >
                          Send request
                        </button>
                      </form>
                    </details>
                  )}
                </div>

                {cls.reschedule && (
                  <div
                    className={cn(
                      "mt-3 flex items-start gap-2 rounded-lg px-3 py-2 text-[11px]",
                      cls.reschedule.status === "pending" && "bg-[#fffbeb] text-[#b45309]",
                      cls.reschedule.status === "approved" && "bg-[#f0fdf4] text-[#15803d]",
                      cls.reschedule.status === "declined" && "bg-[#fef2f2] text-[#b91c1c]",
                    )}
                  >
                    <CalendarClock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>
                      Reschedule {cls.reschedule.status} — requested for{" "}
                      {fmtDateTime(cls.reschedule.requestedFor)}. “{cls.reschedule.reason}”
                    </span>
                  </div>
                )}
              </div>
            );
          })}
          {upcoming.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[#e5e5e5] p-8 text-center text-sm text-[#999] md:col-span-2">
              No upcoming classes. Ask your mentor to book the next slot.
            </div>
          )}
        </div>
      </section>

      <section>
        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-[#999]">
          <Clock className="h-4 w-4" /> Past sessions
        </h2>
        <div className="overflow-hidden rounded-2xl border border-[#ececec] bg-white">
          {past.map((cls, i) => (
            <div
              key={cls.id}
              className={cn(
                "flex flex-wrap items-center gap-3 px-4 py-3",
                i !== 0 && "border-t border-[#f1f1f1]",
              )}
            >
              <span
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full",
                  cls.status === "completed" ? "bg-[#f0fdf4]" : "bg-[#fef2f2]",
                )}
              >
                {cls.status === "completed" ? (
                  <CheckCircle2 className="h-4 w-4 text-[#16a34a]" />
                ) : (
                  <XCircle className="h-4 w-4 text-[#dc2626]" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-[#2d2d2d]">{cls.title}</div>
                <div className="text-[11px] text-[#999]">{fmtDateTime(cls.startsAt)}</div>
              </div>
              {cls.status === "completed" ? (
                <Link href="/app/recordings" className="text-[11px] font-bold text-[#f15a29] hover:underline">
                  Watch recording
                </Link>
              ) : (
                <Link href="/app/recordings" className="text-[11px] font-bold text-[#5b6cff] hover:underline">
                  Catch up
                </Link>
              )}
            </div>
          ))}
          {past.length === 0 && (
            <div className="p-8 text-center text-sm text-[#999]">No past sessions yet.</div>
          )}
        </div>
      </section>
    </div>
  );
}
