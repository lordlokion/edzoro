import Link from "next/link";
import { BadgeCheck, CalendarDays, MessageSquare, Star, Users } from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import { fmtDate, initials } from "@/lib/app/format";
import MessageThread from "@/components/app/MessageThread";

export const dynamic = "force-dynamic";
export const metadata = { title: "My Teacher" };

export default async function MyTeacherPage() {
  const user = await requireUser("student");
  const db = await getDb();
  const teacher = db.teachers.find((t) => t.id === user.teacherId);
  const messages = db.messages.filter((m) => m.threadId === "thr_aarav_priya");
  const feedback = db.homework
    .filter((h) => h.studentId === user.id && h.status === "graded")
    .sort((a, b) => new Date(b.submittedAt ?? b.assignedAt).getTime() - new Date(a.submittedAt ?? a.assignedAt).getTime());

  if (!teacher) {
    return <div className="text-sm text-[#999]">No teacher assigned yet.</div>;
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold text-[#2d2d2d]">My teacher</h1>
        <p className="mt-1 text-sm text-[#777]">
          Your mentor, her availability, and every piece of feedback she has left you.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-[#ececec] bg-white p-5 lg:col-span-2">
          <div className="flex flex-wrap items-start gap-4">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5b6cff] to-[#8b9bff] text-xl font-black text-white">
              {initials(teacher.name)}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-[#2d2d2d]">{teacher.name}</h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#eef0ff] px-2 py-0.5 text-[10px] font-bold text-[#5b6cff]">
                  <BadgeCheck className="h-3 w-3" /> Verified mentor
                </span>
              </div>
              <div className="text-xs text-[#777]">{teacher.headline}</div>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-[#777]">
                <span className="flex items-center gap-1 font-semibold text-[#f59e0b]">
                  <Star className="h-3.5 w-3.5 fill-current" /> {teacher.rating}
                </span>
                <span>{teacher.reviews} reviews</span>
                <span>{teacher.years} years teaching</span>
              </div>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#555]">{teacher.bio}</p>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {teacher.specialties.map((s) => (
              <span
                key={s}
                className="rounded-full border border-[#ececec] px-2.5 py-1 text-[11px] font-medium text-[#666]"
              >
                {s}
              </span>
            ))}
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-[#faf9f9] p-3 text-center">
              <div className="text-lg font-extrabold text-[#2d2d2d]">1,400+</div>
              <div className="text-[10px] text-[#999]">classes taught</div>
            </div>
            <div className="rounded-xl bg-[#faf9f9] p-3 text-center">
              <div className="text-lg font-extrabold text-[#2d2d2d]">4.9</div>
              <div className="text-[10px] text-[#999]">average rating</div>
            </div>
            <div className="rounded-xl bg-[#faf9f9] p-3 text-center">
              <div className="text-lg font-extrabold text-[#2d2d2d]">96%</div>
              <div className="text-[10px] text-[#999]">students improve</div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              href="/app/messages"
              className="inline-flex items-center gap-2 rounded-xl bg-[#f15a29] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#d94e22]"
            >
              <MessageSquare className="h-3.5 w-3.5" /> Message your mentor
            </Link>
            <Link
              href="/app/classes"
              className="inline-flex items-center gap-2 rounded-xl border border-[#ececec] px-4 py-2.5 text-xs font-semibold text-[#555] hover:border-[#f15a29]/40 hover:text-[#f15a29]"
            >
              <CalendarDays className="h-3.5 w-3.5" /> Book a doubt slot
            </Link>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-[#ececec] bg-white p-5">
            <h3 className="text-sm font-bold text-[#2d2d2d]">Weekly availability</h3>
            <div className="mt-3 space-y-1.5">
              {teacher.availability.map((a) => (
                <div key={a.day} className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#555]">{a.day}</span>
                  <span className="text-[#999]">{a.slots.join(", ")}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[10px] leading-relaxed text-[#aaa]">
              All times IST. Doubt slots are 15 minutes and can be booked up to 24
              hours in advance.
            </p>
          </div>

          <div className="rounded-2xl bg-[#fff5f2] p-5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#c2410c]">
              <Users className="h-3.5 w-3.5" /> Teacher&apos;s note
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#8a4a33]">
              “Aarav asks excellent questions when he slows down. The goal this month
              is confidence with word problems — attempt first, ask after.”
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#ececec] bg-white p-5">
          <h3 className="text-sm font-bold text-[#2d2d2d]">Recent feedback</h3>
          <div className="mt-3 space-y-2.5">
            {feedback.map((hw) => (
              <div key={hw.id} className="rounded-xl border border-[#f1f1f1] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#2d2d2d]">{hw.title}</span>
                  <span className="rounded-full bg-[#f0fdf4] px-2 py-0.5 text-[10px] font-bold text-[#16a34a]">
                    {hw.score}/{hw.maxScore}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[#666]">{hw.feedback}</p>
                <div className="mt-1 text-[10px] text-[#bbb]">
                  {fmtDate(hw.submittedAt ?? hw.assignedAt)}
                </div>
              </div>
            ))}
            {feedback.length === 0 && (
              <div className="rounded-xl bg-[#faf9f9] p-4 text-xs text-[#999]">
                No graded homework yet.
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#ececec] bg-white p-5">
          <h3 className="text-sm font-bold text-[#2d2d2d]">Direct messages</h3>
          <div className="mt-2">
            <MessageThread
              messages={messages}
              me="student"
              name={teacher.name}
              threadId="thr_aarav_priya"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
