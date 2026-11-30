import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  FileText,
  GraduationCap,
  KeyRound,
  Mail,
  MessageSquare,
  ShieldCheck,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import { buildIntelligence, attendanceSummary } from "@/lib/app/intelligence";
import {
  addScheduleSlotAction,
  deleteScheduleSlotAction,
  deleteUserAction,
  resendUserVerificationAction,
  resetUserPasswordAction,
  updateTeacherProfileAction,
  updateUserAction,
  verifyUserEmailAction,
} from "@/app/app/actions-admin";
import { ConfirmButton } from "@/components/app/ConfirmButton";
import { fmtDate, fmtDateTime, initials, relTime } from "@/lib/app/format";
import { attemptTotal, paperMax } from "@/lib/app/tests";
import { parseThreadId, threadIdFor } from "@/lib/app/types";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin · Account detail" };

const inputClass =
  "w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2 text-xs outline-none focus:border-[#f15a29] focus:bg-white";
const labelClass = "mb-1 block text-[10px] font-semibold uppercase tracking-wide text-[#999]";
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default async function AdminUserPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    created?: string;
    saved?: string;
    emailChanged?: string;
    password?: string;
    verified?: string;
    resent?: string;
    preview?: string;
    schedule?: string;
    scheduleDeleted?: string;
    scheduleError?: string;
    error?: string;
  }>;
}) {
  const admin = await requireUser("admin");
  const { id } = await params;
  const messages = await searchParams;
  const db = await getDb();

  const user = db.users.find((u) => u.id === id);
  if (!user) notFound();

  const profile = db.teachers.find((t) => t.userId === user.id);
  const teachers = db.teachers;
  const isStudent = user.role === "student";
  const isTeacher = user.role === "teacher";

  const teacher = isStudent ? db.teachers.find((t) => t.id === user.teacherId) : undefined;
  const teacherUser = teacher ? db.users.find((u) => u.id === teacher.userId) : undefined;
  const intel = isStudent ? buildIntelligence(db, user.id) : null;
  const attendance = isStudent ? attendanceSummary(db, user.id) : null;

  const classes = db.classes
    .filter((c) =>
      isStudent ? c.studentId === user.id : profile ? c.teacherId === profile.id : false,
    )
    .sort((a, b) => new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime());
  const scheduleSlots = isStudent
    ? db.schedule
        .filter((s) => s.studentId === user.id)
        .sort((a, b) => {
          const dayA = DAYS.indexOf(a.day);
          const dayB = DAYS.indexOf(b.day);
          if (dayA !== dayB) return dayA - dayB;
          return a.start.localeCompare(b.start);
        })
    : [];
  const homework = db.homework
    .filter((h) => isStudent && h.studentId === user.id)
    .sort((a, b) => new Date(b.assignedAt).getTime() - new Date(a.assignedAt).getTime());
  const attempts = db.attempts
    .filter((a) => isStudent && a.studentId === user.id)
    .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());
  const doubts = db.doubts
    .filter((d) => isStudent && d.studentId === user.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const myStudentIds = new Set(
    db.users.filter((u) => u.role === "student" && u.teacherId === profile?.id).map((u) => u.id),
  );
  const roster = db.users
    .filter((u) => myStudentIds.has(u.id))
    .sort((a, b) => a.name.localeCompare(b.name));
  const papers = db.papers
    .filter((p) => (isTeacher ? p.createdBy === user.id : false))
    .sort((a, b) => a.title.localeCompare(b.title));
  const teacherAttempts = db.attempts.filter((a) =>
    papers.some((p) => p.id === a.testId),
  );
  const teacherDoubts = db.doubts
    .filter((d) => myStudentIds.has(d.studentId))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const studentThreadId = isStudent && teacherUser ? threadIdFor(user.id, teacherUser.id) : null;
  const studentMessages = studentThreadId
    ? db.messages
        .filter((m) => m.threadId === studentThreadId)
        .sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime())
    : [];
  const teacherMessages = isTeacher
    ? db.messages
        .filter((m) => parseThreadId(m.threadId)?.teacherUserId === user.id)
        .sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime())
    : [];

  const status = user.status ?? "active";
  const success = messages.created
    ? "Account created."
    : messages.saved
      ? "Changes saved."
      : messages.emailChanged
        ? "Email updated. It now needs verification again before sign-in."
        : messages.password
          ? "Password reset. Existing sessions for this account were signed out."
          : messages.verified
            ? "Email marked verified."
            : messages.resent === "1"
              ? "Verification email sent."
              : messages.schedule
                ? "Weekly schedule slot assigned and the student was notified."
                : messages.scheduleDeleted
                  ? "Weekly schedule slot removed."
                  : null;
  const error =
    messages.error === "exists"
      ? "That email is already used by another account."
      : messages.error === "self"
        ? "You cannot disable or delete your own admin account here."
        : messages.error === "assigned"
          ? "Reassign this mentor's students before deleting the account."
        : messages.error === "weak"
          ? "Use a password of at least 6 characters."
          : messages.error === "mismatch"
            ? "The two passwords do not match."
            : messages.error
              ? "That action could not be completed."
              : messages.scheduleError === "details"
                ? "Pick a day, start time and end time for the schedule slot."
                : null;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <Link
            href="/app/admin"
            className="mt-0.5 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#ececec] bg-white text-[#555] hover:border-[#f15a29]/40 hover:text-[#f15a29]"
            aria-label="Back to admin"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br text-[10px] font-bold text-white",
                  user.avatarTone,
                )}
              >
                {initials(user.name)}
              </span>
              <h1 className="text-2xl font-bold text-[#2d2d2d]">{user.name}</h1>
              <span className="rounded-full bg-[#faf9f9] px-2 py-0.5 text-[9px] font-bold uppercase text-[#777]">
                {user.role}
              </span>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[9px] font-bold uppercase",
                  status === "active" && "bg-[#f0fdf4] text-[#15803d]",
                  status === "pending" && "bg-[#fffbeb] text-[#b45309]",
                  status === "rejected" && "bg-[#fef2f2] text-[#dc2626]",
                )}
              >
                {status}
              </span>
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#777]">
              <span className="flex items-center gap-1">
                <Mail className="h-3 w-3" /> {user.email}
              </span>
              <span>· joined {fmtDate(user.joined)}</span>
              <span>· id {user.id}</span>
              {user.emailVerifiedAt ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#f0fdf4] px-2 py-0.5 text-[9px] font-bold text-[#15803d]">
                  <BadgeCheck className="h-3 w-3" /> email verified
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#fffbeb] px-2 py-0.5 text-[9px] font-bold text-[#b45309]">
                  <Mail className="h-3 w-3" /> email not verified
                </span>
              )}
            </p>
          </div>
        </div>
        {isTeacher && profile && (
          <div className="flex flex-wrap gap-2 text-[10px] font-semibold text-[#777]">
            <span className="rounded-full border border-[#ececec] bg-white px-2.5 py-1">
              {roster.length} students
            </span>
            <span className="rounded-full border border-[#ececec] bg-white px-2.5 py-1">
              {papers.length} papers
            </span>
            <span className="rounded-full border border-[#ececec] bg-white px-2.5 py-1">
              {classes.length} classes
            </span>
          </div>
        )}
        {isStudent && (
          <div className="flex flex-wrap gap-2 text-[10px] font-semibold text-[#777]">
            <span className="rounded-full border border-[#ececec] bg-white px-2.5 py-1">
              {teacher?.name ?? "No mentor"}
            </span>
            <span className="rounded-full border border-[#ececec] bg-white px-2.5 py-1">
              {attempts.length} attempts
            </span>
            <span className="rounded-full border border-[#ececec] bg-white px-2.5 py-1">
              {homework.length} homework
            </span>
          </div>
        )}
      </header>

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-[#22c55e]/25 bg-[#f0fdf4] px-4 py-3 text-sm text-[#15803d]">
          <CheckCircle2 className="h-4 w-4" /> {success}
        </div>
      )}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-[#fca5a5] bg-[#fef2f2] px-4 py-3 text-sm text-[#dc2626]">
          <XCircle className="h-4 w-4" /> {error}
        </div>
      )}
      {messages.preview && (
        <div className="rounded-xl border border-[#fde68a] bg-[#fffbeb] p-3 text-xs text-[#92400e]">
          Email delivery is not configured yet, so here is the link:
          <Link
            href={messages.preview}
            className="mt-1 block break-all font-semibold text-[#5b6cff] underline"
          >
            {messages.preview}
          </Link>
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-[1.15fr_1fr]">
        <div className="space-y-4">
          <section className="rounded-2xl border border-[#ececec] bg-white p-5">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#f15a29]" />
              <h2 className="text-sm font-bold text-[#2d2d2d]">Account</h2>
            </div>
            <form action={updateUserAction} className="mt-3 space-y-2.5">
              <input type="hidden" name="userId" value={user.id} />
              <div className="grid gap-2 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Full name</label>
                  <input name="name" required defaultValue={user.name} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Email</label>
                  <input
                    name="email"
                    type="email"
                    required
                    defaultValue={user.email}
                    className={inputClass}
                  />
                </div>
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                <div>
                  <label className={labelClass}>Status</label>
                  <select name="status" defaultValue={status} className={inputClass}>
                    <option value="active">active</option>
                    <option value="pending">pending</option>
                    <option value="rejected">rejected</option>
                  </select>
                </div>
                {isStudent && (
                  <div>
                    <label className={labelClass}>Grade</label>
                    <input
                      name="grade"
                      type="number"
                      min={1}
                      max={10}
                      defaultValue={user.grade ?? 7}
                      className={inputClass}
                    />
                  </div>
                )}
                {isStudent && (
                  <div>
                    <label className={labelClass}>Mentor</label>
                    <select
                      name="teacherId"
                      defaultValue={user.teacherId ?? ""}
                      className={inputClass}
                    >
                      <option value="">Unassigned</option>
                      {teachers.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
              <p className="text-[10px] text-[#999]">
                Changing the email marks it unverified again. You can verify it below or resend
                the link.
              </p>
              <button className="rounded-xl bg-[#2d2d2d] px-4 py-2 text-xs font-bold text-white hover:bg-[#1f1f1f]">
                Save account
              </button>
            </form>
          </section>

          {isStudent && (
            <section className="rounded-2xl border border-[#ececec] bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-[#f15a29]" />
                  <h2 className="text-sm font-bold text-[#2d2d2d]">Weekly schedule</h2>
                </div>
                <span className="rounded-full bg-[#faf9f9] px-2.5 py-1 text-[10px] font-bold text-[#777]">
                  {scheduleSlots.length} slots
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[#999]">
                Admin-assigned plan for this student. The student only sees these slots on
                their schedule page; nothing is generated automatically.
              </p>

              <form action={addScheduleSlotAction} className="mt-3 space-y-2.5">
                <input type="hidden" name="studentId" value={user.id} />
                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Day</label>
                    <select name="day" className={inputClass} defaultValue="Mon">
                      {DAYS.map((day) => (
                        <option key={day} value={day}>
                          {day}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Kind</label>
                    <select name="kind" className={inputClass} defaultValue="class">
                      <option value="class">Class</option>
                      <option value="available">Practice window</option>
                      <option value="blocked">Blocked / rest</option>
                    </select>
                  </div>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Start (IST)</label>
                    <input
                      name="start"
                      required
                      placeholder="5:00 PM"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>End (IST)</label>
                    <input
                      name="end"
                      required
                      placeholder="5:45 PM"
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Label</label>
                  <input
                    name="label"
                    placeholder="e.g. Linear Equations / Doubt window"
                    className={inputClass}
                  />
                </div>
                <button className="rounded-xl bg-[#f15a29] px-4 py-2 text-xs font-bold text-white hover:bg-[#d94e22]">
                  Assign slot
                </button>
              </form>

              <div className="mt-4 space-y-2">
                {scheduleSlots.map((slot) => (
                  <div
                    key={slot.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#f1f1f1] px-3 py-2"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#2d2d2d] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white">
                          {slot.day}
                        </span>
                        <span className="text-xs font-bold text-[#2d2d2d]">
                          {slot.start}–{slot.end}
                        </span>
                        <span className="rounded-full bg-[#faf9f9] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[#777]">
                          {slot.kind}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-[#777]">
                        {slot.label ?? "No label"}
                      </div>
                    </div>
                    <form action={deleteScheduleSlotAction}>
                      <input type="hidden" name="studentId" value={user.id} />
                      <input type="hidden" name="slotId" value={slot.id} />
                      <ConfirmButton
                        type="submit"
                        message={`Remove ${slot.day} ${slot.start}–${slot.end} from this student's plan?`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#fecaca] px-2.5 py-1.5 text-[10px] font-bold text-[#dc2626] hover:bg-[#fef2f2]"
                      >
                        <Trash2 className="h-3 w-3" /> Remove
                      </ConfirmButton>
                    </form>
                  </div>
                ))}
                {scheduleSlots.length === 0 && (
                  <div className="rounded-xl border border-dashed border-[#e5e5e5] p-4 text-center text-[11px] text-[#999]">
                    No slots assigned yet. Add the first one above.
                  </div>
                )}
              </div>
            </section>
          )}

          {isTeacher && profile && (
            <section className="rounded-2xl border border-[#ececec] bg-white p-5">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-[#5b6cff]" />
                <h2 className="text-sm font-bold text-[#2d2d2d]">Mentor profile</h2>
              </div>
              <form action={updateTeacherProfileAction} className="mt-3 space-y-2.5">
                <input type="hidden" name="userId" value={user.id} />
                <div>
                  <label className={labelClass}>Headline</label>
                  <input
                    name="headline"
                    defaultValue={profile.headline}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Bio</label>
                  <textarea
                    name="bio"
                    rows={4}
                    defaultValue={profile.bio}
                    className={inputClass}
                  />
                </div>
                <div className="grid gap-2 sm:grid-cols-[1fr_90px]">
                  <div>
                    <label className={labelClass}>Specialties (comma separated)</label>
                    <input
                      name="specialties"
                      defaultValue={profile.specialties.join(", ")}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Years</label>
                    <input
                      name="years"
                      type="number"
                      min={1}
                      max={50}
                      defaultValue={profile.years}
                      className={inputClass}
                    />
                  </div>
                </div>
                <button className="rounded-xl bg-[#5b6cff] px-4 py-2 text-xs font-bold text-white hover:bg-[#4a5bf0]">
                  Save mentor profile
                </button>
              </form>
            </section>
          )}

          <section className="rounded-2xl border border-[#ececec] bg-white p-5">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-[#f15a29]" />
              <h2 className="text-sm font-bold text-[#2d2d2d]">Security</h2>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {!user.emailVerifiedAt && (
                <form action={verifyUserEmailAction}>
                  <input type="hidden" name="userId" value={user.id} />
                  <button className="inline-flex items-center gap-1 rounded-lg bg-[#16a34a] px-3 py-1.5 text-[10px] font-bold text-white hover:bg-[#15803d]">
                    <BadgeCheck className="h-3 w-3" /> Mark email verified
                  </button>
                </form>
              )}
              <form action={resendUserVerificationAction}>
                <input type="hidden" name="userId" value={user.id} />
                <button className="inline-flex items-center gap-1 rounded-lg border border-[#e5e5e5] px-3 py-1.5 text-[10px] font-bold text-[#555] hover:bg-[#faf9f9]">
                  <Mail className="h-3 w-3" /> Resend verification
                </button>
              </form>
            </div>

            <form action={resetUserPasswordAction} className="mt-3 space-y-2.5">
              <input type="hidden" name="userId" value={user.id} />
              <div className="grid gap-2 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>New temporary password</label>
                  <input
                    name="password"
                    type="password"
                    required
                    minLength={6}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Confirm password</label>
                  <input
                    name="confirm"
                    type="password"
                    required
                    minLength={6}
                    className={inputClass}
                  />
                </div>
              </div>
              <button className="rounded-xl border border-[#fecaca] px-4 py-2 text-xs font-bold text-[#dc2626] hover:bg-[#fef2f2]">
                Reset password &amp; sign out sessions
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-[#fecaca] bg-[#fffafa] p-5">
            <div className="flex items-center gap-2">
              <Trash2 className="h-4 w-4 text-[#dc2626]" />
              <h2 className="text-sm font-bold text-[#2d2d2d]">Danger zone</h2>
            </div>
            <p className="mt-1 text-[11px] text-[#999]">
              {isTeacher
                ? "Reassign this mentor's students first. Deleting also removes their papers, classes and messages."
                : "Deleting removes the student's classes, homework, tests, doubts and messages permanently."}
            </p>
            <form action={deleteUserAction} className="mt-3">
              <input type="hidden" name="userId" value={user.id} />
              <ConfirmButton
                type="submit"
                disabled={user.id === admin.id || user.role === "admin"}
                message={`Delete ${user.name}? This cannot be undone.`}
                className="inline-flex items-center gap-1 rounded-lg bg-[#dc2626] px-3 py-2 text-[10px] font-bold text-white hover:bg-[#b91c1c] disabled:opacity-40"
              >
                <Trash2 className="h-3 w-3" /> Delete {isTeacher ? "mentor" : "student"} account
              </ConfirmButton>
            </form>
          </section>
        </div>

        <div className="space-y-4">
          {isStudent && intel && attendance && (
            <>
              <section className="rounded-2xl border border-[#ececec] bg-white p-5">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#5b6cff]" />
                  <h2 className="text-sm font-bold text-[#2d2d2d]">Live intelligence</h2>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  {[
                    ["Readiness", `${Math.round(intel.readiness)}%`],
                    ["Mastery", `${Math.round(intel.avgMastery)}%`],
                    ["Attendance", `${Math.round(intel.attendance)}%`],
                    ["Homework", `${Math.round(intel.homeworkRate)}%`],
                    ["Streak", `${intel.streak} days`],
                    [
                      "Classes",
                      `${attendance.present}/${attendance.total} attended`,
                    ],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-xl bg-[#faf9f9] p-2.5">
                      <div className="text-[9px] font-semibold uppercase tracking-wide text-[#999]">
                        {label}
                      </div>
                      <div className="mt-0.5 text-sm font-bold text-[#2d2d2d]">{value}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-3 text-[11px] text-[#777]">
                  Focus:{" "}
                  <span className="font-semibold text-[#2d2d2d]">
                    {intel.focus[0]?.chapter ?? "No chapter data yet"}
                  </span>
                </div>
                <Link
                  href={`/app/admin/users/${user.id}#messages`}
                  className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-[#5b6cff] hover:underline"
                >
                  <MessageSquare className="h-3 w-3" /> Read conversation
                </Link>
              </section>

              <section className="rounded-2xl border border-[#ececec] bg-white p-5">
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-[#f15a29]" />
                  <h2 className="text-sm font-bold text-[#2d2d2d]">Classes</h2>
                </div>
                <div className="mt-2 space-y-1.5">
                  {classes.slice(0, 6).map((cls) => (
                    <div
                      key={cls.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-[#faf9f9] px-2.5 py-2"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-[11px] font-semibold text-[#2d2d2d]">
                          {cls.title}
                        </div>
                        <div className="text-[9px] text-[#999]">{fmtDateTime(cls.startsAt)}</div>
                      </div>
                      <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[9px] font-bold uppercase text-[#777]">
                        {cls.status}
                      </span>
                    </div>
                  ))}
                  {classes.length === 0 && (
                    <div className="text-[11px] text-[#999]">No classes yet.</div>
                  )}
                </div>
              </section>

              <section className="rounded-2xl border border-[#ececec] bg-white p-5">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-[#5b6cff]" />
                  <h2 className="text-sm font-bold text-[#2d2d2d]">Homework</h2>
                </div>
                <div className="mt-2 space-y-1.5">
                  {homework.slice(0, 6).map((hw) => (
                    <div
                      key={hw.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-[#faf9f9] px-2.5 py-2"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-[11px] font-semibold text-[#2d2d2d]">
                          {hw.title}
                        </div>
                        <div className="text-[9px] text-[#999]">
                          due {fmtDate(hw.dueAt)} · {hw.chapter}
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[9px] font-bold uppercase text-[#777]">
                        {hw.status}
                        {hw.score !== undefined ? ` · ${hw.score}/${hw.maxScore}` : ""}
                      </span>
                    </div>
                  ))}
                  {homework.length === 0 && (
                    <div className="text-[11px] text-[#999]">No homework yet.</div>
                  )}
                </div>
              </section>

              <section className="rounded-2xl border border-[#ececec] bg-white p-5">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#f15a29]" />
                  <h2 className="text-sm font-bold text-[#2d2d2d]">Papers &amp; attempts</h2>
                </div>
                <div className="mt-2 space-y-1.5">
                  {attempts.slice(0, 6).map((attempt) => {
                    const paper = db.papers.find((p) => p.id === attempt.testId);
                    return (
                      <div
                        key={attempt.id}
                        className="flex items-center justify-between gap-2 rounded-lg bg-[#faf9f9] px-2.5 py-2"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-[11px] font-semibold text-[#2d2d2d]">
                            {paper?.title ?? "Deleted paper"}
                          </div>
                          <div className="text-[9px] text-[#999]">
                            {fmtDateTime(attempt.startedAt)} · {attempt.status}
                          </div>
                        </div>
                        <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[9px] font-bold text-[#777]">
                          {paper ? `${attemptTotal(paper, attempt)}/${paperMax(paper)}` : "—"}
                        </span>
                      </div>
                    );
                  })}
                  {attempts.length === 0 && (
                    <div className="text-[11px] text-[#999]">No test attempts yet.</div>
                  )}
                </div>
              </section>

              <section className="rounded-2xl border border-[#ececec] bg-white p-5">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-[#5b6cff]" />
                  <h2 className="text-sm font-bold text-[#2d2d2d]">Doubts</h2>
                </div>
                <div className="mt-2 space-y-1.5">
                  {doubts.slice(0, 5).map((doubt) => (
                    <Link
                      key={doubt.id}
                      href={`/app/doubts/${doubt.id}`}
                      className="block rounded-lg bg-[#faf9f9] px-2.5 py-2 hover:bg-[#fff5f2]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[11px] font-semibold text-[#2d2d2d]">
                          {doubt.chapter} · {doubt.topic}
                        </span>
                        <span className="shrink-0 text-[9px] font-bold uppercase text-[#999]">
                          {doubt.status}
                        </span>
                      </div>
                      <div className="truncate text-[10px] text-[#777]">{doubt.text}</div>
                    </Link>
                  ))}
                  {doubts.length === 0 && (
                    <div className="text-[11px] text-[#999]">No doubts yet.</div>
                  )}
                </div>
              </section>
            </>
          )}

          {isTeacher && profile && (
            <>
              <section className="rounded-2xl border border-[#ececec] bg-white p-5">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#5b6cff]" />
                  <h2 className="text-sm font-bold text-[#2d2d2d]">Assigned students</h2>
                </div>
                <div className="mt-2 space-y-1.5">
                  {roster.map((student) => (
                    <Link
                      key={student.id}
                      href={`/app/admin/users/${student.id}`}
                      className="flex items-center justify-between gap-2 rounded-lg bg-[#faf9f9] px-2.5 py-2 hover:bg-[#fff5f2]"
                    >
                      <span className="text-[11px] font-semibold text-[#2d2d2d]">
                        {student.name}
                      </span>
                      <span className="text-[9px] text-[#999]">Grade {student.grade ?? "—"}</span>
                    </Link>
                  ))}
                  {roster.length === 0 && (
                    <div className="text-[11px] text-[#999]">No students assigned.</div>
                  )}
                </div>
              </section>

              <section className="rounded-2xl border border-[#ececec] bg-white p-5">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-[#f15a29]" />
                  <h2 className="text-sm font-bold text-[#2d2d2d]">Authored papers</h2>
                </div>
                <div className="mt-2 space-y-1.5">
                  {papers.slice(0, 8).map((paper) => (
                    <Link
                      key={paper.id}
                      href="/app/teacher-console/papers"
                      className="flex items-center justify-between gap-2 rounded-lg bg-[#faf9f9] px-2.5 py-2 hover:bg-[#fff5f2]"
                    >
                      <span className="truncate text-[11px] font-semibold text-[#2d2d2d]">
                        {paper.title}
                      </span>
                      <span className="shrink-0 text-[9px] text-[#999]">
                        {paper.questions.length} Q · {paper.published ? "live" : "draft"}
                      </span>
                    </Link>
                  ))}
                  {papers.length === 0 && (
                    <div className="text-[11px] text-[#999]">No papers authored.</div>
                  )}
                </div>
              </section>

              <section className="rounded-2xl border border-[#ececec] bg-white p-5">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#16a34a]" />
                  <h2 className="text-sm font-bold text-[#2d2d2d]">Grading load</h2>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-xl bg-[#faf9f9] p-2.5">
                    <div className="text-lg font-extrabold text-[#2d2d2d]">
                      {teacherAttempts.filter((a) => a.status === "submitted").length}
                    </div>
                    <div className="text-[9px] text-[#999]">to grade</div>
                  </div>
                  <div className="rounded-xl bg-[#faf9f9] p-2.5">
                    <div className="text-lg font-extrabold text-[#2d2d2d]">
                      {teacherAttempts.filter((a) => a.status === "graded").length}
                    </div>
                    <div className="text-[9px] text-[#999]">graded</div>
                  </div>
                  <div className="rounded-xl bg-[#faf9f9] p-2.5">
                    <div className="text-lg font-extrabold text-[#2d2d2d]">
                      {teacherDoubts.filter((d) => d.status !== "resolved").length}
                    </div>
                    <div className="text-[9px] text-[#999]">open doubts</div>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-[#ececec] bg-white p-5">
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-[#f15a29]" />
                  <h2 className="text-sm font-bold text-[#2d2d2d]">Classes</h2>
                </div>
                <div className="mt-2 space-y-1.5">
                  {classes.slice(0, 6).map((cls) => (
                    <div
                      key={cls.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-[#faf9f9] px-2.5 py-2"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-[11px] font-semibold text-[#2d2d2d]">
                          {cls.title}
                        </div>
                        <div className="text-[9px] text-[#999]">{fmtDateTime(cls.startsAt)}</div>
                      </div>
                      <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[9px] font-bold uppercase text-[#777]">
                        {cls.status}
                      </span>
                    </div>
                  ))}
                  {classes.length === 0 && (
                    <div className="text-[11px] text-[#999]">No classes yet.</div>
                  )}
                </div>
              </section>
            </>
          )}

          <section
            id="messages"
            className="rounded-2xl border border-[#ececec] bg-white p-5"
          >
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-[#5b6cff]" />
              <h2 className="text-sm font-bold text-[#2d2d2d]">Messages (read-only)</h2>
            </div>
            <div className="mt-3 space-y-2">
              {isStudent &&
                studentMessages.map((message) => (
                  <div
                    key={message.id}
                    className={cn(
                      "max-w-[90%] rounded-xl px-3 py-2 text-[11px]",
                      message.from === "teacher"
                        ? "bg-[#eef0ff] text-[#2d2d2d]"
                        : "ml-auto bg-[#fff5f2] text-[#2d2d2d]",
                    )}
                  >
                    <div className="mb-0.5 text-[9px] font-bold uppercase text-[#999]">
                      {message.from === "teacher" ? teacher?.name ?? "Mentor" : user.name}
                    </div>
                    {message.text}
                    <div className="mt-1 text-[8px] text-[#aaa]">{relTime(message.at)}</div>
                  </div>
                ))}

              {isTeacher &&
                teacherMessages.slice(-40).map((message) => {
                  const parsed = parseThreadId(message.threadId);
                  const student = parsed
                    ? db.users.find((u) => u.id === parsed.studentId)
                    : undefined;
                  return (
                    <div
                      key={message.id}
                      className="rounded-xl border border-[#f1f1f1] px-3 py-2 text-[11px]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#2d2d2d]">
                          {message.from === "teacher" ? "Mentor" : student?.name ?? "Student"}
                        </span>
                        <span className="text-[8px] text-[#aaa]">{relTime(message.at)}</span>
                      </div>
                      <div className="mt-0.5 text-[#555]">{message.text}</div>
                      <div className="mt-0.5 text-[8px] text-[#aaa]">
                        thread {message.threadId} · {message.read ? "read" : "unread"}
                      </div>
                    </div>
                  );
                })}

              {((isStudent && studentMessages.length === 0) ||
                (isTeacher && teacherMessages.length === 0)) && (
                <div className="rounded-xl bg-[#faf9f9] p-4 text-center text-[11px] text-[#999]">
                  No messages in this account yet.
                </div>
              )}

              {!isStudent && !isTeacher && (
                <div className="rounded-xl bg-[#faf9f9] p-4 text-center text-[11px] text-[#999]">
                  Admin accounts do not have a student-mentor thread.
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
