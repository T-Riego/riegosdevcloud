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
      src: `/img/duotone-static.webp`,
      alt: ``,
      width: 388,
      height: 265,
      loading: `lazy`,
      decoding: `async`,
    }),
  });
}
export { il as Mascot };
