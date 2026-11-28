import { cn } from "@/lib/utils";

export function Ring({
  value,
  size = 120,
  stroke = 10,
  label,
  sublabel,
  tone = "#f15a29",
  light = false,
}: {
  value: number;
  size?: number;
  stroke?: number;
  label?: string;
  sublabel?: string;
  tone?: string;
  light?: boolean;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, value)) / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#f1f1f1" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={tone}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn("text-2xl font-extrabold", light ? "text-white" : "text-[#2d2d2d]")}>
          {Math.round(value)}%
        </span>
        {label && (
          <span
            className={cn(
              "text-[10px] font-semibold uppercase tracking-wide",
              light ? "text-white/60" : "text-[#999]",
            )}
          >
            {label}
          </span>
        )}
        {sublabel && <span className="text-[10px] text-[#999]">{sublabel}</span>}
      </div>
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  tone = "text-[#2d2d2d]",
  icon,
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#ececec] bg-white p-4">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-[#999]">{label}</span>
        {icon}
      </div>
      <div className={cn("mt-2 text-2xl font-extrabold", tone)}>{value}</div>
      {hint && <div className="mt-0.5 text-[11px] text-[#999]">{hint}</div>}
    </div>
  );
}

export function MasteryBar({
  chapter,
  mastery,
  accuracy,
  compact = false,
}: {
  chapter: string;
  mastery: number;
  accuracy?: number;
  compact?: boolean;
}) {
  const tone = mastery >= 80 ? "bg-[#22c55e]" : mastery >= 65 ? "bg-[#f59e0b]" : "bg-[#f15a29]";
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className={cn("font-medium text-[#2d2d2d]", compact ? "text-xs" : "text-sm")}>{chapter}</span>
        <span className={cn("font-bold text-[#2d2d2d]", compact ? "text-xs" : "text-sm")}>
          {Math.round(mastery)}%
        </span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#f1f1f1]">
        <div className={cn("h-full rounded-full", tone)} style={{ width: `${mastery}%` }} />
      </div>
      {!compact && accuracy !== undefined && (
        <div className="mt-1 text-[10px] text-[#aaa]">Accuracy {Math.round(accuracy)}%</div>
      )}
    </div>
  );
}
