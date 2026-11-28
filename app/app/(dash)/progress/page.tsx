import { Award, CalendarCheck, Sparkles, Target, TrendingUp } from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import { buildIntelligence } from "@/lib/app/intelligence";
import { MasteryBar, Ring, StatCard } from "@/components/app/ui";
import ScoreChart from "@/components/app/ScoreChart";
import { fmtDate } from "@/lib/app/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "My Progress" };

export default async function ProgressPage() {
  const user = await requireUser("student");
  const db = await getDb();
  const intel = buildIntelligence(db, user.id);
  const reports = db.reports[user.id] ?? [];
  const attendance = db.attendance[user.id] ?? { present: 0, total: 0 };

  const chapters = [...intel.chapters].sort((a, b) => b.mastery - a.mastery);

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold text-[#2d2d2d]">My progress</h1>
        <p className="mt-1 text-sm text-[#777]">
          Chapter-by-chapter mastery, test history and the monthly report your teacher writes.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Overall readiness"
          value={`${intel.readiness}%`}
          hint="weighted across all signals"
          icon={<Target className="h-4 w-4 text-[#bbb]" />}
        />
        <StatCard
          label="Average mastery"
          value={`${Math.round(intel.avgMastery)}%`}
          hint={`${chapters.length} chapters tracked`}
          icon={<TrendingUp className="h-4 w-4 text-[#bbb]" />}
        />
        <StatCard
          label="Attendance"
          value={`${Math.round(intel.attendance)}%`}
          hint={`${attendance.present} of ${attendance.total} classes`}
          icon={<CalendarCheck className="h-4 w-4 text-[#bbb]" />}
        />
        <StatCard
          label="Test trend"
          value={`${intel.trend >= 0 ? "+" : ""}${intel.trend} pts`}
          hint="first vs latest test"
          tone={intel.trend >= 0 ? "text-[#16a34a]" : "text-[#dc2626]"}
          icon={<Award className="h-4 w-4 text-[#bbb]" />}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-[#ececec] bg-white p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#2d2d2d]">Test score trend</h2>
            <span className="text-[11px] text-[#999]">last {intel.tests.length} tests</span>
          </div>
          <div className="mt-3">
            <ScoreChart tests={intel.tests} />
          </div>
        </div>

        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#ececec] bg-white p-5">
          <Ring value={intel.readiness} size={148} stroke={12} label="readiness" />
          <div className="mt-3 text-center">
            <div className="text-sm font-bold text-[#2d2d2d]">
              Predicted board score: {intel.predicted}%
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-[#999]">
              Based on mastery, attendance, homework and test trend. Updates after
              every class.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-[#ececec] bg-white p-5 lg:col-span-2">
          <h2 className="text-sm font-bold text-[#2d2d2d]">Chapter mastery</h2>
          <div className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {chapters.map((c) => (
              <MasteryBar key={c.chapter} chapter={c.chapter} mastery={c.mastery} accuracy={c.accuracy} />
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-3 border-t border-[#f1f1f1] pt-3 text-[10px] text-[#999]">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#22c55e]" /> Strong (80%+)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#f59e0b]" /> On track (65–79%)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#f15a29]" /> Needs work (&lt;65%)
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-[#22c55e]/20 bg-[#f0fdf4] p-5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#15803d]">
              <Award className="h-3.5 w-3.5" /> Strengths
            </div>
            <div className="mt-2 space-y-2">
              {intel.strengths.map((s) => (
                <div key={s.chapter} className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#166534]">{s.chapter}</span>
                  <span className="font-bold text-[#15803d]">{Math.round(s.mastery)}%</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#f15a29]/20 bg-[#fff5f2] p-5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#c2410c]">
              <Sparkles className="h-3.5 w-3.5" /> Focus next
            </div>
            <div className="mt-2 space-y-2">
              {intel.focus.map((f) => (
                <div key={f.chapter} className="text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-[#8a4a33]">{f.chapter}</span>
                    <span className="font-bold text-[#c2410c]">{Math.round(f.mastery)}%</span>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[10px] leading-relaxed text-[#a05a41]">
              Edzoro Intelligence builds your weekly plan from these chapters.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#ececec] bg-white p-5">
        <h2 className="text-sm font-bold text-[#2d2d2d]">Monthly reports</h2>
        <div className="mt-4 space-y-4">
          {reports.map((r) => (
            <div key={r.month} className="relative border-l-2 border-[#f1f1f1] pl-4">
              <span className="absolute -left-[5px] top-1 h-2 w-2 rounded-full bg-[#f15a29]" />
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <h3 className="text-xs font-bold text-[#2d2d2d]">{r.month}</h3>
                <span className="rounded-full bg-[#faf9f9] px-2 py-0.5 text-[10px] font-semibold text-[#777]">
                  Attendance {r.attendance}%
                </span>
                <span className="rounded-full bg-[#faf9f9] px-2 py-0.5 text-[10px] font-semibold text-[#777]">
                  Average {r.averageScore}%
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#666]">{r.summary}</p>
              <p className="mt-1.5 rounded-lg bg-[#faf9f9] px-3 py-2 text-[11px] italic leading-relaxed text-[#777]">
                “{r.teacherNote}”
              </p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[10px] text-[#bbb]">
          Report generated on {fmtDate(new Date().toISOString())} · reviewed by your mentor
        </p>
      </div>
    </div>
  );
}
