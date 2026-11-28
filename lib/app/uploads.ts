import { promises as fs } from "fs";
import path from "path";

const MAX_BYTES = 6 * 1024 * 1024;

export function uploadDir() {
  return path.join(process.env.EDZORO_DATA_DIR || path.join(process.cwd(), "data"), "uploads");
}

export type UploadResult =
  | { ok: true; url: string; fileName: string; sizeLabel: string }
  | { ok: false; error: string }
  | null;

function extensionFor(file: File): string {
  const fromName = file.name?.includes(".") ? file.name.split(".").pop() : "";
  const cleaned = (fromName || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  if (cleaned && cleaned.length <= 5) return cleaned;
  if (file.type === "application/pdf") return "pdf";
  if (file.type === "image/png") return "png";
  if (file.type === "image/webp") return "webp";
  return "jpg";
}

export function humanSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/**
 * Persists an uploaded image or PDF inside the data volume.
 * Returns `null` when no file was picked, or a friendly error for bad input.
 */
export async function saveUpload(
  file: File | null,
  options: { imagesOnly?: boolean } = {},
): Promise<UploadResult> {
  if (!file || typeof file === "string" || file.size === 0) return null;
  if (file.size > MAX_BYTES) {
    return { ok: false, error: "File is larger than 6 MB. Please compress it and try again." };
  }
  const isImage = (file.type || "").startsWith("image/");
  const isPdf = file.type === "application/pdf";
  if (!isImage && !(isPdf && !options.imagesOnly)) {
    return {
      ok: false,
      error: options.imagesOnly ? "Please upload an image (JPG, PNG or WebP)." : "Please upload an image or a PDF.",
    };
  }

  const dir = uploadDir();
  await fs.mkdir(dir, { recursive: true });
  const name = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${extensionFor(file)}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(path.join(dir, name), buffer);

  return {
    ok: true,
    url: `/app/api/uploads/${name}`,
    fileName: file.name || name,
    sizeLabel: humanSize(file.size),
  };
}

export function contentTypeFor(name: string): string {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  switch (ext) {
    case "png":
      return "image/png";
    case "webp":
      return "image/webp";
    case "gif":
      return "image/gif";
    case "pdf":
      return "application/pdf";
    default:
      return "image/jpeg";
  }
}
