import "dotenv/config";
import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createDatabase } from "../../src/lib/db";
const base = process.env.API_BASE_URL || "http://127.0.0.1:3000";
const origin = new URL(base).origin, suffix = randomUUID();
const db = createDatabase();
const emails = ["customer-a","customer-b","provider","outsider"].map(name => name + "-" + suffix + "@example.invalid");
let customerA = "", customerB = "", provider = "", outsider = "", serviceId = "", requestA = "", requestB = "", bookingWinner = "", bookingLoser = "";
async function call(path: string, cookie = "", body?: unknown, method = body === undefined ? "GET" : "POST") {
  return fetch(base + path, { method, headers: { ...(cookie ? { Cookie: cookie } : {}), ...(method !== "GET" ? { Origin: origin, "Content-Type": "application/json" } : {}) }, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) });
}
async function register(email: string, role: "CUSTOMER" | "PROVIDER") {
  const response = await call("/api/auth/register", "", { name: email.split("@")[0], email, password: "senha-integracao-ficticia", role, ...(role === "PROVIDER" ? { profession: "Técnico" } : {}) });
  assert.equal(response.status, 201);
  const header = response.headers.get("set-cookie"); assert.ok(header); return header.split(";")[0];
}
async function expectRequest(response: Response, status: number) {
  if (response.status !== status) throw new Error("HTTP " + response.status + " esperado " + status + ": " + (await response.text()).slice(0, 500));
  return (await response.json()).request;
}
before(async () => {
  [customerA, customerB, provider, outsider] = await Promise.all([register(emails[0], "CUSTOMER"), register(emails[1], "CUSTOMER"), register(emails[2], "PROVIDER"), register(emails[3], "PROVIDER")]);
  const result = await call("/api/services", provider, { title: "Serviço concorrente " + suffix, description: "Fixture de concorrência.", category: "informatica", priceCents: 10000, durationMinutes: 60 });
  assert.equal(result.status, 201); serviceId = (await result.json()).service.id;
});
after(async () => {
  try {
    const users = await db.user.findMany({ where: { email: { in: emails } }, select: { id: true, provider: { select: { id: true } } } });
    const userIds = users.map(user => user.id);
    const providers = users.flatMap(user => user.provider ? [user.provider.id] : []);
    const requests = await db.serviceRequest.findMany({ where: { OR: [{ customerId: { in: userIds } }, { service: { providerId: { in: providers } } }] }, select: { id: true } });
    const ids = requests.map(item => item.id);
    await db.statusEvent.deleteMany({ where: { requestId: { in: ids } } });
    await db.review.deleteMany({ where: { requestId: { in: ids } } });
    await db.booking.deleteMany({ where: { requestId: { in: ids } } });
    await db.quote.deleteMany({ where: { requestId: { in: ids } } });
    await db.serviceRequest.deleteMany({ where: { id: { in: ids } } });
    await db.service.deleteMany({ where: { providerId: { in: providers } } });
    await db.providerProfile.deleteMany({ where: { id: { in: providers } } });
    await db.user.deleteMany({ where: { id: { in: userIds } } });
  } finally { await db.$disconnect(); }
});
test("solicitação auditada e acesso restrito a participantes", async () => {
  const body = { serviceId, description: "Preciso verificar um equipamento de teste." };
  assert.equal((await call("/api/requests", provider, body)).status, 403);
  assert.equal((await call("/api/requests", "", body)).status, 401);
  const a = await expectRequest(await call("/api/requests", customerA, body), 201); requestA = a.id;
  const b = await expectRequest(await call("/api/requests", customerB, body), 201); requestB = b.id;
  assert.equal(a.status, "REQUESTED"); assert.equal(a.events.length, 1); assert.equal(a.events[0].fromStatus, null); assert.equal(a.events[0].toStatus, "REQUESTED");
  assert.equal((await call("/api/requests/" + requestA, customerB)).status, 404);
  assert.equal((await call("/api/requests/" + requestA, outsider)).status, 404);
  const list = await call("/api/requests", customerA); assert.equal(list.status, 200); assert.ok(!(await list.json()).requests.some((item: { id: string }) => item.id === requestB));
});
test("dois aceites concorrentes resultam em um orçamento aceito", async () => {
  const body = { priceCents: 15000, description: "Orçamento de teste." };
  assert.equal((await call("/api/requests/" + requestA + "/quotes", outsider, body)).status, 404);
  assert.equal((await call("/api/requests/" + requestA + "/quotes", customerA, body)).status, 403);
  const a = await expectRequest(await call("/api/requests/" + requestA + "/quotes", provider, body), 201);
  assert.equal(a.status, "QUOTED");
  const b = await expectRequest(await call("/api/requests/" + requestA + "/quotes", provider, { ...body, priceCents: 16000 }), 201);
  assert.equal(b.quotes.length, 2);
  assert.equal((await call("/api/quotes/" + b.quotes[0].id + "/accept", customerB, {})).status, 404);
  const results = await Promise.all(b.quotes.map((quote: { id: string }) => call("/api/quotes/" + quote.id + "/accept", customerA, {})));
  assert.deepEqual(results.map(response => response.status).sort(), [200, 409]);
  assert.equal(await db.quote.count({ where: { requestId: requestA, status: "ACCEPTED" } }), 1);
  assert.equal(await db.statusEvent.count({ where: { requestId: requestA, toStatus: "ACCEPTED" } }), 1);
  const other = await expectRequest(await call("/api/requests/" + requestB + "/quotes", provider, body), 201);
  await expectRequest(await call("/api/quotes/" + other.quotes[0].id + "/accept", customerB, {}), 200);
});
test("agendamentos concorrentes bloqueiam sobreposição e preservam rollback", async () => {
  const startsAt = new Date(Date.now() + 3 * 86400000); startsAt.setSeconds(0, 0);
  const results = await Promise.all([call("/api/requests/" + requestA + "/booking", customerA, { startsAt: startsAt.toISOString() }), call("/api/requests/" + requestB + "/booking", customerB, { startsAt: startsAt.toISOString() })]);
  assert.deepEqual(results.map(response => response.status).sort(), [201, 409]);
  const winnerIsA = results[0].status === 201; bookingWinner = winnerIsA ? requestA : requestB; bookingLoser = winnerIsA ? requestB : requestA;
  const loser = await db.serviceRequest.findUniqueOrThrow({ where: { id: bookingLoser } }); assert.equal(loser.status, "ACCEPTED");
  assert.equal(await db.booking.count({ where: { requestId: bookingLoser } }), 0);
  assert.equal(await db.statusEvent.count({ where: { requestId: bookingLoser, toStatus: "SCHEDULED" } }), 0);
  await expectRequest(await call("/api/requests/" + bookingLoser + "/booking", winnerIsA ? customerB : customerA, { startsAt: new Date(startsAt.getTime() + 3600000).toISOString() }), 201);
});
test("máquina de estados, avaliação e cancelamento exigem regras de negócio", async () => {
  const owner = bookingWinner === requestA ? customerA : customerB;
  const loserOwner = bookingLoser === requestA ? customerA : customerB;
  assert.equal((await call("/api/requests/" + bookingWinner + "/review", owner, { rating: 5, comment: "Antes da conclusão" })).status, 409);
  assert.equal((await call("/api/requests/" + bookingWinner + "/status", provider, { status: "COMPLETED" }, "PATCH")).status, 409);
  assert.equal((await call("/api/requests/" + bookingWinner + "/status", owner, { status: "IN_PROGRESS" }, "PATCH")).status, 409);
  await expectRequest(await call("/api/requests/" + bookingWinner + "/status", provider, { status: "IN_PROGRESS" }, "PATCH"), 200);
  const completed = await expectRequest(await call("/api/requests/" + bookingWinner + "/status", provider, { status: "COMPLETED" }, "PATCH"), 200);
  assert.equal(completed.status, "COMPLETED");
  assert.deepEqual(completed.events.map((event: { toStatus: string }) => event.toStatus), ["REQUESTED","QUOTED","ACCEPTED","SCHEDULED","IN_PROGRESS","COMPLETED"]);
  assert.equal((await call("/api/requests/" + bookingWinner + "/review", provider, { rating: 5, comment: "Inválida" })).status, 403);
  assert.equal((await call("/api/requests/" + bookingWinner + "/review", owner, { rating: 6, comment: "Inválida" })).status, 422);
  await expectRequest(await call("/api/requests/" + bookingWinner + "/review", owner, { rating: 5, comment: "Avaliação de teste" }), 201);
  assert.equal((await call("/api/requests/" + bookingWinner + "/review", owner, { rating: 4, comment: "Duplicada" })).status, 409);
  assert.equal((await call("/api/requests/" + bookingWinner + "/status", owner, { status: "CANCELLED" }, "PATCH")).status, 409);
  const cancelled = await expectRequest(await call("/api/requests/" + bookingLoser + "/status", loserOwner, { status: "CANCELLED" }, "PATCH"), 200);
  assert.equal(cancelled.status, "CANCELLED"); assert.equal(cancelled.booking.status, "CANCELLED");
});
