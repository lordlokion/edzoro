import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Camera,
  ClipboardList,
  ExternalLink,
  MessageSquare,
  Mic,
  PhoneOff,
  ScreenShare,
  Wifi,
} from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { teacherProfile } from "@/lib/app/access";
import { getDb } from "@/lib/app/store";
import { fmtDateTime, initials } from "@/lib/app/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Class room" };

export default async function RoomPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const db = await getDb();
  const cls = db.classes.find((c) => c.id === id);
  if (!cls) notFound();
  if (user.role === "student" && cls.studentId !== user.id) notFound();
  if (user.role === "teacher") {
    const profile = teacherProfile(db, user.id);
    if (!profile || cls.teacherId !== profile.id) notFound();
  }

  const teacher = db.teachers.find((t) => t.id === cls.teacherId);
  const student = db.users.find((u) => u.id === cls.studentId);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/app/classes"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#777] hover:text-[#f15a29]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to classes
        </Link>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 rounded-full bg-[#fef2f2] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#dc2626]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#dc2626]" /> Live room
          </span>
          <span className="text-[11px] text-[#999]">{fmtDateTime(cls.startsAt)}</span>
          {cls.joinUrl?.startsWith("http") && (
            <a
              href={cls.joinUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg bg-[#f15a29] px-2.5 py-1.5 text-[10px] font-bold text-white hover:bg-[#d94e22]"
            >
              <ExternalLink className="h-3 w-3" /> Open meeting link
            </a>
          )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="relative aspect-video overflow-hidden rounded-2xl bg-[#1b1b1f]">
            <div className="absolute inset-0 bg-dotgrid opacity-10" />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[#5b6cff] to-[#8b9bff] text-3xl font-black text-white">
                {initials(teacher?.name ?? "Teacher")}
              </div>
              <div>
                <div className="text-lg font-bold text-white">{teacher?.name ?? "Your mentor"}</div>
                <div className="mt-1 text-xs text-white/50">
                  Waiting to start · your camera and mic are off
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[11px] text-white/70 backdrop-blur">
                <Wifi className="h-3.5 w-3.5 text-[#22c55e]" /> Connection excellent · 1080p
              </div>
            </div>

            <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2">
              {[Mic, Camera, ScreenShare].map((Icon, i) => (
                <button
                  key={i}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition-colors hover:bg-white/20"
                  aria-label={i === 0 ? "Toggle microphone" : i === 1 ? "Toggle camera" : "Share screen"}
                >
                  <Icon className="h-5 w-5" />
                </button>
              ))}
              <Link
                href="/app/classes"
                className="flex h-11 items-center gap-2 rounded-full bg-[#dc2626] px-4 text-sm font-bold text-white"
              >
                <PhoneOff className="h-4 w-4" /> Leave
              </Link>
            </div>

            <div className="absolute bottom-4 right-4 h-24 w-36 overflow-hidden rounded-xl border border-white/10 bg-[#2a2a30]">
              <div className="flex h-full items-center justify-center text-[10px] font-semibold text-white/40">
                {user.name.split(" ")[0]} (you)
              </div>
            </div>
          </div>

          <div className="mt-3 rounded-2xl border border-[#ececec] bg-white p-4">
            <div className="text-sm font-bold text-[#2d2d2d]">{cls.title}</div>
            <div className="mt-1 text-xs text-[#777]">
              {cls.chapter} · {cls.durationMins} minutes ·{" "}
              {user.role === "teacher" ? student?.name : teacher?.name}
            </div>
            <p className="mt-3 rounded-xl bg-[#faf9f9] px-3 py-2 text-xs text-[#666]">
              This is the Edzoro class room. In a live batch the teacher&apos;s video,
              shared whiteboard and chat appear here — the session also gets
              recorded automatically.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl border border-[#ececec] bg-white p-4">
            <div className="text-xs font-bold uppercase tracking-wide text-[#999]">Today&apos;s agenda</div>
            <ul className="mt-2 space-y-2 text-xs text-[#555]">
              <li className="flex gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#f15a29]" />
                Warm-up: 5 quick mental math questions
              </li>
              <li className="flex gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#f15a29]" />
                {cls.topicNote ?? "Core lesson and guided practice"}
              </li>
              <li className="flex gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#f15a29]" />
                Doubt round + homework walkthrough
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-[#ececec] bg-white p-4">
            <div className="text-xs font-bold uppercase tracking-wide text-[#999]">Quick actions</div>
            <div className="mt-2 space-y-2">
              <Link
                href="/app/messages"
                className="flex items-center gap-2 rounded-xl border border-[#f1f1f1] px-3 py-2 text-xs font-semibold text-[#555] hover:border-[#f15a29]/30 hover:text-[#f15a29]"
              >
                <MessageSquare className="h-3.5 w-3.5" /> Message your teacher
              </Link>
              <Link
                href="/app/homework"
                className="flex items-center gap-2 rounded-xl border border-[#f1f1f1] px-3 py-2 text-xs font-semibold text-[#555] hover:border-[#f15a29]/30 hover:text-[#f15a29]"
              >
                <ClipboardList className="h-3.5 w-3.5" /> Open homework
              </Link>
            </div>
          </div>

          <div className="rounded-2xl bg-[#fff5f2] p-4 text-[11px] leading-relaxed text-[#8a4a33]">
            <strong className="font-bold">Class tip:</strong> keep a rough notebook
            open and write the question before the answer. Students who do this
            score 12% higher on word problems.
          </div>
        </div>
      </div>
    </div>
  );
}
