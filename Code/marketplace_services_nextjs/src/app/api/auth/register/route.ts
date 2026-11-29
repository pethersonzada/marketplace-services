import {limitAnonymous} from "@/lib/rate-limit";
import type { NextRequest } from "next/server";
import { handleApi, json, parse, readJson, requireOrigin } from "@/lib/api";
import { register, registerSchema, setSessionCookie } from "@/modules/auth/service";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  return handleApi(async () => { requireOrigin(request); await limitAnonymous(request,"auth/register",60); const result = await register(parse(registerSchema, await readJson(request))); return setSessionCookie(json({ user: result.user }, 201), result.token, result.expiresAt); });
}
