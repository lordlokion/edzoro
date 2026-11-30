import Link from "next/link";
import { redirect } from "next/navigation";
import { Bell, CalendarDays, Clock, Video } from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import { myStudentIds, teacherProfile } from "@/lib/app/access";
import { fmtDateTime, fmtTime } from "@/lib/app/format";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "My Schedule" };

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default async function SchedulePage() {
  const user = await requireUser();
  if (user.role === "admin") redirect("/app/admin");
  const db = await getDb();
  const profile = teacherProfile(db, user.id);

  const now = new Date();
  const dow = now.getDay();
  const mondayOffset = dow === 0 ? -6 : 1 - dow;
  const monday = new Date(now);
  monday.setDate(now.getDate() + mondayOffset);

  const week = DAYS.map((day, i) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    return {
      day,
      date,
      label: new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "short",
      }).format(date),
      isToday:
        new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", weekday: "short" }).format(now) ===
        day,
    };
  });

  const classes =
    user.role === "teacher"
      ? db.classes.filter((c) => c.teacherId === profile?.id)
      : db.classes.filter((c) => c.studentId === user.id);

  // The weekly plan is assigned by the admin, per student. Mentors see the
  // plans of the students on their roster, tagged with the student's name.
  const planStudentIds =
    user.role === "teacher"
      ? new Set(myStudentIds(db, user.id))
      : new Set([user.id]);
  const weekSlots = db.schedule.filter(
    (s) => s.studentId && planStudentIds.has(s.studentId),
  );
  const studentNames = new Map(db.users.map((u) => [u.id, u.name]));

  const nowMs = Date.now();
  const upcoming = classes
    .filter(
      (c) =>
        (c.status === "upcoming" || c.status === "rescheduled") &&
        new Date(c.startsAt).getTime() + c.durationMins * 60_000 >= nowMs,
    )
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2d2d2d]">My schedule</h1>
          <p className="mt-1 text-sm text-[#777]">
            {user.role === "teacher"
              ? "Your students' admin-assigned weekly plans, classes and practice windows. All times IST."
              : "Your week at a glance — classes, practice windows and rest, assigned by the Edzoro admin. All times IST."}
          </p>
        </div>
        <Link
          href="/app/classes"
          className="inline-flex items-center gap-2 rounded-xl border border-[#ececec] bg-white px-4 py-2.5 text-xs font-semibold text-[#555] hover:border-[#f15a29]/40 hover:text-[#f15a29]"
        >
          <CalendarDays className="h-3.5 w-3.5" /> Request a change
        </Link>
      </header>

      {weekSlots.length === 0 && (
        <div className="rounded-xl border border-[#fde68a] bg-[#fffbeb] px-4 py-3 text-sm text-[#92400e]">
          {user.role === "teacher"
            ? "None of your students have a weekly plan yet. The Edzoro admin assigns these plans."
            : "Your weekly plan has not been assigned yet. The Edzoro admin will add your class and practice windows."}
        </div>
      )}

      <div className="grid gap-2.5 md:grid-cols-7">
        {week.map((d) => {
          const slots = weekSlots
            .filter((s) => s.day === d.day)
            .sort((a, b) => a.start.localeCompare(b.start));
          return (
            <div
              key={d.day}
              className={cn(
                "rounded-2xl border bg-white p-2.5",
                d.isToday ? "border-[#f15a29]/40 ring-1 ring-[#f15a29]/15" : "border-[#ececec]",
              )}
            >
              <div className="flex items-baseline justify-between px-1">
                <span className={cn("text-xs font-bold", d.isToday ? "text-[#f15a29]" : "text-[#2d2d2d]")}>
                  {d.day}
                </span>
                <span className="text-[10px] text-[#aaa]">{d.label}</span>
              </div>
              <div className="mt-2 space-y-1.5">
                {slots.map((s) => (
                  <div
                    key={s.id}
                    className={cn(
                      "rounded-lg border px-2 py-1.5",
                      s.kind === "class" && "border-[#f15a29]/25 bg-[#fff5f2]",
                      s.kind === "available" && "border-[#5b6cff]/20 bg-[#f5f7ff]",
                      s.kind === "blocked" && "border-[#ececec] bg-[#faf9f9]",
                    )}
                  >
                    <div
                      className={cn(
                        "text-[10px] font-bold",
                        s.kind === "class" && "text-[#c2410c]",
                        s.kind === "available" && "text-[#4a5ae8]",
                        s.kind === "blocked" && "text-[#999]",
                      )}
                    >
                      {s.start}
                    </div>
                    <div className="mt-0.5 text-[10px] leading-tight text-[#777]">
                      {s.label ??
                        (s.kind === "class"
                          ? "Class"
                          : s.kind === "available"
                            ? "Available"
                            : "Blocked")}
                      {user.role === "teacher" && s.studentId
                        ? ` · ${studentNames.get(s.studentId) ?? "Student"}`
                        : ""}
                    </div>
                  </div>
                ))}
                {slots.length === 0 && (
                  <div className="rounded-lg border border-dashed border-[#eee] px-2 py-3 text-center text-[9px] text-[#ccc]">
                    free
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-[#ececec] bg-white p-5 lg:col-span-2">
          <h2 className="text-sm font-bold text-[#2d2d2d]">Upcoming sessions</h2>
          <div className="mt-3 space-y-2">
            {upcoming.map((cls) => {
              const student = db.users.find((u) => u.id === cls.studentId);
              return (
                <div
                  key={cls.id}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-[#f1f1f1] p-3"
                >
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
                      {fmtTime(cls.startsAt)} · {cls.durationMins} min ·{" "}
                      {user.role === "teacher" ? student?.name : cls.chapter}
                    </div>
                  </div>
                  <Link
                    href={`/app/classes/${cls.id}/room`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#f15a29] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#d94e22]"
                  >
                    <Video className="h-3 w-3" /> Join
                  </Link>
                </div>
              );
            })}
            {upcoming.length === 0 && (
              <div className="rounded-xl bg-[#faf9f9] p-4 text-xs text-[#999]">
                No sessions booked this week.
              </div>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl border border-[#ececec] bg-white p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#2d2d2d]">
              <Bell className="h-4 w-4 text-[#f15a29]" /> Reminders
            </div>
            <div className="mt-3 space-y-2 text-xs text-[#666]">
              <label className="flex items-center justify-between gap-2">
                <span>Email — 24 hours before</span>
                <input type="checkbox" defaultChecked className="accent-[#f15a29]" />
              </label>
              <label className="flex items-center justify-between gap-2">
                <span>WhatsApp — 30 minutes before</span>
                <input type="checkbox" defaultChecked className="accent-[#f15a29]" />
              </label>
              <label className="flex items-center justify-between gap-2">
                <span>Weekly plan every Sunday</span>
                <input type="checkbox" defaultChecked className="accent-[#f15a29]" />
              </label>
            </div>
            <p className="mt-3 text-[10px] text-[#aaa]">
              Reminders go to your registered email and WhatsApp number.
            </p>
          </div>

          <div className="rounded-2xl bg-[#f5f7ff] p-5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#4a5ae8]">
              <Clock className="h-3.5 w-3.5" /> Best practice windows
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-[#5b6cff]">
              Short 20–25 minute sessions beat long ones. Your blue slots are kept
              free for practice — pick one and start with the weakest chapter.
            </p>
            <p className="mt-2 text-[10px] text-[#8b9bff]">
              Next class: {upcoming[0] ? fmtDateTime(upcoming[0].startsAt) : "not scheduled"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
