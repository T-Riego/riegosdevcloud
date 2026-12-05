import { React as o, jsx as $ } from "../runtime/react.js";
import { classNames as tl } from "../utils/classNames.js";
import { brandLogo } from "../theme.js";
function nl() {
  let [e, t] = (0, o.useState)(!1);
  return (
    (0, o.useEffect)(() => {
      let e = () => t(window.scrollY > 24);
      return (
        e(),
        window.addEventListener(`scroll`, e, { passive: !0 }),
        () => window.removeEventListener(`scroll`, e)
      );
    }, []),
    (0, $.jsx)(`header`, {
      className: tl(
        `pointer-events-none fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow] duration-500`,
        e &&
          `bg-ivory/80 shadow-[0_1px_0_rgba(23,25,30,0.06)] backdrop-blur-md`,
      ),
      children: (0, $.jsxs)(`nav`, {
        "aria-label": `Principal`,
        className: `riegos-header-nav pointer-events-auto mx-auto flex h-16 items-center justify-between px-[var(--pad)] sm:h-20`,
        children: [
          (0, $.jsxs)(`div`, { className: `riegos-header-brand`, children: [
          (0, $.jsx)(`a`, {
            href: `#topo`,
            className: `-m-2 p-2`,
            "aria-label": `Riegos Dev, voltar ao topo`,
            children: (0, $.jsx)(`img`, {
              src: brandLogo(),
              alt: ``,
              width: 600,
              height: 101,
              className: `h-[22px] w-auto sm:h-[26px]`,
            }),
          }),
          (0, $.jsx)(`a`, {
            href: `https://www.instagram.com/riegosdev/`, target: `_blank`, rel: `noopener noreferrer`,
            "aria-label": `Instagram · Riegos Dev`, className: `riegos-header-instagram`,
            children: (0, $.jsxs)(`svg`, { width: 20, height: 20, viewBox: `0 0 24 24`, fill: `none`, stroke: `currentColor`, strokeWidth: 1.7, "aria-hidden": true, children: [
              (0, $.jsx)(`rect`, { x: 3, y: 3, width: 18, height: 18, rx: 5 }),
              (0, $.jsx)(`circle`, { cx: 12, cy: 12, r: 4 }),
              (0, $.jsx)(`circle`, { cx: 17.5, cy: 6.5, r: .9, fill: `currentColor`, stroke: `none` }),
            ] }),
          }),
          ] }),
          (0, $.jsxs)(`div`, {
            className: `flex items-center gap-1 sm:gap-2`,
            children: [
              (0, $.jsx)(`a`, {
                href: `#onde`,
                className: `hidden rounded-full px-4 py-2 text-[15px] text-ink/70 transition-colors hover:text-ink md:inline-block`,
                children: `Conecta Seguro`,
              }),
              (0, $.jsx)(`a`, {
                href: `#projetos`,
                className: `hidden rounded-full px-4 py-2 text-[15px] text-ink/70 transition-colors hover:text-ink md:inline-block`,
                children: `Projetos`,
              }),
              (0, $.jsxs)(`a`, {
                href: `https://wa.me/5531988969661?text=Ol%C3%A1%21%20Quero%20saber%20como%20o%20Conecta%20Seguro%20pode%20ajudar%20no%20atendimento%20da%20minha%20equipe.`,
                "aria-label": `Falar no WhatsApp`,
                className: `ml-1 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-4 text-[14px] font-medium text-ivory transition-colors hover:bg-[#262932] sm:h-11 sm:px-5 sm:text-[15px]`,
                children: [
                  (0, $.jsx)(`span`, {
                    "aria-hidden": `true`,
                    className: `size-2 rounded-full bg-ember`,
                  }),
                  (0, $.jsxs)(`span`, { children: [(0, $.jsx)(`span`, { className: `riegos-header-whatsapp-verb`, children: `Falar no ` }), `WhatsApp`] }),
                ],
              }),
            ],
          }),
        ],
      }),
    })
  );
}
export { nl as Header };
