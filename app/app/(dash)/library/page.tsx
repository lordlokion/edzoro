import Link from "next/link";
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Download,
  FileText,
  Search,
  Upload,
} from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import { assignedGradesForTeacher, resourceVisible } from "@/lib/app/resources";
import { toggleResourceBookmark, uploadResource } from "@/app/app/actions-library";
import { fmtDate } from "@/lib/app/format";
import type { ResourceKind } from "@/lib/app/types";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Resource library" };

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

const KIND_LABEL: Record<ResourceKind, string> = {
  formula: "Formula sheet",
  notes: "Revision notes",
  questions: "Important questions",
  worksheet: "Worksheet",
  pdf: "PDF",
};

const KIND_STYLE: Record<ResourceKind, string> = {
  formula: "bg-[#fff5f2] text-[#f15a29]",
  notes: "bg-[#eef0ff] text-[#5b6cff]",
  questions: "bg-[#f0fdf4] text-[#16a34a]",
  worksheet: "bg-[#fffbeb] text-[#b45309]",
  pdf: "bg-[#f5f3ff] text-[#7c3aed]",
};

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; chapter?: string; kind?: string; bookmarked?: string; error?: string }>;
}) {
  const user = await requireUser();
  const { q, chapter, kind, bookmarked, error } = await searchParams;
  const db = await getDb();

  const query = (q ?? "").trim().toLowerCase();
  const visibleResources = db.resources.filter((r) => resourceVisible(db, user, r));
  const resources = visibleResources
    .filter((r) => {
      if (query) {
        const haystack = `${r.title} ${r.description} ${r.chapter} ${r.content ?? ""}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      if (chapter && r.chapter !== chapter) return false;
      if (kind && r.kind !== kind) return false;
      if (bookmarked === "1" && !r.bookmarkedBy.includes(user.id)) return false;
      return true;
    })
    .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());

  const bookmarkCount = visibleResources.filter((r) => r.bookmarkedBy.includes(user.id)).length;
  const teacherGrades =
    user.role === "teacher" ? assignedGradesForTeacher(db, user.id) : [];
  const chapters = Array.from(
    new Set([...CHAPTERS, ...visibleResources.map((r) => r.chapter)]),
  ).sort((a, b) => a.localeCompare(b));

  const withQuery = (patch: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const next = { q, chapter, kind, bookmarked, ...patch };
    for (const [key, value] of Object.entries(next)) {
      if (value) params.set(key, value);
    }
    const qs = params.toString();
    return qs ? `/app/library?${qs}` : "/app/library";
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2d2d2d]">Learning resource library</h1>
          <p className="mt-1 text-sm text-[#777]">
            {user.role === "student"
              ? `Grade ${user.grade ?? "—"} notes, formula sheets, important questions and worksheets — searchable and bookmarkable.`
              : "Class-wise notes, formula sheets, important questions and worksheets — searchable and bookmarkable."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {user.role === "admin" && (
            <Link
              href="/app/admin/library"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#2d2d2d] bg-[#2d2d2d] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1f1f1f]"
            >
              <Upload className="h-3.5 w-3.5" /> Manage class library
            </Link>
          )}
          {user.role === "student" && (
            <Link
              href={withQuery({ bookmarked: bookmarked === "1" ? undefined : "1" })}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors",
                bookmarked === "1"
                  ? "border-[#f15a29] bg-[#fff5f2] text-[#f15a29]"
                  : "border-[#ececec] bg-white text-[#555] hover:border-[#f15a29]/40 hover:text-[#f15a29]",
              )}
            >
              <Bookmark className="h-3.5 w-3.5" /> Bookmarks ({bookmarkCount})
            </Link>
          )}
        </div>
      </header>

      {error && (
        <div className="rounded-xl border border-[#fca5a5] bg-[#fef2f2] px-4 py-3 text-sm text-[#dc2626]">
          {decodeURIComponent(error)}
        </div>
      )}

      {user.role === "teacher" && teacherGrades.length === 0 && (
        <div className="rounded-xl border border-[#fde68a] bg-[#fffbeb] px-4 py-3 text-sm text-[#92400e]">
          You need at least one assigned student before you can publish a class resource.
        </div>
      )}

      {user.role === "teacher" && teacherGrades.length > 0 && (
        <details className="group rounded-2xl border border-[#ececec] bg-white">
          <summary className="flex cursor-pointer list-none items-center gap-3 p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff5f2] text-[#f15a29]">
              <Upload className="h-5 w-5" />
            </span>
            <div className="flex-1">
              <div className="text-sm font-bold text-[#2d2d2d]">Upload a resource</div>
              <div className="text-[11px] text-[#999]">
                Add a PDF or image, or paste the text of a notes sheet
              </div>
            </div>
            <span className="text-[11px] font-bold text-[#f15a29] group-open:hidden">Open</span>
            <span className="hidden text-[11px] font-bold text-[#999] group-open:inline">Close</span>
          </summary>

          <form action={uploadResource} className="space-y-3 border-t border-[#f1f1f1] p-5">
            <div>
              <label htmlFor="title" className="text-[11px] font-bold uppercase tracking-wide text-[#999]">
                Title
              </label>
              <input
                id="title"
                name="title"
                required
                placeholder="e.g. Mensuration — Formula Sheet"
                className="mt-1.5 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm outline-none focus:border-[#f15a29] focus:bg-white"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="grade" className="text-[11px] font-bold uppercase tracking-wide text-[#999]">
                  Class
                </label>
                <select
                  id="grade"
                  name="grade"
                  required
                  className="mt-1.5 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm outline-none focus:border-[#f15a29] focus:bg-white"
                >
                  {teacherGrades.map((grade) => (
                    <option key={grade} value={grade}>
                      Grade {grade}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="kind" className="text-[11px] font-bold uppercase tracking-wide text-[#999]">
                  Type
                </label>
                <select
                  id="kind"
                  name="kind"
                  className="mt-1.5 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm outline-none focus:border-[#f15a29] focus:bg-white"
                >
                  {(Object.keys(KIND_LABEL) as ResourceKind[]).map((k) => (
                    <option key={k} value={k}>
                      {KIND_LABEL[k]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="chapter" className="text-[11px] font-bold uppercase tracking-wide text-[#999]">
                Chapter
              </label>
              <input
                id="chapter"
                name="chapter"
                required
                list="teacher-resource-chapters"
                placeholder="e.g. Mensuration"
                className="mt-1.5 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm outline-none focus:border-[#f15a29] focus:bg-white"
              />
              <datalist id="teacher-resource-chapters">
                {chapters.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div>
              <label htmlFor="description" className="text-[11px] font-bold uppercase tracking-wide text-[#999]">
                Short description
              </label>
              <input
                id="description"
                name="description"
                placeholder="What is inside and when to use it"
                className="mt-1.5 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm outline-none focus:border-[#f15a29] focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="content" className="text-[11px] font-bold uppercase tracking-wide text-[#999]">
                Text version (optional)
              </label>
              <textarea
                id="content"
                name="content"
                rows={4}
                placeholder="Paste the notes here so students can read them in the app…"
                className="mt-1.5 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm leading-relaxed outline-none focus:border-[#f15a29] focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="file" className="text-[11px] font-bold uppercase tracking-wide text-[#999]">
                File (optional)
              </label>
              <input
                id="file"
                name="file"
                type="file"
                accept="application/pdf,image/*"
                className="mt-1.5 block w-full rounded-xl border border-dashed border-[#e5e5e5] bg-[#faf9f9] px-3 py-2.5 text-xs text-[#666] file:mr-3 file:rounded-lg file:border-0 file:bg-[#f15a29] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white"
              />
              <p className="mt-1 text-[10px] text-[#999]">PDF or image up to 6 MB.</p>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#f15a29] px-4 py-2 text-xs font-bold text-white hover:bg-[#d94e22]"
              >
                <Upload className="h-3.5 w-3.5" /> Publish resource
              </button>
            </div>
          </form>
        </details>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <form action="/app/library" className="relative min-w-[220px] flex-1">
          {chapter && <input type="hidden" name="chapter" value={chapter} />}
          {kind && <input type="hidden" name="kind" value={kind} />}
          {bookmarked && <input type="hidden" name="bookmarked" value={bookmarked} />}
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#aaa]" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Search titles, chapters and notes…"
            className="w-full rounded-xl border border-[#ececec] bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#f15a29]"
          />
        </form>
        <form action="/app/library" className="flex items-center gap-2">
          {q && <input type="hidden" name="q" value={q} />}
          {kind && <input type="hidden" name="kind" value={kind} />}
          {bookmarked && <input type="hidden" name="bookmarked" value={bookmarked} />}
          <select
            name="chapter"
            defaultValue={chapter ?? ""}
            className="rounded-xl border border-[#ececec] bg-white px-3 py-2.5 text-xs font-semibold text-[#555] outline-none focus:border-[#f15a29]"
          >
            <option value="">All chapters</option>
            {chapters.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-xl bg-[#2d2d2d] px-3.5 py-2.5 text-xs font-bold text-white hover:bg-[#1f1f1f]"
          >
            Filter
          </button>
        </form>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link
          href={withQuery({ kind: undefined })}
          className={cn(
            "rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors",
            !kind
              ? "bg-[#2d2d2d] text-white"
              : "border border-[#ececec] bg-white text-[#666] hover:border-[#f15a29]/40 hover:text-[#f15a29]",
          )}
        >
          All types
        </Link>
        {(Object.keys(KIND_LABEL) as ResourceKind[]).map((k) => (
          <Link
            key={k}
            href={withQuery({ kind: k })}
            className={cn(
              "rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors",
              kind === k
                ? "bg-[#2d2d2d] text-white"
                : "border border-[#ececec] bg-white text-[#666] hover:border-[#f15a29]/40 hover:text-[#f15a29]",
            )}
          >
            {KIND_LABEL[k]}
          </Link>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {resources.map((r) => {
          const saved = r.bookmarkedBy.includes(user.id);
          return (
            <div
              key={r.id}
              className="flex flex-col rounded-2xl border border-[#ececec] bg-white p-4 transition-colors hover:border-[#f15a29]/30"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className={cn("rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide", KIND_STYLE[r.kind])}>
                    {KIND_LABEL[r.kind]}
                  </span>
                  <span className="rounded-full bg-[#2d2d2d] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                    Grade {r.grade ?? "All"}
                  </span>
                </div>
                {user.role === "student" && (
                  <form action={toggleResourceBookmark}>
                    <input type="hidden" name="resourceId" value={r.id} />
                    <button
                      type="submit"
                      aria-label={saved ? "Remove bookmark" : "Bookmark resource"}
                      className={cn(
                        "rounded-lg p-1.5 transition-colors",
                        saved ? "text-[#f15a29]" : "text-[#bbb] hover:text-[#f15a29]",
                      )}
                    >
                      {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                    </button>
                  </form>
                )}
              </div>

              <Link href={`/app/library/${r.id}`} className="mt-2 block">
                <h2 className="text-sm font-bold leading-snug text-[#2d2d2d] hover:text-[#f15a29]">
                  {r.title}
                </h2>
              </Link>
              <p className="mt-1 line-clamp-2 flex-1 text-[11px] leading-relaxed text-[#777]">
                {r.description}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-[#999]">
                <span className="font-semibold text-[#f15a29]">{r.chapter}</span>
                <span>·</span>
                <span>{r.sizeLabel ?? "Resource"}</span>
                <span>·</span>
                <span>{fmtDate(r.uploadedAt)}</span>
              </div>

              <div className="mt-3 flex items-center gap-2 border-t border-[#f5f5f5] pt-3">
                <Link
                  href={`/app/library/${r.id}`}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#faf9f9] px-3 py-2 text-[11px] font-bold text-[#555] hover:bg-[#fff5f2] hover:text-[#f15a29]"
                >
                  <BookOpen className="h-3.5 w-3.5" /> Open
                </Link>
                <a
                  href={`/app/api/resources/${r.id}/download`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#ececec] px-3 py-2 text-[11px] font-bold text-[#777] hover:border-[#f15a29]/40 hover:text-[#f15a29]"
                >
                  <Download className="h-3.5 w-3.5" /> Download
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {resources.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[#e5e5e5] p-10 text-center">
          <FileText className="mx-auto h-8 w-8 text-[#ddd]" />
          <p className="mt-2 text-sm text-[#999]">
            Nothing matches that search. Try another chapter or clear the filters.
          </p>
        </div>
      )}
    </div>
  );
}
