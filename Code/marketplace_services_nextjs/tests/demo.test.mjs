import test from "node:test";
import assert from "node:assert/strict";
import { demoItems, totalCents, money, validMethod, validateDraft } from "../src/lib/demo.mjs";
test("resumo compartilhado de 80 reais", () => {
  assert.equal(totalCents(demoItems), 8000);
  assert.match(money(8000), /80,00/);
  assert.equal(totalCents([]), 0);
});
test("preços inválidos e total inseguro", () => {
  for (const priceCents of [-1, 1.5, Infinity, NaN, "100"]) assert.throws(() => totalCents([{ priceCents }]), RangeError);
  assert.throws(() => totalCents([{ priceCents: Number.MAX_SAFE_INTEGER }, { priceCents: 1 }]), RangeError);
});
test("somente métodos de demonstração conhecidos", () => {
  for (const method of ["Cartão de crédito", "Boleto", "PIX"]) assert.equal(validMethod(method), true);
  for (const method of ["", "cash", null]) assert.equal(validMethod(method), false);
});
const draft = { title: "Reparo", category: "Informática", description: "Exemplo fictício", price: "80.50", time: "2 horas" };
test("rascunho válido", () => {
  assert.equal(validateDraft(draft), null);
  assert.equal(validateDraft({ ...draft, price: "0.01" }), null);
});
test("rascunhos incompletos, categorias e preços inválidos", () => {
  for (const price of ["", "0", "-1", "NaN", "Infinity", "1e3", "1.234", "999999999999999999999"]) assert.ok(validateDraft({ ...draft, price }));
  assert.ok(validateDraft({ ...draft, category: "Outra" }));
  assert.ok(validateDraft({ ...draft, title: " " }));
  assert.ok(validateDraft({ ...draft, description: "x".repeat(2001) }));
});
