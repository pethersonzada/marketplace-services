import {limitAnonymous} from "@/lib/rate-limit";
import type { NextRequest } from "next/server";
import { handleApi, json, parse, readJson, requireOrigin } from "@/lib/api";
import { login, loginSchema, setSessionCookie, SESSION_COOKIE } from "@/modules/auth/service";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  return handleApi(async () => { requireOrigin(request); await limitAnonymous(request,"auth/login",120); const result = await login(parse(loginSchema, await readJson(request)), request.cookies.get(SESSION_COOKIE)?.value); return setSessionCookie(json({ user: result.user }), result.token, result.expiresAt); });
}
