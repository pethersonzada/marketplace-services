import type { NextRequest } from "next/server";
import { handleApi, json } from "@/lib/api";
import { currentUser } from "@/modules/auth/service";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) { return handleApi(async () => json({ user: await currentUser(request) })); }
