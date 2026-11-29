import test from "node:test";
import assert from "node:assert/strict";
import { hashPassword, verifyPassword, validPassword } from "../src/lib/password";
test("hash tem salt independente e verifica somente a senha correta", async () => {
  const password = "senha-ficticia-para-teste";
  const first = await hashPassword(password);
  const second = await hashPassword(password);
  assert.notEqual(first, second);
  assert.ok(!first.includes(password));
  assert.equal(await verifyPassword(password, first), true);
  assert.equal(await verifyPassword("outra-senha-ficticia", first), false);
});
test("rejeita hashes malformados e senhas fora dos limites", async () => {
  assert.equal(validPassword("curta"), false);
  assert.equal(validPassword("á".repeat(70)), false);
  assert.equal(await verifyPassword("senha-ficticia-para-teste", "hash-invalido"), false);
  await assert.rejects(hashPassword("curta"));
});
