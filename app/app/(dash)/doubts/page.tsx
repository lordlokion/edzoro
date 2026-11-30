import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  ImageIcon,
  MessageSquare,
  Send,
  Sparkles,
} from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import { createDoubt } from "@/app/app/actions-doubts";
import { relTime } from "@/lib/app/format";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Doubt centre" };

const CHAPTERS = [
  "Linear Equations",
  "Ratio & Proportion",
  "Integers",
  "Fractions & Decimals",
  "Algebraic Expressions",
  "Exponents & Powers",
  "Geometry",
  "Mensuration",
  "Data Handling",
];

const TABS = [
  { label: "All", value: undefined },
  { label: "Open", value: "open" },
  { label: "Answered", value: "answered" },
  { label: "Resolved", value: "resolved" },
];

const statusStyles: Record<string, string> = {
  open: "bg-[#fff5f2] text-[#f15a29]",
  answered: "bg-[#eef0ff] text-[#5b6cff]",
  resolved: "bg-[#f0fdf4] text-[#16a34a]",
};

export default async function DoubtsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; error?: string }>;
}) {
  const user = await requireUser();
  const { status, error } = await searchParams;
  const db = await getDb();

  const mine = db.doubts
    .filter((d) => (user.role === "teacher" ? true : d.studentId === user.id))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const doubts = status ? mine.filter((d) => d.status === status) : mine;
  const counts = {
    open: mine.filter((d) => d.status === "open").length,
    answered: mine.filter((d) => d.status === "answered").length,
    resolved: mine.filter((d) => d.status === "resolved").length,
  };

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold text-[#2d2d2d]">
          {user.role === "teacher" ? "Doubt queue" : "Doubt solving centre"}
        </h1>
        <p className="mt-1 text-sm text-[#777]">
          {user.role === "teacher"
            ? "Every doubt from your students, with an AI first-pass explanation already attached."
            : "Stuck on a question? Ask here with a photo of your working. You get an instant explanation, then your mentor replies."}
        </p>
      </header>

      {error && (
        <div className="rounded-xl border border-[#fca5a5] bg-[#fef2f2] px-4 py-3 text-sm text-[#dc2626]">
          {decodeURIComponent(error)}
        </div>
      )}

      {user.role === "student" && (
        <details className="group rounded-2xl border border-[#ececec] bg-white">
          <summary className="flex cursor-pointer list-none items-center gap-3 p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff5f2] text-[#f15a29]">
              <HelpCircle className="h-5 w-5" />
            </span>
            <div className="flex-1">
              <div className="text-sm font-bold text-[#2d2d2d]">Ask a new doubt</div>
              <div className="text-[11px] text-[#999]">
                Add a photo of your working · get an AI explanation instantly
              </div>
            </div>
            <span className="text-[11px] font-bold text-[#f15a29] group-open:hidden">Open</span>
            <span className="hidden text-[11px] font-bold text-[#999] group-open:inline">Close</span>
          </summary>

          <form action={createDoubt} className="space-y-3 border-t border-[#f1f1f1] p-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="chapter" className="text-[11px] font-bold uppercase tracking-wide text-[#999]">
                  Chapter
                </label>
                <select
                  id="chapter"
                  name="chapter"
                  required
                  className="mt-1.5 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm outline-none focus:border-[#f15a29] focus:bg-white"
                >
                  {CHAPTERS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="topic" className="text-[11px] font-bold uppercase tracking-wide text-[#999]">
                  Topic
                </label>
                <input
                  id="topic"
                  name="topic"
                  placeholder="e.g. Word problems"
                  className="mt-1.5 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm outline-none focus:border-[#f15a29] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label htmlFor="text" className="text-[11px] font-bold uppercase tracking-wide text-[#999]">
                Your question
              </label>
              <textarea
                id="text"
                name="text"
                required
                rows={4}
                placeholder="Explain where you got stuck and what you have tried so far…"
                className="mt-1.5 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm leading-relaxed outline-none focus:border-[#f15a29] focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="image" className="text-[11px] font-bold uppercase tracking-wide text-[#999]">
                Photo of your working (optional)
              </label>
              <input
                id="image"
                name="image"
                type="file"
                accept="image/*"
                className="mt-1.5 block w-full rounded-xl border border-dashed border-[#e5e5e5] bg-[#faf9f9] px-3 py-2.5 text-xs text-[#666] file:mr-3 file:rounded-lg file:border-0 file:bg-[#f15a29] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white"
              />
              <p className="mt-1 text-[10px] text-[#999]">JPG, PNG or WebP up to 6 MB.</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f7f8ff] px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] text-[#5b6cff]">
                <Sparkles className="h-3.5 w-3.5" /> Edzoro AI adds a step-by-step explanation
                before your mentor replies.
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#f15a29] px-4 py-2 text-xs font-bold text-white hover:bg-[#d94e22]"
              >
                <Send className="h-3.5 w-3.5" /> Submit doubt
              </button>
            </div>
          </form>
        </details>
      )}

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Open", value: counts.open, tone: "text-[#f15a29]" },
          { label: "Answered", value: counts.answered, tone: "text-[#5b6cff]" },
          { label: "Resolved", value: counts.resolved, tone: "text-[#16a34a]" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-[#ececec] bg-white p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#999]">
              {s.label}
            </div>
            <div className={cn("mt-1 text-2xl font-extrabold", s.tone)}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const active = t.value === status || (!t.value && !status);
          return (
            <Link
              key={t.label}
              href={t.value ? `/app/doubts?status=${t.value}` : "/app/doubts"}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                active
                  ? "bg-[#2d2d2d] text-white"
                  : "border border-[#ececec] bg-white text-[#666] hover:border-[#f15a29]/40 hover:text-[#f15a29]",
              )}
            >
              {t.label}
            </Link>
          );
        })}
      </div>

      <div className="space-y-3">
        {doubts.map((doubt) => {
          const student = db.users.find((u) => u.id === doubt.studentId);
          return (
            <Link
              key={doubt.id}
              href={`/app/doubts/${doubt.id}`}
              className="group block rounded-2xl border border-[#ececec] bg-white p-4 transition-colors hover:border-[#f15a29]/30"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn("rounded-full px-2.5 py-1 text-[10px] font-bold uppercase", statusStyles[doubt.status])}>
                  {doubt.status}
                </span>
                <span className="text-[11px] font-semibold text-[#f15a29]">{doubt.chapter}</span>
                <span className="text-[11px] text-[#bbb]">·</span>
                <span className="text-[11px] text-[#777]">{doubt.topic}</span>
                {user.role === "teacher" && student && (
                  <span className="ml-auto text-[11px] font-semibold text-[#5b6cff]">
                    {student.name}
                  </span>
                )}
              </div>
              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#2d2d2d]">
                {doubt.text}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-[10px] text-[#999]">
                <span>{relTime(doubt.createdAt)}</span>
                <span className="flex items-center gap-1">
                  <MessageSquare className="h-3 w-3" /> {doubt.replies.length} repl
                  {doubt.replies.length === 1 ? "y" : "ies"}
                </span>
                {doubt.imageUrl && (
                  <span className="flex items-center gap-1">
                    <ImageIcon className="h-3 w-3" /> photo
                  </span>
                )}
                {doubt.aiExplanation && (
                  <span className="flex items-center gap-1 text-[#5b6cff]">
                    <Sparkles className="h-3 w-3" /> AI explanation
                  </span>
                )}
                {doubt.status === "resolved" && (
                  <span className="flex items-center gap-1 text-[#16a34a]">
                    <CheckCircle2 className="h-3 w-3" /> resolved
                  </span>
                )}
                <ArrowRight className="ml-auto h-4 w-4 text-[#ccc] transition-transform group-hover:translate-x-0.5 group-hover:text-[#f15a29]" />
              </div>
            </Link>
          );
        })}

        {doubts.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[#e5e5e5] p-10 text-center text-sm text-[#999]">
            {user.role === "teacher"
              ? "No doubts in this tab. Your queue is clear."
              : "No doubts here yet. Open “Ask a new doubt” above when something is unclear."}
          </div>
        )}
      </div>
    </div>
  );
}
