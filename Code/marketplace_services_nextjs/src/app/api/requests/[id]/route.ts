import type { NextRequest } from "next/server";
import { handleApi, json, parse } from "@/lib/api";
import { requireUser } from "@/modules/auth/service";
import { getRequest, idSchema } from "@/modules/requests/service";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return handleApi(async () => { const user = await requireUser(request); return json({ request: await getRequest(user, parse(idSchema, (await params).id)) }); });
}
