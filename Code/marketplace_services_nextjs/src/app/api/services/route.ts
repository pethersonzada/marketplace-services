import {limit} from "@/lib/rate-limit";
import type { NextRequest } from "next/server";
import { handleApi, json, parse, readJson, requireOrigin } from "@/lib/api";
import { requireUser } from "@/modules/auth/service";
import { createService, listServices, searchSchema, serviceSchema } from "@/modules/catalog/service";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) {
  return handleApi(async () => { const params = request.nextUrl.searchParams; const input = parse(searchSchema, { query: params.get("q") ?? "", category: params.get("category") ?? "", page: params.get("page") ?? 1 }); return json({ services: await listServices(input), page: input.page }); });
}
export async function POST(request: NextRequest) {
  return handleApi(async () => { requireOrigin(request); const user = await requireUser(request, "PROVIDER"); await limit("services",user.id,60); const input = parse(serviceSchema, await readJson(request)); return json({ service: await createService(user, input) }, 201); });
}
