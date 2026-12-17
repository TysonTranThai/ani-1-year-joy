import { jsonResponse } from "@/lib/api";
import { getSessionFromRequest } from "@/lib/auth";
import { getRuntimeEnv } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const env = await getRuntimeEnv();
  const password = env.ADMIN_PASSWORD;
  if (!password) {
    return jsonResponse({ authenticated: false, configured: false });
  }
  const session = await getSessionFromRequest(request, password);
  return jsonResponse({
    authenticated: session.authenticated,
    configured: true,
    ...(session.expiresAt ? { expiresAt: session.expiresAt } : {}),
  });
}
