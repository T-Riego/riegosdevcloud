import { afterEach, expect, test } from "vitest";
import { applyPreviewTheme } from "../src/theme.js";

afterEach(() => {
  delete document.documentElement.dataset.theme;
  document.head.innerHTML = "";
});

test("a versão clara continua padrão, inclusive após visitar a prévia escura", () => {
  applyPreviewTheme("?tema=escuro");
  applyPreviewTheme("");
  expect(document.documentElement).toHaveAttribute("data-theme", "light");
  expect(localStorage.length).toBe(0);
});

test("somente o endereço explícito ativa a prévia escura e a cor do navegador", () => {
  document.head.innerHTML = '<meta name="theme-color" content="#F6F4EF">';
  applyPreviewTheme("?tema=escuro");
  expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute(
    "content",
    "#1c1c19",
  );
  applyPreviewTheme("?tema=desconhecido");
  expect(document.documentElement).toHaveAttribute("data-theme", "light");
});
