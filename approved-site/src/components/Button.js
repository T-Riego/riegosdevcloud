import { React as o, jsx as $ } from "../runtime/react.js";
import { classNames as tl } from "../utils/classNames.js";
function rl({
  href: e,
  children: t,
  variant: n = `solid`,
  className: r,
  size: i = `md`,
}) {
  return (0, $.jsxs)(`a`, {
    href: e,
    className: tl(
      `group relative inline-flex items-center justify-center gap-3 rounded-full font-medium tracking-[-0.01em] transition-[transform,background-color,color] duration-300 ease-out-expo`,
      n === `ghost` ? `active:scale-[0.97]` : `rd-action`,
      i === `lg` ? `h-14 px-7 text-[17px]` : `h-12 px-6 text-[15px]`,
      n === `solid` && `bg-ink text-ivory hover:bg-[#262932]`,
      n === `light` && `bg-ivory text-ink hover:bg-white`,
      n === `ghost` &&
        `text-ink ring-1 ring-ink/15 ring-inset hover:bg-ink/[0.04]`,
      r,
    ),
    children: [
      n !== `ghost` &&
        (0, $.jsx)(`span`, {
          "aria-hidden": `true`,
          className: `rd-arrow size-2.5`,
        }),
      (0, $.jsx)(`span`, { children: t }),
    ],
  });
}
export { rl as Button };
