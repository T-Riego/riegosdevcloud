import { expect, test } from "@playwright/test";

test("a abertura e os links funcionam mesmo com o modelo 3D pendente", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let resume;
  const pending = new Promise((resolve) => { resume = resolve; });
  await page.route("**/duotone.glb.pack", async (route) => {
    await pending;
    await route.continue();
  });
  const model = page.waitForRequest("**/duotone.glb.pack");
  try {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await model;
    await expect(page.locator("[data-pre-mark]")).toHaveCount(0);
    await expect(page.locator("#topo .cutu-static")).toHaveCSS("opacity", "1");
    await page.getByRole("link", { name: "Ver demonstração", exact: true }).click({ trial: true });
  } finally {
    resume();
  }
  await expect(page.locator(".cutu-canvas canvas")).toBeVisible({ timeout: 12000 });
  await expect(page.locator("#topo .cutu-static")).toHaveCSS("opacity", "0", { timeout: 12000 });
});

test("economia de dados evita a cena e mantém a demonstração", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "connection", { value: { saveData: true } });
  });
  const heavy = [];
  page.on("request", (request) => {
    if (/duotone\.glb|SceneCanvas-|Playground-|\.mp4/.test(request.url())) heavy.push(request.url());
  });
  await page.goto("/");
  await expect(page.locator("#hero-title")).toBeVisible();
  await expect(page.locator("[data-pre-mark]")).toHaveCount(0);
  await expect(page.locator("#topo .cutu-static")).toHaveCSS("opacity", "1");
  await expect(page.getByRole("button", { name: "Reproduzir demonstração", exact: true })).toBeEnabled();
  expect(heavy).toEqual([]);
});

test("o primeiro toque ativa o 3D sem carregar a física na abertura mobile", async ({ browser, baseURL }) => {
  const page = await browser.newPage({
    baseURL, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
  });
  const files = [];
  page.on("request", (request) => {
    if (/duotone\.glb|SceneCanvas-|Playground-/.test(request.url())) files.push(request.url());
  });
  await page.goto("/");
  await expect(page.locator("#hero-title")).toBeVisible();
  await expect(page.locator("[data-pre-mark]")).toHaveCount(0);
  expect(files).toEqual([]);
  const box = await page.locator("#topo .cutu-anchor").boundingBox();
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page.locator(".cutu-canvas canvas")).toBeVisible({ timeout: 12000 });
  await expect.poll(() => files.some((file) => file.includes("Playground-"))).toBe(true);
  expect(files.filter((file) => file.includes("duotone.glb"))).toHaveLength(1);
  await page.close();
});
