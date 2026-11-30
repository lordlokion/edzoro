import Link from "next/link";
import {
  BadgeCheck,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  KeyRound,
  Mail,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  XCircle,
} from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import {
  approveStudentAction,
  assignTeacherAction,
  createStudentAction,
  createTeacherAction,
  deleteUserAction,
  rejectStudentAction,
  resendUserVerificationAction,
  verifyUserEmailAction,
} from "@/app/app/actions-admin";
import { ConfirmButton } from "@/components/app/ConfirmButton";
import { fmtDate, initials } from "@/lib/app/format";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin console" };

const inputClass =
  "w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2 text-xs outline-none focus:border-[#f15a29] focus:bg-white";
const labelClass = "mb-1 block text-[10px] font-semibold uppercase tracking-wide text-[#999]";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{
    approved?: string;
    rejected?: string;
    assigned?: string;
    teacher?: string;
    deleted?: string;
    error?: string;
  }>;
}) {
  await requireUser("admin");
  const { approved, rejected, assigned, teacher, deleted, error } = await searchParams;
  const db = await getDb();

  const students = db.users
    .filter((u) => u.role === "student")
    .sort((a, b) => new Date(b.joined).getTime() - new Date(a.joined).getTime());
  const pending = students.filter((s) => (s.status ?? "active") === "pending");
  const active = students.filter((s) => (s.status ?? "active") === "active");
  const verified = students.filter((s) => Boolean(s.emailVerifiedAt));
  const teachers = db.teachers;
  const unread = db.messages.filter((m) => !m.read).length;

  const stats = [
    { label: "Students", value: students.length, icon: Users, tone: "text-[#2d2d2d]" },
    {
      label: "Pending approval",
      value: pending.length,
      icon: UserCheck,
      tone: pending.length ? "text-[#f15a29]" : "text-[#16a34a]",
    },
    { label: "Mentors", value: teachers.length, icon: GraduationCap, tone: "text-[#5b6cff]" },
    { label: "Verified emails", value: verified.length, icon: BadgeCheck, tone: "text-[#16a34a]" },
    {
      label: "Papers",
      value: db.papers.length,
      icon: ShieldCheck,
      tone: "text-[#2d2d2d]",
    },
    {
      label: "Test attempts",
      value: db.attempts.length,
      icon: KeyRound,
      tone: "text-[#2d2d2d]",
    },
  ];

  const success = approved
    ? "Student approved and assigned to a mentor."
    : rejected
      ? "Student signup rejected."
      : assigned
        ? "Mentor assignment updated."
        : teacher
          ? "Mentor account created."
          : deleted
            ? "Account and its portal data were deleted."
            : null;

  const errorMessage =
    error === "exists"
      ? "That email is already registered."
      : error === "unverified"
        ? "That student has not verified their email yet. Verify it first (or use the preview link), then approve."
        : error === "details"
          ? "Check every field and use a password of at least 6 characters."
          : error
            ? "That action could not be completed."
            : null;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2d2d2d]">Platform control</h1>
          <p className="mt-1 text-sm text-[#777]">
            Full read and write access to every student and mentor account, their
            classes, papers, homework, tests, doubts and messages.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-[10px] font-semibold text-[#777]">
          <span className="rounded-full border border-[#ececec] bg-white px-2.5 py-1">
            {active.length} active students
          </span>
          <span className="rounded-full border border-[#ececec] bg-white px-2.5 py-1">
            {teachers.length} mentors
          </span>
          <span className="rounded-full border border-[#ececec] bg-white px-2.5 py-1">
            {unread} unread messages
          </span>
        </div>
      </header>

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-[#22c55e]/25 bg-[#f0fdf4] px-4 py-3 text-sm text-[#15803d]">
          <CheckCircle2 className="h-4 w-4" /> {success}
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-[#fca5a5] bg-[#fef2f2] px-4 py-3 text-sm text-[#dc2626]">
          <XCircle className="h-4 w-4" /> {errorMessage}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-[#ececec] bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-[#999]">
                {s.label}
              </span>
              <s.icon className="h-4 w-4 text-[#ccc]" />
            </div>
            <div className={cn("mt-1 text-2xl font-extrabold", s.tone)}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <section className="rounded-2xl border border-[#ececec] bg-white p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-[#f15a29]" />
              <h2 className="text-sm font-bold text-[#2d2d2d]">Students waiting for approval</h2>
            </div>
            <span className="rounded-full bg-[#fff5f2] px-2 py-0.5 text-[10px] font-bold text-[#f15a29]">
              {pending.length}
            </span>
          </div>

          <div className="mt-3 space-y-2">
            {pending.map((student) => (
              <div key={student.id} className="rounded-xl border border-[#f1f1f1] p-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-[#2d2d2d]">{student.name}</span>
                      {student.emailVerifiedAt ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#f0fdf4] px-2 py-0.5 text-[9px] font-bold text-[#15803d]">
                          <BadgeCheck className="h-3 w-3" /> verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#fffbeb] px-2 py-0.5 text-[9px] font-bold text-[#b45309]">
                          <Mail className="h-3 w-3" /> email not verified
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[10px] text-[#999]">
                      <span className="flex items-center gap-1">
                        <Mail className="h-3 w-3" /> {student.email}
                      </span>
                      <span>· Grade {student.grade ?? "—"}</span>
                      <span>· signed up {fmtDate(student.joined)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Link
                      href={`/app/admin/users/${student.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#ececec] px-2.5 py-1.5 text-[10px] font-bold text-[#555] hover:border-[#f15a29]/40 hover:text-[#f15a29]"
                    >
                      <ExternalLink className="h-3 w-3" /> Open
                    </Link>
                    <form action={rejectStudentAction}>
                      <input type="hidden" name="studentId" value={student.id} />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1 rounded-lg border border-[#fecaca] px-2.5 py-1.5 text-[10px] font-bold text-[#dc2626] hover:bg-[#fef2f2]"
                      >
                        <XCircle className="h-3 w-3" /> Reject
                      </button>
                    </form>
                  </div>
                </div>

                {!student.emailVerifiedAt && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <form action={verifyUserEmailAction}>
                      <input type="hidden" name="userId" value={student.id} />
                      <button className="inline-flex items-center gap-1 rounded-lg bg-[#16a34a] px-2.5 py-1.5 text-[10px] font-bold text-white hover:bg-[#15803d]">
                        <BadgeCheck className="h-3 w-3" /> Mark email verified
                      </button>
                    </form>
                    <form action={resendUserVerificationAction}>
                      <input type="hidden" name="userId" value={student.id} />
                      <button className="inline-flex items-center gap-1 rounded-lg border border-[#e5e5e5] px-2.5 py-1.5 text-[10px] font-bold text-[#555] hover:bg-[#faf9f9]">
                        <Mail className="h-3 w-3" /> Resend link
                      </button>
                    </form>
                  </div>
                )}

                <form action={approveStudentAction} className="mt-2 flex flex-wrap items-center gap-2">
                  <input type="hidden" name="studentId" value={student.id} />
                  <select
                    name="teacherId"
                    required
                    className="min-w-[180px] flex-1 rounded-lg border border-[#e5e5e5] bg-[#fafafa] px-2.5 py-1.5 text-xs outline-none focus:border-[#f15a29]"
                  >
                    <option value="">Assign a mentor…</option>
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} · {t.headline}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    disabled={teachers.length === 0 || !student.emailVerifiedAt}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#f15a29] px-3 py-1.5 text-[10px] font-bold text-white hover:bg-[#d94e22] disabled:opacity-40"
                  >
                    <CheckCircle2 className="h-3 w-3" /> Approve
                  </button>
                </form>
              </div>
            ))}
            {pending.length === 0 && (
              <div className="rounded-xl bg-[#f0fdf4] p-3 text-xs text-[#15803d]">
                No pending signups. New students will appear here.
              </div>
            )}
          </div>
        </section>

        <div className="space-y-4">
          <section className="rounded-2xl border border-[#ececec] bg-white p-5">
            <div className="flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-[#f15a29]" />
              <h2 className="text-sm font-bold text-[#2d2d2d]">Create a student</h2>
            </div>
            <p className="mt-1 text-[11px] text-[#999]">
              Admin-created students are active and email-verified immediately.
            </p>
            <form action={createStudentAction} className="mt-3 space-y-2.5">
              <input name="name" required placeholder="Full name" className={inputClass} />
              <input
                name="email"
                type="email"
                required
                placeholder="student@example.com"
                className={inputClass}
              />
              <input
                name="password"
                type="password"
                required
                minLength={6}
                placeholder="Temporary password (6+ characters)"
                className={inputClass}
              />
              <div className="grid grid-cols-[90px_1fr] gap-2">
                <div>
                  <label className={labelClass}>Grade</label>
                  <input
                    name="grade"
                    type="number"
                    min={1}
                    max={10}
                    defaultValue={7}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Mentor</label>
                  <select name="teacherId" defaultValue="" className={inputClass}>
                    <option value="">Unassigned</option>
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#f15a29] px-3 py-2 text-xs font-bold text-white hover:bg-[#d94e22]"
              >
                <UserPlus className="h-3.5 w-3.5" /> Create student account
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-[#ececec] bg-white p-5">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-[#5b6cff]" />
              <h2 className="text-sm font-bold text-[#2d2d2d]">Create a mentor</h2>
            </div>
            <p className="mt-1 text-[11px] text-[#999]">
              Mentors get their own workspace, roster, papers and class scheduler.
            </p>
            <form action={createTeacherAction} className="mt-3 space-y-2.5">
              <input name="name" required placeholder="Full name" className={inputClass} />
              <input
                name="email"
                type="email"
                required
                placeholder="mentor@edzoro.com"
                className={inputClass}
              />
              <input
                name="password"
                type="password"
                required
                minLength={6}
                placeholder="Temporary password (6+ characters)"
                className={inputClass}
              />
              <input
                name="headline"
                placeholder="Headline, e.g. Senior Math Mentor · Grade 6–10"
                className={inputClass}
              />
              <div className="grid grid-cols-[1fr_80px] gap-2">
                <input
                  name="specialties"
                  placeholder="Specialties (comma separated)"
                  className={inputClass}
                />
                <input
                  name="years"
                  type="number"
                  min={1}
                  max={50}
                  defaultValue={3}
                  className={inputClass}
                />
              </div>
              <textarea
                name="bio"
                rows={2}
                placeholder="Short bio (optional)"
                className={inputClass}
              />
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#2d2d2d] px-3 py-2 text-xs font-bold text-white hover:bg-[#1f1f1f]"
              >
                <UserPlus className="h-3.5 w-3.5" /> Create mentor account
              </button>
            </form>
          </section>
        </div>
      </div>

      <section className="rounded-2xl border border-[#ececec] bg-white p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#f15a29]" />
            <h2 className="text-sm font-bold text-[#2d2d2d]">All students</h2>
          </div>
          <span className="text-[10px] text-[#999]">{students.length} accounts</span>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#f1f1f1] text-[10px] uppercase tracking-wide text-[#999]">
                <th className="pb-2 font-semibold">Student</th>
                <th className="pb-2 font-semibold">Grade</th>
                <th className="pb-2 font-semibold">Status</th>
                <th className="pb-2 font-semibold">Email</th>
                <th className="pb-2 font-semibold">Mentor</th>
                <th className="pb-2 font-semibold">Joined</th>
                <th className="pb-2 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f7f7f7]">
              {students.map((student) => {
                const status = student.status ?? "active";
                return (
                  <tr key={student.id}>
                    <td className="py-2.5">
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-[9px] font-bold text-white",
                            student.avatarTone,
                          )}
                        >
                          {initials(student.name)}
                        </span>
                        <div className="min-w-0">
                          <Link
                            href={`/app/admin/users/${student.id}`}
                            className="truncate font-semibold text-[#2d2d2d] hover:text-[#f15a29]"
                          >
                            {student.name}
                          </Link>
                          <div className="truncate text-[10px] text-[#999]">{student.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 text-[#555]">{student.grade ?? "—"}</td>
                    <td className="py-2.5">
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
                    </td>
                    <td className="py-2.5">
                      {student.emailVerifiedAt ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#f0fdf4] px-2 py-0.5 text-[9px] font-bold text-[#15803d]">
                          <BadgeCheck className="h-3 w-3" /> verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#fffbeb] px-2 py-0.5 text-[9px] font-bold text-[#b45309]">
                          <Mail className="h-3 w-3" /> pending
                        </span>
                      )}
                    </td>
                    <td className="py-2.5">
                      <form action={assignTeacherAction} className="flex items-center gap-1.5">
                        <input type="hidden" name="studentId" value={student.id} />
                        <select
                          key={`${student.id}-${student.teacherId ?? "none"}`}
                          name="teacherId"
                          defaultValue={student.teacherId ?? ""}
                          className="max-w-[150px] rounded-lg border border-[#e5e5e5] bg-[#fafafa] px-2 py-1 text-[10px] outline-none focus:border-[#f15a29]"
                        >
                          <option value="">Unassigned</option>
                          {teachers.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name}
                            </option>
                          ))}
                        </select>
                        <button
                          type="submit"
                          className="rounded-lg bg-[#faf9f9] px-2 py-1 text-[9px] font-bold text-[#555] hover:bg-[#fff5f2] hover:text-[#f15a29]"
                        >
                          Save
                        </button>
                      </form>
                    </td>
                    <td className="py-2.5 text-[10px] text-[#999]">{fmtDate(student.joined)}</td>
                    <td className="py-2.5">
                      <div className="flex items-center gap-1.5">
                        <Link
                          href={`/app/admin/users/${student.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#ececec] px-2 py-1 text-[9px] font-bold text-[#555] hover:border-[#f15a29]/40 hover:text-[#f15a29]"
                        >
                          <ExternalLink className="h-3 w-3" /> Open
                        </Link>
                        <form action={deleteUserAction}>
                          <input type="hidden" name="userId" value={student.id} />
                          <ConfirmButton
                            type="submit"
                            message={`Delete ${student.name} and all their classes, homework, tests, doubts and messages? This cannot be undone.`}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#fecaca] px-2 py-1 text-[9px] font-bold text-[#dc2626] hover:bg-[#fef2f2]"
                          >
                            <Trash2 className="h-3 w-3" /> Delete
                          </ConfirmButton>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-[#ececec] bg-white p-5">
        <div className="flex items-center gap-2">
          <GraduationCap className="h-4 w-4 text-[#5b6cff]" />
          <h2 className="text-sm font-bold text-[#2d2d2d]">Mentors</h2>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {teachers.map((t) => {
            const count = students.filter(
              (s) => s.teacherId === t.id && (s.status ?? "active") === "active",
            ).length;
            const user = db.users.find((u) => u.id === t.userId);
            const papers = db.papers.filter((p) => p.createdBy === t.userId).length;
            const classes = db.classes.filter((c) => c.teacherId === t.id).length;
            return (
              <div key={t.id} className="rounded-xl border border-[#f1f1f1] p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-[#2d2d2d]">{t.name}</div>
                  <span className="rounded-full bg-[#eef0ff] px-2 py-0.5 text-[9px] font-bold text-[#5b6cff]">
                    {count} student{count === 1 ? "" : "s"}
                  </span>
                </div>
                <div className="mt-0.5 text-[10px] text-[#999]">{t.headline}</div>
                <div className="mt-1 text-[10px] text-[#999]">{user?.email}</div>
                <div className="mt-1 text-[10px] text-[#aaa]">
                  {papers} papers · {classes} classes
                  {user?.emailVerifiedAt ? " · verified" : " · email pending"}
                </div>
                <div className="mt-2 flex items-center gap-1.5">
                  <Link
                    href={`/app/admin/users/${t.userId}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#ececec] px-2 py-1 text-[9px] font-bold text-[#555] hover:border-[#5b6cff]/40 hover:text-[#5b6cff]"
                  >
                    <ExternalLink className="h-3 w-3" /> Open
                  </Link>
                  <form action={deleteUserAction}>
                    <input type="hidden" name="userId" value={user?.id ?? ""} />
                    <ConfirmButton
                      type="submit"
                      message={`Delete mentor ${t.name}? Assigned students must be reassigned first. This also removes their papers and classes.`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#fecaca] px-2 py-1 text-[9px] font-bold text-[#dc2626] hover:bg-[#fef2f2]"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </ConfirmButton>
                  </form>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
