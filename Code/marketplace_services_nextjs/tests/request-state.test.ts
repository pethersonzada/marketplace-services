import test from "node:test";
import assert from "node:assert/strict";
import { canTransition } from "../src/modules/requests/state";
test("transições válidas exigem ator correto", () => {
  assert.equal(canTransition("REQUESTED", "QUOTED", "PROVIDER"), true);
  assert.equal(canTransition("QUOTED", "ACCEPTED", "CUSTOMER"), true);
  assert.equal(canTransition("ACCEPTED", "SCHEDULED", "CUSTOMER"), true);
  assert.equal(canTransition("SCHEDULED", "IN_PROGRESS", "PROVIDER"), true);
  assert.equal(canTransition("IN_PROGRESS", "COMPLETED", "PROVIDER"), true);
  assert.equal(canTransition("QUOTED", "ACCEPTED", "PROVIDER"), false);
  assert.equal(canTransition("SCHEDULED", "IN_PROGRESS", "CUSTOMER"), false);
});
test("salto de estado, regressão e alterações em estados terminais são proibidos", () => {
  assert.equal(canTransition("REQUESTED", "COMPLETED", "PROVIDER"), false);
  assert.equal(canTransition("ACCEPTED", "QUOTED", "PROVIDER"), false);
  assert.equal(canTransition("COMPLETED", "CANCELLED", "CUSTOMER"), false);
  assert.equal(canTransition("CANCELLED", "REQUESTED", "CUSTOMER"), false);
  assert.equal(canTransition("SCHEDULED", "CANCELLED", "CUSTOMER"), true);
  assert.equal(canTransition("IN_PROGRESS", "CANCELLED", "PROVIDER"), false);
});
