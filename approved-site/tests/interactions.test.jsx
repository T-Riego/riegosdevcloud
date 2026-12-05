import React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { createRiegosProjects } from "../src/components/Projects.js";
import { createConectaDemo } from "../src/components/ConectaDemo.js";

test("abre a demonstração do projeto escolhido e fecha pelo controle acessível", async () => {
  const Projects = createRiegosProjects(React, () => {});
  const user = userEvent.setup();
  render(<Projects />);
  expect(screen.getAllByRole("article")).toHaveLength(5);
  await user.click(
    screen.getByRole("button", { name: "Ver demonstração de 3D Printers" }),
  );
  const dialog = screen.getByRole("dialog", { name: "3D Printers" });
  expect(within(dialog).getByLabelText("Vídeo de 3D Printers")).toHaveAttribute(
    "src",
    "/img/projetos/3d-printers.mp4",
  );
  expect(
    within(dialog).getByRole("link", { name: "Visitar site" }),
  ).toHaveAttribute("rel", "noopener noreferrer");
  await user.click(within(dialog).getByRole("button", { name: "Fechar" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("os sites abrem em nova aba abaixo da demonstração, com Sushi sem destino", () => {
  const Projects = createRiegosProjects(React, () => {});
  render(<Projects />);
  const destinations = [
    ["3D Printers", "https://perse3d.vercel.app/"],
    ["Tour imersivo de restaurante", "https://restaurante-tour.vercel.app/"],
    ["Landing page Serginho Barbosa", "https://www.serginhobarbosa.com.br/"],
    ["Proteção Veicular", "https://protecaoveicular.riegosdev.cloud/"],
  ];
  for (const [name, href] of destinations) {
    const article = screen
      .getByRole("heading", { name, exact: true })
      .closest("article");
    const open = within(article).getByRole("link", {
      name: "Abra o site!",
      exact: true,
    });
    expect(open).toHaveAttribute("href", href);
    expect(open).toHaveAttribute("target", "_blank");
    expect(open).toHaveAttribute("rel", "noopener noreferrer");
    expect(
      within(article).getByRole("button").compareDocumentPosition(open) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  }
  const sushi = screen
    .getByRole("heading", { name: "Projeto Site Sushi" })
    .closest("article");
  expect(
    within(sushi).queryByRole("link", { name: "Abra o site!" }),
  ).not.toBeInTheDocument();
  expect(
    screen.getAllByRole("link", { name: "Abra o site!", exact: true }),
  ).toHaveLength(4);
  expect(screen.getAllByRole("article").at(-1)).toContainElement(
    screen.getByRole("heading", { name: "Proteção Veicular" }),
  );
});

test("Proteção Veicular tem vídeo próprio e Sushi mantém as prévias sem link externo", async () => {
  const Projects = createRiegosProjects(React, () => {});
  const user = userEvent.setup();
  render(<Projects />);
  await user.click(
    screen.getByRole("button", {
      name: "Ver demonstração de Proteção Veicular",
      exact: true,
    }),
  );
  expect(screen.getByLabelText("Vídeo de Proteção Veicular")).toHaveAttribute(
    "src",
    "/img/projetos/protecao-veicular-charon-bg.mp4",
  );
  expect(screen.getByLabelText("Vídeo de Proteção Veicular").muted).toBe(false);
  await user.click(screen.getByRole("button", { name: "Fechar" }));
  await user.click(
    screen.getByRole("button", {
      name: "Ver demonstração de Landing page Serginho Barbosa",
    }),
  );
  expect(
    screen.getByLabelText("Vídeo de Landing page Serginho Barbosa"),
  ).toHaveAttribute("src", "/img/projetos/sergio-barbosa.mp4");
  await user.click(screen.getByRole("button", { name: "Fechar" }));
  await user.click(
    screen.getByRole("button", {
      name: "Ver demonstração de Projeto Site Sushi",
      exact: true,
    }),
  );
  const dialog = screen.getByRole("dialog");
  expect(
    within(dialog).getByRole("button", { name: "Computador", exact: true }),
  ).toBeInTheDocument();
  expect(within(dialog).queryByRole("link")).not.toBeInTheDocument();
});

test("a reprodução pode ser interrompida pelo teclado e reiniciada", async () => {
  const Device = ({ children }) => <div>{children}</div>;
  const Demo = createConectaDemo(
    React,
    Device,
    Device,
    () => {},
    () => {},
  );
  render(<Demo />);
  const user = userEvent.setup();
  await user.click(
    screen.getByRole("button", { name: "Reproduzir demonstração" }),
  );
  expect(
    screen.getByRole("button", { name: "Parar demonstração" }),
  ).toHaveAttribute("aria-controls", "conecta-screens");
  await user.keyboard("{Escape}");
  expect(
    screen.getByRole("button", { name: "Reproduzir demonstração" }),
  ).toBeEnabled();
});

test("movimento reduzido apresenta o lead sem aguardar a animação", () => {
  vi.mocked(window.matchMedia).mockReturnValue({ matches: true });
  const Device = ({ children }) => <div>{children}</div>;
  const Demo = createConectaDemo(
    React,
    Device,
    Device,
    () => {},
    () => {},
  );
  render(<Demo />);
  expect(screen.getByRole("status")).toHaveTextContent(
    "A conversa apareceu no CRM como Novo Lead.",
  );
});
