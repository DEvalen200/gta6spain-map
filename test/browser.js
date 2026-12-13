import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { once } from "node:events";
import { createPreview } from "../server.js";

async function checkViewer(browser, origin, width) {
  const page = await browser.newPage({ viewport: { width, height: 850 } });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (!response.ok()) errors.push(response.url());
  });
  await page.route("**/*", (route) => {
    const url = route.request().url();
    if (new URL(url).origin === origin) return route.continue();
    errors.push(url);
    return route.abort();
  });
  const click = (name) => page.getByRole("button", { name }).click();
  await page.goto(origin);
  await click(/Todo el mapa/);
  const pins = page.locator(".pin");
  assert.equal(await pins.count(), 6);
  assert.equal(
    await page.locator("body").evaluate((body) => body.scrollWidth),
    width,
  );
  await page.locator("#sort").selectOption("cash");
  assert.match(
    await page.locator("#results button").first().innerText(),
    /Taller/,
  );
  await page.locator('.pin[title="Mercado"]').click();
  await click("Marcar como visitado");
  await page.reload();
  await click(/Capítulo 2/);
  assert.equal(await page.locator("#results button").count(), 2);
  await page.locator("#results button").filter({ hasText: "Mercado" }).click();
  assert.equal(
    await page.locator("#visit").getAttribute("aria-pressed"),
    "true",
  );
  await page.keyboard.press("Escape");
  await click("Vehículos");
  await page.getByText("Furgoneta", { exact: true }).waitFor();
  await click("Filtros");
  await page.getByLabel("Ocultar lugares visitados").check();
  assert.equal(await pins.count(), 2);
  await page.getByLabel("Nivel A").uncheck();
  assert.equal(await pins.count(), 1);
  assert.deepEqual(errors, []);
  await page.close();
  console.log("Viewer passed at width", width);
}

const server = createPreview().listen(0, "127.0.0.1");
await once(server, "listening");
let browser;
try {
  browser = await chromium.launch({ channel: "chrome" });
  for (const width of [1366, 390, 320])
    await checkViewer(
      browser,
      "http://127.0.0.1:" + server.address().port,
      width,
    );
} finally {
  await browser?.close();
  server.close();
}
