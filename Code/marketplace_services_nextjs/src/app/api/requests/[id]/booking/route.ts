import {limit} from "@/lib/rate-limit";
import type { NextRequest } from "next/server";
import { handleApi, json, parse, readJson, requireOrigin } from "@/lib/api";
import { requireUser } from "@/modules/auth/service";
import { schedule, bookingSchema, idSchema } from "@/modules/requests/service";
export const runtime = "nodejs";
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return handleApi(async () => { requireOrigin(request); const user = await requireUser(request, "CUSTOMER"); await limit("requests/[id]/booking",user.id,60); const id = parse(idSchema, (await params).id); return json({ request: await schedule(user, id, parse(bookingSchema, await readJson(request))) }, 201); });
}
