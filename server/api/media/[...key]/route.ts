import { getRuntimeEnv } from "@/lib/storage";
import { extToMime, isValidMediaKey } from "@/lib/uploads";

export const dynamic = "force-dynamic";

const IMMUTABLE = "public, max-age=31536000, immutable";

function baseHeaders(contentType: string): Headers {
  return new Headers({
    "Content-Type": contentType,
    "Cache-Control": IMMUTABLE,
    "X-Content-Type-Options": "nosniff",
    "Content-Disposition": "inline",
    "Accept-Ranges": "bytes",
  });
}

function parseRange(header: string, total: number): { start: number; end: number } | "invalid" {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match) return "invalid";
  const [, rawStart, rawEnd] = match;
  if (!rawStart && !rawEnd) return "invalid";
  let start: number;
  let end: number;
  if (!rawStart) {
    const suffix = Number(rawEnd);
    if (!Number.isFinite(suffix) || suffix <= 0) return "invalid";
    start = Math.max(0, total - suffix);
    end = total - 1;
  } else {
    start = Number(rawStart);
    end = rawEnd ? Number(rawEnd) : total - 1;
  }
  if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= total) return "invalid";
  return { start, end: Math.min(end, total - 1) };
}

async function resolveKey(params: Promise<{ key: string[] }>): Promise<string | null> {
  const { key } = await params;
  const joined = key.join("/");
  return isValidMediaKey(joined) ? joined : null;
}

export async function GET(request: Request, context: { params: Promise<{ key: string[] }> }) {
  const key = await resolveKey(context.params);
  if (!key) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  const ext = key.split(".").pop() ?? "";
  const contentType = extToMime(ext);
  if (!contentType) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });

  const env = await getRuntimeEnv();
  if (!env.FILES) return new Response("Storage unavailable", { status: 503, headers: { "Cache-Control": "no-store" } });

  const rangeHeader = request.headers.get("range");
  try {
    if (rangeHeader) {
      const meta = await env.FILES.head(key);
      if (!meta) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
      const range = parseRange(rangeHeader, meta.size);
      if (range === "invalid") {
        return new Response("Range not satisfiable", {
          status: 416,
          headers: { "Content-Range": `bytes */${meta.size}`, "Cache-Control": "no-store" },
        });
      }
      const object = await env.FILES.get(key, { range: { offset: range.start, length: range.end - range.start + 1 } });
      if (!object) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
      const headers = baseHeaders(contentType);
      headers.set("Content-Range", `bytes ${range.start}-${range.end}/${meta.size}`);
      headers.set("Content-Length", String(range.end - range.start + 1));
      return new Response(object.body, { status: 206, headers });
    }

    const object = await env.FILES.get(key);
    if (!object) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
    const headers = baseHeaders(contentType);
    headers.set("Content-Length", String(object.size));
    return new Response(object.body, { status: 200, headers });
  } catch (error) {
    console.error("Media read failed:", error);
    return new Response("Media unavailable", { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}

export async function HEAD(_request: Request, context: { params: Promise<{ key: string[] }> }) {
  const key = await resolveKey(context.params);
  if (!key) return new Response(null, { status: 404 });
  const ext = key.split(".").pop() ?? "";
  const contentType = extToMime(ext);
  if (!contentType) return new Response(null, { status: 404 });
  const env = await getRuntimeEnv();
  if (!env.FILES) return new Response(null, { status: 503 });
  const meta = await env.FILES.head(key);
  if (!meta) return new Response(null, { status: 404 });
  const headers = baseHeaders(contentType);
  headers.set("Content-Length", String(meta.size));
  return new Response(null, { status: 200, headers });
}
