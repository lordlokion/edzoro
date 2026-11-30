import Link from "next/link";
import {
  ArrowRight,
  Brain,
  CalendarDays,
  CheckCircle2,
  Flame,
  Lightbulb,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import { buildIntelligence } from "@/lib/app/intelligence";
import { Ring } from "@/components/app/ui";
import AskEdzoro from "@/components/app/AskEdzoro";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edzoro Intelligence" };

export default async function IntelligencePage() {
  const user = await requireUser("student");
  const db = await getDb();
  const intel = buildIntelligence(db, user.id);

  return (
    <div className="space-y-5">
      <header className="relative overflow-hidden rounded-2xl bg-[#2d2d2d] p-6 text-white">
        <div className="pointer-events-none absolute inset-0 bg-dotgrid opacity-10" />
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#5b6cff]/30 blur-2xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold text-white/80">
              <Sparkles className="h-3.5 w-3.5 text-[#ff8a5c]" /> Edzoro Intelligence
            </div>
            <h1 className="mt-3 text-2xl font-bold md:text-3xl">
              Your personal math coach,{" "}
              <span className="text-[#ff8a5c]">powered by your data.</span>
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-white/60">
              It reads every class, worksheet and test, finds the gaps, and tells you
              exactly what to do next — in the order that moves your score fastest.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/app/homework"
                className="inline-flex items-center gap-2 rounded-xl bg-[#f15a29] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#d94e22]"
              >
                Start today&apos;s plan <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/app/progress"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 text-xs font-semibold text-white/80 hover:bg-white/10"
              >
                See full progress
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-5 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
            <Ring value={intel.readiness} size={112} stroke={9} tone="#ff8a5c" label="readiness" light />
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-wide text-white/50">
                Predicted board score
              </div>
              <div className="text-3xl font-extrabold text-white">{intel.predicted}%</div>
              <div className="mt-1 flex items-center gap-1 text-[11px] text-[#7ee2a8]">
                <TrendingUp className="h-3 w-3" /> {intel.trend >= 0 ? "+" : ""}
                {intel.trend} pts trend
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Mastery", value: `${Math.round(intel.avgMastery)}%`, icon: Target, tone: "text-[#f15a29]" },
          { label: "Attendance", value: `${Math.round(intel.attendance)}%`, icon: CalendarDays, tone: "text-[#5b6cff]" },
          { label: "Homework done", value: `${Math.round(intel.homeworkRate)}%`, icon: CheckCircle2, tone: "text-[#16a34a]" },
          { label: "Study streak", value: `${intel.streak} days`, icon: Flame, tone: "text-[#f59e0b]" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-[#ececec] bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-[#999]">{s.label}</span>
              <s.icon className={cn("h-4 w-4", s.tone)} />
            </div>
            <div className="mt-1 text-2xl font-extrabold text-[#2d2d2d]">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#ececec] bg-white p-5">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#fff5f2]">
              <Brain className="h-4 w-4 text-[#f15a29]" />
            </span>
            <h2 className="text-sm font-bold text-[#2d2d2d]">What the data is saying</h2>
          </div>
          <div className="mt-3 space-y-2">
            {intel.insights.map((insight) => (
              <div
                key={insight.title}
                className={cn(
                  "rounded-xl border p-3",
                  insight.tone === "good" && "border-[#22c55e]/20 bg-[#f0fdf4]",
                  insight.tone === "warn" && "border-[#f59e0b]/25 bg-[#fffbeb]",
                  insight.tone === "focus" && "border-[#f15a29]/20 bg-[#fff5f2]",
                )}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#2d2d2d]">
                  <Lightbulb className="h-3.5 w-3.5 shrink-0" /> {insight.title}
                </div>
                <p className="mt-0.5 text-[11px] leading-relaxed text-[#666]">{insight.body}</p>
              </div>
            ))}
          </div>
        </div>

        <AskEdzoro />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#ececec] bg-white p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#fff5f2]">
                <Zap className="h-4 w-4 text-[#f15a29]" />
              </span>
              <h2 className="text-sm font-bold text-[#2d2d2d]">Your next best moves</h2>
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-wide text-[#999]">
              highest impact
            </span>
          </div>
          <div className="mt-3 space-y-3">
            {intel.focus.map((f, i) => (
              <div key={f.chapter} className="rounded-xl border border-[#f1f1f1] p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#f15a29] text-[10px] font-bold text-white">
                      {i + 1}
                    </span>
                    <span className="text-xs font-bold text-[#2d2d2d]">{f.chapter}</span>
                  </div>
                  <span className="text-[11px] font-bold text-[#f15a29]">{Math.round(f.mastery)}%</span>
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[#777]">{f.why}</p>
                <p className="mt-1.5 rounded-lg bg-[#faf9f9] px-2.5 py-1.5 text-[10px] text-[#666]">
                  <strong className="font-bold text-[#2d2d2d]">Do this:</strong> {f.action}
                </p>
              </div>
            ))}
          </div>
          <Link
            href="/app/recordings"
            className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-[#f15a29] hover:underline"
          >
            Watch the related recordings <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="rounded-2xl border border-[#ececec] bg-white p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f5f7ff]">
                <CalendarDays className="h-4 w-4 text-[#5b6cff]" />
              </span>
              <h2 className="text-sm font-bold text-[#2d2d2d]">Your week, planned</h2>
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-wide text-[#999]">
              auto-generated
            </span>
          </div>
          <div className="mt-3 space-y-2">
            {intel.weeklyPlan.map((d) => (
              <div key={d.day} className="flex items-start gap-3">
                <span className="w-8 shrink-0 rounded-md bg-[#faf9f9] py-1 text-center text-[10px] font-bold text-[#777]">
                  {d.day}
                </span>
                <div className="min-w-0 flex-1 border-b border-[#f5f5f5] pb-2">
                  <div className="text-[11px] font-semibold text-[#2d2d2d]">{d.task}</div>
                  <div className="text-[10px] text-[#999]">
                    {d.chapter} · {d.minutes ? `${d.minutes} min` : "rest"}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 rounded-lg bg-[#f5f7ff] px-3 py-2 text-[10px] leading-relaxed text-[#5b6cff]">
            This plan re-balances automatically after every graded homework and test.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-[#22c55e]/20 bg-[#f0fdf4] p-5">
        <div className="flex items-center gap-2 text-xs font-bold text-[#15803d]">
          <CheckCircle2 className="h-4 w-4" /> Keep leaning on your strengths
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {intel.strengths.map((s) => (
            <div key={s.chapter} className="flex items-center justify-between rounded-xl bg-white/70 px-3 py-2">
              <span className="text-xs font-semibold text-[#166534]">{s.chapter}</span>
              <span className="text-xs font-bold text-[#15803d]">{Math.round(s.mastery)}% mastery</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-[#15803d]">
          Students who revise a strong chapter for 10 minutes before a hard one solve
          word problems 18% faster. Try it before your next Linear Equations class.
        </p>
      </div>
    </div>
  );
}
