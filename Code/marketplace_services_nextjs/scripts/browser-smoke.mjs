import assert from "node:assert/strict";
import { chromium } from "playwright";
const browser = await chromium.launch({ headless: true });
try {
  for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
    const page = await browser.newPage({ viewport });
    const base = process.env.BASE_URL || "http://localhost:3000";
    await page.goto(base + "/home");
    await page.getByRole("searchbox", { name: "Buscar prestadores" }).fill("italo");
    await page.getByRole("button", { name: "Buscar", exact: true }).click();
    await page.waitForURL("**/service-providers?**");
    await page.getByRole("link", { name: /Ítalo Santos/ }).click();
    await page.waitForURL("**/profile/italo-santos");
    await page.getByRole("heading", { name: "Ítalo Santos" }).waitFor();
    const missing = await page.goto(base + "/profile/inexistente");
    assert.equal(missing.status(), 404);
    await page.goto(base + "/category");
    await page.getByRole("link", { name: "Saúde e bem-estar" }).click();
    await page.getByRole("link", { name: /Rita Torres/ }).waitFor();
    await page.getByRole("link", { name: /Johnny Bravo/ }).waitFor();
    assert.equal(await page.getByRole("link", { name: /Walter White/ }).count(), 0);
    await page.goto(base + "/cleaning-and-care");
    await page.getByRole("link", { name: "Ver prestadores da categoria" }).click();
    await page.getByText("Nenhum prestador encontrado.", { exact: false }).waitFor();
    await page.close();
  }
  console.log("Navegação do catálogo validada em desktop e mobile.");
} finally { await browser.close(); }
