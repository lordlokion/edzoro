"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/app/auth";
import { updateDb } from "@/lib/app/store";
import { myStudentIds } from "@/lib/app/access";
import { notify } from "@/lib/app/notify";
import { saveUpload } from "@/lib/app/uploads";
import type { ResourceKind } from "@/lib/app/types";

const KINDS: ResourceKind[] = ["formula", "notes", "questions", "worksheet", "pdf"];

export async function toggleResourceBookmark(formData: FormData) {
  const user = await requireUser("student");
  const resourceId = String(formData.get("resourceId") || "");
  await updateDb((db) => {
    const res = db.resources.find((r) => r.id === resourceId);
    if (!res) return;
    const has = res.bookmarkedBy.includes(user.id);
    res.bookmarkedBy = has
      ? res.bookmarkedBy.filter((id) => id !== user.id)
      : [...res.bookmarkedBy, user.id];
  });
  revalidatePath("/app/library");
  revalidatePath(`/app/library/${resourceId}`);
}

export async function uploadResource(formData: FormData) {
  const user = await requireUser("teacher");
  const title = String(formData.get("title") || "").trim();
  const chapter = String(formData.get("chapter") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const content = String(formData.get("content") || "").trim();
  const rawKind = String(formData.get("kind") || "notes") as ResourceKind;
  const kind = KINDS.includes(rawKind) ? rawKind : "notes";

  if (!title || !chapter) redirect("/app/library?error=1");

  const upload = await saveUpload(formData.get("file") as File | null);
  if (upload && !upload.ok) {
    redirect(`/app/library?error=${encodeURIComponent(upload.error)}`);
  }

  const id = await updateDb((db) => {
    const resource = {
      id: `res_${Date.now().toString(36)}`,
      title,
      kind,
      chapter,
      description: description || "Added by your mentor.",
      content: content || undefined,
      fileUrl: upload && upload.ok ? upload.url : undefined,
      fileName: upload && upload.ok ? upload.fileName : undefined,
      sizeLabel: upload && upload.ok ? upload.sizeLabel : content ? "Text resource" : undefined,
      uploadedBy: user.name,
      uploadedAt: new Date().toISOString(),
      bookmarkedBy: [],
    };
    db.resources.unshift(resource);
    for (const studentId of myStudentIds(db, user.id)) {
      notify(db, {
        userId: studentId,
        kind: "resource",
        title: `New resource: ${title}`,
        body: `${chapter} · ${kind}`,
        href: `/app/library/${resource.id}`,
      });
    }
    return resource.id;
  });

  revalidatePath("/app/library");
  redirect(`/app/library/${id}?uploaded=1`);
}
