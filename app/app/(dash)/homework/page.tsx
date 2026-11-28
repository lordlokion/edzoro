import Link from "next/link";
import { ArrowRight, CalendarClock, CheckCircle2, ClipboardList, Clock } from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import { daysUntil, fmtDateTime } from "@/lib/app/format";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Homework" };

const tabs = [
  { label: "All", value: undefined },
  { label: "Pending", value: "pending" },
  { label: "Submitted", value: "submitted" },
  { label: "Graded", value: "graded" },
];

export default async function HomeworkPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const user = await requireUser("student");
  const { tab } = await searchParams;
  const db = await getDb();

  const all = db.homework
    .filter((h) => h.studentId === user.id)
    .sort((a, b) => new Date(b.assignedAt).getTime() - new Date(a.assignedAt).getTime());

  const items = tab ? all.filter((h) => h.status === tab) : all;
  const counts = {
    pending: all.filter((h) => h.status === "pending" || h.status === "late").length,
    submitted: all.filter((h) => h.status === "submitted").length,
    graded: all.filter((h) => h.status === "graded").length,
  };
  const avg =
    counts.graded > 0
      ? Math.round(
          all
            .filter((h) => h.status === "graded")
            .reduce((sum, h) => sum + ((h.score ?? 0) / h.maxScore) * 100, 0) / counts.graded,
        )
      : 0;

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold text-[#2d2d2d]">Homework &amp; assignments</h1>
        <p className="mt-1 text-sm text-[#777]">
          Submit your work, read teacher corrections, and never miss a deadline.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Pending", value: counts.pending, tone: "text-[#f15a29]" },
          { label: "Submitted", value: counts.submitted, tone: "text-[#5b6cff]" },
          { label: "Graded", value: counts.graded, tone: "text-[#16a34a]" },
          { label: "Average score", value: `${avg}%`, tone: "text-[#2d2d2d]" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-[#ececec] bg-white p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#999]">{s.label}</div>
            <div className={cn("mt-1 text-2xl font-extrabold", s.tone)}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const active = t.value === tab || (!t.value && !tab);
          return (
            <Link
              key={t.label}
              href={t.value ? `/app/homework?tab=${t.value}` : "/app/homework"}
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
        {items.map((hw) => {
          const due = daysUntil(hw.dueAt);
          const overdue = hw.status === "pending" && due < 0;
          return (
            <Link
              key={hw.id}
              href={`/app/homework/${hw.id}`}
              className="group flex flex-wrap items-center gap-4 rounded-2xl border border-[#ececec] bg-white p-4 transition-colors hover:border-[#f15a29]/30"
            >
              <span
                className={cn(
                  "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
                  hw.status === "graded" && "bg-[#f0fdf4] text-[#16a34a]",
                  hw.status === "submitted" && "bg-[#eef0ff] text-[#5b6cff]",
                  (hw.status === "pending" || hw.status === "late") && "bg-[#fff5f2] text-[#f15a29]",
                )}
              >
                {hw.status === "graded" ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : hw.status === "submitted" ? (
                  <Clock className="h-5 w-5" />
                ) : (
                  <ClipboardList className="h-5 w-5" />
                )}
              </span>

              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-[#2d2d2d]">{hw.title}</div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[#999]">
                  <span>{hw.chapter}</span>
                  <span className="flex items-center gap-1">
                    <CalendarClock className="h-3 w-3" /> Due {fmtDateTime(hw.dueAt)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {hw.status === "graded" ? (
                  <span className="rounded-full bg-[#f0fdf4] px-2.5 py-1 text-[11px] font-bold text-[#16a34a]">
                    {hw.score}/{hw.maxScore}
                  </span>
                ) : (
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[10px] font-bold uppercase",
                      overdue && "bg-[#fef2f2] text-[#dc2626]",
                      !overdue && hw.status === "pending" && "bg-[#fff5f2] text-[#f15a29]",
                      hw.status === "submitted" && "bg-[#eef0ff] text-[#5b6cff]",
                      hw.status === "late" && "bg-[#fef2f2] text-[#dc2626]",
                    )}
                  >
                    {overdue ? "overdue" : hw.status}
                  </span>
                )}
                <ArrowRight className="h-4 w-4 text-[#ccc] transition-transform group-hover:translate-x-0.5 group-hover:text-[#f15a29]" />
              </div>
            </Link>
          );
        })}

        {items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[#e5e5e5] p-10 text-center text-sm text-[#999]">
            Nothing in this tab. 🎉
          </div>
        )}
      </div>
    </div>
  );
}
