import { ApiError, handleApi, json } from "@/lib/api";
import { isDatabaseMode } from "@/lib/mode";
import { getDb } from "@/lib/db";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  return handleApi(async () => {
    if (!isDatabaseMode()) return json({ status: "ok", mode: "demo", database: "not_configured" });
    try { await getDb().$queryRaw`SELECT 1`; }
    catch { throw new ApiError(503, "DATABASE_UNAVAILABLE", "Banco de dados indisponível."); }
    return json({ status: "ok", mode: "database", database: "ready" });
  }, { allowDemo: true, operation: "health" });
}
