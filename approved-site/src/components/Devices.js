import { React as o, jsx as $ } from "../runtime/react.js";
function vl({ children: e }) {
  return (0, $.jsxs)(`div`, {
    className: `relative mx-auto w-[86%]`,
    children: [
      (0, $.jsx)(`div`, {
        className: `rounded-[1.4%_2.4%] bg-[#0e0f12] p-[1%] shadow-[0_40px_80px_-40px_rgba(23,25,30,0.55)]`,
        children: (0, $.jsx)(`div`, {
          className: `aspect-[16/9] overflow-hidden rounded-[0.5%]`,
          children: e,
        }),
      }),
      (0, $.jsx)(`div`, {
        className: `mx-auto h-0 w-[12%] bg-gradient-to-b from-[#b5afa3] to-[#cdc7bc] pb-[7%] [clip-path:polygon(14%_0,86%_0,100%_100%,0_100%)]`,
      }),
      (0, $.jsx)(`div`, {
        className: `mx-auto h-0 w-[30%] rounded-t-[30%_100%] rounded-b-[8px] bg-[#c9c3b8] pb-[1.4%]`,
      }),
    ],
  });
}
function yl({ children: e }) {
  return (0, $.jsx)(`div`, {
    className: `relative mx-auto h-full`,
    children: (0, $.jsxs)(`div`, {
      className: `relative h-full aspect-[9/19.2] rounded-[13%/6.2%] bg-[#0e0f12] p-[3.2%] shadow-[0_40px_80px_-40px_rgba(23,25,30,0.6)]`,
      children: [
        (0, $.jsx)(`div`, {
          className: `relative h-full overflow-hidden rounded-[10.5%/5%]`,
          children: e,
        }),
        (0, $.jsx)(`span`, {
          "aria-hidden": `true`,
          className: `absolute -right-[1.4%] top-[22%] h-[9%] w-[1.6%] rounded-r bg-[#0e0f12]`,
        }),
      ],
    }),
  });
}

export { vl as Desktop, yl as Phone };
