import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getDefaultContent } from "./default-content";
import { validateContent } from "./schema";
import type { ContentResponse, SiteContentDocument } from "./types";

export { getDefaultContent } from "./default-content";

interface D1PreparedStatementLike {
  bind(...values: unknown[]): D1PreparedStatementLike;
  first<T = unknown>(): Promise<T | null>;
  run(): Promise<unknown>;
}

interface D1DatabaseLike {
  prepare(query: string): D1PreparedStatementLike;
}

interface R2ObjectLike {
  body: ReadableStream;
  size: number;
}

interface R2BucketLike {
  get(key: string, options?: { range?: { offset: number; length: number } }): Promise<R2ObjectLike | null>;
  head(key: string): Promise<{ size: number } | null>;
  put(
    key: string,
    value: ArrayBuffer | ArrayBufferView | string | Blob | ReadableStream,
    options?: { httpMetadata?: { contentType?: string; cacheControl?: string }; customMetadata?: Record<string, string> },
  ): Promise<unknown>;
  delete(key: string): Promise<void>;
}

export interface RuntimeEnv {
  DB?: D1DatabaseLike;
  FILES?: R2BucketLike;
  ADMIN_PASSWORD?: string;
}

const CONTENT_ROW_ID = "main";
let schemaReady = false;

export async function getRuntimeEnv(): Promise<RuntimeEnv> {
  try {
    const context = await getCloudflareContext({ async: true });
    return (context?.env ?? {}) as unknown as RuntimeEnv;
  } catch (error) {
    console.error("Cloudflare bindings are unavailable:", error);
    return {};
  }
}

export function cloneContent(content: SiteContentDocument): SiteContentDocument {
  return JSON.parse(JSON.stringify(content)) as SiteContentDocument;
}

async function ensureSchema(db: D1DatabaseLike): Promise<void> {
  if (schemaReady) return;
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS site_content (
        id TEXT PRIMARY KEY,
        data TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )`,
    )
    .run();
  schemaReady = true;
}

interface ContentRow {
  data: string;
  updated_at: string;
}

export async function loadContent(): Promise<ContentResponse> {
  const defaults = getDefaultContent();
  const env = await getRuntimeEnv();
  if (!env.DB) {
    return { content: defaults, updatedAt: null, source: "default" };
  }
  try {
    await ensureSchema(env.DB);
    const row = await env.DB.prepare("SELECT data, updated_at FROM site_content WHERE id = ?")
      .bind(CONTENT_ROW_ID)
      .first<ContentRow>();
    if (!row) {
      return { content: defaults, updatedAt: null, source: "default" };
    }
    const parsed: unknown = JSON.parse(row.data);
    const validated = validateContent(parsed);
    if (!validated.ok) {
      console.error("Stored content is invalid; serving defaults instead.", validated.errors);
      return { content: defaults, updatedAt: null, source: "default" };
    }
    return { content: validated.content, updatedAt: row.updated_at, source: "saved" };
  } catch (error) {
    console.error("Could not read saved content:", error);
    return { content: defaults, updatedAt: null, source: "default" };
  }
}

export async function saveContent(content: SiteContentDocument): Promise<ContentResponse> {
  const env = await getRuntimeEnv();
  if (!env.DB) {
    throw new Error("The content database is not available right now.");
  }
  await ensureSchema(env.DB);
  const updatedAt = new Date().toISOString();
  const serialized = JSON.stringify(content);
  await env.DB.prepare(
    `INSERT INTO site_content (id, data, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at`,
  )
    .bind(CONTENT_ROW_ID, serialized, updatedAt)
    .run();
  return { content, updatedAt, source: "saved" };
}

export async function resetContent(): Promise<ContentResponse> {
  const env = await getRuntimeEnv();
  if (env.DB) {
    await ensureSchema(env.DB);
    await env.DB.prepare("DELETE FROM site_content WHERE id = ?").bind(CONTENT_ROW_ID).run();
  }
  return { content: getDefaultContent(), updatedAt: null, source: "default" };
}
