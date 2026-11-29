import {limitAnonymous} from "@/lib/rate-limit";
import type { NextRequest } from "next/server";
import { handleApi, json, requireOrigin } from "@/lib/api";
import { clearSessionCookie, logout } from "@/modules/auth/service";
export const runtime = "nodejs";
export async function POST(request: NextRequest) { return handleApi(async () => { requireOrigin(request); await limitAnonymous(request,"auth/logout",120); await logout(request); return clearSessionCookie(json({ success: true })); }); }
