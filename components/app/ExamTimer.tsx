"use client";

import * as React from "react";
import { AlarmClock } from "lucide-react";
import { cn } from "@/lib/utils";

function format(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function ExamTimer({
  endsAt,
  totalMins,
  formId,
}: {
  endsAt: string;
  totalMins: number;
  formId: string;
}) {
  const [now, setNow] = React.useState<number | null>(null);
  const submitted = React.useRef(false);

  React.useEffect(() => {
    setNow(Date.now());
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tick);
  }, []);

  const remaining = now === null ? totalMins * 60000 : new Date(endsAt).getTime() - now;
  const urgent = remaining <= 5 * 60000;
  const pct = Math.max(0, Math.min(100, (remaining / (totalMins * 60000)) * 100));

  React.useEffect(() => {
    if (now === null || submitted.current) return;
    if (remaining <= 0) {
      submitted.current = true;
      const form = document.getElementById(formId) as HTMLFormElement | null;
      form?.requestSubmit();
    }
  }, [remaining, now, formId]);

  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-xl border px-3 py-1.5",
        urgent ? "border-[#fca5a5] bg-[#fef2f2]" : "border-[#ececec] bg-white",
      )}
      aria-live="polite"
    >
      <AlarmClock className={cn("h-4 w-4", urgent ? "text-[#dc2626]" : "text-[#f15a29]")} />
      <div className="min-w-[64px]">
        <div
          className={cn(
            "font-mono text-sm font-bold tabular-nums",
            urgent ? "text-[#dc2626]" : "text-[#2d2d2d]",
          )}
        >
          {now === null ? `${totalMins}:00` : format(remaining)}
        </div>
        <div className="mt-0.5 h-1 w-full overflow-hidden rounded-full bg-[#f1f1f1]">
          <div
            className={cn("h-full rounded-full", urgent ? "bg-[#dc2626]" : "bg-[#f15a29]")}
            style={{ width: `${now === null ? 100 : pct}%` }}
          />
        </div>
      </div>
      <span className="hidden text-[10px] font-semibold uppercase tracking-wide text-[#999] sm:block">
        {urgent ? "Hurry" : "left"}
      </span>
    </div>
  );
}
