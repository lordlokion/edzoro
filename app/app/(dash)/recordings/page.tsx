import Link from "next/link";
import { Bookmark, BookmarkCheck, Download, FileText, Play, Search } from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import { toggleBookmark } from "@/app/app/actions";
import { fmtDate } from "@/lib/app/format";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Recordings" };

export default async function RecordingsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; q?: string }>;
}) {
  const user = await requireUser("student");
  const { filter, q } = await searchParams;
  const db = await getDb();

  let recordings = db.recordings.filter((r) => r.studentId === user.id);
  if (filter === "bookmarked") recordings = recordings.filter((r) => r.bookmarked);
  if (q) {
    const term = q.toLowerCase();
    recordings = recordings.filter(
      (r) =>
        r.title.toLowerCase().includes(term) ||
        r.chapter.toLowerCase().includes(term) ||
        r.notes.some((n) => n.toLowerCase().includes(term)),
    );
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2d2d2d]">Class recordings</h1>
          <p className="mt-1 text-sm text-[#777]">
            Every session, with timestamped notes and the material your teacher used.
          </p>
        </div>
        <form className="flex items-center gap-2 rounded-xl border border-[#ececec] bg-white px-3 py-2">
          <Search className="h-4 w-4 text-[#aaa]" />
          <input
            name="q"
            defaultValue={q ?? ""}
            placeholder="Search chapter or note…"
            className="w-44 bg-transparent text-xs outline-none placeholder:text-[#bbb]"
          />
          {filter === "bookmarked" && <input type="hidden" name="filter" value="bookmarked" />}
        </form>
      </header>

      <div className="flex gap-2">
        {[
          { label: "All recordings", value: undefined },
          { label: "Bookmarked", value: "bookmarked" },
        ].map((tab) => {
          const active = tab.value === filter || (!tab.value && filter !== "bookmarked");
          return (
            <Link
              key={tab.label}
              href={tab.value ? `/app/recordings?filter=${tab.value}` : "/app/recordings"}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                active
                  ? "bg-[#2d2d2d] text-white"
                  : "border border-[#ececec] bg-white text-[#666] hover:border-[#f15a29]/40 hover:text-[#f15a29]",
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {recordings.map((rec) => (
          <article key={rec.id} className="overflow-hidden rounded-2xl border border-[#ececec] bg-white">
            <div className="relative flex h-40 items-center justify-center bg-gradient-to-br from-[#eef0ff] to-[#f5f7ff]">
              <div className="absolute inset-0 bg-dotgrid opacity-40" />
              <button
                className="relative flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#f15a29] shadow-lg transition-transform hover:scale-105"
                aria-label={`Play ${rec.title}`}
              >
                <Play className="ml-0.5 h-6 w-6 fill-current" />
              </button>
              <span className="absolute bottom-3 right-3 rounded-md bg-[#2d2d2d]/80 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                {rec.durationMins}:00
              </span>
              <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-[#5b6cff]">
                {rec.chapter}
              </span>
            </div>

            <div className="p-4">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-sm font-bold leading-snug text-[#2d2d2d]">{rec.title}</h2>
                <form action={toggleBookmark}>
                  <input type="hidden" name="recordingId" value={rec.id} />
                  <button
                    type="submit"
                    aria-label={rec.bookmarked ? "Remove bookmark" : "Bookmark recording"}
                    className={cn(
                      "rounded-lg p-1.5 transition-colors",
                      rec.bookmarked
                        ? "text-[#f15a29] hover:bg-[#fff5f2]"
                        : "text-[#bbb] hover:bg-[#f5f5f5] hover:text-[#f15a29]",
                    )}
                  >
                    {rec.bookmarked ? (
                      <BookmarkCheck className="h-4 w-4" />
                    ) : (
                      <Bookmark className="h-4 w-4" />
                    )}
                  </button>
                </form>
              </div>
              <div className="mt-1 text-[11px] text-[#999]">{fmtDate(rec.recordedAt)}</div>

              <details className="group mt-3">
                <summary className="cursor-pointer list-none text-[11px] font-bold text-[#5b6cff]">
                  Class notes ({rec.notes.length}) <span className="group-open:hidden">→</span>
                </summary>
                <ul className="mt-2 space-y-1.5">
                  {rec.notes.map((note) => (
                    <li key={note} className="flex gap-2 text-[11px] leading-relaxed text-[#666]">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#f15a29]" />
                      {note}
                    </li>
                  ))}
                </ul>
              </details>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {rec.materials.map((m) => (
                  <span
                    key={m.name}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#faf9f9] px-2 py-1 text-[10px] font-medium text-[#666]"
                  >
                    {m.kind === "pdf" ? (
                      <Download className="h-3 w-3 text-[#f15a29]" />
                    ) : (
                      <FileText className="h-3 w-3 text-[#5b6cff]" />
                    )}
                    {m.name}
                  </span>
                ))}
              </div>
            </div>
          </article>
        ))}

        {recordings.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[#e5e5e5] p-10 text-center text-sm text-[#999] md:col-span-2">
            Nothing here yet. Recordings appear right after each class.
          </div>
        )}
      </div>
    </div>
  );
}
