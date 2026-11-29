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
    await page.goto(base + "/login");
    await page.getByRole("button", { name: "Entrar na demonstração" }).click();
    await page.waitForURL("**/home");
    await page.goto(base + "/checkout");
    await page.getByText(/R\$\s*80,00/).waitFor();
    await page.getByRole("link", { name: "Continuar simulação" }).click();
    await page.getByText(/R\$\s*80,00/).waitFor();
    await page.getByRole("radio", { name: "PIX" }).check();
    await page.getByRole("button", { name: "Concluir demonstração" }).click();
    await page.getByRole("heading", { name: "Demonstração concluída" }).waitFor();
    await page.goto(base + "/provide");
    await page.getByLabel("Título do Serviço").fill("Reparo de exemplo");
    await page.getByLabel("Categoria").selectOption("Informática");
    await page.getByLabel("Descrição").fill("Serviço fictício para teste");
    await page.getByLabel("Preço Base (R$)").fill("80.50");
    await page.getByLabel("Tempo Médio").fill("2 horas");
    await page.getByRole("button", { name: "Validar demonstração" }).click();
    await page.getByRole("status").filter({ hasText: "Nenhum serviço foi publicado" }).waitFor();
    await page.close();
  }
  console.log("Navegação do catálogo e jornada demonstrativa validadas em desktop e mobile.");
} finally { await browser.close(); }
