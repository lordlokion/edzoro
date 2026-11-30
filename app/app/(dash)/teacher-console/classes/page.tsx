import Link from "next/link";
import {
  CalendarPlus,
  CheckCircle2,
  Clock,
  ExternalLink,
  Link2,
  Users,
  Video,
  XCircle,
} from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import { myStudentIds, teacherProfile } from "@/lib/app/access";
import {
  cancelClassAction,
  markClassAction,
  scheduleClassAction,
  updateClassLinkAction,
} from "@/app/app/actions-classes";
import { resolveReschedule } from "@/app/app/actions";
import { fmtDateTime } from "@/lib/app/format";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Schedule a class" };

function istLocalValue(date: Date) {
  const ist = new Date(date.getTime() + 5.5 * 60 * 60 * 1000);
  return ist.toISOString().slice(0, 16);
}

export default async function ScheduleClassPage({
  searchParams,
}: {
  searchParams: Promise<{ scheduled?: string; error?: string }>;
}) {
  const user = await requireUser("teacher");
  const { scheduled, error } = await searchParams;
  const db = await getDb();

  const profile = teacherProfile(db, user.id);
  const ids = new Set(myStudentIds(db, user.id));
  const students = db.users
    .filter((u) => ids.has(u.id))
    .sort((a, b) => a.name.localeCompare(b.name));
  const nameById = new Map(students.map((s) => [s.id, s.name]));

  const sessions = db.classes
    .filter((c) => c.teacherId === profile?.id)
    .sort((a, b) => new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime());

  const now = Date.now();
  const endOf = (session: (typeof sessions)[number]) =>
    new Date(session.startsAt).getTime() + session.durationMins * 60_000;

  const upcoming = sessions
    .filter(
      (c) =>
        (c.status === "upcoming" || c.status === "rescheduled") && endOf(c) >= now,
    )
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
  const awaiting = sessions
    .filter(
      (c) =>
        (c.status === "upcoming" || c.status === "rescheduled") && endOf(c) < now,
    )
    .sort((a, b) => new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime());
  const past = sessions.filter(
    (c) => c.status === "completed" || c.status === "missed" || c.status === "cancelled",
  );
  const rescheduleRequests = upcoming.filter((c) => c.reschedule?.status === "pending");

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold text-[#2d2d2d]">Schedule a live class</h1>
        <p className="mt-1 text-sm text-[#777]">
          Paste a Google Meet, Zoom or custom link. Only the students you pick see it,
          and the link appears on their Live Classes page.
        </p>
      </header>

      {scheduled && (
        <div className="flex items-center gap-2 rounded-xl border border-[#22c55e]/25 bg-[#f0fdf4] px-4 py-3 text-sm text-[#15803d]">
          <CheckCircle2 className="h-4 w-4" /> Class scheduled and every selected
          student was notified.
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-[#fca5a5] bg-[#fef2f2] px-4 py-3 text-sm text-[#dc2626]">
          {error === "students"
            ? "Select at least one assigned student."
            : "Add a title, chapter, time and a valid http(s) meeting link."}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <section className="rounded-2xl border border-[#ececec] bg-white p-5">
          <div className="flex items-center gap-2">
            <CalendarPlus className="h-4 w-4 text-[#f15a29]" />
            <h2 className="text-sm font-bold text-[#2d2d2d]">New session</h2>
          </div>

          <form action={scheduleClassAction} className="mt-3 space-y-3">
            <label className="block text-xs font-semibold text-[#555]">
              Title
              <input
                name="title"
                required
                placeholder="e.g. Linear Equations — doubt solving"
                className="mt-1 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#f15a29] focus:bg-white"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs font-semibold text-[#555]">
                Chapter
                <input
                  name="chapter"
                  required
                  placeholder="Linear Equations"
                  className="mt-1 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#f15a29] focus:bg-white"
                />
              </label>
              <label className="block text-xs font-semibold text-[#555]">
                Duration (minutes)
                <input
                  name="durationMins"
                  type="number"
                  min={15}
                  max={180}
                  defaultValue={45}
                  className="mt-1 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#f15a29] focus:bg-white"
                />
              </label>
            </div>
            <label className="block text-xs font-semibold text-[#555]">
              Starts at (IST)
              <input
                name="startsAt"
                type="datetime-local"
                required
                defaultValue={istLocalValue(new Date(Date.now() + 24 * 60 * 60 * 1000))}
                className="mt-1 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#f15a29] focus:bg-white"
              />
            </label>
            <label className="block text-xs font-semibold text-[#555]">
              Meeting link
              <input
                name="joinUrl"
                type="url"
                required
                placeholder="https://meet.google.com/abc-defg-hij"
                className="mt-1 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#f15a29] focus:bg-white"
              />
            </label>
            <label className="block text-xs font-semibold text-[#555]">
              Note for students (optional)
              <textarea
                name="topicNote"
                rows={2}
                placeholder="Bring your notebook and the last worksheet."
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
              <Video className="h-4 w-4" /> Schedule class
            </button>
          </form>
        </section>

        <div className="space-y-4">
          {rescheduleRequests.length > 0 && (
            <section className="rounded-2xl border border-[#fde68a] bg-[#fffbeb] p-4">
              <h2 className="text-sm font-bold text-[#92400e]">Reschedule requests</h2>
              <div className="mt-2 space-y-2">
                {rescheduleRequests.map((session) => (
                  <div key={session.id} className="rounded-xl bg-white p-3">
                    <div className="text-xs font-bold text-[#2d2d2d]">
                      {nameById.get(session.studentId) ?? "Student"} · {session.title}
                    </div>
                    <div className="mt-1 text-[10px] text-[#999]">
                      Wants {fmtDateTime(session.reschedule!.requestedFor)} —{" "}
                      {session.reschedule!.reason}
                    </div>
                    <div className="mt-2 flex gap-2">
                      <form action={resolveReschedule}>
                        <input type="hidden" name="classId" value={session.id} />
                        <input type="hidden" name="decision" value="approve" />
                        <button className="rounded-lg bg-[#16a34a] px-2.5 py-1.5 text-[10px] font-bold text-white hover:bg-[#15803d]">
                          Approve
                        </button>
                      </form>
                      <form action={resolveReschedule}>
                        <input type="hidden" name="classId" value={session.id} />
                        <input type="hidden" name="decision" value="decline" />
                        <button className="rounded-lg border border-[#fecaca] px-2.5 py-1.5 text-[10px] font-bold text-[#dc2626] hover:bg-[#fef2f2]">
                          Decline
                        </button>
                      </form>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="rounded-2xl border border-[#ececec] bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#2d2d2d]">Upcoming sessions</h2>
              <span className="text-[10px] text-[#999]">{upcoming.length}</span>
            </div>
            <div className="mt-3 space-y-2">
              {upcoming.map((session) => (
                <div key={session.id} className="rounded-xl border border-[#f1f1f1] p-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-[#2d2d2d]">{session.title}</div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[10px] text-[#999]">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {fmtDateTime(session.startsAt)}
                        </span>
                        <span>· {session.durationMins} min</span>
                        <span>· {nameById.get(session.studentId) ?? "Student"}</span>
                      </div>
                    </div>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[9px] font-bold uppercase",
                        session.status === "rescheduled"
                          ? "bg-[#fffbeb] text-[#b45309]"
                          : "bg-[#f0fdf4] text-[#15803d]",
                      )}
                    >
                      {session.status}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {session.joinUrl?.startsWith("http") ? (
                      <a
                        href={session.joinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-[#eef0ff] px-2.5 py-1.5 text-[10px] font-bold text-[#5b6cff] hover:bg-[#e0e4ff]"
                      >
                        <ExternalLink className="h-3 w-3" /> Open link
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#fffbeb] px-2.5 py-1.5 text-[10px] font-bold text-[#b45309]">
                        <Link2 className="h-3 w-3" /> No link yet
                      </span>
                    )}
                    <form action={cancelClassAction}>
                      <input type="hidden" name="classId" value={session.id} />
                      <button className="inline-flex items-center gap-1 rounded-lg border border-[#fecaca] px-2.5 py-1.5 text-[10px] font-bold text-[#dc2626] hover:bg-[#fef2f2]">
                        <XCircle className="h-3 w-3" /> Cancel
                      </button>
                    </form>
                  </div>

                  <form action={updateClassLinkAction} className="mt-2 flex gap-1.5">
                    <input type="hidden" name="classId" value={session.id} />
                    <div className="relative flex-1">
                      <Link2 className="absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-[#bbb]" />
                      <input
                        name="joinUrl"
                        type="url"
                        defaultValue={session.joinUrl}
                        className="w-full rounded-lg border border-[#e5e5e5] bg-[#fafafa] py-1.5 pl-7 pr-2 text-[10px] outline-none focus:border-[#f15a29] focus:bg-white"
                      />
                    </div>
                    <button className="rounded-lg bg-[#2d2d2d] px-2.5 py-1.5 text-[10px] font-bold text-white hover:bg-[#1f1f1f]">
                      Update
                    </button>
                  </form>
                </div>
              ))}
              {upcoming.length === 0 && (
                <p className="rounded-xl bg-[#faf9f9] p-3 text-xs text-[#999]">
                  No upcoming classes. Schedule one with a meeting link.
                </p>
              )}
            </div>
          </section>

          {awaiting.length > 0 && (
            <section className="rounded-2xl border border-[#fde68a] bg-[#fffbeb] p-5">
              <h2 className="text-sm font-bold text-[#92400e]">Mark attendance</h2>
              <p className="mt-1 text-[10px] text-[#b45309]">
                These sessions have finished. Mark who attended so Edzoro Intelligence stays accurate.
              </p>
              <div className="mt-2 space-y-2">
                {awaiting.map((session) => (
                  <div key={session.id} className="rounded-xl bg-white p-3">
                    <div className="text-xs font-bold text-[#2d2d2d]">{session.title}</div>
                    <div className="mt-0.5 text-[10px] text-[#999]">
                      {nameById.get(session.studentId) ?? "Student"} ·{" "}
                      {fmtDateTime(session.startsAt)} · {session.durationMins} min
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <form action={markClassAction}>
                        <input type="hidden" name="classId" value={session.id} />
                        <input type="hidden" name="status" value="completed" />
                        <button className="inline-flex items-center gap-1 rounded-lg bg-[#16a34a] px-2.5 py-1.5 text-[10px] font-bold text-white hover:bg-[#15803d]">
                          <CheckCircle2 className="h-3 w-3" /> Present
                        </button>
                      </form>
                      <form action={markClassAction}>
                        <input type="hidden" name="classId" value={session.id} />
                        <input type="hidden" name="status" value="missed" />
                        <button className="inline-flex items-center gap-1 rounded-lg border border-[#fecaca] px-2.5 py-1.5 text-[10px] font-bold text-[#dc2626] hover:bg-[#fef2f2]">
                          <XCircle className="h-3 w-3" /> Missed
                        </button>
                      </form>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {past.length > 0 && (
            <section className="rounded-2xl border border-[#ececec] bg-white p-5">
              <h2 className="text-sm font-bold text-[#2d2d2d]">Past sessions</h2>
              <div className="mt-2 space-y-1.5">
                {past.slice(0, 8).map((session) => (
                  <div
                    key={session.id}
                    className="flex items-center justify-between rounded-lg bg-[#faf9f9] px-3 py-2 text-[10px]"
                  >
                    <span className="font-semibold text-[#555]">{session.title}</span>
                    <span className="text-[#999]">
                      {fmtDateTime(session.startsAt)} · {session.status}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      <p className="text-center text-[11px] text-[#aaa]">
        Need a meeting room?{" "}
        <Link href="/app/classes" className="font-semibold text-[#f15a29] hover:underline">
          Open Live Classes
        </Link>
      </p>
    </div>
  );
}
