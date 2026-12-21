import { React as o, jsx as $ } from "../runtime/react.js";
import { Button as rl } from "./Button.js";
import { Mascot as il } from "./Mascot.js";
function al() {
  let e = (0, o.useRef)(null);
  return (0, $.jsxs)(`section`, {
    ref: e,
    id: `topo`,
    "aria-labelledby": `hero-title`,
    className: `relative flex min-h-[100svh] flex-col px-[var(--pad)] pt-24 sm:pt-32`,
    children: [
      (0, $.jsxs)(`div`, {
        className: `riegos-hero-layout relative grid flex-1 items-center gap-6 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-10`,
        children: [
          (0, $.jsxs)(`div`, {
            className: `relative z-10 max-w-[760px]`,
            children: [
              (0, $.jsx)(`p`, {
                "data-hero": !0,
                className: `eyebrow mb-5 text-mute sm:mb-7`,
                children: `Automações Riegos Dev`,
              }),
              (0, $.jsxs)(`h1`, {
                id: `hero-title`,
                "data-hero-title": !0,
                className: `display text-[clamp(46px,7.4vw,124px)] text-ink`,
                children: [
                  `Automatize seu`,
                  ` `,
                  (0, $.jsxs)(`span`, {
                    className: `whitespace-nowrap`,
                    children: [
                      `atendimento`,
                      (0, $.jsx)(`span`, {
                        className: `dot`,
                        "aria-hidden": `true`,
                      }),
                    ],
                  }),
                ],
              }),
              (0, $.jsx)(`p`, {
                "data-hero": !0,
                className: `riegos-hero-description mt-6 max-w-[520px] text-[17px] leading-[1.5] text-mute sm:mt-8 sm:text-[20px]`,
                children: [
                  `Com o `,
                  (0, $.jsx)(`strong`, {
                    className: `font-semibold text-ink`,
                    children: `Conecta Seguro`,
                  }),
                  `, sua equipe atende pelo WhatsApp e acompanha cada conversa no CRM, do primeiro contato ao próximo passo.`,
                ],
              }),
              (0, $.jsxs)(`div`, {
                "data-hero": !0,
                className: `riegos-hero-actions mt-8 flex flex-wrap items-center gap-2.5 sm:mt-10 sm:gap-3`,
                children: [
                  (0, $.jsx)(rl, {
                    href: `https://wa.me/5531988969661?text=Ol%C3%A1%21%20Quero%20saber%20como%20o%20Conecta%20Seguro%20pode%20ajudar%20no%20atendimento%20da%20minha%20equipe.`,
                    size: `lg`,
                    className: `max-sm:h-12 max-sm:px-5 max-sm:text-[15px]`,
                    children: `Conversar no WhatsApp`,
                  }),
                  (0, $.jsx)(rl, {
                    href: `#onde`,
                    variant: `ghost`,
                    size: `lg`,
                    className: `max-sm:h-12 max-sm:px-5 max-sm:text-[15px]`,
                    children: `Ver demonstração`,
                  }),
                ],
              }),
            ],
          }),
          (0, $.jsx)(`div`, {
            className: `riegos-hero-mascot relative flex h-full min-h-[210px] items-end justify-center pb-2 lg:min-h-0 lg:items-center lg:pb-0`,
            children: (0, $.jsx)(il, {
              id: `hero`,
              className: `aspect-[1.32] w-[min(78vw,330px)] lg:w-[min(38vw,600px)]`,
            }),
          }),
        ],
      }),
      (0, $.jsxs)(`div`, {
        className: `riegos-hero-floor relative mt-4 pb-6 sm:pb-8`,
        children: [(0, $.jsx)(`div`, { "data-floor": !0, className: `rule` })],
      }),
    ],
  });
}
export { al as Hero };
