import { createHash, randomBytes, randomUUID } from "node:crypto";
import { Prisma, type Role } from "@prisma/client";
import type { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "../../lib/db";
import { hashPassword, verifyPassword, validPassword } from "../../lib/password";
import { ApiError, appOrigin } from "../../lib/api";

export const SESSION_COOKIE = "marketplace_session";
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
const email = z.string().trim().max(254).email().transform(value => value.toLowerCase());
const password = z.string().refine(validPassword, "Use pelo menos 12 caracteres e até 128 bytes.");
export const registerSchema = z.object({
  name: z.string().trim().min(2).max(120), email, password,
  role: z.enum(["CUSTOMER", "PROVIDER"]), profession: z.string().trim().max(120).optional(),
}).strict().refine(value => value.role !== "PROVIDER" || (value.profession?.length ?? 0) >= 2, { path: ["profession"], message: "Informe sua profissão." });
export const loginSchema = z.object({ email, password }).strict();
const safeUser = { id: true, email: true, displayName: true, role: true, provider: { select: { id: true, slug: true } } } satisfies Prisma.UserSelect;
export type AuthUser = Prisma.UserGetPayload<{ select: typeof safeUser }>;
function digest(token: string): string { return createHash("sha256").update(token).digest("hex"); }
function newToken() { return { token: randomBytes(32).toString("base64url"), expiresAt: new Date(Date.now() + SESSION_MS) }; }
function slugFor(name: string): string {
  const slug = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70);
  return (slug || "prestador") + "-" + randomUUID();
}
export function setSessionCookie(response: NextResponse, token: string, expiresAt: Date) {
  response.cookies.set(SESSION_COOKIE, token, { httpOnly: true, sameSite: "lax", secure: appOrigin().protocol === "https:", path: "/", expires: expiresAt });
  return response;
}
export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE, "", { httpOnly: true, sameSite: "lax", secure: appOrigin().protocol === "https:", path: "/", maxAge: 0 });
  return response;
}
export async function register(input: z.infer<typeof registerSchema>) {
  const db = getDb();
  const passwordHash = await hashPassword(input.password);
  const session = newToken();
  const user = await db.$transaction(async tx => {
    const record = await tx.user.create({
      data: { email: input.email, displayName: input.name, passwordHash, role: input.role,
        ...(input.role === "PROVIDER" ? { provider: { create: { slug: slugFor(input.name), profession: input.profession! } } } : {}) },
      select: safeUser,
    });
    await tx.session.create({ data: { userId: record.id, tokenHash: digest(session.token), expiresAt: session.expiresAt } });
    return record;
  });
  return { user, ...session };
}
async function throttle(address: string): Promise<void> {
  const db = getDb(), key = digest("login:" + address), now = new Date(), cutoff = new Date(now.getTime() - 15 * 60 * 1000);
  const rows = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO "AuthThrottle" ("key", "count", "windowStart", "updatedAt") VALUES (${key}, 1, ${now}, ${now})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "AuthThrottle"."windowStart" <= ${cutoff} THEN 1 ELSE LEAST("AuthThrottle"."count" + 1, 1000000) END,
      "windowStart" = CASE WHEN "AuthThrottle"."windowStart" <= ${cutoff} THEN ${now} ELSE "AuthThrottle"."windowStart" END,
      "updatedAt" = ${now}
    RETURNING "count"
  `;
  if (rows[0].count > 5) throw new ApiError(429, "RATE_LIMITED", "Muitas tentativas. Aguarde 15 minutos.");
}
const dummyHash = "scrypt$32768$8$3$" + "a".repeat(32) + "$" + "0".repeat(64);
export async function login(input: z.infer<typeof loginSchema>, previousToken?: string) {
  const db = getDb();
  await throttle(input.email);
  const record = await db.user.findUnique({ where: { email: input.email }, select: { id: true, passwordHash: true } });
  const matches = await verifyPassword(input.password, record?.passwordHash ?? dummyHash);
  if (!record || !matches) throw new ApiError(401, "INVALID_CREDENTIALS", "E-mail ou senha inválidos.");
  const session = newToken();
  const user = await db.$transaction(async tx => {
    await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${record.id}::uuid FOR UPDATE`;
    const latest = await tx.user.findUniqueOrThrow({where:{id:record.id},select:{passwordHash:true}});
    if(latest.passwordHash!==record.passwordHash)throw new ApiError(401,"INVALID_CREDENTIALS","E-mail ou senha inválidos.");
    if (previousToken && /^[A-Za-z0-9_-]{43}$/.test(previousToken)) await tx.session.deleteMany({ where: { tokenHash: digest(previousToken) } });
    await tx.authThrottle.deleteMany({ where: { key: digest("login:" + input.email) } });
    await tx.session.create({ data: { userId: record.id, tokenHash: digest(session.token), expiresAt: session.expiresAt } });
    return tx.user.findUniqueOrThrow({ where: { id: record.id }, select: safeUser });
  });
  return { user, ...session };
}
export async function currentUser(request: NextRequest): Promise<AuthUser | null> {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
  const session = await getDb().session.findUnique({ where: { tokenHash: digest(token) }, select: { expiresAt: true, user: { select: safeUser } } });
  return session && session.expiresAt > new Date() ? session.user : null;
}
export async function requireUser(request: NextRequest, role?: Role): Promise<AuthUser> {
  const user = await currentUser(request);
  if (!user) throw new ApiError(401, "UNAUTHENTICATED", "Entre para continuar.");
  if (role && user.role !== role) throw new ApiError(403, "FORBIDDEN", "Seu perfil não permite esta operação.");
  return user;
}
export async function logout(request: NextRequest): Promise<void> {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (token && /^[A-Za-z0-9_-]{43}$/.test(token)) await getDb().session.deleteMany({ where: { tokenHash: digest(token) } });
}
