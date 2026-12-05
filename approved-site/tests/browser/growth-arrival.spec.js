import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const evidence = "validation/growth-arrival-dark";
test.beforeAll(() => mkdir(evidence, { recursive: true }));

async function ready(page, url) {
  await page.goto(url);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("[data-pre-mark]")).toHaveCount(0, {
    timeout: 12000,
  });
}

test("a pré-chegada de Growth acompanha o scroll e retorna ao subir", async ({
  page,
}) => {
  await ready(page, "/");
  const growth = page.locator("#growth");
  const group = growth.locator(".conecta-wrap");
  const top = await growth.evaluate(
    (el) => el.getBoundingClientRect().top + scrollY,
  );
  const height = page.viewportSize().height;
  const scrollToProgress = async (progress) => {
    await page.evaluate(
      (y) => window.scrollTo({ top: y, behavior: "instant" }),
      top - height + height * 0.76 * progress,
    );
    await page.waitForTimeout(500);
    return group.evaluate((el) => {
      const style = getComputedStyle(el);
      return {
        opacity: Number(style.opacity),
        y: new DOMMatrixReadOnly(style.transform).m42,
      };
    });
  };
  const early = await scrollToProgress(0.25);
  expect(early.y).toBeGreaterThan(40);
  expect(early.opacity).toBeLessThan(0.9);
  await page.screenshot({ path: `${evidence}/arrival-25.png` });
  const middle = await scrollToProgress(0.65);
  expect(middle.y).toBeLessThan(early.y);
  expect(middle.opacity).toBeGreaterThan(early.opacity);
  await page.screenshot({ path: `${evidence}/arrival-65.png` });
  const complete = await scrollToProgress(1);
  expect(Math.abs(complete.y)).toBeLessThan(1);
  expect(complete.opacity).toBe(1);
  await page.screenshot({ path: `${evidence}/arrival-100.png` });
  const reverse = await scrollToProgress(0.25);
  expect(reverse.y).toBeCloseTo(early.y, 0);
  expect(reverse.opacity).toBeCloseTo(early.opacity, 1);
});

for (const width of [1680, 390]) {
  test(`a prévia escura ${width}px usa a imagem e preserva a versão clara`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 881 });
    await ready(page, "/?tema=escuro#growth");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page
      .locator("#growth")
      .evaluate((el) =>
        el.scrollIntoView({ block: "start", behavior: "instant" }),
      );
    await expect(page.locator("#growth .conecta-wrap")).toHaveCSS(
      "opacity",
      "1",
    );
    const appearance = await page.evaluate(() => ({
      image: getComputedStyle(document.body, "::before").backgroundImage,
      color: getComputedStyle(document.querySelector("#growth h2")).color,
      overflow: document.documentElement.scrollWidth > innerWidth,
    }));
    expect(appearance.image).toContain("riegos-dark-background.png");
    expect(appearance.color).toBe("rgb(255, 245, 223)");
    expect(appearance.overflow).toBe(false);
    await page.screenshot({ path: `${evidence}/dark-growth-${width}.png` });
    const opener = page.getByRole("button", {
      name: "Ver demonstração de Divulgação de acessórios",
    });
    await opener.click();
    await expect(
      page.getByRole("dialog", { name: "Divulgação de acessórios" }),
    ).toBeVisible();
    await expect
      .poll(() =>
        page.locator("dialog video").evaluate((video) => video.readyState),
      )
      .toBeGreaterThanOrEqual(2);
    await page.screenshot({ path: `${evidence}/dark-video-${width}.png` });
    await page.keyboard.press("Escape");
    await expect(opener).toBeFocused();
    if (width === 1680) {
      for (const [selector, name] of [
        ["#projetos", "projects"],
        ["#conecta-screens", "conecta"],
      ]) {
        await page
          .locator(selector)
          .evaluate((el) =>
            el.scrollIntoView({ block: "start", behavior: "instant" }),
          );
        await page.screenshot({ path: `${evidence}/dark-${name}.png` });
      }
      await expect(page.locator(".conecta-screen-stack")).toHaveCSS(
        "color",
        "rgb(23, 25, 30)",
      );
      await expect(page.locator(".conecta-screen-caption")).toHaveCSS(
        "color",
        "rgb(197, 190, 176)",
      );
    }
    await ready(page, "/?tema=escuro");
    await page.screenshot({ path: `${evidence}/dark-hero-${width}.png` });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      "rgb(246, 244, 239)",
    );
  });
}
