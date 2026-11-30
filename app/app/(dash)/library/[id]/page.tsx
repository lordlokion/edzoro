import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Download,
  FileText,
} from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import { resourceVisible } from "@/lib/app/resources";
import { toggleResourceBookmark } from "@/app/app/actions-library";
import { fmtDate } from "@/lib/app/format";
import type { ResourceKind } from "@/lib/app/types";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Resource" };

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

export default async function ResourcePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ uploaded?: string }>;
}) {
  const { id } = await params;
  const { uploaded } = await searchParams;
  const user = await requireUser();
  const db = await getDb();

  const resource = db.resources.find((r) => r.id === id);
  if (!resource || !resourceVisible(db, user, resource)) notFound();

  const saved = resource.bookmarkedBy.includes(user.id);
  const related = db.resources
    .filter(
      (r) =>
        r.chapter === resource.chapter &&
        r.id !== resource.id &&
        resourceVisible(db, user, r),
    )
    .slice(0, 3);
  const isPdf = resource.fileName?.toLowerCase().endsWith(".pdf") || resource.kind === "pdf";

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <Link
        href="/app/library"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#777] hover:text-[#f15a29]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Resource library
      </Link>

      {uploaded && (
        <div className="rounded-xl border border-[#22c55e]/25 bg-[#f0fdf4] px-4 py-3 text-sm text-[#15803d]">
          Resource published. Students in {resource.grade ? `Grade ${resource.grade}` : "all classes"} have been notified.
        </div>
      )}

      <header className="rounded-2xl border border-[#ececec] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={cn("rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide", KIND_STYLE[resource.kind])}>
                {KIND_LABEL[resource.kind]}
              </span>
              <span className="rounded-full bg-[#2d2d2d] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                Grade {resource.grade ?? "All"}
              </span>
            </div>
            <h1 className="mt-2 text-xl font-bold text-[#2d2d2d]">{resource.title}</h1>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#777]">{resource.description}</p>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#999]">
              <span className="font-semibold text-[#f15a29]">{resource.chapter}</span>
              <span>·</span>
              <span>Uploaded by {resource.uploadedBy}</span>
              <span>·</span>
              <span>{fmtDate(resource.uploadedAt)}</span>
              {resource.sizeLabel && (
                <>
                  <span>·</span>
                  <span>{resource.sizeLabel}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {user.role === "admin" && (
              <Link
                href={`/app/admin/library?edit=${resource.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#ececec] px-3 py-2 text-xs font-bold text-[#666] hover:border-[#f15a29]/40 hover:text-[#f15a29]"
              >
                Edit resource
              </Link>
            )}
            {user.role === "student" && (
              <form action={toggleResourceBookmark}>
                <input type="hidden" name="resourceId" value={resource.id} />
                <button
                  type="submit"
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold",
                    saved
                      ? "border-[#f15a29] bg-[#fff5f2] text-[#f15a29]"
                      : "border-[#ececec] text-[#666] hover:border-[#f15a29]/40 hover:text-[#f15a29]",
                  )}
                >
                  {saved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
                  {saved ? "Saved" : "Save"}
                </button>
              </form>
            )}
            <a
              href={`/app/api/resources/${resource.id}/download`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2d2d2d] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1f1f1f]"
            >
              <Download className="h-3.5 w-3.5" /> Download
            </a>
          </div>
        </div>
      </header>

      <article className="rounded-2xl border border-[#ececec] bg-white p-6">
        <div className="flex items-center gap-2 border-b border-[#f1f1f1] pb-3">
          <BookOpen className="h-4 w-4 text-[#f15a29]" />
          <h2 className="text-sm font-bold text-[#2d2d2d]">Read in the app</h2>
        </div>

        {resource.content ? (
          <div className="mt-4 whitespace-pre-line text-sm leading-7 text-[#333]">
            {resource.content}
          </div>
        ) : resource.fileUrl ? (
          isPdf ? (
            <iframe
              src={resource.fileUrl}
              title={resource.title}
              className="mt-4 h-[600px] w-full rounded-xl border border-[#ececec]"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={resource.fileUrl}
              alt={resource.title}
              className="mt-4 max-h-[600px] rounded-xl border border-[#ececec] object-contain"
            />
          )
        ) : (
          <p className="mt-4 text-sm text-[#999]">
            This resource has no preview yet. Use the download button above.
          </p>
        )}
      </article>

      {related.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-bold uppercase tracking-wide text-[#555]">
            More from {resource.chapter}
          </h2>
          <div className="grid gap-2 sm:grid-cols-3">
            {related.map((r) => (
              <Link
                key={r.id}
                href={`/app/library/${r.id}`}
                className="rounded-xl border border-[#ececec] bg-white p-3 transition-colors hover:border-[#f15a29]/30"
              >
                <div className="text-[10px] font-bold uppercase tracking-wide text-[#f15a29]">
                  {KIND_LABEL[r.kind]}
                </div>
                <div className="mt-1 line-clamp-2 text-xs font-semibold text-[#2d2d2d]">
                  {r.title}
                </div>
                <div className="mt-1 flex items-center gap-1 text-[10px] text-[#999]">
                  <FileText className="h-3 w-3" /> {r.sizeLabel ?? "Resource"}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
