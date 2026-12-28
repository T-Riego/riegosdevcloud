import { expect, test } from "@playwright/test";

for (const javaScriptEnabled of [true, false]) {
  test(
    "identidade e contato em celular com JS " + javaScriptEnabled,
    async ({ browser, baseURL }) => {
      const context = await browser.newContext({
        baseURL,
        javaScriptEnabled,
        reducedMotion: "reduce",
        viewport: { width: 360, height: 800 },
      });
      const page = await context.newPage();
      const model = [];
      page.on("request", (request) => {
        if (request.url().includes("duotone.glb")) model.push(request.url());
      });
      const response = await page.goto("/");
      expect(response.headers()["x-robots-tag"]).toContain("noindex");
      if (javaScriptEnabled)
        await expect(page.locator("#hero-title")).toBeVisible();
      await expect(page.locator("h1")).toHaveCount(1);
      const message = async (selector) => new URL(await page.locator(selector).first().getAttribute("href")).searchParams.get("text");
      expect(await message('main a[href^="https://wa.me/"]')).toContain("projeto com a Riegos Dev");
      expect(await message('#onde a[href^="https://wa.me/"]')).toContain("Conecta Seguro");
      await page.locator('main a[href="/sobre"]').first().click();
      await expect(page).toHaveURL(/\/sobre$/);
      await expect(page.locator("h1")).toHaveText(/Sobre a\s*Riegos Dev/);
      await expect(page.locator("main")).toContainText(
        "Tiago Riêgo e Daniel Riêgo",
      );
      await expect(
        page.locator('a[href="mailto:contato@riegosdev.cloud"]'),
      ).toBeVisible();
      for (const [name, number] of [["Tiago", "5531988969661"], ["Daniel", "5531993789275"]]) {
        const link = page.getByRole("link", { name: "WhatsApp do " + name });
        await expect(link).toBeVisible();
        const destination = new URL(await link.getAttribute("href"));
        expect(destination.origin + destination.pathname).toBe("https://wa.me/" + number);
        expect(destination.searchParams.get("text")).toContain("um projeto com a Riegos Dev");
      }
      await page.locator('a[href="/#conecta-seguro"]').click();
      if (javaScriptEnabled)
        await expect(page.locator("#onde-title")).toBeVisible();
      await expect(page.locator("#conecta-seguro")).toContainText(
        "software da Riegos Dev",
      );
      expect(model).toEqual([]);
      await context.close();
    },
  );
}

test("o menu compacto conecta o portfólio às soluções e aos fluxos", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const openMenu = async () => page.getByRole("button", { name: "Abrir menu" }).click();
  const links = page.locator("#rd-links a");
  await expect(links.first()).toBeHidden();
  await openMenu();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Abrir menu" })).toBeFocused();
  await openMenu();
  await expect(links).toHaveText(["Sobre", "Soluções", "Automação", "Conecta Seguro", "Projetos"]);
  for (const link of await links.all()) await expect(link).toBeInViewport();
  await expect(page.locator(".riegos-project-copy svg.rd-arrow")).toHaveCount(10);
  await page.locator('#rd-links a[href="/solucoes"]').click();
  await expect(page).toHaveURL(/\/solucoes$/);
  await page.getByText("Meu sistema ficou difícil de manter").click();
  await expect(
    page.getByText("Conversar sobre o sistema atual", { exact: false }),
  ).toBeVisible();
  await openMenu();
  await page.locator('.inner-nav a[href="/automacao"]').click();
  await page.getByText("Loja virtual", { exact: true }).click();
  await expect(page.getByText("Carrinho abandonado")).toBeVisible();
  await page.getByText("Clínica", { exact: true }).click();
  await expect(page.getByText("Carrinho abandonado")).toBeHidden();
  await expect(page.locator("#clinica .flow li")).toHaveCount(5);
  await expect(page.getByText("Conferência final pela recepção")).toBeVisible();
  await expect(page.getByText("Consulta ao estoque")).toBeHidden();
  await expect(page.locator('.inner-nav a[href="/calculadora-rampa"]')).toHaveCount(0);
  await openMenu();
  await page.locator('.inner-nav a[href="/solucoes"]').click();
  await page.locator('#ferramentas a[href="/calculadora-rampa"]').click();
  await expect(page.locator("#result")).toHaveText("8,3333%");
});

