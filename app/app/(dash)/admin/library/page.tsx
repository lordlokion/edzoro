import Link from "next/link";
import {
  BookOpen,
  Download,
  FileText,
  Pencil,
  Plus,
  Upload,
} from "lucide-react";
import { requireUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import {
  deleteResourceAction,
  saveAdminResourceAction,
} from "@/app/app/actions-admin";
import { ConfirmButton } from "@/components/app/ConfirmButton";
import { fmtDate } from "@/lib/app/format";
import type { ResourceKind } from "@/lib/app/types";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin · Resource library" };

const GRADES = Array.from({ length: 10 }, (_, index) => index + 1);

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

const inputClass =
  "mt-1.5 w-full rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-3 py-2.5 text-sm outline-none focus:border-[#f15a29] focus:bg-white";
const labelClass =
  "text-[11px] font-bold uppercase tracking-wide text-[#999]";

export default async function AdminLibraryPage({
  searchParams,
}: {
  searchParams: Promise<{
    grade?: string;
    edit?: string;
    saved?: string;
    deleted?: string;
    error?: string;
  }>;
}) {
  await requireUser("admin");
  const { grade, edit, saved, deleted, error } = await searchParams;
  const db = await getDb();

  const selectedGrade =
    grade && grade !== "all" && GRADES.includes(Number(grade))
      ? Number(grade)
      : undefined;
  const editResource = edit ? db.resources.find((r) => r.id === edit) : undefined;
  const chapters = Array.from(new Set(db.resources.map((r) => r.chapter))).sort();

  const resources = db.resources
    .filter((r) => (selectedGrade ? r.grade === selectedGrade : true))
    .sort((a, b) => {
      const gradeA = a.grade ?? 99;
      const gradeB = b.grade ?? 99;
      if (gradeA !== gradeB) return gradeA - gradeB;
      return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
    });

  const returnQuery = selectedGrade ? `?grade=${selectedGrade}` : "";
  const message = saved
    ? saved === "updated"
      ? "Resource updated."
      : "Resource added and the students in that class were notified."
    : deleted
      ? "Resource deleted."
      : null;
  const errorMessage =
    error === "details"
      ? "Title, chapter and class are required."
      : error === "missing"
        ? "That resource no longer exists."
        : error
          ? decodeURIComponent(error)
          : null;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2d2d2d]">Resource library</h1>
          <p className="mt-1 max-w-2xl text-sm text-[#777]">
            Add class-wise formula sheets, notes, questions and worksheets. Students only see
            resources for their own class.
          </p>
        </div>
        <Link
          href="/app/library"
          className="inline-flex items-center gap-2 rounded-xl border border-[#ececec] bg-white px-4 py-2.5 text-xs font-semibold text-[#555] hover:border-[#f15a29]/40 hover:text-[#f15a29]"
        >
          <BookOpen className="h-3.5 w-3.5" /> Student view
        </Link>
      </header>

      {message && (
        <div className="rounded-xl border border-[#22c55e]/25 bg-[#f0fdf4] px-4 py-3 text-sm text-[#15803d]">
          {message}
        </div>
      )}
      {errorMessage && (
        <div className="rounded-xl border border-[#fca5a5] bg-[#fef2f2] px-4 py-3 text-sm text-[#dc2626]">
          {errorMessage}
        </div>
      )}

      <form action="/app/admin/library" className="flex flex-wrap items-center gap-2">
        <label className="text-[11px] font-bold uppercase tracking-wide text-[#999]">
          Show class
        </label>
        <select
          name="grade"
          defaultValue={selectedGrade ? String(selectedGrade) : "all"}
          className="rounded-xl border border-[#ececec] bg-white px-3 py-2 text-xs font-semibold text-[#555] outline-none focus:border-[#f15a29]"
        >
          <option value="all">All classes</option>
          {GRADES.map((g) => (
            <option key={g} value={g}>
              Grade {g}
            </option>
          ))}
        </select>
        <button className="rounded-xl bg-[#2d2d2d] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1f1f1f]">
          Filter
        </button>
        {selectedGrade && (
          <Link
            href="/app/admin/library"
            className="rounded-xl border border-[#ececec] px-3 py-2 text-xs font-semibold text-[#777] hover:border-[#f15a29]/40 hover:text-[#f15a29]"
          >
            Clear
          </Link>
        )}
      </form>

      <div className="grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
        <section className="rounded-2xl border border-[#ececec] bg-white p-5">
          <div className="flex items-center gap-2">
            {editResource ? (
              <Pencil className="h-4 w-4 text-[#f15a29]" />
            ) : (
              <Plus className="h-4 w-4 text-[#f15a29]" />
            )}
            <h2 className="text-sm font-bold text-[#2d2d2d]">
              {editResource ? "Edit resource" : "Add a class resource"}
            </h2>
          </div>
          <p className="mt-1 text-[11px] text-[#999]">
            {editResource
              ? "Change the class, chapter, text or file. Saving keeps the original uploader."
              : "The resource is visible only to students in the selected class."}
          </p>

          <form action={saveAdminResourceAction} encType="multipart/form-data" className="mt-3 space-y-3">
            {editResource && (
              <input type="hidden" name="resourceId" value={editResource.id} />
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="grade" className={labelClass}>
                  Class
                </label>
                <select
                  id="grade"
                  name="grade"
                  required
                  defaultValue={editResource?.grade ?? selectedGrade ?? 7}
                  className={inputClass}
                >
                  {GRADES.map((g) => (
                    <option key={g} value={g}>
                      Grade {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="kind" className={labelClass}>
                  Type
                </label>
                <select
                  id="kind"
                  name="kind"
                  defaultValue={editResource?.kind ?? "notes"}
                  className={inputClass}
                >
                  {(Object.keys(KIND_LABEL) as ResourceKind[]).map((kind) => (
                    <option key={kind} value={kind}>
                      {KIND_LABEL[kind]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="title" className={labelClass}>
                Title
              </label>
              <input
                id="title"
                name="title"
                required
                defaultValue={editResource?.title}
                placeholder="e.g. Mensuration — Formula Sheet"
                className={inputClass}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="chapter" className={labelClass}>
                  Chapter
                </label>
                <input
                  id="chapter"
                  name="chapter"
                  required
                  list="admin-resource-chapters"
                  defaultValue={editResource?.chapter}
                  placeholder="e.g. Mensuration"
                  className={inputClass}
                />
                <datalist id="admin-resource-chapters">
                  {chapters.map((chapter) => (
                    <option key={chapter} value={chapter} />
                  ))}
                </datalist>
              </div>
              <div>
                <label htmlFor="description" className={labelClass}>
                  Short description
                </label>
                <input
                  id="description"
                  name="description"
                  defaultValue={editResource?.description}
                  placeholder="What is inside and when to use it"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="content" className={labelClass}>
                Text version (optional)
              </label>
              <textarea
                id="content"
                name="content"
                rows={7}
                defaultValue={editResource?.content}
                placeholder="Paste the notes or questions here so students can read them in the app…"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="file" className={labelClass}>
                PDF or image (optional)
              </label>
              <input
                id="file"
                name="file"
                type="file"
                accept="application/pdf,image/*"
                className="mt-1.5 block w-full rounded-xl border border-dashed border-[#e5e5e5] bg-[#faf9f9] px-3 py-2.5 text-xs text-[#666] file:mr-3 file:rounded-lg file:border-0 file:bg-[#f15a29] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white"
              />
              <p className="mt-1 text-[10px] text-[#999]">
                Up to 6 MB. {editResource?.fileName ? `Current file: ${editResource.fileName}.` : ""}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button className="inline-flex items-center gap-1.5 rounded-xl bg-[#f15a29] px-4 py-2 text-xs font-bold text-white hover:bg-[#d94e22]">
                <Upload className="h-3.5 w-3.5" />
                {editResource ? "Save changes" : "Add resource"}
              </button>
              {editResource && (
                <Link
                  href={`/app/admin/library${returnQuery}`}
                  className="rounded-xl border border-[#ececec] px-4 py-2 text-xs font-semibold text-[#777] hover:border-[#f15a29]/40 hover:text-[#f15a29]"
                >
                  Cancel
                </Link>
              )}
            </div>
          </form>
        </section>

        <section className="rounded-2xl border border-[#ececec] bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#5b6cff]" />
              <h2 className="text-sm font-bold text-[#2d2d2d]">
                {selectedGrade ? `Grade ${selectedGrade} resources` : "All class resources"}
              </h2>
            </div>
            <span className="rounded-full bg-[#faf9f9] px-2.5 py-1 text-[10px] font-bold text-[#777]">
              {resources.length}
            </span>
          </div>

          <div className="mt-3 space-y-2">
            {resources.map((resource) => (
              <div
                key={resource.id}
                className="rounded-xl border border-[#f1f1f1] p-3 transition-colors hover:border-[#f15a29]/30"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#2d2d2d] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white">
                    Grade {resource.grade ?? "All"}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide",
                      KIND_STYLE[resource.kind],
                    )}
                  >
                    {KIND_LABEL[resource.kind]}
                  </span>
                  <span className="text-[10px] text-[#999]">
                    {fmtDate(resource.uploadedAt)}
                  </span>
                </div>
                <div className="mt-1.5 text-xs font-bold text-[#2d2d2d]">
                  {resource.title}
                </div>
                <div className="mt-0.5 line-clamp-2 text-[11px] text-[#777]">
                  {resource.chapter} · {resource.description}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Link
                    href={`/app/library/${resource.id}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#faf9f9] px-2.5 py-1.5 text-[10px] font-bold text-[#555] hover:bg-[#fff5f2] hover:text-[#f15a29]"
                  >
                    <BookOpen className="h-3 w-3" /> Open
                  </Link>
                  <a
                    href={`/app/api/resources/${resource.id}/download`}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#ececec] px-2.5 py-1.5 text-[10px] font-bold text-[#777] hover:border-[#f15a29]/40 hover:text-[#f15a29]"
                  >
                    <Download className="h-3 w-3" /> Download
                  </a>
                  <Link
                    href={`/app/admin/library?edit=${resource.id}${selectedGrade ? `&grade=${selectedGrade}` : ""}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#ececec] px-2.5 py-1.5 text-[10px] font-bold text-[#777] hover:border-[#5b6cff]/40 hover:text-[#5b6cff]"
                  >
                    <Pencil className="h-3 w-3" /> Edit
                  </Link>
                  <form action={deleteResourceAction}>
                    <input type="hidden" name="resourceId" value={resource.id} />
                    <ConfirmButton
                      type="submit"
                      message={`Delete "${resource.title}"? Students will no longer see it.`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#fecaca] px-2.5 py-1.5 text-[10px] font-bold text-[#dc2626] hover:bg-[#fef2f2]"
                    >
                      <FileText className="h-3 w-3" /> Delete
                    </ConfirmButton>
                  </form>
                </div>
              </div>
            ))}
            {resources.length === 0 && (
              <div className="rounded-xl border border-dashed border-[#e5e5e5] p-8 text-center">
                <FileText className="mx-auto h-7 w-7 text-[#ddd]" />
                <p className="mt-2 text-xs text-[#999]">
                  No resources for this class yet. Add the first one on the left.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
