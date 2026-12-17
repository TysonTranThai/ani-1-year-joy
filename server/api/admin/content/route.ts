import { errorResponse, jsonResponse, readJsonBody, requireAdmin } from "@/lib/api";
import { validateContent } from "@/lib/schema";
import { loadContent, resetContent, saveContent } from "@/lib/storage";

export const dynamic = "force-dynamic";

const MAX_CONTENT_BYTES = 600_000;

export async function GET(request: Request) {
  const guard = await requireAdmin(request);
  if (!guard.ok) return guard.response;
  try {
    const data = await loadContent();
    return jsonResponse(data);
  } catch (error) {
    console.error("Admin content read failed:", error);
    return errorResponse(500, "Could not load the journal content.");
  }
}

export async function PUT(request: Request) {
  const guard = await requireAdmin(request, { mutation: true });
  if (!guard.ok) return guard.response;

  const body = await readJsonBody(request, MAX_CONTENT_BYTES);
  if (!body.ok) return body.response;

  const validated = validateContent(body.value);
  if (!validated.ok) {
    return errorResponse(400, "Some fields need attention.", validated.errors);
  }

  try {
    const saved = await saveContent(validated.content);
    return jsonResponse(saved);
  } catch (error) {
    console.error("Admin content save failed:", error);
    return errorResponse(500, "The changes could not be saved. Please try again.");
  }
}

export async function DELETE(request: Request) {
  const guard = await requireAdmin(request, { mutation: true });
  if (!guard.ok) return guard.response;

  try {
    const reset = await resetContent();
    return jsonResponse(reset);
  } catch (error) {
    console.error("Admin content reset failed:", error);
    return errorResponse(500, "The content could not be reset. Please try again.");
  }
}
