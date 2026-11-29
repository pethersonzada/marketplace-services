import "dotenv/config";
import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createDatabase } from "../../src/lib/db";
import { verifyPassword } from "../../src/lib/password";

const db = createDatabase();
const suffix = randomUUID();
let customerId = "", userId = "", providerId = "", categoryId = "", serviceId = "", requestA = "", requestB = "";
before(async () => {
  customerId = (await db.user.create({ data: { email: `cliente-${suffix}@example.invalid`, displayName: "Cliente teste", role: "CUSTOMER", passwordHash: "fixture-nao-autenticavel" } })).id;
  userId = (await db.user.create({ data: { email: `prestador-${suffix}@example.invalid`, displayName: "Prestador teste", role: "PROVIDER", passwordHash: "fixture-nao-autenticavel" } })).id;
  providerId = (await db.providerProfile.create({ data: { userId, slug: suffix, profession: "Teste" } })).id;
  categoryId = (await db.category.create({ data: { slug: suffix, name: suffix } })).id;
  serviceId = (await db.service.create({ data: { providerId, categoryId, title: "Serviço teste", description: "Fixture", priceCents: 1000, durationMinutes: 60 } })).id;
  requestA = (await db.serviceRequest.create({ data: { customerId, serviceId, description: "Solicitação A" } })).id;
  requestB = (await db.serviceRequest.create({ data: { customerId, serviceId, description: "Solicitação B" } })).id;
});
after(async () => {
  const ids = [requestA, requestB].filter(Boolean);
  try {
    await db.statusEvent.deleteMany({ where: { requestId: { in: ids } } });
    await db.review.deleteMany({ where: { requestId: { in: ids } } });
    await db.booking.deleteMany({ where: { requestId: { in: ids } } });
    await db.quote.deleteMany({ where: { requestId: { in: ids } } });
    await db.serviceRequest.deleteMany({ where: { id: { in: ids } } });
    if (serviceId) await db.service.deleteMany({ where: { id: serviceId } });
    if (providerId) await db.providerProfile.deleteMany({ where: { id: providerId } });
    if (categoryId) await db.category.deleteMany({ where: { id: categoryId } });
    await db.user.deleteMany({ where: { id: { in: [customerId, userId].filter(Boolean) } } });
  } finally { await db.$disconnect(); }
});
test("seed repetível cria contas, categorias e serviços fictícios", async () => {
  const user = await db.user.findUniqueOrThrow({ where: { email: "cliente@example.invalid" } });
  assert.equal(user.role, "CUSTOMER");
  assert.equal(await verifyPassword(process.env.SEED_DEMO_PASSWORD ?? "", user.passwordHash), true);
  assert.equal(await db.providerProfile.count({ where: { slug: { in: ["lia-demo","bruno-demo","ana-demo"] } } }), 3);
  assert.equal(await db.service.count({ where: { provider: { slug: { in: ["lia-demo","bruno-demo","ana-demo"] } } } }), 3);
});
test("banco rejeita preço negativo e referência inexistente", async () => {
  await assert.rejects(db.service.create({ data: { providerId, categoryId, title: "Inválido", description: "Fixture", priceCents: -1, durationMinutes: 60 } }));
  await assert.rejects(db.service.create({ data: { providerId, categoryId: randomUUID(), title: "Inválido FK", description: "Fixture", priceCents: 100, durationMinutes: 60 } }));
});
test("índice parcial impede dois orçamentos aceitos", async () => {
  const data = { requestId: requestA, priceCents: 2000, description: "Orçamento", status: "ACCEPTED" as const };
  await db.quote.create({ data });
  await assert.rejects(db.quote.create({ data }));
  assert.equal(await db.quote.count({ where: { requestId: requestA, status: "ACCEPTED" } }), 1);
});
test("exclusão impede sobreposição e permite reservas adjacentes", async () => {
  const start = new Date("2035-01-01T10:00:00Z"), end = new Date("2035-01-01T11:00:00Z");
  await db.booking.create({ data: { providerId, requestId: requestA, startsAt: start, endsAt: end } });
  await assert.rejects(db.booking.create({ data: { providerId, requestId: requestB, startsAt: new Date("2035-01-01T10:30:00Z"), endsAt: new Date("2035-01-01T11:30:00Z") } }));
  await db.booking.create({ data: { providerId, requestId: requestB, startsAt: end, endsAt: new Date("2035-01-01T12:00:00Z") } });
  assert.equal(await db.booking.count({ where: { providerId } }), 2);
});
test("banco restringe avaliação entre 1 e 5 e uma por solicitação", async () => {
  await assert.rejects(db.review.create({ data: { requestId: requestA, rating: 6, comment: "Inválida" } }));
  await db.review.create({ data: { requestId: requestA, rating: 5, comment: "Fixture" } });
  await assert.rejects(db.review.create({ data: { requestId: requestA, rating: 4, comment: "Duplicada" } }));
});
