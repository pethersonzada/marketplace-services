import {limit} from "@/lib/rate-limit";
import type { NextRequest } from "next/server";
import { handleApi, json, parse, readJson, requireOrigin } from "@/lib/api";
import { requireUser } from "@/modules/auth/service";
import { acceptQuote, idSchema } from "@/modules/requests/service";
export const runtime = "nodejs";
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return handleApi(async () => { requireOrigin(request); const user = await requireUser(request, "CUSTOMER"); await limit("quotes/[id]/accept",user.id,60); const id = parse(idSchema, (await params).id); return json({ request: await acceptQuote(user, id) }, 200); });
}
