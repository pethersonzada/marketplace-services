import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { isDatabaseMode } from "./mode";

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string, public details?: unknown) { super(message); }
}
export function json(data: unknown, status = 200): NextResponse {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
}
async function executeApi(action: () => Promise<NextResponse>, allowDemo: boolean): Promise<NextResponse> {
  try {
    if (!allowDemo && !isDatabaseMode()) throw new ApiError(503, "DEMO_MODE", "API indisponível no modo demonstrativo.");
    return await action();
  } catch (error) {
    if (error instanceof ApiError) return json({ error: { code: error.code, message: error.message, ...(error.details ? { details: error.details } : {}) } }, error.status);
    if (error instanceof Prisma.PrismaClientInitializationError) return json({ error: { code: "DATABASE_UNAVAILABLE", message: "Banco temporariamente indisponível." } }, 503);
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (["P1001","P1002","P1017","P2024","P2021","P2022"].includes(error.code)) return json({ error: { code: "DATABASE_UNAVAILABLE", message: "Banco temporariamente indisponível." } }, 503);
      if (error.code === "P2002") return json({ error: { code: "CONFLICT", message: "Registro já existente ou operação conflitante." } }, 409);
      if (error.code === "P2025") return json({ error: { code: "NOT_FOUND", message: "Registro não encontrado." } }, 404);
      if (error.code === "P2003") return json({ error: { code: "CONFLICT", message: "Referência inválida." } }, 409);
      console.error("database_error", error.code);
    } else console.error("api_error", error instanceof Error ? error.name : "unknown");
    return json({ error: { code: "INTERNAL_ERROR", message: "Não foi possível concluir a operação." } }, 500);
  }
}
export async function handleApi(action: () => Promise<NextResponse>, options: { allowDemo?: boolean; operation?: string } = {}): Promise<NextResponse> {
  const requestId = randomUUID(), start = performance.now();
  const response = await executeApi(action, options.allowDemo ?? false);
  response.headers.set("X-Request-ID", requestId);
  console.info(JSON.stringify({ event: "api_request", requestId, operation: options.operation ?? "api", status: response.status, durationMs: Math.round(performance.now() - start) }));
  return response;
}
export function appOrigin(): URL {
  const host = process.env.VERCEL_ENV==="production" ? (process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL) : process.env.VERCEL_URL;
  const value = process.env.APP_ORIGIN || (host ? "https://" + host : undefined);
  if (!value) throw new ApiError(503, "CONFIGURATION_ERROR", "Origem da aplicação não configurada.");
  try {
    const origin = new URL(value);
    if (!["http:", "https:"].includes(origin.protocol) || origin.username || origin.password || origin.pathname !== "/" || origin.search || origin.hash) throw new Error();
    if (process.env.NODE_ENV === "production" && origin.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(origin.hostname)) throw new Error();
    return origin;
  } catch { throw new ApiError(503, "CONFIGURATION_ERROR", "Origem da aplicação inválida."); }
}
export function requireOrigin(request: NextRequest): void {
  if (request.headers.get("origin") !== appOrigin().origin) throw new ApiError(403, "INVALID_ORIGIN", "Origem da requisição não autorizada.");
}
export function parse<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success) throw new ApiError(422, "VALIDATION_ERROR", "Confira os campos informados.", z.flattenError(result.error).fieldErrors);
  return result.data;
}
export async function readJson(request: NextRequest): Promise<unknown> {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") throw new ApiError(415, "UNSUPPORTED_MEDIA_TYPE", "Envie JSON.");
  const limit = 16 * 1024;
  if (Number(request.headers.get("content-length") ?? 0) > limit) throw new ApiError(413, "PAYLOAD_TOO_LARGE", "Corpo da requisição muito grande.");
  const reader = request.body?.getReader();
  if (!reader) throw new ApiError(400, "INVALID_JSON", "JSON inválido.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) { await reader.cancel(); throw new ApiError(413, "PAYLOAD_TOO_LARGE", "Corpo da requisição muito grande."); }
      chunks.push(value);
    }
    try { return JSON.parse(Buffer.concat(chunks).toString("utf8")); }
    catch { throw new ApiError(400, "INVALID_JSON", "JSON inválido."); }
  } finally { reader.releaseLock(); }
}
