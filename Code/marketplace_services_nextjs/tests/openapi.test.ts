import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
test("OpenAPI documenta todos os métodos HTTP implementados", () => {
  const doc = JSON.parse(readFileSync(new URL("../../../docs/openapi.json", import.meta.url), "utf8"));
  const root = new URL("../src/app/api/", import.meta.url);
  function scan(dir: URL, relative = ""): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
      const path = join(relative, entry.name);
      if (entry.isDirectory()) return scan(new URL(entry.name + "/", dir), path);
      if (entry.name !== "route.ts") return [];
      const route = "/api/" + relative.replaceAll(/\[([^\]]+)\]/g, "{$1}");
      return [...readFileSync(new URL(entry.name, dir), "utf8").matchAll(/export async function (GET|POST|PATCH|DELETE|PUT)\(/g)].map(match => match[1].toLowerCase() + " " + route);
    });
  }
  const documented = Object.entries(doc.paths).flatMap(([path, methods]) => Object.keys(methods as object).map(method => method + " " + path));
  assert.deepEqual(documented.sort(), scan(root).sort());
  assert.equal(doc.components.securitySchemes.sessionCookie.name, "marketplace_session");
  for (const methods of Object.values(doc.paths)) for (const operation of Object.values(methods as Record<string, {responses: object}>)) assert.ok(Object.keys(operation.responses).some(code => code.startsWith("2")));
});
