import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { chromium } from "playwright";
const browser = await chromium.launch({ headless: true });
const base = process.env.API_BASE_URL || "http://127.0.0.1:3000", suffix = randomUUID();
const customer = await browser.newContext({ timezoneId: "UTC", viewport: {width:360,height:900} }), provider = await browser.newContext({ timezoneId: "UTC",viewport:{width:1440,height:900} });
const c = await customer.newPage(), p = await provider.newPage();
const title = "Serviço E2E " + suffix;
async function register(context, role) {
  const result = await context.request.post(base + "/api/auth/register", { headers: { Origin: base }, data: { name: role + " " + suffix, email: role.toLowerCase() + "-" + suffix + "@example.invalid", password: "senha-ficticia-e2e-123", role, ...(role === "PROVIDER" ? { profession: "Técnico E2E" } : {}) } });
  assert.equal(result.status(), 201, await result.text()); return (await result.json()).user;
}
async function waitStatus(page, status) { await page.getByTestId("request-status").filter({ hasText: status }).waitFor(); }
try {
  await register(customer, "CUSTOMER"); const user = await register(provider, "PROVIDER");
  const service = await provider.request.post(base + "/api/services", { headers: { Origin: base }, data: { title, description: "Serviço fictício de teste da jornada.", category: "informatica", priceCents: 9000, durationMinutes: 60 } }); assert.equal(service.status(), 201, await service.text());
  await c.goto(base + "/profile/" + user.provider.slug);
  await c.getByRole("link", { name: "Solicitar serviço" }).click();
  await c.getByLabel("Descrição da necessidade").fill("Preciso de um serviço de teste fictício."); await c.getByRole("button", { name: "Enviar solicitação" }).click();
  await c.waitForURL(/\/requests\/[0-9a-f-]+$/); const detail = c.url(); await waitStatus(c, "Solicitado");
  await p.goto(base + "/requests"); await p.getByRole("link", { name: title }).click();
  await p.getByRole("list", {name:"Progresso da contratação"}).waitFor();
  await p.getByRole("button",{name:"Cancelar solicitação"}).click(); await p.getByRole("dialog").waitFor(); await p.getByRole("button",{name:"Manter solicitação"}).click(); await p.getByRole("dialog").waitFor({state:"hidden"});
  await p.getByLabel("Valor do orçamento (R$)").fill("95.50"); await p.getByLabel("Descrição do orçamento").fill("Orçamento fictício com atendimento."); await p.getByRole("button", { name: "Enviar orçamento" }).click(); await waitStatus(p, "Orçado");
  await c.goto(detail); await c.getByRole("button", { name: "Aceitar orçamento" }).click(); await waitStatus(c, "Aceito");
  await c.getByLabel("Data e hora de início (horário local)").fill(new Date(Date.now() + 3*86400000).toISOString().slice(0,16)); await c.getByRole("button", { name: "Confirmar agendamento" }).click(); await waitStatus(c, "Agendado");
  await p.goto(detail); await p.getByRole("button", { name: "Iniciar serviço" }).click(); await waitStatus(p, "Em andamento"); await p.getByRole("button", { name: "Concluir serviço" }).click(); await waitStatus(p, "Concluído");
  await c.goto(detail); await c.getByLabel("Nota").selectOption("5"); await c.getByLabel("Comentário").fill("Avaliação fictícia do teste E2E."); await c.getByRole("button", { name: "Publicar avaliação" }).click(); await c.getByText("Nota 5/5 · Avaliação fictícia do teste E2E.").waitFor();
  await c.getByRole("heading", { name: "Histórico de status" }).waitFor();
  assert.equal(await c.getByRole("list",{name:"Progresso da contratação"}).locator("[aria-current=step]").innerText(),"6\nConcluído");
  for(const page of [c,p])assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
  const {mkdir}=await import("node:fs/promises"); await mkdir("/tmp/marketplace-ui",{recursive:true}); await c.screenshot({path:"/tmp/marketplace-ui/database-360-request.png",fullPage:true}); await p.screenshot({path:"/tmp/marketplace-ui/database-1440-request.png",fullPage:true});
  await c.goto(base + "/profile/" + user.provider.slug); await c.getByText("Avaliação: 5/5 · Avaliação fictícia do teste E2E.").waitFor();
  console.log("Solicitação, orçamento, aceite, agenda, conclusão e avaliação validados no Chromium com PostgreSQL.");
} catch (error) { console.error("Falha no E2E de domínio", c.url(), p.url()); throw error; } finally { await browser.close(); }
