import "dotenv/config";
import test, { after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID, createHash } from "node:crypto";
import { createDatabase } from "../../src/lib/db";
const base = process.env.API_BASE_URL || "http://127.0.0.1:3000";
const origin = new URL(base).origin;
const suffix = randomUUID();
const customerEmail = "api-cliente-" + suffix + "@example.invalid";
const providerEmail = "api-prestador-" + suffix + "@example.invalid";
const password = "senha-api-ficticia-123";
const db = createDatabase();
let customerCookie = "", providerCookie = "", providerSlug = "", serviceId = "";
async function call(path: string, body?: unknown, cookie?: string, requestOrigin = origin) {
  return fetch(base + path, { method: body === undefined ? "GET" : "POST", headers: { ...(body !== undefined ? { "Content-Type": "application/json", Origin: requestOrigin } : {}), ...(cookie ? { Cookie: cookie } : {}) }, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) });
}
function cookie(response: Response) { const header = response.headers.get("set-cookie"); assert.ok(header); assert.match(header, /HttpOnly/i); assert.match(header, /SameSite=Lax/i); return header.split(";")[0]; }
after(async () => {
  try {
    const users = await db.user.findMany({ where: { email: { in: [customerEmail, providerEmail] } }, select: { id: true, provider: { select: { id: true } } } });
    for (const user of users) {
      if (user.provider) { await db.service.deleteMany({ where: { providerId: user.provider.id } }); await db.providerProfile.deleteMany({ where: { id: user.provider.id } }); }
      await db.user.delete({ where: { id: user.id } });
    }
    await db.authThrottle.deleteMany({ where: { key: { in: [customerEmail, providerEmail].map(email => createHash("sha256").update("login:" + email).digest("hex")) } } });
  } finally { await db.$disconnect(); }
});
test("cadastro cria usuários, perfil e sessão sem expor senha", async () => {
  const c = await call("/api/auth/register", { name: "Cliente teste", email: customerEmail.toUpperCase(), password, role: "CUSTOMER" });
  assert.equal(c.status, 201); customerCookie = cookie(c);
  const customer = (await c.json()).user; assert.equal(customer.email, customerEmail); assert.equal(customer.role, "CUSTOMER"); assert.equal(customer.passwordHash, undefined);
  const p = await call("/api/auth/register", { name: "Álvaro teste " + suffix, email: providerEmail, password, role: "PROVIDER", profession: "Técnico" });
  assert.equal(p.status, 201); providerCookie = cookie(p); providerSlug = (await p.json()).user.provider.slug;
  const record = await db.user.findUniqueOrThrow({ where: { email: providerEmail } }); assert.match(record.passwordHash, /^scrypt\$/);
  const token = providerCookie.split("=")[1]; const session = await db.session.findUnique({ where: { tokenHash: createHash("sha256").update(token).digest("hex") } }); assert.ok(session);
  assert.equal((await call("/api/auth/register", { name: "Duplicado", email: customerEmail, password, role: "CUSTOMER" })).status, 409);
});
test("publicação valida origem, sessão, papel e dados", async () => {
  const body = { title: "Reparo eletrônico " + suffix, description: "Serviço de teste da API.", category: "informatica", priceCents: 9000, durationMinutes: 45 };
  assert.equal((await call("/api/services", body, providerCookie, "https://example.invalid")).status, 403);
  assert.equal((await call("/api/services", body)).status, 401);
  assert.equal((await call("/api/services", body, customerCookie)).status, 403);
  assert.equal((await call("/api/services", { ...body, priceCents: -1 }, providerCookie)).status, 422);
  const result = await call("/api/services", body, providerCookie); assert.equal(result.status, 201);
  serviceId = (await result.json()).service.id; assert.ok(await db.service.findUnique({ where: { id: serviceId } }));
});
test("catálogo lê serviços reais, normaliza acentos e retorna perfis individuais", async () => {
  const result = await call("/api/services?q=" + encodeURIComponent("alvaro " + suffix) + "&category=informatica");
  assert.equal(result.status, 200); assert.ok((await result.json()).services.some((item: { id: string }) => item.id === serviceId));
  const profile = await call("/api/providers/" + providerSlug); assert.equal(profile.status, 200);
  assert.ok((await profile.json()).provider.services.some((item: { id: string }) => item.id === serviceId));
  assert.equal((await call("/api/providers/inexistente")).status, 404);
});
test("logout revoga sessão; login verifica senha e cria nova sessão", async () => {
  const session = await call("/api/auth/session", undefined, providerCookie); assert.equal((await session.json()).user.role, "PROVIDER");
  assert.equal((await call("/api/auth/logout", {}, providerCookie)).status, 200);
  assert.equal((await (await call("/api/auth/session", undefined, providerCookie)).json()).user, null);
  assert.equal((await call("/api/auth/login", { email: providerEmail, password: "senha-incorreta-123" })).status, 401);
  const login = await call("/api/auth/login", { email: providerEmail, password }); assert.equal(login.status, 200); providerCookie = cookie(login);
  assert.equal((await (await call("/api/auth/session", undefined, providerCookie)).json()).user.role, "PROVIDER");
});
test("limite de tentativas de login permanece no banco", async () => {
  for (let i = 0; i < 5; i++) assert.equal((await call("/api/auth/login", { email: customerEmail, password: "senha-incorreta-123" })).status, 401);
  assert.equal((await call("/api/auth/login", { email: customerEmail, password })).status, 429);
});

test("health consulta PostgreSQL e retorna identificador de requisição", async () => {
  const first = await call("/api/health");
  assert.equal(first.status, 200); assert.deepEqual(await first.json(), { status: "ok", mode: "database", database: "ready" });
  const id = first.headers.get("x-request-id"); assert.match(id ?? "", /^[0-9a-f-]{36}$/);
  const second = await call("/api/auth/session");
  assert.notEqual(second.headers.get("x-request-id"), id);
});
