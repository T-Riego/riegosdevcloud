import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const evidence = "validation/growth-gallery-mascot";
test.beforeAll(async () => {
  await mkdir(evidence, { recursive: true });
});

async function ready(page) {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("[data-pre-mark]")).toHaveCount(0, {
    timeout: 12000,
  });
}

test("preserva a abertura e a cena 3D com a galeria ampliada e sem dependências externas", async ({
  page,
}) => {
  const errors = [],
    missing = [],
    external = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400) missing.push(response.url());
  });
  await page.route("**/*", (route) => {
    if (!route.request().url().startsWith("http://127.0.0.1:5387")) {
      external.push(route.request().url());
      return route.abort();
    }
    return route.continue();
  });
  await ready(page);
  await expect(page.locator("canvas")).toHaveCount(1);
  const sections = await page
    .locator("main > section")
    .evaluateAll((sections) =>
      sections.map((section) => [
        section.id,
        section.offsetTop,
        section.offsetHeight,
      ]),
    );
  expect(sections.slice(0, 2)).toEqual([
    ["topo", 0, 881],
    ["onde", 881, 2073],
  ]);
  expect(sections[2].slice(0, 2)).toEqual(["projetos", 2954]);
  expect(sections[2][2]).toBeGreaterThan(1218);
  expect(sections.map((section) => section[0])).toEqual([
    "topo",
    "onde",
    "projetos",
    "growth",
    "contato",
  ]);
  expect([sections[4][0], sections[4][2]]).toEqual(["contato", 724]);
  const gap = await page.evaluate(
    () =>
      document.querySelector("#growth").getBoundingClientRect().top -
      document.querySelector("#projetos").getBoundingClientRect().bottom,
  );
  expect(Math.abs(gap)).toBeLessThan(0.01);
  await expect(page.locator("#projetos .riegos-project")).toHaveCount(5);
  expect(
    await page
      .locator("h1")
      .evaluate((element) => getComputedStyle(element).fontFamily),
  ).toContain("Outfit");
  await page.mouse.move(1490, 354);
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${evidence}/desktop-1680.png` });
  for (const progress of [0.2, 0.3, 0.5, 0.7, 0.9, 1]) {
    await page.evaluate(
      (progress) =>
        window.scrollTo({
          top: (document.documentElement.scrollHeight - innerHeight) * progress,
          behavior: "instant",
        }),
      progress,
    );
    await page.waitForTimeout(400);
    await page.screenshot({
      path: `${evidence}/desktop-${Math.round(progress * 100)}.png`,
    });
  }
  expect(errors).toEqual([]);
  expect(missing).toEqual([]);
  expect(external).toEqual([]);
});

test("demonstração percorre WhatsApp, CRM e Pipeline e termina em atendimento", async ({
  page,
}) => {
  await ready(page);
  await page
    .getByRole("button", { name: "Reproduzir demonstração", exact: true })
    .click();
  await expect(page.getByRole("status")).toHaveText(
    "A conversa apareceu no CRM como Novo Lead.",
    { timeout: 5000 },
  );
  await expect(page.locator("#conecta-screens")).toHaveAttribute(
    "data-screen",
    "pipeline",
    { timeout: 10000 },
  );
  await expect(page.locator(".conecta-screen-caption")).toHaveText(
    "Marina Alves · Em Atendimento",
    { timeout: 10000 },
  );
  await expect(
    page.getByRole("button", { name: "Reproduzir demonstração", exact: true }),
  ).toBeAttached({ timeout: 10000 });
  await page.screenshot({ path: `${evidence}/pipeline.png` });
});

test("todos os projetos reproduzem vídeo e oferecem prévias roláveis locais", async ({
  page,
}) => {
  test.slow();
  await ready(page);
  for (const name of [
    "3D Printers",
    "Tour imersivo de restaurante",
    "Projeto Site Sushi",
    "Landing page Serginho Barbosa",
    "Proteção Veicular",
  ]) {
    const opener = page.getByRole("button", {
      name: `Ver demonstração de ${name}`,
      exact: true,
    });
    await opener.click();
    const dialog = page.getByRole("dialog", { name, exact: true });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator(".rd-project-context strong")).toContainText("?");
    await expect
      .poll(() => dialog.locator("video").evaluate((video) => video.readyState))
      .toBeGreaterThanOrEqual(2);
    if (name === "Proteção Veicular") {
      const video = await dialog.locator("video").evaluate((video) => ({
        width: video.videoWidth,
        height: video.videoHeight,
        duration: video.duration,
        src: video.currentSrc,
        muted: video.muted,
      }));
      expect(video.width).toBe(480);
      expect(video.height).toBe(854);
      expect(video.duration).toBeCloseTo(20.084, 1);
      expect(video.src).toContain(
        "/img/projetos/protecao-veicular-charon-bg.mp4",
      );
      expect(video.muted).toBe(false);
      await page.screenshot({ path: `${evidence}/video-modal.png` });
    }
    for (const mode of ["Computador", "Celular"]) {
      await dialog.getByRole("button", { name: mode, exact: true }).click();
      const image = dialog.getByRole("img");
      await expect
        .poll(() =>
          image.evaluate((image) => image.complete && image.naturalWidth > 0),
        )
        .toBe(true);
      await expect(
        dialog.getByRole("button", { name: "Percorrer site", exact: true }),
      ).toBeEnabled();
    }
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(opener).toBeFocused();
  }
});

test("os quatro botões abrem os destinos em outra aba e preservam o portfólio", async ({
  page,
  context,
}) => {
  await context.route("https://**/*", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<title>Destino de teste</title><p>Destino verificado</p>",
    }),
  );
  await ready(page);
  for (const [name, url] of [
    ["3D Printers", "https://perse3d.vercel.app/"],
    ["Tour imersivo de restaurante", "https://restaurante-tour.vercel.app/"],
    ["Landing page Serginho Barbosa", "https://www.serginhobarbosa.com.br/"],
    ["Proteção Veicular", "https://protecaoveicular.riegosdev.cloud/"],
  ]) {
    const article = page
      .locator("article")
      .filter({ has: page.getByRole("heading", { name, exact: true }) });
    const link = article.getByRole("link", {
      name: "Abra o site!",
      exact: true,
    });
    const originalUrl = page.url();
    const popupPromise = page.waitForEvent("popup");
    await link.click();
    const popup = await popupPromise;
    await popup.waitForURL(url);
    await popup.waitForLoadState("domcontentloaded");
    expect(await popup.evaluate(() => window.opener === null)).toBe(true);
    expect(page.url()).toBe(originalUrl);
    await popup.close();
  }
  const sushi = page.locator("article").filter({
    has: page.getByRole("heading", {
      name: "Projeto Site Sushi",
      exact: true,
    }),
  });
  await expect(sushi.getByRole("link")).toHaveCount(0);
  await page
    .getByRole("heading", { name: "Sites feitos sob medida.", exact: true })
    .scrollIntoViewIfNeeded();
  await page.screenshot({
    path: `${evidence}/project-cards-desktop.png`,
    fullPage: true,
  });
});

test("growth entra após os sites e reproduz o vídeo original com som e foco preservado", async ({
  page,
}) => {
  await ready(page);
  const growth = page.locator("#growth");
  await growth.locator(".conecta-intro").scrollIntoViewIfNeeded();
  await expect(growth.locator(".riegos-growth-card")).toHaveCSS("opacity", "1");
  await expect(
    growth.getByRole("heading", { name: "Sua marca em movimento." }),
  ).toBeInViewport();
  await page.screenshot({ path: `${evidence}/growth-desktop.png` });
  const opener = growth.getByRole("button", {
    name: "Ver demonstração de Divulgação de acessórios",
    exact: true,
  });
  await opener.click();
  const dialog = page.getByRole("dialog", { name: "Divulgação de acessórios" });
  await expect(dialog).toBeVisible();
  await expect
    .poll(() => dialog.locator("video").evaluate((video) => video.readyState))
    .toBeGreaterThanOrEqual(2);
  const media = await dialog.locator("video").evaluate((video) => ({
    width: video.videoWidth,
    height: video.videoHeight,
    duration: video.duration,
    muted: video.muted,
  }));
  expect(media).toEqual({
    width: 720,
    height: 1280,
    duration: 8,
    muted: false,
  });
  await expect(
    dialog.getByRole("button", { name: "Computador", exact: true }),
  ).toHaveCount(0);
  await page.screenshot({ path: `${evidence}/growth-video-modal.png` });
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test("Growth agrupa o card abaixo do título e ganha uma parada própria do mascote", async ({
  page,
}) => {
  test.slow();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await ready(page);
  const readJourney = () =>
    page.evaluate(async () => {
      const runtime = await import("/runtime/motion.js");
      return {
        anchors: runtime.r,
        segments: [...runtime.Wc.segs],
        progress: runtime.o(),
      };
    });
  expect((await readJourney()).anchors.slice(-3)).toEqual([
    "projects",
    "growth",
    "final",
  ]);
  expect((await readJourney()).segments).toHaveLength(8);
  const top = await page
    .locator("#growth")
    .evaluate((element) => element.getBoundingClientRect().top + scrollY);
  const height = page.viewportSize().height;
  for (const progress of [0.25, 0.75, 1]) {
    await page.evaluate(
      (y) => window.scrollTo({ top: y, behavior: "instant" }),
      top - height + progress * height * 0.76,
    );
    await expect
      .poll(async () => Math.abs((await readJourney()).segments[6] - progress))
      .toBeLessThan(0.02);
    await expect
      .poll(async () =>
        Math.abs((await readJourney()).progress - (6 + progress)),
      )
      .toBeLessThan(0.02);
    await page.waitForTimeout(350);
    await page.screenshot({
      path: `${evidence}/mascot-arrival-${Math.round(progress * 100)}.png`,
    });
  }
  await page.evaluate(
    (y) => window.scrollTo({ top: y, behavior: "instant" }),
    top,
  );
  const growth = page.locator("#growth");
  await expect(growth.locator(".riegos-growth-card")).toHaveCSS("opacity", "1");
  const geometry = await page.evaluate(() => {
    const data = (id) => {
      const section = document.getElementById(id);
      const intro = section
        .querySelector(".conecta-intro")
        .getBoundingClientRect();
      const card = section.querySelector("article").getBoundingClientRect();
      return {
        introX: intro.x,
        introBottom: intro.bottom,
        cardX: card.x,
        cardTop: card.top,
        cardWidth: card.width,
        gap: card.top - intro.bottom,
      };
    };
    return { projects: data("projetos"), growth: data("growth") };
  });
  expect(geometry.growth.cardX).toBeCloseTo(geometry.growth.introX, 1);
  expect(geometry.growth.gap).toBeGreaterThan(20);
  expect(geometry.growth.gap).toBeCloseTo(geometry.projects.gap, 1);
  expect(geometry.growth.cardWidth).toBeCloseTo(geometry.projects.cardWidth, 1);
  await page.screenshot({ path: `${evidence}/growth-gallery-desktop.png` });
  await page.locator("#contato").scrollIntoViewIfNeeded();
  await expect
    .poll(async () => (await readJourney()).segments[7])
    .toBeGreaterThan(0.99);
  await page.waitForTimeout(350);
  await page.screenshot({ path: `${evidence}/mascot-final.png` });
  await page.locator("#projetos .conecta-intro").scrollIntoViewIfNeeded();
  await expect
    .poll(
      async () =>
        (await readJourney()).segments[6] + (await readJourney()).segments[7],
    )
    .toBeLessThan(0.01);
  expect(errors).toEqual([]);
});

for (const width of [360, 390, 768, 1024]) {
  test(`layout ${width}px sem overflow, com toque e navegação acessível`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      baseURL: "http://127.0.0.1:5387",
      viewport: { width, height: 844 },
      isMobile: width < 768,
      hasTouch: width < 1024,
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await ready(page);
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
    const cta = page.getByRole("link", {
      name: "Falar no WhatsApp",
      exact: true,
    });
    await expect(cta).toHaveAttribute(
      "href",
      /^https:\/\/wa.me\/5531988969661\?text=/,
    );
    await page.screenshot({ path: `${evidence}/responsive-${width}.png` });
    const demo = page.getByRole("link", {
      name: "Ver demonstração",
      exact: true,
    });
    if (width < 1024) await demo.tap();
    else await demo.click();
    await expect(
      page.getByRole("heading", { name: "Do WhatsApp ao CRM." }),
    ).toBeInViewport();
    await page.screenshot({ path: `${evidence}/responsive-${width}-demo.png` });
    const growth = page.locator("#growth");
    await growth.locator(".conecta-intro").scrollIntoViewIfNeeded();
    await expect(growth.locator(".riegos-growth-card")).toHaveCSS(
      "opacity",
      "1",
    );
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
    await page.screenshot({ path: `${evidence}/growth-${width}.png` });
    const growthDemo = growth.getByRole("button", {
      name: "Ver demonstração de Divulgação de acessórios",
      exact: true,
    });
    if (width < 1024) await growthDemo.tap();
    else await growthDemo.click();
    const modal = page.getByRole("dialog", {
      name: "Divulgação de acessórios",
    });
    await expect(modal).toBeVisible();
    await modal.getByRole("button", { name: "Fechar", exact: true }).click();
    await expect(growthDemo).toBeFocused();
    expect(errors).toEqual([]);
    await context.close();
  });
}

test("movimento reduzido mantém conteúdo e foco por teclado", async ({
  browser,
}) => {
  const context = await browser.newContext({
    baseURL: "http://127.0.0.1:5387",
    reducedMotion: "reduce",
    viewport: { width: 1280, height: 900 },
  });
  const page = await context.newPage();
  await ready(page);
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.locator('[data-cutu-anchor="hero"] img')).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Pular pro conteúdo" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#conteudo$/);
  await page.locator("#growth").scrollIntoViewIfNeeded();
  await expect(page.locator(".riegos-growth-card")).toHaveCSS("opacity", "1");
  await page.screenshot({ path: `${evidence}/reduced-motion.png` });
  await context.close();
});
