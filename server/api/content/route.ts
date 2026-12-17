import { errorResponse, jsonResponse } from "@/lib/api";
import { loadContent } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await loadContent();
    return jsonResponse(data);
  } catch (error) {
    console.error("Public content route failed:", error);
    return errorResponse(500, "The journal content is not available right now.");
  }
}
