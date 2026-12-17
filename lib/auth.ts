export const ADMIN_COOKIE_NAME = "anniversary_admin";
export const SESSION_TTL_SECONDS = 12 * 60 * 60;

const encoder = new TextEncoder();

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(value: string): Uint8Array<ArrayBuffer> | null {
  try {
    const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (value.length % 4)) % 4);
    const binary = atob(padded);
    const buffer = new ArrayBuffer(binary.length);
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return bytes;
  } catch {
    return null;
  }
}

async function hmacKey(password: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(`our-anniversary-admin:v1:${password}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

/** Constant-time password check using fixed-length digests. */
export async function verifyPassword(input: string, expected: string): Promise<boolean> {
  if (!input || !expected) return false;
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(input)),
    crypto.subtle.digest("SHA-256", encoder.encode(expected)),
  ]);
  const left = new Uint8Array(a);
  const right = new Uint8Array(b);
  let diff = 0;
  for (let i = 0; i < left.length; i += 1) diff |= left[i] ^ right[i];
  return diff === 0;
}

export async function createSessionToken(
  password: string,
  nowSeconds: number = Math.floor(Date.now() / 1000),
  ttlSeconds: number = SESSION_TTL_SECONDS,
): Promise<string> {
  const expires = Math.floor(nowSeconds) + ttlSeconds;
  const nonce = new Uint8Array(16);
  crypto.getRandomValues(nonce);
  const payload = `v1.${expires}.${bytesToBase64Url(nonce)}`;
  const key = await hmacKey(password);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return `${payload}.${bytesToBase64Url(new Uint8Array(signature))}`;
}

export interface SessionPayload {
  expiresAt: number;
}

export async function verifySessionToken(
  token: string | undefined | null,
  password: string | undefined | null,
  nowSeconds: number = Math.floor(Date.now() / 1000),
): Promise<SessionPayload | null> {
  if (!token || !password) return null;
  const parts = token.split(".");
  if (parts.length !== 4 || parts[0] !== "v1") return null;
  const expires = Number(parts[1]);
  if (!Number.isFinite(expires) || !Number.isInteger(expires)) return null;
  if (expires <= nowSeconds) return null;
  // Reject tokens that claim an unreasonable lifetime.
  if (expires - nowSeconds > SESSION_TTL_SECONDS + 60) return null;
  const signature = base64UrlToBytes(parts[3]);
  if (!signature || signature.length !== 32) return null;
  const payload = `${parts[0]}.${parts[1]}.${parts[2]}`;
  try {
    const key = await hmacKey(password);
    const valid = await crypto.subtle.verify("HMAC", key, signature, encoder.encode(payload));
    return valid ? { expiresAt: expires } : null;
  } catch {
    return null;
  }
}

export function parseCookieHeader(header: string | null | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const piece of header.split(";")) {
    const index = piece.indexOf("=");
    if (index < 0) continue;
    const name = piece.slice(0, index).trim();
    const raw = piece.slice(index + 1).trim();
    if (!name) continue;
    try {
      out[name] = decodeURIComponent(raw);
    } catch {
      out[name] = raw;
    }
  }
  return out;
}

export function getAdminTokenFromCookieHeader(header: string | null | undefined): string | undefined {
  return parseCookieHeader(header)[ADMIN_COOKIE_NAME];
}

/**
 * Mutating admin routes accept only same-origin browser requests.
 * Origin is checked when present; otherwise Sec-Fetch-Site must say same-origin.
 * Requests with neither header (for example a cross-site form) are rejected.
 */
export function isSameOriginRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (origin) {
    const url = new URL(request.url);
    const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const protocol = forwardedProto ? `${forwardedProto}:` : url.protocol;
    const allowed = new Set([url.origin]);
    // The Host header covers local previews (127.0.0.1 vs localhost) and proxies
    // whose internal URL differs from the public origin the browser used.
    const host = request.headers.get("host")?.trim();
    if (host) allowed.add(`${protocol}//${host}`);
    return allowed.has(origin);
  }
  const fetchSite = request.headers.get("sec-fetch-site");
  return fetchSite === "same-origin";
}

export function isHttpsRequest(request: Request): boolean {
  const forwarded = request.headers.get("x-forwarded-proto");
  if (forwarded) return forwarded.split(",")[0].trim() === "https";
  return new URL(request.url).protocol === "https:";
}

export interface SessionCheck {
  authenticated: boolean;
  expiresAt?: number;
}

export async function getSessionFromRequest(
  request: Request,
  adminPassword: string | undefined,
): Promise<SessionCheck> {
  const token = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${ADMIN_COOKIE_NAME}=`))
    ?.slice(ADMIN_COOKIE_NAME.length + 1);
  const payload = await verifySessionToken(token ? decodeURIComponent(token) : undefined, adminPassword);
  if (!payload) return { authenticated: false };
  return { authenticated: true, expiresAt: payload.expiresAt };
}
