import type { TestScore } from "@/lib/app/types";
import { fmtDate } from "@/lib/app/format";

export default function ScoreChart({ tests }: { tests: TestScore[] }) {
  if (!tests.length) {
    return <div className="text-sm text-[#999]">No tests yet.</div>;
  }

  const width = 560;
  const height = 180;
  const padX = 28;
  const padY = 24;
  const points = tests.map((t, i) => {
    const x = padX + (i * (width - padX * 2)) / Math.max(1, tests.length - 1);
    const pct = (t.score / t.max) * 100;
    const y = height - padY - (pct / 100) * (height - padY * 2);
    return { x, y, pct, t };
  });

  const line = points.map((p) => `${p.x},${p.y}`).join(" ");
  const area = `${padX},${height - padY} ${line} ${points[points.length - 1].x},${height - padY}`;

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="Test score trend">
        {[0, 25, 50, 75, 100].map((g) => {
          const y = height - padY - (g / 100) * (height - padY * 2);
          return (
            <g key={g}>
              <line x1={padX} x2={width - padX} y1={y} y2={y} stroke="#f1f1f1" strokeWidth="1" />
              <text x={4} y={y + 3} fontSize="9" fill="#bbb">
                {g}%
              </text>
            </g>
          );
        })}
        <polygon points={area} fill="#f15a29" opacity="0.07" />
        <polyline points={line} fill="none" stroke="#f15a29" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p) => (
          <g key={p.t.id}>
            <circle cx={p.x} cy={p.y} r="4" fill="#fff" stroke="#f15a29" strokeWidth="2.5" />
            <text x={p.x} y={p.y - 10} fontSize="9" fill="#2d2d2d" textAnchor="middle" fontWeight="700">
              {Math.round(p.pct)}%
            </text>
          </g>
        ))}
      </svg>
      <div className="mt-2 grid grid-cols-2 gap-2 text-[11px] text-[#999] sm:grid-cols-4">
        {tests.map((t) => (
          <div key={t.id}>
            <div className="font-semibold text-[#555]">
              {t.score}/{t.max}
            </div>
            <div className="truncate">{t.name.replace(/^Unit Test \d+ — /, "")}</div>
            <div>{fmtDate(t.date, { day: "numeric", month: "short" })}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
