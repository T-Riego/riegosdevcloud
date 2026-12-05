import React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { createRiegosClosing } from "../src/components/Closing.js";

test("o rodapé torna os documentos legais acessíveis na própria aba", () => {
  const { Footer } = createRiegosClosing({ jsx, jsxs }, {});
  render(<Footer />);
  const navigation = within(
    screen.getByRole("navigation", { name: "Documentos legais" }),
  );
  for (const [name, href] of [
    ["Privacidade e LGPD", "/privacidade"],
    ["Termos de serviço", "/termos"],
    ["Exclusão de dados", "/exclusao-de-dados"],
  ]) {
    const link = navigation.getByRole("link", { name });
    expect(link).toHaveAttribute("href", href);
    expect(link).not.toHaveAttribute("target", "_blank");
  }
});
