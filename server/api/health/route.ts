import { jsonResponse } from "@/lib/api";
import { getRuntimeEnv } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  const env = await getRuntimeEnv();
  return jsonResponse({
    ok: true,
    service: "our-first-anniversary",
    storage: { database: Boolean(env.DB), files: Boolean(env.FILES) },
    timestamp: new Date().toISOString(),
  });
}
