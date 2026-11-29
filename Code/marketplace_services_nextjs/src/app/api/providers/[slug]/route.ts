import type { NextRequest } from "next/server";
import { ApiError, handleApi, json } from "@/lib/api";
import { getProvider } from "@/modules/catalog/service";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(_request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  return handleApi(async () => { const { slug } = await params; const provider = await getProvider(slug); if (!provider) throw new ApiError(404, "NOT_FOUND", "Prestador não encontrado."); return json({ provider }); });
}
