import { handleApi, json } from "@/lib/api";
import { listCategories } from "@/modules/catalog/service";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() { return handleApi(async () => json({ categories: await listCategories() })); }
