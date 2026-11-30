const TZ = "Asia/Kolkata";

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export function fmtDate(iso: string, opts: Intl.DateTimeFormatOptions = {}) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: TZ,
    day: "numeric",
    month: "short",
    year: "numeric",
    ...opts,
  }).format(new Date(iso));
}

export function fmtDay(iso: string) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: TZ,
    weekday: "long",
    day: "numeric",
    month: "short",
  }).format(new Date(iso));
}

export function fmtTime(iso: string) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: TZ,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(iso));
}

export function fmtDateTime(iso: string) {
  return `${fmtDay(iso)} · ${fmtTime(iso)}`;
}

export function daysUntil(iso: string) {
  const diff = new Date(iso).getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function relTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return "yesterday";
  if (days < 30) return `${days}d ago`;
  return fmtDate(iso);
}

export function greeting() {
  const hour = Number(
    new Intl.DateTimeFormat("en-IN", {
      timeZone: TZ,
      hour: "numeric",
      hour12: false,
    }).format(new Date()),
  );
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function todayLabel() {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: TZ,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());
}

export function pct(n: number) {
  return `${Math.round(n)}%`;
}

export function toneForMastery(mastery: number) {
  if (mastery >= 80) return { bar: "bg-[#22c55e]", text: "text-[#16a34a]", label: "Strong" };
  if (mastery >= 65) return { bar: "bg-[#f59e0b]", text: "text-[#d97706]", label: "On track" };
  return { bar: "bg-[#f15a29]", text: "text-[#f15a29]", label: "Needs work" };
}

/**
 * Parses a `datetime-local` value from the portal as India Standard Time.
 * Browsers send no timezone, and the server runs in UTC, so appending the IST
 * offset keeps a 5:00 PM class at 5:00 PM for the student.
 */
export function parseIstDateTime(raw: string): Date {
  if (!raw) return new Date(NaN);
  if (/[zZ]$|[+-]\d{2}:\d{2}$/.test(raw)) return new Date(raw);
  const withSeconds = raw.length === 16 ? `${raw}:00` : raw;
  return new Date(`${withSeconds}+05:30`);
}
