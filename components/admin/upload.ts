import type { UploadResponse } from "@/lib/types";

export class AdminApiError extends Error {
  status: number;
  details?: string[];

  constructor(message: string, status: number, details?: string[]) {
    super(message);
    this.name = "AdminApiError";
    this.status = status;
    this.details = details;
  }
}

export function notifyUnauthorized(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("admin:unauthorized"));
  }
}

async function readError(response: Response): Promise<AdminApiError> {
  let message = "Something went wrong. Please try again.";
  let details: string[] | undefined;
  try {
    const data = (await response.json()) as { error?: unknown; details?: unknown };
    if (typeof data.error === "string" && data.error) message = data.error;
    if (Array.isArray(data.details)) {
      details = data.details.filter((entry): entry is string => typeof entry === "string");
    }
  } catch {
    // Keep the fallback message when the response is not JSON.
  }
  if (response.status === 401) notifyUnauthorized();
  return new AdminApiError(message, response.status, details);
}

async function prepareImage(file: File, maxDimension: number): Promise<File> {
  if (file.type === "image/svg+xml") {
    throw new Error("SVG uploads are not allowed. Use JPG, PNG, WebP, GIF or AVIF.");
  }
  if (!file.type.startsWith("image/")) {
    throw new Error("Choose an image file.");
  }
  if (file.type === "image/gif") {
    if (file.size > 8 * 1024 * 1024) throw new Error("That GIF is larger than 8 MB.");
    return file;
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("This image could not be read. Use JPG, PNG, WebP, GIF or AVIF.");
  }

  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw new Error("Your browser could not prepare this image. Try another file.");
  }
  context.fillStyle = "#fffaf1";
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.86));
  if (!blob) throw new Error("Your browser could not prepare this image. Try another file.");
  const baseName = (file.name.replace(/\.[^.]+$/, "") || "image").slice(0, 60);
  return new File([blob], `${baseName}.webp`, { type: "image/webp" });
}

export async function uploadImage(file: File, maxDimension = 1600): Promise<UploadResponse> {
  const prepared = await prepareImage(file, maxDimension);
  if (prepared.size > 8 * 1024 * 1024) {
    throw new Error("That image is still larger than 8 MB after resizing. Try a smaller image.");
  }
  const form = new FormData();
  form.append("kind", "image");
  form.append("file", prepared, prepared.name);
  const response = await fetch("/api/admin/upload", {
    method: "POST",
    body: form,
    credentials: "same-origin",
  });
  if (!response.ok) throw await readError(response);
  return (await response.json()) as UploadResponse;
}

