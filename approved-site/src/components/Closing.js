import { brandLogo } from "../theme.js";

const whatsapp =
  "https://wa.me/5531988969661?text=" +
  encodeURIComponent("Olá! Quero conversar sobre um projeto com a Riegos Dev.");

export function createRiegosClosing(
  { jsx, jsxs },
  { Button, Mascot, useJourney },
) {
  function Closing() {
    const anchor = useJourney();

    return jsxs("section", {
      id: "contato",
      "aria-labelledby": "contato-title",
      className: "riegos-closing relative px-[var(--pad)]",
      children: [
        jsx("div", {
          ref: anchor,
          className: "flex justify-center",
          children: jsx(Mascot, {
            id: "final",
            className: "riegos-closing-mascot",
          }),
        }),
        jsxs("div", {
          className: "relative z-10 mx-auto max-w-[760px] text-center",
          children: [
            jsxs("h2", {
              id: "contato-title",
              className: "riegos-closing-title display text-ink",
              children: [
                "O que a gente pode construir para o seu negócio",
                jsx("span", { className: "text-ember", children: "?" }),
              ],
            }),
            jsx("div", {
              className: "riegos-closing-action",
              children: jsx(Button, {
                href: whatsapp,
                size: "lg",
                children: "Conversar no WhatsApp",
              }),
            }),
          ],
        }),
      ],
    });
  }

  function Footer() {
    return jsx("footer", {
      className: "relative z-10 px-[var(--pad)]",
      children: jsxs("div", {
        className: "rd-footer border-t border-ink/10 text-mute",
        children: [
          jsxs("div", {
            className: "rd-footer-brand",
            children: [
              jsx("a", {
                href: "#topo",
                "aria-label": "Riegos Dev, voltar ao topo",
                children: jsx("img", {
                  src: brandLogo(),
                  alt: "",
                  width: 600,
                  height: 101,
                  className: "riegos-footer-logo",
                }),
              }),
              jsx("a", {
                href: "#topo",
                className: "hover:text-ink",
                children: "Voltar ao topo",
              }),
            ],
          }),
          jsxs("nav", {
            "aria-label": "Navegação do rodapé",
            children: [
              jsx("strong", { children: "Explore" }),
              jsx("a", {
                href: "/sobre",
                className: "hover:text-ink",
                children: "Sobre a Riegos Dev",
              }),
              jsx("a", { href: "/solucoes", children: "Soluções" }),
              jsx("a", { href: "/automacao", children: "Automação" }),
              jsx("a", { href: "/artigos", children: "Artigos" }),
              jsx("a", { href: "/calculadora-rampa", children: "Calculadora de rampas" }),
            ],
          }),
          jsxs("nav", {
            "aria-label": "Documentos legais",
            children: [
              jsx("strong", { children: "Informações legais" }),
              jsx("a", {
                href: "/privacidade",
                children: "Privacidade e LGPD",
              }),
              jsx("a", { href: "/termos", children: "Termos de serviço" }),
              jsx("a", {
                href: "/exclusao-de-dados",
                children: "Exclusão de dados",
              }),
            ],
          }),
          jsxs("nav", {
            "aria-label": "Contato",
            className: "rd-footer-contact",
            children: [
              jsxs("a", {
                href: "mailto:contato@riegosdev.cloud",
                children: [
                  jsxs("svg", {
                    "aria-hidden": true, width: 20, height: 20, viewBox: "0 0 24 24",
                    fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinejoin: "round",
                    children: [
                      jsx("rect", { x: 2, y: 4, width: 20, height: 16, rx: 3 }),
                      jsx("path", { d: "m3 6 9 7 9-7" }),
                    ],
                  }),
                  "contato@riegosdev.cloud",
                ],
              }),
              jsxs("a", {
                href: "https://www.instagram.com/riegosdev/",
                children: [
                  jsxs("svg", {
                    "aria-hidden": true, width: 20, height: 20, viewBox: "0 0 24 24",
                    fill: "none", stroke: "currentColor", strokeWidth: 1.8,
                    children: [
                      jsx("rect", { x: 2.5, y: 2.5, width: 19, height: 19, rx: 5.5 }),
                      jsx("circle", { cx: 12, cy: 12, r: 4.5 }),
                      jsx("circle", { cx: 17.8, cy: 6.4, r: 1.2, fill: "currentColor", stroke: "none" }),
                    ],
                  }),
                  "Instagram",
                ],
              }),
            ],
          }),
        ],
      }),
    });
  }

  return { Closing, Footer };
}
