import {limit} from "@/lib/rate-limit";
import type { NextRequest } from "next/server";
import { handleApi, json, parse, readJson, requireOrigin } from "@/lib/api";
import { requireUser } from "@/modules/auth/service";
import { listRequests, createRequest, requestSchema, pageSchema } from "@/modules/requests/service";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) {
  return handleApi(async () => { const user = await requireUser(request); const page = parse(pageSchema, request.nextUrl.searchParams.get("page") ?? 1); return json({ requests: await listRequests(user, page), page }); });
}
export async function POST(request: NextRequest) {
  return handleApi(async () => { requireOrigin(request); const user = await requireUser(request, "CUSTOMER"); await limit("requests",user.id,60); return json({ request: await createRequest(user, parse(requestSchema, await readJson(request))) }, 201); });
}
