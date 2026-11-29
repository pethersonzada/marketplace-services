import test from "node:test";
import assert from "node:assert/strict";
import { providers, categories, findProvider, searchProviders } from "../src/lib/catalog.mjs";
test("slugs únicos, categorias válidas e perfil correspondente", () => {
  assert.equal(new Set(providers.map(p => p.slug)).size, providers.length);
  for (const provider of providers) {
    assert.equal(findProvider(provider.slug), provider);
    assert.ok(categories.some(c => c.slug === provider.category));
  }
  assert.equal(findProvider("inexistente"), undefined);
});
test("busca ignora acentos, caixa e espaços", () => {
  assert.deepEqual(searchProviders({ query: "  ITALO santos " }).map(p => p.slug), ["italo-santos"]);
  assert.deepEqual(searchProviders({ query: "quimico" }).map(p => p.slug), ["walter-white"]);
  assert.deepEqual(searchProviders({ query: "INFORMATICA" }).map(p => p.slug), ["johnny-cash"]);
});
test("filtro combina categoria e consulta; resultados vazios são válidos", () => {
  assert.equal(searchProviders({ category: "saude" }).length, 2);
  assert.deepEqual(searchProviders({ category: "saude", query: "Rita" }).map(p => p.slug), ["rita-torres"]);
  assert.deepEqual(searchProviders({ category: "limpeza" }), []);
  assert.deepEqual(searchProviders({ category: "inexistente" }), []);
  assert.deepEqual(searchProviders({ query: "inexistente" }), []);
  assert.equal(searchProviders().length, providers.length);
});