test("a calculadora aceita vírgula e ponto e rejeita medidas inválidas", async ({
  page,
}) => {
  await page.goto("/calculadora-rampa");
  const result = page.locator("#result");
  await page.fill("#h", "0,75");
  await page.fill("#c", "12.5");
  await expect(result).toHaveText("6%");
  await page.selectOption("#target", "c");
  await expect(result).toHaveText("12,5 m");
  await page.fill("#i", "5");
  await expect(result).toHaveText("15 m");
  await page.selectOption("#target", "h");
  await expect(result).toHaveText("0,75 m");
  for (const invalid of ["", "0", "-2", "4,,2", "5m"]) {
    await page.fill("#c", invalid);
    await expect(result).toHaveText("—");
    await expect(page.locator("#c")).toHaveAttribute("aria-invalid", "true");
  }
  await page.click("#reset");
  await expect(result).toHaveText("0,3 m");
});

test("a integração faz parte da jornada entre soluções e demonstração", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/solucoes#orcamento");
  await page.locator('a[href="/automacao#exemplos"]').click();
  await expect(page.locator("#exemplos details[open]")).toContainText("FIPE");
  await page.locator('#exemplos a[href="/#conecta-seguro"]').click();
  await expect(page.locator("#conecta-seguro")).toBeInViewport();
});

for (const route of ["/sobre", "/solucoes", "/automacao", "/calculadora-rampa"]) {
  test("Pipop 3D interativo com pausa em " + route, async ({ page }) => {
    await page.setViewportSize({ width: 943, height: 730 });
    await page.goto(route);
    const canvas = page.locator(".pipop-live canvas");
    const control = page.getByRole("button", { name: "Interagir com o Pipop" });
    await expect(canvas).toBeVisible({ timeout: 15000 });
    const box = await control.boundingBox();
    expect(box.x).toBeGreaterThan(740);
    expect(box.width).toBeLessThan(105);
    await page.mouse.move(0, 240);
    await control.click();
    await control.press("Enter");
    await page.locator("#contato").scrollIntoViewIfNeeded();
    await expect(canvas).toHaveCount(0);
    await page.locator("h1").scrollIntoViewIfNeeded();
    await expect(canvas).toBeVisible();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(canvas).toHaveCount(0);
    await expect(control).toBeHidden();
    await expect(page.locator(".pipop-live img")).toBeVisible();
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(canvas).toBeVisible();
  });
}

test("menu estável e Pipop progressivo no celular", async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
  });
  let unlock;
  const gate = new Promise(resolve => { unlock = resolve; });
  await page.route("**/about-pipop-*.js", async route => {
    await gate;
    await route.continue();
  });
  await page.goto("/calculadora-rampa", { waitUntil: "commit" });
  const header = page.locator("header");
  await expect(header).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const before = await header.boundingBox();
  const formula = page.locator("#formula");
  const initialTop = (await formula.boundingBox()).y;
  unlock();
  const menu = page.getByRole("button", { name: "Abrir menu" });
  await expect(page.locator(".ramp")).toBeVisible();
  expect((await formula.boundingBox()).y).toBeCloseTo(initialTop, 0);
  await menu.tap();
  expect((await header.boundingBox()).height).toBe(before.height);
  await page.getByRole("button", { name: "Fechar menu" }).tap();
  const canvas = page.locator(".pipop-live canvas");
  await expect(canvas).toHaveCount(0);
  await page.getByRole("button", { name: "Interagir com o Pipop" }).tap();
  await expect(canvas).toBeVisible({ timeout: 15000 });
  await page.close();
});
