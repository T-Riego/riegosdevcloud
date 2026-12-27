import { React as o, jsx as $ } from "../runtime/react.js";
import { classNames as tl } from "../utils/classNames.js";
function il({ id: e, className: t, style: n }) {
  return (0, $.jsx)(`span`, {
    "data-cutu-anchor": e,
    className: tl(`cutu-anchor block`, t),
    style: n,
    "aria-hidden": `true`,
    children: (0, $.jsx)(`img`, {
      className: `cutu-static`,
      src: e === "hero" ? "/img/pipop-hero.webp" : "/img/duotone-static.webp",
      alt: ``,
      width: e === "hero" ? 468 : 388,
      height: e === "hero" ? 355 : 265,
      loading: e === "hero" ? "eager" : "lazy",
      decoding: `async`,
    }),
  });
}
export { il as Mascot };
