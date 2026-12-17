import { errorResponse, jsonResponse, requireAdmin } from "@/lib/api";
import { detectFileType, maxBytesForKind, type UploadKind } from "@/lib/uploads";
import type { UploadResponse } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const guard = await requireAdmin(request, { mutation: true });
  if (!guard.ok) return guard.response;

  if (!guard.env.FILES) {
    return errorResponse(503, "File storage is not available right now.");
  }
  const files = guard.env.FILES;

  // Text fields and multipart boundaries add a small amount of overhead.
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > 14 * 1024 * 1024) {
    return errorResponse(413, "That file is too large. Images can be up to 8 MB and audio up to 12 MB.");
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return errorResponse(400, "The upload form could not be read.");
  }

  const kindValue = form.get("kind");
  if (kindValue !== "image" && kindValue !== "audio") {
    return errorResponse(400, "Choose whether you are uploading an image or audio.");
  }
  const kind: UploadKind = kindValue;
  const file = form.get("file");
  if (!(file instanceof File)) {
    return errorResponse(400, "Choose a file to upload.");
  }
  const maxBytes = maxBytesForKind(kind);
  if (file.size <= 0) {
    return errorResponse(400, "That file is empty.");
  }
  if (file.size > maxBytes) {
    const limit = kind === "image" ? "8 MB" : "12 MB";
    return errorResponse(413, `That file is too large. ${kind === "image" ? "Images" : "Audio"} can be up to ${limit}.`);
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const detected = detectFileType(bytes);
  if (!detected) {
    return errorResponse(
      415,
      kind === "image"
        ? "This does not look like a supported image. Use JPG, PNG, WebP, GIF or AVIF."
        : "This does not look like a supported audio file. Use MP3, M4A, OGG, WAV, WebM or FLAC.",
    );
  }
  if (detected.kind !== kind) {
    return errorResponse(
      415,
      kind === "image" ? "That file is not an image." : "That file is not a supported audio file.",
    );
  }

  const key = `uploads/${crypto.randomUUID()}.${detected.ext}`;
  try {
    await files.put(key, bytes, {
      httpMetadata: {
        contentType: detected.mime,
        cacheControl: "public, max-age=31536000, immutable",
      },
      customMetadata: {
        uploadedAt: new Date().toISOString(),
        originalName: file.name.slice(0, 120),
      },
    });
  } catch (error) {
    console.error("Upload to storage failed:", error);
    return errorResponse(500, "The file could not be stored. Please try again.");
  }

  const result: UploadResponse = {
    url: `/api/media/${key}`,
    key,
    contentType: detected.mime,
    size: file.size,
    kind,
  };
  return jsonResponse(result, 201);
}
