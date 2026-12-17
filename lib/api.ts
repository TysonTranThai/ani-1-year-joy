import { getSessionFromRequest, isSameOriginRequest, type SessionCheck } from "./auth";
import { getRuntimeEnv, type RuntimeEnv } from "./storage";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
} as const;

export function jsonResponse(data: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...NO_STORE_HEADERS,
      ...extraHeaders,
    },
  });
}

export function errorResponse(status: number, error: string, details?: string[]): Response {
  return jsonResponse(details ? { error, details } : { error }, status);
}

export type AdminGuardResult =
  | { ok: true; env: RuntimeEnv; password: string; session: SessionCheck }
  | { ok: false; response: Response };

/**
 * Guard admin routes. Mutations require a same-origin browser request and a
 * valid signed session cookie. GET routes require only the session cookie.
 */
export async function requireAdmin(request: Request, options: { mutation?: boolean } = {}): Promise<AdminGuardResult> {
  if (options.mutation && !isSameOriginRequest(request)) {
    return { ok: false, response: errorResponse(403, "This request came from another site and was blocked.") };
  }
  const env = await getRuntimeEnv();
  const password = env.ADMIN_PASSWORD;
  if (!password) {
    return {
      ok: false,
      response: errorResponse(503, "The editor is not set up yet. Add the ADMIN_PASSWORD secret, then try again."),
    };
  }
  const session = await getSessionFromRequest(request, password);
  if (!session.authenticated) {
    return { ok: false, response: errorResponse(401, "Please sign in to continue.") };
  }
  return { ok: true, env, password, session };
}

export async function readJsonBody(request: Request, maxBytes: number): Promise<{ ok: true; value: unknown } | { ok: false; response: Response }> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return { ok: false, response: errorResponse(415, "Send the content as JSON.") };
  }
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    return { ok: false, response: errorResponse(413, "That content is too large to save.") };
  }
  const text = await request.text();
  if (text.length > maxBytes) {
    return { ok: false, response: errorResponse(413, "That content is too large to save.") };
  }
  try {
    return { ok: true, value: JSON.parse(text) as unknown };
  } catch {
    return { ok: false, response: errorResponse(400, "The content is not valid JSON.") };
  }
}
