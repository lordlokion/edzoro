import { promises as fs } from "fs";
import path from "path";
import { contentTypeFor, uploadDir } from "@/lib/app/uploads";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  if (!/^[a-z0-9-]+\.[a-z0-9]{2,5}$/i.test(name)) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const file = await fs.readFile(path.join(uploadDir(), name));
    return new Response(new Uint8Array(file), {
      headers: {
        "Content-Type": contentTypeFor(name),
        "Content-Disposition": `inline; filename="${name}"`,
        "Cache-Control": "private, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
