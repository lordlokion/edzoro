import { getSessionUser } from "@/lib/app/auth";
import { getDb } from "@/lib/app/store";
import { resourceVisible } from "@/lib/app/resources";

export const dynamic = "force-dynamic";

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const db = await getDb();
  const resource = db.resources.find((r) => r.id === id);
  if (!resource || !resourceVisible(db, user, resource)) {
    return new Response("Not found", { status: 404 });
  }

  if (resource.fileUrl) {
    return new Response(null, {
      status: 302,
      headers: { Location: resource.fileUrl },
    });
  }

  const body = [
    resource.title,
    `${resource.chapter} · ${resource.uploadedBy}`,
    "",
    resource.description,
    "",
    resource.content ?? "This resource does not have a text version yet.",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="${slugify(resource.title) || "edzoro-resource"}.txt"`,
    },
  });
}
