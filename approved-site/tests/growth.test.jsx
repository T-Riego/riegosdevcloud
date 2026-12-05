import React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { test, expect, vi } from "vitest";
import { createRiegosGrowth } from "../src/components/Growth.js";

test("a seção apresenta marketing visual e o conecta ao site e ao atendimento", () => {
  const reveal = vi.fn();
  const Growth = createRiegosGrowth(React, reveal);
  render(<Growth />);
  const section = screen.getByRole("region", {
    name: "Sua marca em movimento.",
  });
  expect(section).toHaveAttribute("id", "growth");
  expect(
    within(section).getByText("Growth e marketing visual"),
  ).toBeInTheDocument();
  expect(section).toHaveTextContent(
    "Criamos vídeos e peças visuais para apresentar sua oferta com clareza.",
  );
  expect(section).toHaveTextContent(
    "Conteúdo, site e atendimento pensados juntos, com tecnologia e automação sob medida.",
  );
  expect(
    within(section).getByRole("heading", { name: "Divulgação de acessórios" }),
  ).toBeInTheDocument();
  expect(reveal).toHaveBeenCalled();
  expect(
    section.querySelector('[data-cutu-anchor="growth"]'),
  ).toBeInTheDocument();
});

test("Ver demonstração abre o vídeo enviado com som e sem opções de site", async () => {
  const Growth = createRiegosGrowth(React, () => {});
  const user = userEvent.setup();
  render(<Growth />);
  await user.click(
    screen.getByRole("button", {
      name: "Ver demonstração de Divulgação de acessórios",
      exact: true,
    }),
  );
  const dialog = screen.getByRole("dialog", {
    name: "Divulgação de acessórios",
  });
  const video = within(dialog).getByLabelText(
    "Vídeo de Divulgação de acessórios",
  );
  expect(video).toHaveAttribute("src", "/img/growth/divulgacao-acessorios.mp4");
  expect(video).toHaveAttribute("controls");
  expect(video.muted).toBe(false);
  expect(
    within(dialog).queryByRole("button", { name: "Computador" }),
  ).not.toBeInTheDocument();
  expect(within(dialog).queryByRole("link")).not.toBeInTheDocument();
  await user.click(within(dialog).getByRole("button", { name: "Fechar" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});
