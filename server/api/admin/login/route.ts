import { NextResponse } from "next/server";
import { errorResponse, readJsonBody } from "@/lib/api";
import {
  ADMIN_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  createSessionToken,
  isHttpsRequest,
  isSameOriginRequest,
  verifyPassword,
} from "@/lib/auth";
import { getRuntimeEnv } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return errorResponse(403, "This request came from another site and was blocked.");
  }
  const env = await getRuntimeEnv();
  const expected = env.ADMIN_PASSWORD;
  if (!expected) {
    return errorResponse(503, "The editor is not set up yet. Add the ADMIN_PASSWORD secret, then try again.");
  }
  const body = await readJsonBody(request, 4096);
  if (!body.ok) return body.response;
  if (typeof body.value !== "object" || body.value === null) {
    return errorResponse(400, "Enter your password.");
  }
  const password = (body.value as { password?: unknown }).password;
  if (typeof password !== "string" || password.length === 0 || password.length > 512) {
    return errorResponse(400, "Enter your password.");
  }

  const valid = await verifyPassword(password, expected);
  if (!valid) {
    // A short pause makes repeated guessing slower without locking anyone out.
    await new Promise((resolve) => setTimeout(resolve, 450));
    return errorResponse(401, "That password does not match. Please try again.");
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  const token = await createSessionToken(password, nowSeconds, SESSION_TTL_SECONDS);
  const response = NextResponse.json(
    { ok: true, expiresAt: nowSeconds + SESSION_TTL_SECONDS },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "strict",
    secure: isHttpsRequest(request),
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  return response;
}
