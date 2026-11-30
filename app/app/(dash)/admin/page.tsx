import {
  CheckCircle2,
  GraduationCap,
  Mail,
  ShieldCheck,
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
  createTeacherAction,
  rejectStudentAction,
} from "@/app/app/actions-admin";
import { fmtDate, initials } from "@/lib/app/format";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin console" };

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{
    approved?: string;
    rejected?: string;
    assigned?: string;
    teacher?: string;
    error?: string;
  }>;
}) {
  await requireUser("admin");
  const { approved, rejected, assigned, teacher, error } = await searchParams;
  const db = await getDb();

  const students = db.users
    .filter((u) => u.role === "student")
    .sort((a, b) => new Date(b.joined).getTime() - new Date(a.joined).getTime());
  const pending = students.filter((s) => (s.status ?? "active") === "pending");
  const active = students.filter((s) => (s.status ?? "active") === "active");
  const teachers = db.teachers;

  const stats = [
    { label: "Active students", value: active.length, icon: Users, tone: "text-[#2d2d2d]" },
    { label: "Pending approval", value: pending.length, icon: UserCheck, tone: pending.length ? "text-[#f15a29]" : "text-[#16a34a]" },
    { label: "Mentors", value: teachers.length, icon: GraduationCap, tone: "text-[#5b6cff]" },
    { label: "Papers assigned", value: db.papers.filter((p) => p.assignedTo?.length).length, icon: ShieldCheck, tone: "text-[#16a34a]" },
  ];

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold text-[#2d2d2d]">Platform control</h1>
        <p className="mt-1 text-sm text-[#777]">
          Approve students, create mentors and decide who teaches whom. Teachers
          only see the students assigned here.
        </p>
      </header>

      {(approved || rejected || assigned || teacher) && (
        <div className="flex items-center gap-2 rounded-xl border border-[#22c55e]/25 bg-[#f0fdf4] px-4 py-3 text-sm text-[#15803d]">
          <CheckCircle2 className="h-4 w-4" />
          {approved
            ? "Student approved and assigned to a mentor."
            : rejected
              ? "Student signup rejected."
              : assigned
                ? "Mentor assignment updated."
                : "Mentor account created."}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-[#fca5a5] bg-[#fef2f2] px-4 py-3 text-sm text-[#dc2626]">
          {error === "exists"
            ? "That email is already registered."
            : "Check every field and use a password of at least 6 characters."}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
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

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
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
                    <div className="text-xs font-bold text-[#2d2d2d]">{student.name}</div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[10px] text-[#999]">
                      <span className="flex items-center gap-1">
                        <Mail className="h-3 w-3" /> {student.email}
                      </span>
                      <span>· Grade {student.grade ?? "—"}</span>
                      <span>· signed up {fmtDate(student.joined)}</span>
                    </div>
                  </div>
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
                    disabled={teachers.length === 0}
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

        <section className="rounded-2xl border border-[#ececec] bg-white p-5">
          <div className="flex items-center gap-2">
            <UserPlus className="h-4 w-4 text-[#5b6cff]" />
            <h2 className="text-sm font-bold text-[#2d2d2d]">Create a mentor</h2>
          </div>
          <p className="mt-1 text-[11px] text-[#999]">
            Mentors get their own workspace, roster, papers and class scheduler.
          </p>

          <form action={createTeacherAction} className="mt-3 space-y-2.5">
            <input
              name="name"
              required
              placeholder="Full name"
              className="w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2 text-xs outline-none focus:border-[#f15a29] focus:bg-white"
            />
            <input
              name="email"
              type="email"
              required
              placeholder="mentor@edzoro.com"
              className="w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2 text-xs outline-none focus:border-[#f15a29] focus:bg-white"
            />
            <input
              name="password"
              type="password"
              required
              minLength={6}
              placeholder="Temporary password (6+ characters)"
              className="w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2 text-xs outline-none focus:border-[#f15a29] focus:bg-white"
            />
            <input
              name="headline"
              placeholder="Headline, e.g. Senior Math Mentor · Grade 6–10"
              className="w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2 text-xs outline-none focus:border-[#f15a29] focus:bg-white"
            />
            <div className="grid grid-cols-[1fr_80px] gap-2">
              <input
                name="specialties"
                placeholder="Specialties (comma separated)"
                className="w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2 text-xs outline-none focus:border-[#f15a29] focus:bg-white"
              />
              <input
                name="years"
                type="number"
                min={1}
                max={50}
                defaultValue={3}
                className="w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2 text-xs outline-none focus:border-[#f15a29] focus:bg-white"
              />
            </div>
            <textarea
              name="bio"
              rows={2}
              placeholder="Short bio (optional)"
              className="w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2 text-xs outline-none focus:border-[#f15a29] focus:bg-white"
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

      <section className="rounded-2xl border border-[#ececec] bg-white p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#f15a29]" />
            <h2 className="text-sm font-bold text-[#2d2d2d]">All students</h2>
          </div>
          <span className="text-[10px] text-[#999]">{students.length} accounts</span>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#f1f1f1] text-[10px] uppercase tracking-wide text-[#999]">
                <th className="pb-2 font-semibold">Student</th>
                <th className="pb-2 font-semibold">Grade</th>
                <th className="pb-2 font-semibold">Status</th>
                <th className="pb-2 font-semibold">Mentor</th>
                <th className="pb-2 font-semibold">Joined</th>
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
                          <div className="truncate font-semibold text-[#2d2d2d]">{student.name}</div>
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
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {teachers.map((t) => {
            const count = students.filter((s) => s.teacherId === t.id && (s.status ?? "active") === "active").length;
            const user = db.users.find((u) => u.id === t.userId);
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
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
