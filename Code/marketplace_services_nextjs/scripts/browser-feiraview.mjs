import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
import {chromium} from "playwright";

const browser = await chromium.launch();
const base = process.env.API_BASE_URL || process.env.BASE_URL || "http://127.0.0.1:3000";
const mode = process.env.MARKETPLACE_MODE === "database" ? "database" : "demo";
const output = "/tmp/feira-review";

function luminance(hex) {
  assert.match(hex, /^#[0-9a-f]{6}$/i);
  const c = hex.slice(1).match(/../g).map(x => parseInt(x, 16) / 255)
    .map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  return c[0] * .2126 + c[1] * .7152 + c[2] * .0722;
}
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((a, b) => b - a);
  return (hi + .05) / (lo + .05);
}
await mkdir(output, {recursive: true});
try {
  for (const viewport of [{width: 1366, height: 768}, {width: 390, height: 844}]) {
    const page = await browser.newPage({viewport, deviceScaleFactor: 1, reducedMotion: "reduce"});
    try {
      const response = await page.goto(base + "/home", {waitUntil: "networkidle"});
      assert.equal(response.status(), 200);
      await page.evaluate(() => document.fonts.ready);
      const search = page.getByRole("searchbox", {name: "Buscar prestadores"});
      const cards = page.locator(".market-providers .provider-card");
      const categories = page.locator(".market-categories .category-card");
      // Keep screenshots available even when a later assertion fails.
      await page.screenshot({path: output + "/" + mode + "-" + viewport.width + "x" + viewport.height + ".png", fullPage: false, animations: "disabled"});
      await page.screenshot({path: output + "/" + mode + "-" + viewport.width + "-full.png", fullPage: true, animations: "disabled"});
      await search.waitFor({state: "visible"});
      const bounds = await search.boundingBox();
      assert.ok(bounds && bounds.y >= 0 && bounds.y + bounds.height <= viewport.height, "Busca fora da primeira tela");
      assert.equal(await categories.count(), 8);
      assert.equal(await cards.count(), 3);
      assert.equal(await page.locator(".market-guide ol li").count(), 4);
      assert.equal(await cards.locator(".status-badge,.tag,.provider-description,.provider-bottom,.listing-open").count(), 0);
      const hrefs = await categories.evaluateAll(nodes => nodes.map(node => node.getAttribute("href")));
      assert.equal(new Set(hrefs).size, hrefs.length);
      for (const href of hrefs) assert.ok(new URL(href, base).searchParams.get("category"));
      const geometry = await page.evaluate(() => {
        const title = document.querySelector("#market-title");
        const grid = document.querySelector(".market-categories .category-grid");
        const scroll = document.querySelector(".category-scroll");
        const providerGrid = document.querySelector(".market-providers .profile-card-container");
        const tokens = getComputedStyle(document.documentElement);
        return {
          titleFits: title.scrollWidth <= title.clientWidth + 1,
          font: getComputedStyle(title).fontFamily,
          bodyFont: getComputedStyle(document.body).fontFamily,
          interLoaded: [...document.fonts].some(f => /inter/i.test(f.family) && f.status === "loaded"),
          horizontal: document.documentElement.scrollWidth <= innerWidth + 1,
          categoryFits: scroll.scrollWidth <= scroll.clientWidth + 1,
          categoryColumns: getComputedStyle(grid).gridTemplateColumns.split(" ").length,
          providerColumns: getComputedStyle(providerGrid).gridTemplateColumns.split(" ").length,
          motion: getComputedStyle(document.documentElement).scrollBehavior,
          colors: ["--brand", "--brand-hover", "--brand-soft", "--surface", "--ink", "--muted", "--bg"].map(k => tokens.getPropertyValue(k).trim()),
        };
      });
      assert.ok(geometry.titleFits && geometry.horizontal && geometry.categoryFits, JSON.stringify(geometry));
      assert.ok(geometry.interLoaded && geometry.font === geometry.bodyFont, JSON.stringify(geometry));
      assert.equal(geometry.categoryColumns, viewport.width === 390 ? 2 : 4);
      assert.equal(geometry.providerColumns, viewport.width === 390 ? 1 : 3);
      assert.equal(geometry.motion, "auto");
      const [brand, hover, soft, surface, ink, muted, bg] = geometry.colors;
      for (const [fg, background] of [[surface, brand], [hover, soft], [ink, surface], [muted, bg], ["#ffffff", "#302b83"], ["#e0e7ff", "#302b83"]]) {
        assert.ok(contrast(fg, background) >= 4.5, "Contraste insuficiente: " + fg + " / " + background);
      }
      for (const card of await cards.all()) {
        await card.scrollIntoViewIfNeeded();
        assert.ok(await card.isVisible());
        assert.ok(await card.locator(".listing-price").isVisible());
      }
      await categories.first().click();
      await page.waitForURL(url => url.pathname === "/service-providers" && Boolean(url.searchParams.get("category")));
      await page.goto(base + "/home");
      await search.fill("informatica");
      await page.getByRole("button", {name: "Buscar", exact: true}).click();
      await page.waitForURL(url => url.pathname === "/service-providers" && url.searchParams.get("q") === "informatica");
      console.log(mode + " " + viewport.width + "px: layout, categorias, prestadores, contraste e navegação aprovados.");
    } finally {
      await page.close();
    }
  }
} finally {
  await browser.close();
}
